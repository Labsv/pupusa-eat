-- =====================================================================
-- pupusa.eat · Datos de prueba
-- Ejecutar con el rol postgres (SQL Editor o `supabase db reset`).
-- Los usuarios son ficticios (@example.com) y no pueden iniciar sesión.
-- Todos los IDs de prueba empiezan con "de0000..." para poder borrarlos:
--   ver el bloque "Limpiar" al final.
-- =====================================================================

do $$
declare
  -- usuarios
  u_maria   uuid := 'de000000-0000-4000-8000-000000000001'; -- dueña La Esquinita
  u_tere    uuid := 'de000000-0000-4000-8000-000000000002'; -- dueña Comedor Doña Tere
  u_carlos  uuid := 'de000000-0000-4000-8000-000000000003'; -- dueño Los Planes
  u_rosa    uuid := 'de000000-0000-4000-8000-000000000004'; -- dueña Olocuilta
  u_jose    uuid := 'de000000-0000-4000-8000-000000000005'; -- registro pendiente
  u_marta   uuid := 'de000000-0000-4000-8000-000000000006'; -- registro rechazado
  u_andrea  uuid := 'de000000-0000-4000-8000-000000000011'; -- clientes
  u_luis    uuid := 'de000000-0000-4000-8000-000000000012';
  u_karen   uuid := 'de000000-0000-4000-8000-000000000013';
  u_mlopez  uuid := 'de000000-0000-4000-8000-000000000014';
  u_ana     uuid := 'de000000-0000-4000-8000-000000000099'; -- admin demo

  -- lugares
  l_esq     uuid := 'de000000-0000-4000-8000-000000000101';
  l_tere    uuid := 'de000000-0000-4000-8000-000000000102';
  l_planes  uuid := 'de000000-0000-4000-8000-000000000103';
  l_oloc    uuid := 'de000000-0000-4000-8000-000000000104';
  l_comal   uuid := 'de000000-0000-4000-8000-000000000105';
  l_bend    uuid := 'de000000-0000-4000-8000-000000000106';

  d_ss smallint; d_ll smallint; d_lp smallint;
  ds_ss smallint; ds_panchi smallint; ds_tecla smallint; ds_oloc smallint; ds_soya smallint;
  c_maiz uuid; c_arroz uuid; c_beb uuid; c_post uuid;
  a_pupusas uuid;
  hoy date := (now() at time zone 'America/El_Salvador')::date;
  v_row record;
  v_ped public.pedidos;
