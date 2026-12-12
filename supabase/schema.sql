-- 1. Tabla principal de cartas coleccionables
create table public.cards (
  id uuid default gen_random_uuid() primary key,
  title text not null,                          -- Ej: "Charizard ex SIR #199"
  category text not null,                       -- Ej: "Pokemon", "NBA", "NFL", "Futbol", "Yu-Gi-Oh", "Otros"
  set_name text,                                -- Ej: "Scarlet & Violet 151"
  year integer,                                 -- Ej: 2023
  condition text not null default 'Near Mint',  -- "Mint", "Near Mint", "Lightly Played", "Played", "Graded"
  grade text,                                   -- Opcional: "PSA 10", "BGS 9.5", "CGC 9"
  price numeric(10, 2) not null,                -- Precio de venta
  stock integer not null default 1,             -- Cantidad disponible (usualmente 1)
  status text not null default 'available',     -- 'available', 'reserved', 'sold'
  description text,                             -- Detalles de esquinas, holo, notas
  front_image_url text,                         -- URL de la foto frontal
  back_image_url text,                          -- URL de la foto trasera
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Activar seguridad a nivel de fila (RLS)
alter table public.cards enable row level security;

-- 3. Cualquier visitante de la web puede VER las cartas
create policy "Lectura publica de cartas"
  on public.cards for select
  using (true);

-- 4. Solo el administrador autenticado puede crear, editar o borrar cartas
create policy "Solo admin modifica cartas"
  on public.cards for all
  to authenticated
  using (true)
  with check (true);

-- 5. Crear carpeta (bucket) pública para las fotos de las cartas
insert into storage.buckets (id, name, public)
values ('card-images', 'card-images', true)
on conflict (id) do nothing;

-- 6. Reglas de fotos: cualquiera puede verlas, solo el admin puede subir o borrar
create policy "Ver fotos de cartas publicamente"
  on storage.objects for select
  using (bucket_id = 'card-images');

create policy "Solo admin sube fotos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'card-images');

create policy "Solo admin borra fotos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'card-images');

grant usage on schema public to anon, authenticated;
grant select on table public.cards to anon;
grant all on table public.cards to authenticated;