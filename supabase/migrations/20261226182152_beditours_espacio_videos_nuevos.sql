-- Los videos con el estilo nuevo pesan hasta 17 MB: con 38 MB de tope, las fotos no se creaban mientras hubiera videos en cola.
-- Sube solo el tope del material generado (38 -> 110 MB), autorizado por el propietario el 26-dic-2026. El tope total sigue en 190 MB.
do $$
declare d text;
begin
 select pg_get_functiondef('public.beditour_social_editorial'::regproc) into d;
 if position('>38000000' in d)=0 then raise exception 'El tope no está donde se esperaba'; end if;
 execute replace(d,'>38000000','>110000000');
end $$;
