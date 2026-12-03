-- Aplica en lote los cambios de URL de imagen que genera
-- scripts/optimize-product-images.ts.
--
-- PostgREST no expone transacciones con varias sentencias, así que el script
-- manda todo un lote a esta función: o se aplican todos los cambios, o
-- ninguno. Los UPDATE van condicionados al `old_url`, de modo que una fila
-- que ya cambió por otra corrida no se pisa y el conteo devuelto es real.

-- Reemplazo de un valor de texto dentro de un array jsonb, conservando orden.
create or replace function public.jsonb_array_replace(
  p_array jsonb,
  p_old text,
  p_new text
) returns jsonb
language sql
immutable
as $$
  select coalesce(
    jsonb_agg(
      case
        when elem #>> '{}' = p_old then to_jsonb(p_new)
        else elem
      end
      order by ord
    ),
    '[]'::jsonb
  )
  from jsonb_array_elements(coalesce(p_array, '[]'::jsonb))
       with ordinality as t(elem, ord)
$$;

create or replace function public.apply_image_url_updates(p_updates jsonb)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  item jsonb;
  affected integer;
  total integer := 0;
begin
  for item in select * from jsonb_array_elements(p_updates) loop
    affected := 0;

    if item->>'tabla' = 'productos' then
      update public.productos
         set imagen_url = item->>'new_url',
             updated_at = now()
       where id = (item->>'id')::bigint
         and imagen_url = item->>'old_url';
      get diagnostics affected = row_count;

    elsif item->>'tabla' = 'categorias' then
      update public.categorias
         set imagen_url = item->>'new_url',
             updated_at = now()
       where id = (item->>'id')::bigint
         and imagen_url = item->>'old_url';
      get diagnostics affected = row_count;

    elsif item->>'tabla' = 'configuracion'
      and item->>'columna' = 'banner_images_urls' then
      update public.configuracion
         set banner_images_urls = public.jsonb_array_replace(
               banner_images_urls,
               item->>'old_url',
               item->>'new_url'
             ),
             updated_at = now()
       where id = (item->>'id')::bigint
         and banner_images_urls @> jsonb_build_array(item->>'old_url');
      get diagnostics affected = row_count;

    elsif item->>'tabla' = 'configuracion'
      and item->>'columna' = 'promotions_images' then
      update public.configuracion
         set promotions_images = public.jsonb_array_replace(
               promotions_images,
               item->>'old_url',
               item->>'new_url'
             ),
             updated_at = now()
       where id = (item->>'id')::bigint
         and promotions_images @> jsonb_build_array(item->>'old_url');
      get diagnostics affected = row_count;
    end if;

    total := total + affected;
  end loop;

  return total;
end;
$$;

revoke all on function public.apply_image_url_updates(jsonb)
  from public, anon, authenticated;
grant execute on function public.apply_image_url_updates(jsonb)
  to service_role;

revoke all on function public.jsonb_array_replace(jsonb, text, text)
  from public, anon, authenticated;
grant execute on function public.jsonb_array_replace(jsonb, text, text)
  to service_role;
