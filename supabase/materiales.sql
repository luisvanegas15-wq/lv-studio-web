-- Material de los clientes (material.html y admin-material.html). Proyecto: Academia-LV
-- El público solo puede enviar. Solo los correos de LV Studio pueden ver y borrar.

create table public.materiales (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  codigo text not null unique check (codigo ~ '^MT-[0-9]{8}-[A-Z0-9]{10}$'),
  contrato text check (contrato ~ '^LV-[0-9]{8}-[A-Z0-9]{5}$'),
  negocio text not null check (char_length(negocio) between 2 and 80),
  nombre text not null check (char_length(nombre) between 3 and 80),
  whatsapp text not null check (char_length(whatsapp) between 7 and 20),
  colores text check (char_length(colores) <= 300),
  servicios text not null check (char_length(servicios) between 3 and 4000),
  historia text check (char_length(historia) <= 2000),
  horarios text check (char_length(horarios) <= 500),
  direccion text check (char_length(direccion) <= 300),
  redes text check (char_length(redes) <= 500),
  dominio text check (char_length(dominio) <= 120),
  referencias text check (char_length(referencias) <= 1000),
  num_archivos int not null default 0 check (num_archivos between 0 and 17),
  autoriza_datos boolean not null check (autoriza_datos),
  permiso_fotos boolean not null check (permiso_fotos)
);

alter table public.materiales enable row level security;
revoke all on public.materiales from anon, authenticated;
grant insert (codigo, contrato, negocio, nombre, whatsapp, colores, servicios, historia, horarios, direccion, redes, dominio, referencias, num_archivos, autoriza_datos, permiso_fotos) on public.materiales to anon, authenticated;
grant select, delete on public.materiales to authenticated;

create policy "enviar material" on public.materiales for insert to anon, authenticated with check (true);
create policy "admin ver materiales" on public.materiales for select to authenticated
  using ((auth.jwt() ->> 'email') = any (array['luisvanegas15@gmail.com', 'lvstudio.apps@gmail.com']));
create policy "admin borrar materiales" on public.materiales for delete to authenticated
  using ((auth.jwt() ->> 'email') = any (array['luisvanegas15@gmail.com', 'lvstudio.apps@gmail.com']));

-- Máximo 5 envíos por hora desde la misma conexión y 30 en total
create trigger limite_materiales before insert on public.materiales
  for each row execute function seguridad.limitar_envios('material', '5', '30');

-- Carpeta privada: solo imágenes y PDF, máximo 5 MB por archivo
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('materiales', 'materiales', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

-- Un archivo solo entra si su formulario se envió hace menos de 2 horas, si la carpeta
-- no pasa de 17 archivos y si el total no llega a 700 MB (el plan gratis da 1 GB).
create function seguridad.puede_subir_material(p_ruta text) returns boolean
  language sql stable security definer set search_path to '' as $$
  select p_ruta ~ '^MT-[0-9]{8}-[A-Z0-9]{10}/(logo|menu|foto-(0[1-9]|1[0-5]))\.(jpg|png|webp|pdf)$'
    and exists (select 1 from public.materiales m
                where m.codigo = split_part(p_ruta, '/', 1) and m.creado > now() - interval '2 hours')
    and (select count(*) from storage.objects o
         where o.bucket_id = 'materiales' and o.name like split_part(p_ruta, '/', 1) || '/%') < 17
    and (select coalesce(sum((o.metadata ->> 'size')::bigint), 0) from storage.objects o
         where o.bucket_id = 'materiales') < 734003200;
$$;
revoke all on function seguridad.puede_subir_material(text) from public;
grant execute on function seguridad.puede_subir_material(text) to anon, authenticated;

create policy "subir material" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'materiales' and seguridad.puede_subir_material(name));
create policy "admin leer materiales" on storage.objects for select to authenticated
  using (bucket_id = 'materiales' and (auth.jwt() ->> 'email') = any (array['luisvanegas15@gmail.com', 'lvstudio.apps@gmail.com']));
create policy "admin borrar materiales" on storage.objects for delete to authenticated
  using (bucket_id = 'materiales' and (auth.jwt() ->> 'email') = any (array['luisvanegas15@gmail.com', 'lvstudio.apps@gmail.com']));
