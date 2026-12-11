import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

export type TipoLugar = "pupuseria" | "comedor";

/** Una fila de la vista `v_lugares_publicos` con lo que necesita el mapa. */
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
  accesible_silla_ruedas: boolean;
};

const COLUMNAS = [
  "id", "slug", "nombre", "tipos", "descripcion", "departamento", "distrito", "direccion",
  "latitud", "longitud", "abierto_ahora", "calificacion_promedio", "total_resenas",
  "tiene_parqueo", "acepta_reservaciones", "tiene_delivery", "pet_friendly",
  "family_friendly", "accesible_silla_ruedas",
].join(", ");

/** Lugares aprobados para el mapa público. La vista ya filtra por estado y respeta RLS. */
export async function obtenerLugaresMapa(): Promise<LugarMapa[]> {
  const supabase = createClient(await cookies());
  const { data, error } = await supabase
    .from("v_lugares_publicos")
    .select(COLUMNAS)
    .order("nombre")
    .returns<LugarMapa[]>();

  if (error) {
    throw new Error(`No se pudieron cargar los lugares: ${error.message}`);
  }

  // Postgres devuelve `numeric` como texto; lo normalizamos a número.
  return (data ?? []).map((l) => ({
    ...l,
    // PostgREST manda los arreglos como JSON; por si llega como literal "{a,b}".
    tipos: Array.isArray(l.tipos)
      ? l.tipos
      : (String(l.tipos).replace(/[{}]/g, "").split(",").filter(Boolean) as TipoLugar[]),
    calificacion_promedio:
      l.calificacion_promedio === null ? null : Number(l.calificacion_promedio),
  }));
}
