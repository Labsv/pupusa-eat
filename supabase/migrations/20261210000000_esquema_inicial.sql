-- =====================================================================
-- pupusa.eat · Esquema inicial
-- Directorio y mapa de pupuserías y comedores de El Salvador.
--
-- Roles de la app:
--   cliente : cualquier persona con cuenta (OTP por correo o WhatsApp).
--             Puede guardar lugares, dejar reseñas y ver sus pedidos.
--   dueno   : registró un lugar y fue aprobado. Gestiona su lugar,
--             menú, mesas, reservas y pedidos.
--   admin   : aprueba/rechaza registros, modera reseñas y gestiona
--             catálogos y configuración.
--
-- Convenciones:
--   * Nombres en español, snake_case, sin tildes.
--   * Toda tabla tiene RLS activado.
--   * Rutas de Storage: <bucket>/<lugar_id>/<archivo>
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Tipos enumerados
-- ---------------------------------------------------------------------
create type public.rol_usuario         as enum ('cliente', 'dueno', 'admin');
create type public.estado_revision     as enum ('pendiente', 'aprobado', 'rechazado');
create type public.tipo_lugar          as enum ('pupuseria', 'comedor');
create type public.tipo_masa           as enum ('maiz', 'arroz');
create type public.tiempo_comida       as enum ('desayuno', 'almuerzo', 'cena');
create type public.plataforma_delivery as enum ('propio', 'uber_eats', 'pedidos_ya', 'otro');
create type public.tipo_bebida         as enum ('cafe', 'chocolate', 'te', 'cerveza', 'gaseosa', 'licuado', 'boba', 'horchata');
create type public.dieta               as enum ('vegetariano', 'no_vegetariano', 'huevo');
create type public.estado_resena       as enum ('publicada', 'en_revision', 'oculta');
create type public.estado_mesa         as enum ('disponible', 'ocupada', 'reservada', 'limpiando');
create type public.estado_reserva      as enum ('pendiente', 'confirmada', 'sentada', 'completada', 'cancelada', 'no_show');
create type public.tipo_pedido         as enum ('en_mesa', 'para_llevar', 'a_domicilio');
create type public.estado_pedido       as enum ('nuevo', 'en_preparacion', 'listo', 'en_camino', 'entregado', 'cancelado');
create type public.tipo_descuento      as enum ('porcentaje', 'monto');

-- ---------------------------------------------------------------------
-- 2. Utilidades genéricas
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 3. Perfiles (1:1 con auth.users)
-- ---------------------------------------------------------------------
create table public.perfiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  nombre_completo text not null default '',
  avatar_url      text,
  rol             public.rol_usuario not null default 'cliente',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
comment on table public.perfiles is
  'Datos públicos del usuario. El correo y el teléfono viven en auth.users.';

create trigger perfiles_updated_at before update on public.perfiles
  for each row execute function public.set_updated_at();

-- Helpers de autorización (security definer para evitar recursión en RLS)
create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid() and rol = 'admin'
  );
$$;

-- Crea el perfil al registrarse (OTP). Toma el nombre de raw_user_meta_data.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre_completo)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nombre_completo', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Solo un admin puede cambiar roles.
create or replace function public.perfiles_proteger_rol()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.rol is distinct from old.rol
     and auth.uid() is not null          -- llamadas internas / service_role pasan
     and not public.es_admin() then
    raise exception 'Solo un administrador puede cambiar el rol de un usuario';
  end if;
  return new;
end;
$$;

create trigger perfiles_proteger_rol before update on public.perfiles
  for each row execute function public.perfiles_proteger_rol();

-- ---------------------------------------------------------------------
-- 4. Configuración global (una sola fila)
-- ---------------------------------------------------------------------
create table public.configuracion_app (
  id                 boolean primary key default true check (id),
  registros_abiertos boolean not null default true,
  updated_at         timestamptz not null default now()
);
insert into public.configuracion_app default values;

create trigger configuracion_app_updated_at before update on public.configuracion_app
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 5. Geografía
-- ---------------------------------------------------------------------
create table public.departamentos (
  id     smallint generated always as identity primary key,
  nombre text not null unique
);

create table public.distritos (
  id              smallint generated always as identity primary key,
  departamento_id smallint not null references public.departamentos (id),
  municipio       text,          -- municipio (reforma 2024) al que pertenece el distrito
  nombre          text not null,
  unique (departamento_id, nombre)
);
create index distritos_departamento_idx on public.distritos (departamento_id);

insert into public.departamentos (nombre) values
  ('Ahuachapán'), ('Cabañas'), ('Chalatenango'), ('Cuscatlán'),
  ('La Libertad'), ('La Paz'), ('La Unión'), ('Morazán'),
  ('San Miguel'), ('San Salvador'), ('San Vicente'), ('Santa Ana'),
  ('Sonsonate'), ('Usulután');

