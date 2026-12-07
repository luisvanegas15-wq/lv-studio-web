-- Aceptaciones firmadas del servicio de páginas web (proyecto Supabase Academia-LV, el mismo de las reseñas)
-- Pega todo en Supabase → SQL Editor → Run. Se puede correr más de una vez.

-- 1. Tabla con cada aceptación firmada
create table if not exists public.aceptaciones (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  codigo text not null unique check (codigo ~ '^LV-[0-9]{8}-[A-Z0-9]{5}$'),
  nombre text not null check (char_length(nombre) between 3 and 80),
  documento text not null check (char_length(documento) between 5 and 20),
  negocio text not null check (char_length(negocio) between 2 and 80),
  whatsapp text not null check (char_length(whatsapp) between 7 and 20),
  correo text not null check (char_length(correo) between 5 and 120),
  plan text not null check (plan in ('Presencia','Negocio','Pro con agenda')),
  modalidad text not null check (modalidad in ('Pago único','Mensual con cambios')),
  acepta_terminos boolean not null check (acepta_terminos = true),
  acepta_permanencia boolean not null default false,
  autoriza_datos boolean not null check (autoriza_datos = true),
  version_terminos text not null,
  hash_pdf text not null check (char_length(hash_pdf) = 64),
  archivo text not null,
  navegador text,
  check (modalidad = 'Pago único' or acepta_permanencia = true)
);

alter table public.aceptaciones enable row level security;
revoke all on public.aceptaciones from anon;
grant insert on public.aceptaciones to anon;

-- Cualquier cliente puede ENVIAR su aceptación, pero nadie puede leer las de otros
drop policy if exists "firmar aceptacion" on public.aceptaciones;
create policy "firmar aceptacion" on public.aceptaciones for insert to anon with check (true);

-- Solo tus correos pueden verlas (página admin-contratos.html)
drop policy if exists "admin ver aceptaciones" on public.aceptaciones;
create policy "admin ver aceptaciones" on public.aceptaciones for select to authenticated
  using ((auth.jwt() ->> 'email') in ('luisvanegas15@gmail.com', 'lvstudio.apps@gmail.com'));
grant select on public.aceptaciones to authenticated;
-- No hay política de update ni delete: una aceptación firmada no se puede cambiar ni borrar desde la web.

-- 2. Carpeta privada para los PDF firmados (máximo 3 MB, solo PDF)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('contratos', 'contratos', false, 3145728, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 3145728, allowed_mime_types = array['application/pdf'];

drop policy if exists "subir contrato firmado" on storage.objects;
create policy "subir contrato firmado" on storage.objects for insert to anon
  with check (bucket_id = 'contratos' and name ~ '^LV-[0-9]{8}-[A-Z0-9]{5}\.pdf$');

drop policy if exists "admin leer contratos" on storage.objects;
create policy "admin leer contratos" on storage.objects for select to authenticated
  using (bucket_id = 'contratos' and (auth.jwt() ->> 'email') in ('luisvanegas15@gmail.com', 'lvstudio.apps@gmail.com'));
