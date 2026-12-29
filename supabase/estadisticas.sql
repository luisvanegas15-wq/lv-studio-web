-- Estadísticas de visitas (visitas.js, estadisticas.html y admin-estadisticas.html). Proyecto: Academia-LV
-- Solo guarda totales por día. No guarda IP, nombres, teléfonos ni ningún identificador de las personas.

-- Lista privada de administradores. La llena el dueño en el editor SQL de Supabase; aquí no se escriben correos.
create table seguridad.administradores (correo text primary key check (correo = lower(correo)));
alter table seguridad.administradores enable row level security;
revoke all on seguridad.administradores from public, anon, authenticated;

create function seguridad.es_admin() returns boolean
  language sql stable security definer set search_path to '' as $$
  select exists (select 1 from seguridad.administradores where correo = lower(auth.jwt() ->> 'email'));
$$;
revoke all on function seguridad.es_admin() from public;
grant execute on function seguridad.es_admin() to authenticated;

create table public.sitios (
  id bigint generated always as identity primary key,
  creado timestamptz not null default now(),
  nombre text not null check (char_length(nombre) between 2 and 80),
  dominio text not null unique check (dominio ~ '^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$' and dominio !~ '^www\.' and char_length(dominio) <= 120),
  clave text not null unique default encode(extensions.gen_random_bytes(16), 'hex') check (clave ~ '^[0-9a-f]{32}$'),
  activo boolean not null default true
);

create table public.visitas (
  sitio_id bigint not null references public.sitios (id) on delete cascade,
  dia date not null,
  tipo text not null check (tipo in ('visita', 'whatsapp')),
  origen text not null check (origen in ('Instagram', 'Facebook', 'TikTok', 'WhatsApp', 'Google', 'Asistentes de IA', 'Directo', 'Otros')),
  total int not null default 0,
  primary key (sitio_id, dia, tipo, origen)
);

alter table public.sitios enable row level security;
alter table public.visitas enable row level security;
revoke all on public.sitios, public.visitas from anon, authenticated;
grant select, delete on public.sitios to authenticated;
grant insert (nombre, dominio) on public.sitios to authenticated;
grant update (activo) on public.sitios to authenticated;

create policy "admin ver sitios" on public.sitios for select to authenticated using ((select seguridad.es_admin()));
create policy "admin crear sitios" on public.sitios for insert to authenticated with check ((select seguridad.es_admin()));
create policy "admin cambiar sitios" on public.sitios for update to authenticated using ((select seguridad.es_admin())) with check ((select seguridad.es_admin()));
create policy "admin borrar sitios" on public.sitios for delete to authenticated using ((select seguridad.es_admin()));

-- Suma 1 al total del día. El sitio sale de la dirección desde donde llega la visita:
-- si ese dominio no está registrado y activo, no hace nada. Tope diario contra abusos.
create function public.contar_visita(p_tipo text, p_origen text) returns void
  language plpgsql security definer set search_path to '' as $$
declare v_sitio bigint; v_host text; v_dia date := (now() at time zone 'America/Bogota')::date;
begin
  if p_tipo is null or p_tipo not in ('visita', 'whatsapp') then return; end if;
  if p_origen is null or p_origen not in ('Instagram', 'Facebook', 'TikTok', 'WhatsApp', 'Google', 'Asistentes de IA', 'Directo', 'Otros') then p_origen := 'Otros'; end if;
  begin
    v_host := regexp_replace(lower(current_setting('request.headers', true)::json ->> 'origin'), '^https://(www\.)?', '');
  exception when others then return;
  end;
  select id into v_sitio from public.sitios where dominio = v_host and activo;
  if v_sitio is null then return; end if;
  if (select coalesce(sum(total), 0) from public.visitas where sitio_id = v_sitio and dia = v_dia) >= 20000 then return; end if;
  insert into public.visitas as t (sitio_id, dia, tipo, origen, total) values (v_sitio, v_dia, p_tipo, p_origen, 1)
  on conflict (sitio_id, dia, tipo, origen) do update set total = t.total + 1;
end $$;

-- Resumen de los últimos 60 días para quien tenga el enlace privado
create function public.ver_estadisticas(p_clave text) returns json
  language sql stable security definer set search_path to '' as $$
  select json_build_object('nombre', s.nombre, 'dominio', s.dominio,
    'hoy', (now() at time zone 'America/Bogota')::date,
    'desde', (s.creado at time zone 'America/Bogota')::date,
    'filas', coalesce((select json_agg(json_build_object('d', v.dia, 't', v.tipo, 'o', v.origen, 'n', v.total))
      from public.visitas v where v.sitio_id = s.id and v.dia > (now() at time zone 'America/Bogota')::date - 60), '[]'::json))
  from public.sitios s where s.clave = p_clave and s.activo and p_clave ~ '^[0-9a-f]{32}$';
$$;
revoke all on function public.contar_visita(text, text), public.ver_estadisticas(text) from public;
grant execute on function public.contar_visita(text, text), public.ver_estadisticas(text) to anon, authenticated;

insert into public.sitios (nombre, dominio) values ('LV Studio · Páginas web', 'webs.lvstudioapps.com');