-- ---------------------------------------------------------------------
-- 6. Catálogos (gestionados por el admin)
-- ---------------------------------------------------------------------
create table public.catalogo_marcas_bebida (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null unique,
  tipo       public.tipo_bebida not null,
  activo     boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.catalogo_alimentos (
  id                uuid primary key default gen_random_uuid(),
  nombre            text not null unique,
  descripcion       text,
  imagen_path       text,                 -- storage: catalogo/<archivo>
  permite_vegano    boolean not null default false,
  permite_no_vegano boolean not null default true,
  activo            boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint catalogo_alimentos_algun_tipo check (permite_vegano or permite_no_vegano)
);

create trigger catalogo_marcas_bebida_updated_at before update on public.catalogo_marcas_bebida
  for each row execute function public.set_updated_at();
create trigger catalogo_alimentos_updated_at before update on public.catalogo_alimentos
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 7. Lugares
-- ---------------------------------------------------------------------
create table public.lugares (
  id                     uuid primary key default gen_random_uuid(),
  dueno_id               uuid not null references public.perfiles (id) on delete restrict,
  slug                   text unique,
  nombre                 text not null check (length(trim(nombre)) between 2 and 120),
  tipos                  public.tipo_lugar[] not null check (cardinality(tipos) > 0),
  descripcion            text check (length(descripcion) <= 600),
  logo_path              text,                  -- storage: lugares/<id>/logo.*

  -- Ubicación
  departamento_id        smallint not null references public.departamentos (id),
  distrito_id            smallint references public.distritos (id),
  direccion              text,
  referencia             text,
  latitud                double precision not null check (latitud  between 13.0  and 14.6),
  longitud               double precision not null check (longitud between -90.3 and -87.5),

  -- Contacto (opcional, visible al público)
  contacto_whatsapp      text,
  contacto_email         text,

  -- Características
  pet_friendly           boolean not null default false,
  family_friendly        boolean not null default false,
  opciones_veganas       boolean not null default false,
  vende_alcohol          boolean not null default false,
  tiene_parqueo          boolean not null default false,
  accesible_silla_ruedas boolean not null default false,
  acepta_reservaciones   boolean not null default false,
  tiene_delivery         boolean not null default false,
  tipos_masa             public.tipo_masa[] not null default '{}',   -- pupuserías
  tiempos_comida         public.tiempo_comida[] not null default '{}', -- comedores

  -- Operación
  apertura_manual        boolean,               -- null = según horario; true/false = forzado por el dueño
  impuesto_porcentaje    numeric(5,2) not null default 0 check (impuesto_porcentaje between 0 and 100),

  -- Revisión
  estado                 public.estado_revision not null default 'pendiente',
  motivo_rechazo         text,
  revisado_por           uuid references public.perfiles (id),
  revisado_en            timestamptz,

  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create index lugares_dueno_idx        on public.lugares (dueno_id);
create index lugares_estado_idx       on public.lugares (estado);
create index lugares_departamento_idx on public.lugares (departamento_id);
create index lugares_distrito_idx     on public.lugares (distrito_id);
create index lugares_coords_idx       on public.lugares (latitud, longitud);
create index lugares_tipos_idx        on public.lugares using gin (tipos);

create trigger lugares_updated_at before update on public.lugares
  for each row execute function public.set_updated_at();

create or replace function public.es_dueno_de(p_lugar uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.lugares
    where id = p_lugar and dueno_id = auth.uid()
  );
$$;

create or replace function public.lugar_es_publico(p_lugar uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.lugares
    where id = p_lugar and estado = 'aprobado'
  );
$$;

-- Reglas de negocio al crear/editar un lugar.
create or replace function public.lugares_reglas()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_es_admin boolean := public.es_admin();
  v_base     text;
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null and not v_es_admin then
      if not (select registros_abiertos from public.configuracion_app) then
        raise exception 'Los registros de nuevos lugares están cerrados por ahora';
      end if;
      new.dueno_id       := auth.uid();
      new.estado         := 'pendiente';
      new.motivo_rechazo := null;
      new.revisado_por   := null;
      new.revisado_en    := null;
    end if;

    if new.slug is null then
      v_base := lower(translate(new.nombre, 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunAEIOUUN'));
      v_base := trim(both '-' from regexp_replace(v_base, '[^a-z0-9]+', '-', 'g'));
      new.slug := v_base || '-' || substr(replace(new.id::text, '-', ''), 1, 6);
    end if;

  elsif tg_op = 'UPDATE' then
    new.dueno_id := old.dueno_id;

    if auth.uid() is not null and not v_es_admin then
      -- El dueño no puede aprobarse a sí mismo.
      new.estado         := old.estado;
      new.motivo_rechazo := old.motivo_rechazo;
      new.revisado_por   := old.revisado_por;
      new.revisado_en    := old.revisado_en;
      -- Si estaba rechazado y lo corrige, vuelve a revisión.
      if old.estado = 'rechazado' then
        new.estado := 'pendiente';
      end if;
    elsif new.estado is distinct from old.estado then
      new.revisado_por := auth.uid();
      new.revisado_en  := now();
      if new.estado = 'rechazado' and coalesce(trim(new.motivo_rechazo), '') = '' then
        raise exception 'Indica el motivo del rechazo';
      end if;
      if new.estado <> 'rechazado' then
        new.motivo_rechazo := null;
      end if;
    end if;
  end if;

  return new;
end;
$$;

create trigger lugares_reglas before insert or update on public.lugares
  for each row execute function public.lugares_reglas();

-- Al aprobar, el usuario pasa de cliente a dueño.
create or replace function public.lugares_promover_dueno()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.estado = 'aprobado' and old.estado is distinct from 'aprobado' then
    update public.perfiles set rol = 'dueno'
    where id = new.dueno_id and rol = 'cliente';
  end if;
  return new;
end;
$$;

create trigger lugares_promover_dueno after update of estado on public.lugares
  for each row execute function public.lugares_promover_dueno();

-- ---------------------------------------------------------------------
-- 8. Datos del lugar
-- ---------------------------------------------------------------------
create table public.lugar_plataformas_delivery (
  lugar_id   uuid not null references public.lugares (id) on delete cascade,
  plataforma public.plataforma_delivery not null,
  detalle    text,                       -- p. ej. nombre de "otro" o enlace
  primary key (lugar_id, plataforma)
);

create table public.horarios (
  id       uuid primary key default gen_random_uuid(),
  lugar_id uuid not null references public.lugares (id) on delete cascade,
  dia      smallint not null check (dia between 0 and 6),   -- 0 = domingo
  abre     time not null,
  cierra   time not null,                                    -- puede ser menor que abre (cruza medianoche)
  check (abre <> cierra),
  unique (lugar_id, dia, abre)
);
create index horarios_lugar_idx on public.horarios (lugar_id);

create table public.fotos_lugar (
  id           uuid primary key default gen_random_uuid(),
  lugar_id     uuid not null references public.lugares (id) on delete cascade,
  storage_path text not null,            -- lugares/<lugar_id>/<archivo>
  orden        smallint not null default 0,
  es_portada   boolean not null default false,
  created_at   timestamptz not null default now()
);
create index fotos_lugar_lugar_idx on public.fotos_lugar (lugar_id, orden);
create unique index fotos_lugar_una_portada on public.fotos_lugar (lugar_id) where es_portada;

create table public.lugar_bebidas (
  lugar_id uuid not null references public.lugares (id) on delete cascade,
  tipo     public.tipo_bebida not null,
  opciones text[] not null default '{}',  -- p. ej. café: Americano, De especialidad, Helado
  primary key (lugar_id, tipo)
);

create table public.lugar_marcas_bebida (
  lugar_id uuid not null references public.lugares (id) on delete cascade,
  marca_id uuid not null references public.catalogo_marcas_bebida (id) on delete cascade,
  primary key (lugar_id, marca_id)
);
create index lugar_marcas_bebida_marca_idx on public.lugar_marcas_bebida (marca_id);

-- Alimentos del catálogo que ofrece el lugar (incluye postres típicos)
create table public.lugar_alimentos (
  lugar_id    uuid not null references public.lugares (id) on delete cascade,
  alimento_id uuid not null references public.catalogo_alimentos (id) on delete cascade,
  primary key (lugar_id, alimento_id)
);
create index lugar_alimentos_alimento_idx on public.lugar_alimentos (alimento_id);

-- La cerveza solo se permite si el lugar vende alcohol.
create or replace function public.lugar_bebidas_validar_alcohol()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.tipo = 'cerveza'
     and not (select vende_alcohol from public.lugares where id = new.lugar_id) then
    raise exception 'Activa "Bebidas alcohólicas" en las características antes de agregar cerveza';
  end if;
  return new;
end;
$$;

create trigger lugar_bebidas_validar_alcohol before insert or update on public.lugar_bebidas
  for each row execute function public.lugar_bebidas_validar_alcohol();

-- ---------------------------------------------------------------------
-- 9. Menú (alimenta "Público · Pupusería opciones")
-- ---------------------------------------------------------------------
create table public.categorias_menu (
  id         uuid primary key default gen_random_uuid(),
  lugar_id   uuid not null references public.lugares (id) on delete cascade,
  nombre     text not null,
  orden      smallint not null default 0,
  created_at timestamptz not null default now(),
  unique (lugar_id, nombre)
);

create table public.productos (
  id           uuid primary key default gen_random_uuid(),
  lugar_id     uuid not null references public.lugares (id) on delete cascade,
  categoria_id uuid references public.categorias_menu (id) on delete set null,
  alimento_id  uuid references public.catalogo_alimentos (id) on delete set null,
  nombre       text not null check (length(trim(nombre)) between 2 and 120),
  descripcion  text check (length(descripcion) <= 300),
  precio       numeric(8,2) not null check (precio >= 0),
  dieta        public.dieta not null default 'vegetariano',
  imagen_path  text,                     -- productos/<lugar_id>/<archivo>
  disponible   boolean not null default true,
  orden        smallint not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index productos_lugar_idx     on public.productos (lugar_id, disponible);
create index productos_categoria_idx on public.productos (categoria_id);
create index productos_alimento_idx  on public.productos (alimento_id);

create trigger productos_updated_at before update on public.productos
  for each row execute function public.set_updated_at();

-- La categoría debe ser del mismo lugar que el producto.
create or replace function public.productos_validar_categoria()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.categoria_id is not null and not exists (
    select 1 from public.categorias_menu
    where id = new.categoria_id and lugar_id = new.lugar_id
  ) then
    raise exception 'La categoría no pertenece a este lugar';
  end if;
  return new;
end;
$$;

create trigger productos_validar_categoria before insert or update on public.productos
  for each row execute function public.productos_validar_categoria();

create table public.cupones (
  id         uuid primary key default gen_random_uuid(),
  lugar_id   uuid not null references public.lugares (id) on delete cascade,
  codigo     text not null,
  tipo       public.tipo_descuento not null,
  valor      numeric(8,2) not null check (valor > 0),
  activo     boolean not null default true,
  vence_en   timestamptz,
  created_at timestamptz not null default now(),
  check (tipo <> 'porcentaje' or valor <= 100)
);
create unique index cupones_codigo_unico on public.cupones (lugar_id, upper(codigo));

-- ---------------------------------------------------------------------
-- 10. Reseñas y guardados
-- ---------------------------------------------------------------------
create table public.resenas (
  id              uuid primary key default gen_random_uuid(),
  lugar_id        uuid not null references public.lugares (id) on delete cascade,
  autor_id        uuid not null references public.perfiles (id) on delete cascade,
  calificacion    smallint not null check (calificacion between 1 and 5),
  comentario      text check (length(comentario) <= 1000),
  visita_verificada boolean not null default false,
  estado          public.estado_resena not null default 'publicada',
  motivo_moderacion text,
  respuesta_dueno text check (length(respuesta_dueno) <= 600),
  respondida_en   timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (lugar_id, autor_id)
);
create index resenas_lugar_idx  on public.resenas (lugar_id, estado, created_at desc);
create index resenas_autor_idx  on public.resenas (autor_id);
create index resenas_estado_idx on public.resenas (estado);

create trigger resenas_updated_at before update on public.resenas
  for each row execute function public.set_updated_at();

-- Cada rol solo cambia sus columnas:
--   autor -> calificacion, comentario
--   dueño -> respuesta_dueno
--   admin -> estado, motivo_moderacion (y todo lo demás)
create or replace function public.resenas_reglas()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or public.es_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if public.es_dueno_de(new.lugar_id) then
      raise exception 'No puedes reseñar tu propio lugar';
    end if;
    new.autor_id          := auth.uid();
    new.estado            := 'publicada';
    new.visita_verificada := false;
    new.respuesta_dueno   := null;
    new.respondida_en     := null;
    return new;
  end if;

  -- UPDATE
  new.lugar_id          := old.lugar_id;
  new.autor_id          := old.autor_id;
  new.estado            := old.estado;
  new.motivo_moderacion := old.motivo_moderacion;
  new.visita_verificada := old.visita_verificada;

  if auth.uid() = old.autor_id then
    new.respuesta_dueno := old.respuesta_dueno;
    new.respondida_en   := old.respondida_en;
  elsif public.es_dueno_de(old.lugar_id) then
    new.calificacion := old.calificacion;
    new.comentario   := old.comentario;
    if new.respuesta_dueno is distinct from old.respuesta_dueno then
      new.respondida_en := now();
    end if;
  else
    raise exception 'No tienes permiso para editar esta reseña';
  end if;
  return new;
end;
$$;

create trigger resenas_reglas before insert or update on public.resenas
  for each row execute function public.resenas_reglas();

create table public.resena_votos (
  resena_id  uuid not null references public.resenas (id) on delete cascade,
  usuario_id uuid not null references public.perfiles (id) on delete cascade,
  util       boolean not null,           -- 👍 true / 👎 false
  created_at timestamptz not null default now(),
  primary key (resena_id, usuario_id)
);

create table public.guardados (
  usuario_id uuid not null references public.perfiles (id) on delete cascade,
  lugar_id   uuid not null references public.lugares (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (usuario_id, lugar_id)
);
create index guardados_lugar_idx on public.guardados (lugar_id);

-- ---------------------------------------------------------------------
-- 11. Mesas y reservas
-- ---------------------------------------------------------------------
create table public.mesas (
  id         uuid primary key default gen_random_uuid(),
  lugar_id   uuid not null references public.lugares (id) on delete cascade,
  nombre     text not null,                -- "Mesa 4"
  zona       text not null default 'Comedor principal',  -- Comedor principal, Salón privado, Exterior…
  capacidad  smallint not null check (capacidad between 1 and 30),
  estado     public.estado_mesa not null default 'disponible',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (lugar_id, nombre)
);

create trigger mesas_updated_at before update on public.mesas
  for each row execute function public.set_updated_at();

create table public.reservas (
  id             uuid primary key default gen_random_uuid(),
  lugar_id       uuid not null references public.lugares (id) on delete cascade,
  mesa_id        uuid references public.mesas (id) on delete set null,
  cliente_id     uuid references public.perfiles (id) on delete set null,
  nombre_cliente text not null,
  telefono       text,
  personas       smallint not null check (personas between 1 and 30),
  inicia_en      timestamptz not null,
  duracion_min   smallint not null default 90 check (duracion_min between 15 and 480),
  estado         public.estado_reserva not null default 'pendiente',
  notas          text check (length(notas) <= 500),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index reservas_lugar_fecha_idx on public.reservas (lugar_id, inicia_en);
create index reservas_mesa_idx        on public.reservas (mesa_id, inicia_en);
create index reservas_cliente_idx     on public.reservas (cliente_id);

create trigger reservas_updated_at before update on public.reservas
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 12. Pedidos
-- ---------------------------------------------------------------------
create table public.pedidos (
  id                uuid primary key default gen_random_uuid(),
  folio             bigint generated always as identity unique,
  lugar_id          uuid not null references public.lugares (id) on delete cascade,
  cliente_id        uuid references public.perfiles (id) on delete set null,
  tipo              public.tipo_pedido not null,
  estado            public.estado_pedido not null default 'nuevo',
  nombre_cliente    text not null,
  telefono          text,
  direccion_entrega text,
  mesa_id           uuid references public.mesas (id) on delete set null,
  cupon_id          uuid references public.cupones (id) on delete set null,
  subtotal          numeric(10,2) not null check (subtotal >= 0),
  descuento         numeric(10,2) not null default 0 check (descuento >= 0),
  impuesto          numeric(10,2) not null default 0 check (impuesto >= 0),
  total             numeric(10,2) not null check (total >= 0),
  notas             text check (length(notas) <= 500),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  check (tipo <> 'a_domicilio' or coalesce(trim(direccion_entrega), '') <> '')
);
create index pedidos_lugar_idx   on public.pedidos (lugar_id, estado, created_at desc);
create index pedidos_cliente_idx on public.pedidos (cliente_id);

create trigger pedidos_updated_at before update on public.pedidos
  for each row execute function public.set_updated_at();

create table public.pedido_items (
  id              uuid primary key default gen_random_uuid(),
  pedido_id       uuid not null references public.pedidos (id) on delete cascade,
  producto_id     uuid references public.productos (id) on delete set null,
  nombre_producto text not null,            -- copia al momento del pedido
  precio_unitario numeric(8,2) not null check (precio_unitario >= 0),
  cantidad        smallint not null check (cantidad between 1 and 20),
  notas           text check (length(notas) <= 300),   -- "sin curtido, salsa aparte…"
  subtotal        numeric(10,2) generated always as (precio_unitario * cantidad) stored
);
create index pedido_items_pedido_idx   on public.pedido_items (pedido_id);
create index pedido_items_producto_idx on public.pedido_items (producto_id);

-- ---------------------------------------------------------------------
-- 13. Funciones de negocio (RPC)
-- ---------------------------------------------------------------------

-- ¿Está abierto ahora? Respeta el interruptor "Abrir / Cerrar" del dueño.
create or replace function public.esta_abierto(p_lugar uuid, p_momento timestamptz default now())
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_manual boolean;
  v_local  timestamp := p_momento at time zone 'America/El_Salvador';
  v_dia    smallint  := extract(dow from v_local);
  v_hora   time      := v_local::time;
begin
  select apertura_manual into v_manual from public.lugares where id = p_lugar;
  if v_manual is not null then
    return v_manual;
  end if;

  return exists (
    select 1 from public.horarios h
    where h.lugar_id = p_lugar and (
      -- horario normal del día
      (h.dia = v_dia and h.abre < h.cierra and v_hora >= h.abre and v_hora < h.cierra)
      -- horario que cruza medianoche: parte de hoy
      or (h.dia = v_dia and h.abre > h.cierra and v_hora >= h.abre)
      -- horario que cruza medianoche: parte que viene de ayer
      or (h.dia = (v_dia + 6) % 7 and h.abre > h.cierra and v_hora < h.cierra)
    )
  );
end;
$$;

-- Lugares aprobados cerca de un punto (haversine, en km).
create or replace function public.lugares_cercanos(
  p_lat      double precision,
  p_lng      double precision,
  p_radio_km double precision default 5,
  p_limite   int default 20
)
returns table (id uuid, nombre text, slug text, distancia_km double precision)
language sql
stable
security definer
set search_path = ''
as $$
  select l.id, l.nombre, l.slug, d.km
  from public.lugares l
  cross join lateral (
    select 6371 * 2 * asin(sqrt(
      power(sin(radians(l.latitud - p_lat) / 2), 2) +
      cos(radians(p_lat)) * cos(radians(l.latitud)) *
      power(sin(radians(l.longitud - p_lng) / 2), 2)
    )) as km
  ) d
  where l.estado = 'aprobado'
    -- filtro rápido por caja antes del cálculo exacto (1° ≈ 111 km)
    and l.latitud  between p_lat - p_radio_km / 111.0 and p_lat + p_radio_km / 111.0
    and l.longitud between p_lng - p_radio_km / 108.0 and p_lng + p_radio_km / 108.0
    and d.km <= p_radio_km
  order by d.km
  limit least(p_limite, 100);
$$;

-- Crea un pedido calculando precios en el servidor (el cliente no manda montos).
-- p_items: [{"producto_id": "...", "cantidad": 2, "notas": "sin curtido"}, ...]
create or replace function public.crear_pedido(
  p_lugar_id          uuid,
  p_tipo              public.tipo_pedido,
  p_nombre_cliente    text,
  p_items             jsonb,
  p_telefono          text default null,
  p_direccion_entrega text default null,
  p_mesa_id           uuid default null,
  p_codigo_cupon      text default null,
  p_notas             text default null
)
returns public.pedidos
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pedido    public.pedidos;
  v_lugar     public.lugares;
  v_cupon     public.cupones;
  v_item      jsonb;
  v_producto  public.productos;
  v_cantidad  int;
  v_subtotal  numeric(10,2) := 0;
  v_descuento numeric(10,2) := 0;
  v_impuesto  numeric(10,2);
begin
  select * into v_lugar from public.lugares where id = p_lugar_id and estado = 'aprobado';
  if not found then
    raise exception 'El lugar no existe o no está publicado';
  end if;
  if coalesce(trim(p_nombre_cliente), '') = '' then
    raise exception 'Indica el nombre del cliente';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'El pedido no tiene productos';
  end if;
  if jsonb_array_length(p_items) > 50 then
    raise exception 'Demasiados productos en un solo pedido';
  end if;
  if p_mesa_id is not null and not exists (
    select 1 from public.mesas where id = p_mesa_id and lugar_id = p_lugar_id
  ) then
    raise exception 'La mesa no pertenece a este lugar';
  end if;

  insert into public.pedidos (
    lugar_id, cliente_id, tipo, nombre_cliente, telefono, direccion_entrega,
    mesa_id, subtotal, total, notas
  ) values (
    p_lugar_id, auth.uid(), p_tipo, trim(p_nombre_cliente), p_telefono,
    case when p_tipo = 'a_domicilio' then p_direccion_entrega end,
    case when p_tipo = 'en_mesa' then p_mesa_id end, 0, 0, p_notas
  )
  returning * into v_pedido;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_cantidad := (v_item ->> 'cantidad')::int;
    if v_cantidad is null or v_cantidad not between 1 and 20 then
      raise exception 'Cantidad inválida (1 a 20 por producto)';
    end if;

    select * into v_producto from public.productos
    where id = (v_item ->> 'producto_id')::uuid
      and lugar_id = p_lugar_id
      and disponible;
    if not found then
      raise exception 'Un producto no existe o ya no está disponible';
    end if;

    insert into public.pedido_items (pedido_id, producto_id, nombre_producto, precio_unitario, cantidad, notas)
    values (v_pedido.id, v_producto.id, v_producto.nombre, v_producto.precio, v_cantidad,
            nullif(trim(v_item ->> 'notas'), ''));

    v_subtotal := v_subtotal + v_producto.precio * v_cantidad;
  end loop;

  if p_codigo_cupon is not null and trim(p_codigo_cupon) <> '' then
    select * into v_cupon from public.cupones
    where lugar_id = p_lugar_id
      and upper(codigo) = upper(trim(p_codigo_cupon))
      and activo
      and (vence_en is null or vence_en > now());
    if not found then
      raise exception 'El cupón no es válido';
    end if;
    v_descuento := case v_cupon.tipo
      when 'porcentaje' then round(v_subtotal * v_cupon.valor / 100, 2)
      else least(v_cupon.valor, v_subtotal)
    end;
  end if;

  v_impuesto := round((v_subtotal - v_descuento) * v_lugar.impuesto_porcentaje / 100, 2);

  update public.pedidos set
    cupon_id  = v_cupon.id,
    subtotal  = v_subtotal,
    descuento = v_descuento,
    impuesto  = v_impuesto,
    total     = v_subtotal - v_descuento + v_impuesto
  where id = v_pedido.id
  returning * into v_pedido;

  return v_pedido;
end;
$$;

-- Reserva directa desde la página pública o el asistente (RAG).
create or replace function public.crear_reserva(
  p_lugar_id       uuid,
  p_inicia_en      timestamptz,
  p_personas       int,
  p_nombre_cliente text,
  p_telefono       text default null,
  p_notas          text default null
)
returns public.reservas
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reserva public.reservas;
begin
  if not exists (
    select 1 from public.lugares
    where id = p_lugar_id and estado = 'aprobado' and acepta_reservaciones
  ) then
    raise exception 'Este lugar no acepta reservaciones';
  end if;
  if p_inicia_en < now() then
    raise exception 'La fecha de la reserva ya pasó';
  end if;
  if coalesce(trim(p_nombre_cliente), '') = '' then
    raise exception 'Indica a nombre de quién es la reserva';
  end if;

  insert into public.reservas (lugar_id, cliente_id, nombre_cliente, telefono, personas, inicia_en, notas)
  values (p_lugar_id, auth.uid(), trim(p_nombre_cliente), p_telefono, p_personas, p_inicia_en, p_notas)
  returning * into v_reserva;

  return v_reserva;
end;
$$;

-- ---------------------------------------------------------------------
-- 14. Vista pública (directorio, mapa y asistente RAG)
--     Permite preguntas como "¿qué pupuserías de San Salvador tienen parqueo?"
-- ---------------------------------------------------------------------
create or replace view public.v_lugares_publicos
with (security_invoker = true)
as
select
  l.id,
  l.slug,
  l.nombre,
  l.tipos,
  l.descripcion,
  l.logo_path,
  dep.nombre as departamento,
  dis.nombre as distrito,
  l.direccion,
  l.referencia,
  l.latitud,
  l.longitud,
  l.contacto_whatsapp,
  l.pet_friendly,
  l.family_friendly,
  l.opciones_veganas,
  l.vende_alcohol,
  l.tiene_parqueo,
  l.accesible_silla_ruedas,
  l.acepta_reservaciones,
  l.tiene_delivery,
  l.tipos_masa,
  l.tiempos_comida,
  coalesce((
    select array_agg(pd.plataforma order by pd.plataforma)
    from public.lugar_plataformas_delivery pd where pd.lugar_id = l.id
  ), '{}') as plataformas_delivery,
  public.esta_abierto(l.id) as abierto_ahora,
  r.calificacion_promedio,
  coalesce(r.total_resenas, 0) as total_resenas,
  (select f.storage_path from public.fotos_lugar f
    where f.lugar_id = l.id order by f.es_portada desc, f.orden limit 1) as foto_portada
from public.lugares l
join public.departamentos dep on dep.id = l.departamento_id
left join public.distritos dis on dis.id = l.distrito_id
left join lateral (
  select round(avg(calificacion)::numeric, 1) as calificacion_promedio,
         count(*) as total_resenas
  from public.resenas re
  where re.lugar_id = l.id and re.estado = 'publicada'
) r on true
where l.estado = 'aprobado';

-- ---------------------------------------------------------------------
-- 15. Row Level Security
-- ---------------------------------------------------------------------
alter table public.perfiles                   enable row level security;
alter table public.configuracion_app          enable row level security;
alter table public.departamentos              enable row level security;
alter table public.distritos                  enable row level security;
alter table public.catalogo_marcas_bebida     enable row level security;
alter table public.catalogo_alimentos         enable row level security;
alter table public.lugares                    enable row level security;
alter table public.lugar_plataformas_delivery enable row level security;
alter table public.horarios                   enable row level security;
alter table public.fotos_lugar                enable row level security;
alter table public.lugar_bebidas              enable row level security;
alter table public.lugar_marcas_bebida        enable row level security;
alter table public.lugar_alimentos            enable row level security;
alter table public.categorias_menu            enable row level security;
alter table public.productos                  enable row level security;
alter table public.cupones                    enable row level security;
alter table public.resenas                    enable row level security;
alter table public.resena_votos               enable row level security;
alter table public.guardados                  enable row level security;
alter table public.mesas                      enable row level security;
alter table public.reservas                   enable row level security;
alter table public.pedidos                    enable row level security;
alter table public.pedido_items               enable row level security;

-- Perfiles: nombre y avatar son públicos (autores de reseñas).
create policy "perfiles: lectura pública" on public.perfiles
  for select using (true);
create policy "perfiles: el usuario edita el suyo" on public.perfiles
  for update to authenticated
  using (id = auth.uid() or public.es_admin())
  with check (id = auth.uid() or public.es_admin());

-- Configuración
create policy "configuracion: lectura pública" on public.configuracion_app
  for select using (true);
create policy "configuracion: solo admin edita" on public.configuracion_app
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

-- Geografía (solo lectura; se carga con migraciones)
create policy "departamentos: lectura pública" on public.departamentos for select using (true);
create policy "distritos: lectura pública"     on public.distritos     for select using (true);

-- Catálogos
create policy "marcas: lectura" on public.catalogo_marcas_bebida
  for select using (activo or public.es_admin());
create policy "marcas: admin gestiona" on public.catalogo_marcas_bebida
  for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "alimentos: lectura" on public.catalogo_alimentos
  for select using (activo or public.es_admin());
create policy "alimentos: admin gestiona" on public.catalogo_alimentos
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- Lugares
create policy "lugares: lectura" on public.lugares
  for select using (estado = 'aprobado' or dueno_id = auth.uid() or public.es_admin());
create policy "lugares: registrar" on public.lugares
  for insert to authenticated with check (dueno_id = auth.uid() or public.es_admin());
create policy "lugares: dueño o admin edita" on public.lugares
  for update to authenticated
  using (dueno_id = auth.uid() or public.es_admin())
  with check (dueno_id = auth.uid() or public.es_admin());
create policy "lugares: dueño o admin elimina" on public.lugares
  for delete to authenticated using (dueno_id = auth.uid() or public.es_admin());

-- Tablas hijas de un lugar: lectura pública si está aprobado; escritura del dueño o admin.
do $$
declare
  t text;
begin
  foreach t in array array[
    'lugar_plataformas_delivery', 'horarios', 'fotos_lugar', 'lugar_bebidas',
    'lugar_marcas_bebida', 'lugar_alimentos', 'categorias_menu'
  ] loop
    execute format(
      'create policy "%1$s: lectura" on public.%1$I for select
         using (public.lugar_es_publico(lugar_id) or public.es_dueno_de(lugar_id) or public.es_admin())', t);
    execute format(
      'create policy "%1$s: dueño o admin gestiona" on public.%1$I for all to authenticated
         using (public.es_dueno_de(lugar_id) or public.es_admin())
         with check (public.es_dueno_de(lugar_id) or public.es_admin())', t);
  end loop;
end;
$$;

-- Productos: el público solo ve los disponibles.
create policy "productos: lectura" on public.productos
  for select using (
    (disponible and public.lugar_es_publico(lugar_id))
    or public.es_dueno_de(lugar_id) or public.es_admin()
  );
create policy "productos: dueño o admin gestiona" on public.productos
  for all to authenticated
  using (public.es_dueno_de(lugar_id) or public.es_admin())
  with check (public.es_dueno_de(lugar_id) or public.es_admin());

-- Cupones: privados (se validan dentro de crear_pedido).
create policy "cupones: dueño o admin" on public.cupones
  for all to authenticated
  using (public.es_dueno_de(lugar_id) or public.es_admin())
  with check (public.es_dueno_de(lugar_id) or public.es_admin());

-- Reseñas
create policy "resenas: lectura" on public.resenas
  for select using (
    (estado = 'publicada' and public.lugar_es_publico(lugar_id))
    or autor_id = auth.uid() or public.es_dueno_de(lugar_id) or public.es_admin()
  );
create policy "resenas: crear con cuenta" on public.resenas
  for insert to authenticated
  with check (autor_id = auth.uid() and public.lugar_es_publico(lugar_id));
create policy "resenas: autor, dueño o admin edita" on public.resenas
  for update to authenticated
  using (autor_id = auth.uid() or public.es_dueno_de(lugar_id) or public.es_admin());
create policy "resenas: autor o admin elimina" on public.resenas
  for delete to authenticated using (autor_id = auth.uid() or public.es_admin());

create policy "votos: lectura pública" on public.resena_votos for select using (true);
create policy "votos: el usuario gestiona los suyos" on public.resena_votos
  for all to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

-- Guardados
create policy "guardados: solo los míos" on public.guardados
  for all to authenticated using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

-- Mesas
create policy "mesas: dueño o admin" on public.mesas
  for all to authenticated
  using (public.es_dueno_de(lugar_id) or public.es_admin())
  with check (public.es_dueno_de(lugar_id) or public.es_admin());

-- Reservas: el cliente ve las suyas; el público crea con crear_reserva().
create policy "reservas: lectura" on public.reservas
  for select to authenticated
  using (cliente_id = auth.uid() or public.es_dueno_de(lugar_id) or public.es_admin());
create policy "reservas: dueño o admin gestiona" on public.reservas
  for all to authenticated
  using (public.es_dueno_de(lugar_id) or public.es_admin())
  with check (public.es_dueno_de(lugar_id) or public.es_admin());

-- Pedidos: se crean solo con crear_pedido(); el dueño cambia el estado.
create policy "pedidos: lectura" on public.pedidos
  for select to authenticated
  using (cliente_id = auth.uid() or public.es_dueno_de(lugar_id) or public.es_admin());
create policy "pedidos: dueño o admin actualiza" on public.pedidos
  for update to authenticated
  using (public.es_dueno_de(lugar_id) or public.es_admin())
  with check (public.es_dueno_de(lugar_id) or public.es_admin());

create policy "pedido_items: lectura" on public.pedido_items
  for select to authenticated
  using (exists (
    select 1 from public.pedidos p
    where p.id = pedido_id
      and (p.cliente_id = auth.uid() or public.es_dueno_de(p.lugar_id) or public.es_admin())
  ));

-- Funciones internas: no exponerlas como RPC.
revoke execute on function public.handle_new_user()             from public, anon, authenticated;
revoke execute on function public.lugares_reglas()              from public, anon, authenticated;
revoke execute on function public.lugares_promover_dueno()      from public, anon, authenticated;
revoke execute on function public.resenas_reglas()              from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 16. Storage
--     lugares   : fotos y logo      -> lugares/<lugar_id>/...
--     productos : fotos del menú    -> productos/<lugar_id>/...
--     catalogo  : imágenes del admin -> catalogo/...
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('lugares', 'lugares', true),
       ('productos', 'productos', true),
       ('catalogo', 'catalogo', true)
on conflict (id) do nothing;

create or replace function public.storage_lugar_id(p_name text)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when split_part(p_name, '/', 1) ~ '^[0-9a-fA-F-]{36}$'
    then split_part(p_name, '/', 1)::uuid
  end;
$$;

create policy "storage: dueño sube a su carpeta" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('lugares', 'productos')
    and (public.es_dueno_de(public.storage_lugar_id(name)) or public.es_admin())
  );
create policy "storage: dueño actualiza su carpeta" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('lugares', 'productos')
    and (public.es_dueno_de(public.storage_lugar_id(name)) or public.es_admin())
  );
create policy "storage: dueño borra de su carpeta" on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('lugares', 'productos')
    and (public.es_dueno_de(public.storage_lugar_id(name)) or public.es_admin())
  );
create policy "storage: admin gestiona catálogo" on storage.objects
  for all to authenticated
  using (bucket_id = 'catalogo' and public.es_admin())
  with check (bucket_id = 'catalogo' and public.es_admin());