begin
  -- -------------------------------------------------------------------
  -- Usuarios (el trigger on_auth_user_created crea los perfiles)
  -- -------------------------------------------------------------------
  -- Los tokens van como '' (no NULL) para que el panel de Auth pueda listarlos.
  insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                          confirmation_token, recovery_token, email_change_token_new, email_change)
  select x.id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         x.email, now(), '{"provider":"email","providers":["email"]}'::jsonb,
         jsonb_build_object('nombre_completo', x.nombre), now(), now(), '', '', '', ''
  from (values
    (u_maria,  'maria.jose@example.com',  'María José Hernández'),
    (u_tere,   'tere.martinez@example.com','Teresa Martínez'),
    (u_carlos, 'carlos.rivera@example.com','Carlos Rivera'),
    (u_rosa,   'rosa.mejia@example.com',   'Rosa Mejía'),
    (u_jose,   'jose.alvarado@example.com','José Alvarado'),
    (u_marta,  'marta.flores@example.com', 'Marta Flores'),
    (u_andrea, 'andrea.castillo@example.com','Andrea Castillo'),
    (u_luis,   'luis.portillo@example.com','Luis Portillo'),
    (u_karen,  'karen.molina@example.com', 'Karen Molina'),
    (u_mlopez, 'maria.lopez@example.com',  'María López'),
    (u_ana,    'ana.lopez@example.com',    'Ana López')
  ) as x(id, email, nombre)
  on conflict (id) do nothing;

  update public.perfiles set rol = 'dueno' where id in (u_maria, u_tere, u_carlos, u_rosa);
  update public.perfiles set rol = 'admin' where id = u_ana;

  -- -------------------------------------------------------------------
  -- Geografía: distritos usados en los datos de prueba
  -- -------------------------------------------------------------------
  select id into d_ss from public.departamentos where nombre = 'San Salvador';
  select id into d_ll from public.departamentos where nombre = 'La Libertad';
  select id into d_lp from public.departamentos where nombre = 'La Paz';

  insert into public.distritos (departamento_id, municipio, nombre) values
    (d_ss, 'San Salvador Centro', 'San Salvador'),
    (d_ss, 'San Salvador Sur',    'Panchimalco'),
    (d_ss, 'San Salvador Este',   'Soyapango'),
    (d_ll, 'La Libertad Sur',     'Santa Tecla'),
    (d_lp, 'La Paz Oeste',        'Olocuilta')
  on conflict (departamento_id, nombre) do nothing;

  select id into ds_ss     from public.distritos where nombre = 'San Salvador' and departamento_id = d_ss;
  select id into ds_panchi from public.distritos where nombre = 'Panchimalco';
  select id into ds_soya   from public.distritos where nombre = 'Soyapango';
  select id into ds_tecla  from public.distritos where nombre = 'Santa Tecla';
  select id into ds_oloc   from public.distritos where nombre = 'Olocuilta';

  -- -------------------------------------------------------------------
  -- Catálogos
  -- -------------------------------------------------------------------
  insert into public.catalogo_marcas_bebida (nombre, tipo) values
    ('Coca-Cola', 'gaseosa'), ('Kolashampan', 'gaseosa'), ('Pepsi', 'gaseosa'),
    ('Tropical', 'gaseosa'), ('Salutaris', 'gaseosa'),
    ('Pilsener', 'cerveza'), ('Golden Light', 'cerveza'), ('Suprema', 'cerveza'), ('Regia', 'cerveza')
  on conflict (nombre) do nothing;

  insert into public.catalogo_alimentos (nombre, descripcion, permite_vegano, permite_no_vegano) values
    ('Pupusas',   'Tortilla gruesa de maíz o arroz rellena de queso, frijol, chicharrón, loroco u otros ingredientes.', true, true),
    ('Pizzas',    'Masa horneada con salsa de tomate y coberturas al gusto.', true, true),
    ('Ensaladas', 'Mezcla de vegetales frescos con aderezo; puede llevar pollo o queso.', true, true),
    ('Postres',   'Dulces típicos y repostería.', false, true),
    ('Sopas',     'Caldos y sopas del día: de res, de gallina, de frijoles o de vegetales.', true, true),
    ('Carnes',    'Carne asada, pollo encebollado, costilla y otros platos a la plancha.', false, true),
    ('Mariscos',  'Cócteles, sopa de mariscos, pescado frito y camarones empanizados.', false, true),
    ('Arroces',   'Arroz frito, con vegetales o con pollo.', true, true),
    ('Quesadilla salvadoreña', 'Pan dulce de queso y arroz.', false, true),
    ('Empanadas de plátano',   'Plátano relleno de leche poleada o frijol.', true, true),
    ('Ayote en miel',          'Ayote cocido en dulce de panela.', true, false),
    ('Nuégados de yuca',       'Buñuelos de yuca bañados en miel de panela.', true, false)
  on conflict (nombre) do nothing;
  select id into a_pupusas from public.catalogo_alimentos where nombre = 'Pupusas';

  -- -------------------------------------------------------------------
  -- Lugares
  -- -------------------------------------------------------------------
  insert into public.lugares (
    id, dueno_id, nombre, tipos, descripcion, departamento_id, distrito_id, direccion, referencia,
    latitud, longitud, contacto_whatsapp, contacto_email,
    pet_friendly, family_friendly, opciones_veganas, vende_alcohol, tiene_parqueo,
    accesible_silla_ruedas, acepta_reservaciones, tiene_delivery, tipos_masa, tiempos_comida,
    impuesto_porcentaje, estado, motivo_rechazo, revisado_por, revisado_en, created_at
  ) values
  (l_esq, u_maria, 'Pupusería La Esquinita', '{pupuseria}',
   'Pupusas hechas a mano en comal de barro desde 2009. Revueltas, loroco con queso y las de arroz con chicharrón son las favoritas de la colonia. Curtido y salsa de la casa.',
   d_ss, ds_ss, 'Calle La Reforma #145, Col. Escalón', 'Frente al parque, portón verde',
   13.7035, -89.2420, '+503 7012 3456', 'laesquinita@example.com',
   true, true, true, false, true, true, true, true, '{maiz,arroz}', '{}',
   5, 'aprobado', null, u_ana, now() - interval '20 days', now() - interval '21 days'),
  (l_tere, u_tere, 'Comedor Doña Tere', '{comedor}',
   'Comida casera a la vista: desayunos típicos, sopas de los jueves y almuerzo del día con refresco natural.',
   d_ss, ds_ss, '7a Av. Norte #312, Barrio San Miguelito', 'A media cuadra del mercado',
   13.7068, -89.1952, '+503 7123 4567', null,
   false, true, true, false, false, true, false, false, '{}', '{desayuno,almuerzo}',
   0, 'aprobado', null, u_ana, now() - interval '15 days', now() - interval '16 days'),
  (l_planes, u_carlos, 'Pupusería Los Planes', '{pupuseria,comedor}',
   'Pupusas con vista a la ciudad en Los Planes de Renderos. Ideal para ir en familia el fin de semana.',
   d_ss, ds_panchi, 'Carretera a Los Planes de Renderos km 11', 'Junto al mirador',
   13.6435, -89.1810, '+503 7234 5678', null,
   true, true, false, true, true, false, true, false, '{maiz}', '{cena}',
   0, 'aprobado', null, u_ana, now() - interval '10 days', now() - interval '12 days'),
  (l_oloc, u_rosa, 'Pupusas de Arroz Doña Rosa', '{pupuseria}',
   'Las clásicas pupusas de arroz de Olocuilta, a la orilla de la carretera al aeropuerto.',
   d_lp, ds_oloc, 'Carretera al Aeropuerto, Olocuilta', 'Kiosco 14 del pupusódromo',
   13.5700, -89.1170, '+503 7345 6789', null,
   false, true, true, false, true, false, false, true, '{arroz}', '{}',
   0, 'aprobado', null, u_ana, now() - interval '5 days', now() - interval '6 days'),
  (l_comal, u_jose, 'Pupusas El Comalito', '{pupuseria}',
   'Puesto familiar frente al Paseo El Carmen.',
   d_ll, ds_tecla, 'Paseo El Carmen, Santa Tecla', 'Frente a la iglesia El Carmen',
   13.6730, -89.2890, '+503 7456 7890', null,
   false, true, false, false, false, false, false, false, '{maiz}', '{}',
   0, 'pendiente', null, null, null, now() - interval '1 day'),
  (l_bend, u_marta, 'Comedor La Bendición', '{comedor}',
   'Almuerzos ejecutivos.',
   d_ss, ds_soya, 'Bulevar del Ejército, Soyapango', null,
   13.7100, -89.1400, null, null,
   false, false, false, false, false, false, false, false, '{}', '{almuerzo}',
   0, 'rechazado', 'Las fotos no muestran el local ni la ubicación coincide con el mapa. Sube fotos de la fachada y revisa el pin.',
   u_ana, now() - interval '2 days', now() - interval '3 days')
  on conflict (id) do nothing;

  -- Horarios
  insert into public.horarios (lugar_id, dia, abre, cierra)
  select l_esq, d, time '16:00', time '22:00' from generate_series(0, 6) d
  union all select l_tere, d, '06:30', '15:00' from generate_series(1, 6) d
  union all select l_planes, d, '15:00', '23:30' from generate_series(2, 6) d
  union all select l_planes, 0, '07:00', '23:30'
  union all select l_oloc, d, '06:00', '22:00' from generate_series(0, 6) d
  union all select l_comal, d, '17:00', '21:30' from generate_series(1, 6) d
  on conflict do nothing;

  -- Delivery
  insert into public.lugar_plataformas_delivery (lugar_id, plataforma, detalle) values
    (l_esq, 'propio', 'WhatsApp +503 7012 3456'), (l_esq, 'pedidos_ya', null),
    (l_oloc, 'uber_eats', null)
  on conflict do nothing;

  -- Bebidas
  insert into public.lugar_bebidas (lugar_id, tipo, opciones) values
    (l_esq, 'horchata', '{}'), (l_esq, 'gaseosa', '{}'), (l_esq, 'cafe', '{Americano}'),
    (l_tere, 'cafe', '{Americano,"De olla"}'), (l_tere, 'chocolate', '{}'), (l_tere, 'licuado', '{}'),
    (l_planes, 'cerveza', '{}'), (l_planes, 'gaseosa', '{}'), (l_planes, 'cafe', '{Americano,"De especialidad",Helado}'),
    (l_oloc, 'horchata', '{}'), (l_oloc, 'gaseosa', '{}')
  on conflict do nothing;

  insert into public.lugar_marcas_bebida (lugar_id, marca_id)
  select x.l, m.id from (values
    (l_esq, 'Coca-Cola'), (l_esq, 'Kolashampan'), (l_esq, 'Salutaris'),
    (l_planes, 'Pilsener'), (l_planes, 'Golden Light'), (l_planes, 'Coca-Cola'),
    (l_oloc, 'Tropical'), (l_oloc, 'Kolashampan')
  ) x(l, marca) join public.catalogo_marcas_bebida m on m.nombre = x.marca
  on conflict do nothing;

  insert into public.lugar_alimentos (lugar_id, alimento_id)
  select x.l, a.id from (values
    (l_esq, 'Pupusas'), (l_esq, 'Postres'), (l_esq, 'Quesadilla salvadoreña'), (l_esq, 'Empanadas de plátano'),
    (l_tere, 'Sopas'), (l_tere, 'Carnes'), (l_tere, 'Arroces'), (l_tere, 'Postres'), (l_tere, 'Ayote en miel'),
    (l_planes, 'Pupusas'), (l_planes, 'Carnes'), (l_planes, 'Nuégados de yuca'),
    (l_oloc, 'Pupusas')
  ) x(l, nombre) join public.catalogo_alimentos a on a.nombre = x.nombre
  on conflict do nothing;

  -- -------------------------------------------------------------------
  -- Menú
  -- -------------------------------------------------------------------
  insert into public.categorias_menu (lugar_id, nombre, orden) values
    (l_esq, 'Pupusas de maíz', 1), (l_esq, 'Pupusas de arroz', 2), (l_esq, 'Bebidas', 3), (l_esq, 'Postres', 4),
    (l_tere, 'Desayunos', 1), (l_tere, 'Almuerzos', 2), (l_tere, 'Sopas', 3), (l_tere, 'Bebidas', 4),
    (l_planes, 'Pupusas', 1), (l_planes, 'Bebidas', 2),
    (l_oloc, 'Pupusas de arroz', 1), (l_oloc, 'Bebidas', 2)
  on conflict do nothing;

  insert into public.productos (lugar_id, categoria_id, alimento_id, nombre, descripcion, precio, dieta, disponible, orden)
  select x.l, c.id, case when x.cat ilike 'pupusa%' then a_pupusas end,
         x.nombre, x.descr, x.precio, x.dieta::public.dieta, x.disp, x.ord
  from (values
    (l_esq, 'Pupusas de maíz',  'Pupusa revuelta · maíz',             'Chicharrón, frijol y queso', 1.00, 'no_vegetariano', true, 1),
    (l_esq, 'Pupusas de maíz',  'Pupusa de queso · maíz',             'Quesillo y queso duro',      0.75, 'vegetariano',    true, 2),
    (l_esq, 'Pupusas de maíz',  'Pupusa de frijol con queso · maíz',  'Frijol molido y quesillo',   0.85, 'vegetariano',    true, 3),
    (l_esq, 'Pupusas de maíz',  'Pupusa de mora con queso · maíz',    'Hojas de mora y quesillo',   1.00, 'vegetariano',    true, 4),
    (l_esq, 'Pupusas de arroz', 'Pupusa revuelta · arroz',            'Masa de arroz',              1.10, 'no_vegetariano', true, 5),
    (l_esq, 'Pupusas de arroz', 'Pupusa de queso · arroz',            'Masa de arroz',              0.85, 'vegetariano',    true, 6),
    (l_esq, 'Pupusas de arroz', 'Pupusa de frijol con queso · arroz', 'Masa de arroz',              0.95, 'vegetariano',    true, 7),
    (l_esq, 'Pupusas de arroz', 'Pupusa de mora con queso · arroz',   'Masa de arroz',              1.10, 'vegetariano',    true, 8),
    (l_esq, 'Bebidas',          'Horchata',                           'Vaso de 16 oz',              1.00, 'vegetariano',    false, 9),
    (l_esq, 'Postres',          'Quesadilla salvadoreña',             'Porción',                    1.25, 'huevo',          false, 10),
    (l_tere, 'Desayunos', 'Desayuno típico', 'Huevos al gusto, frijoles, plátano, crema y tortillas', 3.50, 'huevo', true, 1),
    (l_tere, 'Almuerzos', 'Pollo encebollado', 'Con arroz, ensalada y tortillas', 4.25, 'no_vegetariano', true, 2),
    (l_tere, 'Almuerzos', 'Arroz con pollo', 'Plato del día de los martes', 3.75, 'no_vegetariano', true, 3),
    (l_tere, 'Sopas', 'Sopa de res', 'Los jueves; con verduras y tortillas', 4.00, 'no_vegetariano', true, 4),
    (l_tere, 'Sopas', 'Sopa de frijoles con huevo', 'Con queso fresco', 2.75, 'huevo', true, 5),
    (l_tere, 'Bebidas', 'Refresco de ensalada', 'Vaso', 0.75, 'vegetariano', true, 6),
    (l_planes, 'Pupusas', 'Pupusa de loroco con queso', null, 1.00, 'vegetariano', true, 1),
    (l_planes, 'Pupusas', 'Pupusa de chicharrón', null, 1.00, 'no_vegetariano', true, 2),
    (l_planes, 'Pupusas', 'Pupusa de ayote con queso', null, 1.00, 'vegetariano', true, 3),
    (l_planes, 'Bebidas', 'Cerveza Pilsener', 'Botella 355 ml', 2.00, 'vegetariano', true, 4),
    (l_planes, 'Bebidas', 'Café de olla', null, 1.00, 'vegetariano', true, 5),
    (l_oloc, 'Pupusas de arroz', 'Pupusa de arroz revuelta', null, 0.90, 'no_vegetariano', true, 1),
    (l_oloc, 'Pupusas de arroz', 'Pupusa de arroz con queso', null, 0.75, 'vegetariano', true, 2),
    (l_oloc, 'Pupusas de arroz', 'Pupusa de arroz con camarón', 'Temporada', 1.50, 'no_vegetariano', true, 3),
    (l_oloc, 'Bebidas', 'Horchata', null, 0.75, 'vegetariano', true, 4)
  ) x(l, cat, nombre, descr, precio, dieta, disp, ord)
  join public.categorias_menu c on c.lugar_id = x.l and c.nombre = x.cat
  where not exists (select 1 from public.productos p where p.lugar_id = x.l and p.nombre = x.nombre);

  insert into public.cupones (lugar_id, codigo, tipo, valor, vence_en) values
    (l_esq, 'PUPUSA10', 'porcentaje', 10, now() + interval '60 days'),
    (l_esq, 'BIENVENIDA', 'monto', 1.00, null)
  on conflict do nothing;

  -- -------------------------------------------------------------------
  -- Mesas y reservas (La Esquinita y Los Planes)
  -- -------------------------------------------------------------------
  insert into public.mesas (lugar_id, nombre, zona, capacidad, estado) values
    (l_esq, 'Mesa 1', 'Comedor principal', 4, 'disponible'),
    (l_esq, 'Mesa 2', 'Comedor principal', 4, 'ocupada'),
    (l_esq, 'Mesa 3', 'Comedor principal', 2, 'disponible'),
    (l_esq, 'Mesa 4', 'Comedor principal', 6, 'reservada'),
    (l_esq, 'Mesa 5', 'Salón privado', 10, 'disponible'),
    (l_esq, 'Mesa 6', 'Exterior', 4, 'limpiando'),
    (l_esq, 'Mesa 7', 'Exterior', 2, 'disponible'),
    (l_planes, 'Terraza 1', 'Exterior', 6, 'disponible'),
    (l_planes, 'Terraza 2', 'Exterior', 8, 'reservada'),
    (l_planes, 'Mesa 1', 'Comedor principal', 4, 'disponible')
  on conflict do nothing;

  insert into public.reservas (lugar_id, mesa_id, cliente_id, nombre_cliente, telefono, personas, inicia_en, duracion_min, estado, notas)
  select x.l, m.id, x.cli, x.nom, x.tel, x.pers,
         ((hoy + x.dias) + x.hora) at time zone 'America/El_Salvador', x.dur, x.est::public.estado_reserva, x.notas
  from (values
    (l_esq, 'Mesa 4', u_andrea, 'Familia Castillo', '+503 7555 1010', 6, 0, time '19:00', 90, 'confirmada', 'Cumpleaños, traen pastel'),
    (l_esq, 'Mesa 5', null::uuid, 'Grupo de la oficina', '+503 7555 2020', 9, 1, time '18:30', 120, 'pendiente', null),
    (l_esq, 'Mesa 1', u_luis, 'Luis Portillo', '+503 7555 3030', 2, 2, time '20:00', 60, 'confirmada', 'Mesa lejos de la puerta'),
    (l_esq, null, u_karen, 'Karen Molina', '+503 7555 4040', 4, -1, time '19:30', 90, 'completada', null),
    (l_planes, 'Terraza 2', u_mlopez, 'Familia López', '+503 7555 5050', 8, 0, time '17:00', 120, 'confirmada', 'Silla para bebé')
  ) x(l, mesa, cli, nom, tel, pers, dias, hora, dur, est, notas)
  left join public.mesas m on m.lugar_id = x.l and m.nombre = x.mesa
  where not exists (select 1 from public.reservas r where r.lugar_id = x.l and r.nombre_cliente = x.nom);

  -- -------------------------------------------------------------------
  -- Reseñas
  -- -------------------------------------------------------------------
  insert into public.resenas (lugar_id, autor_id, calificacion, comentario, visita_verificada, estado, respuesta_dueno, respondida_en, created_at)
  values
    (l_esq, u_andrea, 5, 'Las revueltas con loroco riquísimas, el curtido bien preparado y la salsa no muy aguada. ¡Volveré!', true, 'publicada', null, null, now() - interval '1 day'),
    (l_esq, u_luis, 4, 'Buen sabor y rápido. Solo que el parqueo se llena los sábados por la noche.', true, 'publicada',
     '¡Gracias, Luis! Ya estamos habilitando más espacio para los fines de semana.', now() - interval '2 days', now() - interval '3 days'),
    (l_esq, u_karen, 5, 'Las de arroz con chicharrón son las mejores de la colonia. Atención súper amable.', true, 'publicada', null, null, now() - interval '5 days'),
    (l_esq, u_mlopez, 3, 'Buenas pupusas pero tardaron 40 minutos un domingo.', false, 'en_revision', null, null, now() - interval '6 hours'),
    (l_tere, u_andrea, 5, 'La sopa de res de los jueves es como la de mi abuela.', true, 'publicada', null, null, now() - interval '4 days'),
    (l_tere, u_karen, 4, 'Buen almuerzo y precio justo. Se llena a mediodía.', false, 'publicada', null, null, now() - interval '8 days'),
    (l_planes, u_luis, 5, 'La vista de noche es increíble y las de loroco bien cargadas.', true, 'publicada', null, null, now() - interval '2 days'),
    (l_planes, u_mlopez, 2, 'Mensaje con enlaces de publicidad.', false, 'oculta', null, null, now() - interval '9 days'),
    (l_oloc, u_karen, 5, 'Las de arroz con camarón valen el viaje.', true, 'publicada', null, null, now() - interval '1 day')
  on conflict (lugar_id, autor_id) do nothing;
  update public.resenas set motivo_moderacion = 'Spam / publicidad'
  where lugar_id = l_planes and autor_id = u_mlopez;

  insert into public.resena_votos (resena_id, usuario_id, util)
  select r.id, v.u, v.util
  from public.resenas r
  join (values (u_andrea, u_luis, true), (u_andrea, u_karen, true), (u_luis, u_andrea, true),
               (u_luis, u_karen, false), (u_karen, u_mlopez, true)) v(autor, u, util)
    on r.autor_id = v.autor and r.lugar_id = l_esq
  on conflict do nothing;

  insert into public.guardados (usuario_id, lugar_id) values
    (u_mlopez, l_esq), (u_mlopez, l_tere), (u_mlopez, l_planes), (u_andrea, l_esq)
  on conflict do nothing;

  -- -------------------------------------------------------------------
  -- Pedidos (con crear_pedido para que los montos salgan del servidor)
  -- -------------------------------------------------------------------
  if not exists (select 1 from public.pedidos where lugar_id = l_esq) then
    for v_row in
      select * from (values
        ('a_domicilio'::public.tipo_pedido, 'Andrea Castillo', '+503 7555 1010', 'Col. Escalón, Pasaje 3 #12', null::text,
         '[["Pupusa revuelta · maíz",3,"sin curtido"],["Pupusa de queso · maíz",2,null]]', 'PUPUSA10', 'nuevo'::public.estado_pedido, 5),
        ('para_llevar', 'Luis Portillo', '+503 7555 3030', null, null,
         '[["Pupusa revuelta · arroz",4,null],["Pupusa de frijol con queso · arroz",2,"bien doraditas"]]', null, 'en_preparacion', 18),
        ('en_mesa', 'Mesa 2', null, null, 'Mesa 2',
         '[["Pupusa de mora con queso · maíz",3,null],["Pupusa revuelta · maíz",3,null],["Pupusa de queso · arroz",2,null]]', null, 'en_preparacion', 25),
        ('para_llevar', 'Karen Molina', '+503 7555 4040', null, null,
         '[["Pupusa de queso · maíz",6,"salsa aparte"]]', 'BIENVENIDA', 'listo', 40),
        ('a_domicilio', 'Familia Rivas', '+503 7555 6060', 'Col. San Benito, Calle La Mascota #210', null,
         '[["Pupusa revuelta · maíz",10,null],["Pupusa de frijol con queso · maíz",5,null]]', null, 'en_camino', 55),
        ('en_mesa', 'Mesa 1', null, null, 'Mesa 1',
         '[["Pupusa revuelta · arroz",2,null]]', null, 'entregado', 120),
        ('para_llevar', 'Pedro Gómez', '+503 7555 7070', null, null,
         '[["Pupusa de queso · arroz",3,null]]', null, 'cancelado', 180)
      ) t(tipo, nombre, tel, dir, mesa, items, cupon, estado, minutos)
    loop
      v_ped := public.crear_pedido(
        l_esq, v_row.tipo, v_row.nombre,
        (select jsonb_agg(jsonb_build_object(
            'producto_id', (select id from public.productos where lugar_id = l_esq and nombre = i ->> 0),
            'cantidad', (i ->> 1)::int,
            'notas', i ->> 2))
         from jsonb_array_elements(v_row.items::jsonb) i),
        v_row.tel, v_row.dir,
        (select id from public.mesas where lugar_id = l_esq and nombre = v_row.mesa),
        v_row.cupon);
      update public.pedidos
      set estado = v_row.estado,
          cliente_id = case v_row.nombre when 'Andrea Castillo' then u_andrea when 'Luis Portillo' then u_luis
                                      when 'Karen Molina' then u_karen end,
          created_at = now() - make_interval(mins => v_row.minutos)
      where id = v_ped.id;
    end loop;
  end if;
end;
$$;

-- Resumen
select 'perfiles' as tabla, count(*) from public.perfiles where id::text like 'de000000%'
union all select 'lugares', count(*) from public.lugares where id::text like 'de000000%'
union all select 'productos', count(*) from public.productos where lugar_id::text like 'de000000%'
union all select 'reseñas', count(*) from public.resenas where lugar_id::text like 'de000000%'
union all select 'mesas', count(*) from public.mesas where lugar_id::text like 'de000000%'
union all select 'reservas', count(*) from public.reservas where lugar_id::text like 'de000000%'
union all select 'pedidos', count(*) from public.pedidos where lugar_id::text like 'de000000%';

-- ---------------------------------------------------------------------
-- Limpiar (descomentar para borrar todos los datos de prueba)
-- ---------------------------------------------------------------------
-- delete from public.pedidos  where lugar_id::text like 'de000000%';
-- delete from public.lugares  where id::text       like 'de000000%';
-- delete from auth.users      where id::text       like 'de000000%';
