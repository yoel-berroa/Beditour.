-- Postgres no admite repeticiones de más de 255 en una expresión: el largo del enlace se mide aparte.
do $p$ declare d text:=pg_get_functiondef('public.beditour_social_comments(uuid,jsonb)'::regprocedure);n text;
begin n:=replace(d,'[^\s]{1,300}$''','\S+$'' and length(x->>''enlace'')<400');if n=d then raise exception 'Función distinta';end if;execute n;end $p$;
