-- =============================================================================
-- Duración de cartel configurable por proveedor desde el panel de administración
--
-- 1) configuracion_proveedores.duracion_predeterminada_dias: 30, 60 o 365
--    (365 = sin caducidad / 1 año).
-- 2) productos.duracion_cartel_dias: 30, 60 o 365 (heredado del proveedor).
-- 3) Función para sincronizar retroactivamente la duración a todos los
--    productos de un proveedor al cambiarla desde el admin.
--
-- Cambios aditivos. Los proveedores/productos con valores fuera del nuevo
-- rango se normalizan a 30 días antes de cambiar las restricciones.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0) Normalizar valores existentes fuera del nuevo rango (30, 60, 365)
-- -----------------------------------------------------------------------------
update public.configuracion_proveedores
set duracion_predeterminada_dias = 30
where duracion_predeterminada_dias not in (30, 60, 365);

-- -----------------------------------------------------------------------------
-- 1) Cambiar restricción de configuracion_proveedores.duracion_predeterminada_dias
-- -----------------------------------------------------------------------------
do $$
declare
  v_constraint_name text;
begin
  select conname into v_constraint_name
  from pg_constraint
  where conrelid = 'public.configuracion_proveedores'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) like '%duracion_predeterminada_dias%';

  if v_constraint_name is not null then
    execute format('alter table public.configuracion_proveedores drop constraint %I', v_constraint_name);
  end if;

  alter table public.configuracion_proveedores
    add constraint configuracion_proveedores_duracion_predeterminada_dias_check
    check (duracion_predeterminada_dias in (30, 60, 365));
end $$;

-- -----------------------------------------------------------------------------
-- 2) Cambiar restricción de productos.duracion_cartel_dias
-- -----------------------------------------------------------------------------
do $$
begin
  alter table public.productos
    drop constraint if exists productos_duracion_cartel_dias_check;

  alter table public.productos
    add constraint productos_duracion_cartel_dias_check
    check (duracion_cartel_dias in (30, 60, 365));
end $$;

-- -----------------------------------------------------------------------------
-- 3) Sincronizar retroactivamente productos existentes con la duración
--    configurada de su proveedor
-- -----------------------------------------------------------------------------
update public.productos p
set duracion_cartel_dias = cp.duracion_predeterminada_dias
from public.configuracion_proveedores cp
where p.proveedor_id = cp.usuario_id;

-- -----------------------------------------------------------------------------
-- 4) Función de sincronización por proveedor (llamada desde el admin tras guardar)
-- -----------------------------------------------------------------------------
create or replace function public.sincronizar_duracion_cartel_proveedor(
  p_usuario_id uuid
)
returns void
language sql
stable
security definer
set search_path to 'public'
as $function$
  update public.productos p
  set duracion_cartel_dias = cp.duracion_predeterminada_dias
  from public.configuracion_proveedores cp
  where p.proveedor_id = cp.usuario_id
    and cp.usuario_id = p_usuario_id;
$function$;

revoke all on function public.sincronizar_duracion_cartel_proveedor(uuid)
  from public;
grant execute on function public.sincronizar_duracion_cartel_proveedor(uuid)
  to authenticated;
