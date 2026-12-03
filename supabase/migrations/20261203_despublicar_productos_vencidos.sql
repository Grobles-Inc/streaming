-- Despublica los productos publicados cuya `fecha_expiracion` ya pasó.
--
-- Lo invoca netlify/functions/despublicar-productos-vencidos.js cada 15 min.
-- Antes esto era un SELECT + UPDATE que corría en cada lectura del panel del
-- proveedor; ahora las lecturas solo consultan productos.

create or replace function public.despublicar_productos_vencidos()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  affected integer;
begin
  update public.productos
     set estado = 'borrador',
         updated_at = now()
   where estado = 'publicado'
     and fecha_expiracion is not null
     and fecha_expiracion < now();

  get diagnostics affected = row_count;

  return affected;
end;
$$;

revoke all on function public.despublicar_productos_vencidos()
  from public, anon, authenticated;
grant execute on function public.despublicar_productos_vencidos()
  to service_role;

-- Alternativa Postgres-side: si `pg_cron` está habilitado en el proyecto
-- (Dashboard → Database → Extensions), ejecuta esto a mano una vez:
--
-- select cron.schedule(
--   'despublicar-productos-vencidos',
--   '*/15 * * * *',
--   $$select public.despublicar_productos_vencidos();$$
-- );
--
-- Rollback:
-- select cron.unschedule('despublicar-productos-vencidos');
-- drop function public.despublicar_productos_vencidos();
