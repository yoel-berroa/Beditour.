-- El contenido creado devuelve su texto para enviarlo al Telegram del propietario.
do $m$
declare f text; old text:=$a$return jsonb_build_object('ok',true,'origin',origin_kind,'bytes',sz);$a$;
begin
 f:=pg_get_functiondef('public.beditour_social_editorial(uuid,text,jsonb)'::regprocedure);
 if position(old in f)=0 then raise exception 'editorial complete cambió';end if;
 execute replace(f,old,$a$return jsonb_build_object('ok',true,'origin',origin_kind,'bytes',sz,'caption',(select d0.caption from bt_social.drafts d0 where d0.creative_key=k order by case d0.platform when 'tiktok' then 0 when 'instagram' then 1 else 2 end limit 1));$a$);
end $m$;
