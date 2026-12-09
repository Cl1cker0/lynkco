-- Endurecimiento de seguridad del CRM (Security Advisor de Supabase + mínimo privilegio).
-- Idempotente: se puede volver a correr.

begin;

-- 1. Funciones auxiliares de RLS fuera del esquema expuesto por la API.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

do $$ begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'es_admin') then
    alter function public.es_admin() set schema private;
  end if;
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'es_equipo') then
    alter function public.es_equipo() set schema private;
  end if;
end $$;

alter function private.es_admin() set search_path = '';
alter function private.es_equipo() set search_path = '';
create or replace function private.es_equipo() returns boolean
  language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.perfiles where id = auth.uid() and activo) $$;
create or replace function private.es_admin() returns boolean
  language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.perfiles where id = auth.uid() and activo and rol = 'admin') $$;
revoke all on function private.es_admin(), private.es_equipo() from public, anon;
grant execute on function private.es_admin(), private.es_equipo() to authenticated, service_role;

-- El trigger que protege rol/activo/correo llama a la función por nombre: apuntarlo al esquema nuevo.
create or replace function public.perfiles_proteger() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not private.es_admin() and auth.role() = 'authenticated' then
    new.rol := old.rol; new.activo := old.activo; new.correo := old.correo;
  end if;
  return new;
end $$;

-- 2. Funciones de triggers: nadie las llama directamente (los triggers no necesitan EXECUTE).
alter function public.set_updated_at() set search_path = '';
revoke all on function public.set_updated_at(), public.perfiles_proteger(), public.leads_historial(), public.lead_contacto() from public, anon, authenticated;

-- 3. Tablas: la clave pública (anon) no toca nada; el sitio guarda leads con la clave de servicio.
revoke all on public.leads, public.lead_eventos, public.perfiles, public.buzones, public.buzon_accesos from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on tables from anon;
alter default privileges for role postgres in schema public revoke all on functions from anon, public;

-- Equipo con sesión: solo lo que usa el CRM; las políticas RLS deciden qué filas.
grant select, insert, delete on public.leads to authenticated;
grant update (tipo, estado, nombre, celular, correo, modelo, version, ciudad, fecha_preferida, hora_preferida,
              forma_compra, parte_pago, comentarios, asignado_a, notas, motivo_perdida, ultimo_contacto)
  on public.leads to authenticated;                       -- origen, fuente, código y autor no se editan
grant select, insert, delete on public.lead_eventos to authenticated;
grant select on public.perfiles to authenticated;
grant update (nombre, telefono, ciudad, color, firma) on public.perfiles to authenticated;  -- rol/activo/correo: solo admin vía API
grant select on public.buzon_accesos to authenticated;
-- buzones (claves cifradas del correo): solo service_role.
alter table public.buzones force row level security;

-- 4. Un lead creado a mano queda a nombre de quien lo crea.
drop policy if exists "equipo crea leads" on public.leads;
create policy "equipo crea leads" on public.leads for insert to authenticated
  with check (private.es_equipo() and creado_por = auth.uid());

commit;
