import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

export type TipoLugar = "pupuseria" | "comedor";

/** abierto · cierra pronto (menos de 1 h) · cerrado */
export type EstadoLugar = { tipo: "abierto" | "pronto" | "cerrado"; texto: string };

/** Un lugar de la vista `v_lugares_publicos`, listo para el mapa y el directorio. */
export type LugarMapa = {
  id: string;
  slug: string;
  nombre: string;
  tipos: TipoLugar[];
  descripcion: string | null;
  departamento: string;
  distrito: string | null;
  direccion: string | null;
  latitud: number;
  longitud: number;
  abierto_ahora: boolean;
  calificacion_promedio: number | null;
  total_resenas: number;
  tiene_parqueo: boolean;
  acepta_reservaciones: boolean;
  tiene_delivery: boolean;
  pet_friendly: boolean;
  family_friendly: boolean;
  opciones_veganas: boolean;
  vende_alcohol: boolean;
  accesible_silla_ruedas: boolean;
  /** URL pública de la foto de portada, si el dueño subió una. */
  foto_url: string | null;
  /** Calculado en el servidor a partir de `horarios`. */
  estado: EstadoLugar;
  /** "Col. Escalón", "Barrio San Miguelito"… o el distrito si la dirección no lo trae. */
  zona: string;
};

type FilaVista = Omit<LugarMapa, "estado" | "zona" | "foto_url"> & { foto_portada: string | null };
type Horario = { lugar_id: string; dia: number; abre: string; cierra: string };

const COLUMNAS = [
  "id", "slug", "nombre", "tipos", "descripcion", "departamento", "distrito", "direccion",
  "latitud", "longitud", "abierto_ahora", "calificacion_promedio", "total_resenas",
  "tiene_parqueo", "acepta_reservaciones", "tiene_delivery", "pet_friendly",
  "family_friendly", "opciones_veganas", "vende_alcohol", "accesible_silla_ruedas", "foto_portada",
].join(", ");

/** Lugares aprobados. La vista ya filtra por estado y respeta RLS. */
export async function obtenerLugaresMapa(): Promise<LugarMapa[]> {
  const supabase = createClient(await cookies());
  const { data, error } = await supabase
    .from("v_lugares_publicos")
    .select(COLUMNAS)
    .order("nombre")
    .returns<FilaVista[]>();

  if (error) {
    throw new Error(`No se pudieron cargar los lugares: ${error.message}`);
  }

  const filas = data ?? [];
  const { data: horarios } = filas.length
    ? await supabase
        .from("horarios")
        .select("lugar_id, dia, abre, cierra")
        .in("lugar_id", filas.map((l) => l.id))
        .returns<Horario[]>()
    : { data: [] as Horario[] };

  const ahora = horaElSalvador();
  const storage = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public`;

  return filas.map(({ foto_portada, ...l }) => ({
    ...l,
    // PostgREST manda los arreglos como JSON; por si llega como literal "{a,b}".
    tipos: Array.isArray(l.tipos)
      ? l.tipos
      : (String(l.tipos).replace(/[{}]/g, "").split(",").filter(Boolean) as TipoLugar[]),
    // Postgres devuelve `numeric` como texto.
    calificacion_promedio:
      l.calificacion_promedio === null ? null : Number(l.calificacion_promedio),
    // storage_path se guarda como "<bucket>/<lugar_id>/<archivo>".
    foto_url: foto_portada ? `${storage}/${foto_portada}` : null,
    estado: calcularEstado(
      l.abierto_ahora,
      (horarios ?? []).filter((h) => h.lugar_id === l.id),
      ahora,
    ),
    zona: extraerZona(l.direccion) ?? l.distrito ?? l.departamento,
  }));
}

// ---------------------------------------------------------------------------
// Horarios
// ---------------------------------------------------------------------------

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

/** El Salvador no usa horario de verano: siempre UTC−6. */
function horaElSalvador() {
  const local = new Date(Date.now() - 6 * 60 * 60 * 1000);
  return { dia: local.getUTCDay(), minutos: local.getUTCHours() * 60 + local.getUTCMinutes() };
}

const aMinutos = (hora: string) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};

/** "21:00:00" → "9:00 p. m." */
function formatoHora(hora: string) {
  const total = aMinutos(hora);
  const h = Math.floor(total / 60);
  const m = total % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "a. m." : "p. m."}`;
}

function calcularEstado(
  abiertoAhora: boolean,
  horarios: Horario[],
  ahora: { dia: number; minutos: number },
): EstadoLugar {
  if (abiertoAhora) {
    for (const h of horarios) {
      const abre = aMinutos(h.abre);
      const cierra = aMinutos(h.cierra);
      const cruzaMedianoche = abre > cierra;
      let restantes: number | null = null;
      if (h.dia === ahora.dia && !cruzaMedianoche && ahora.minutos >= abre && ahora.minutos < cierra) {
        restantes = cierra - ahora.minutos;
      } else if (h.dia === ahora.dia && cruzaMedianoche && ahora.minutos >= abre) {
        restantes = 24 * 60 - ahora.minutos + cierra;
      } else if (h.dia === (ahora.dia + 6) % 7 && cruzaMedianoche && ahora.minutos < cierra) {
        restantes = cierra - ahora.minutos;
      }
      if (restantes !== null) {
        return restantes <= 60
          ? { tipo: "pronto", texto: `Cierra pronto · ${formatoHora(h.cierra)}` }
          : { tipo: "abierto", texto: `Abierto · cierra ${formatoHora(h.cierra)}` };
      }
    }
    // Abierto a mano por el dueño (Abrir / Cerrar), fuera de su horario.
    return { tipo: "abierto", texto: "Abierto" };
  }

  for (let dias = 0; dias < 7; dias++) {
    const dia = (ahora.dia + dias) % 7;
    const siguiente = horarios
      .filter((h) => h.dia === dia && (dias > 0 || aMinutos(h.abre) > ahora.minutos))
      .sort((a, b) => aMinutos(a.abre) - aMinutos(b.abre))[0];
    if (siguiente) {
      const cuando = dias === 0 ? "" : dias === 1 ? "mañana " : `el ${DIAS[dia]} `;
      return { tipo: "cerrado", texto: `Cerrado · abre ${cuando}${formatoHora(siguiente.abre)}` };
    }
  }
  return { tipo: "cerrado", texto: "Cerrado" };
}

/** "Calle La Reforma #145, Col. Escalón" → "Col. Escalón" */
function extraerZona(direccion: string | null) {
  if (!direccion) return null;
  return (
    direccion
      .split(",")
      .map((p) => p.trim())
      .find((p) => /^(col\.|colonia|barrio|res\.|residencial|urb\.|reparto)\s/i.test(p)) ?? null
  );
}
