-- El publicador necesita saber el tema de la foto para armar su carrusel.
do $$
declare f text;
begin
 select pg_get_functiondef('public.beditour_social_delivery(uuid,text,jsonb)'::regprocedure) into f;
 if position('''topic'',d.topic_code' in f)>0 then return;end if;
 if position('''route'',d.source_path,' in f)=0 then raise exception 'La función cambió';end if;
 execute replace(f,'''route'',d.source_path,','''route'',d.source_path,''topic'',d.topic_code,');
end $$;
