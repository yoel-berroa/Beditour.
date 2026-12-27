-- Orden del propietario, 27-dic-2026: al actualizar un video, la versión vieja se borra siempre. Y tope de material creado: de 45 a 150 MB (sigue dentro del plan gratis).
do $patch$
declare x record;d text;n text;
begin
 for x in select * from (values
  -- La versión reemplazada queda para borrar; el siguiente ciclo (cada hora) elimina el archivo.
  ('beditour_social_video','update bt_social.media set state=''excluded'',rights=false,automatic=false where id=any(previos)','update bt_social.media set state=''deleted'',rights=false,automatic=false where id=any(previos)'),
  -- Lo reemplazado a mano también se borra, si ninguna otra publicación lo usa.
  ('beditour_social_cleanup',' if p_action=''take'' then',' if p_action=''take'' then
  update bt_social.media m set state=''deleted'',rights=false,automatic=false where m.state=''excluded'' and m.origin<>''owner''
   and exists(select from bt_social.drafts d where d.media_id=m.id and d.last_error like ''Reemplazado%'') and not exists(select from bt_social.drafts d where d.media_id=m.id and not(d.state=''rejected'' and d.last_error like ''Reemplazado%''));'),
  ('beditour_social_editorial','+sz>45000000','+sz>150000000'),
  ('beditour_social_editorial','>110000000','>145000000')
 ) v(f,a,b) loop
  select pg_get_functiondef(p.oid) into d from pg_proc p where p.pronamespace='public'::regnamespace and p.proname=x.f;
  n:=replace(d,x.a,x.b);if n=d then raise exception 'sin coincidencia: % %',x.f,x.a;end if;execute n;
 end loop;
end $patch$;
-- Copia vieja del video de los cinco vehículos, con precios: la nueva ya está programada para el 28-dic.
update bt_social.drafts d set state='rejected',last_error='Reemplazado por una versión corregida' from bt_social.media m
 where m.id=d.media_id and m.id='6bdad261-27dd-41fc-82c4-92808cad7ef9' and m.state='excluded' and d.published_at is null;
