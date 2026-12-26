-- Un video marcado «No publicarlo» dejaba su día ocupado y vacío: ahora el siguiente video puede usar esa fecha. Autorizado por el propietario el 26-dic-2026.
do $$
declare d text; a text:='z.state not in (''rejected'',''revision''))';
begin
 select pg_get_functiondef('public.beditour_social_video'::regproc) into d;
 if position(a in d)=0 then raise exception 'La comprobación no está donde se esperaba'; end if;
 execute replace(d,a,'z.state not in (''rejected'',''revision'') and not exists(select from bt_social.media q where q.id=z.media_id and q.state=''excluded''))');
end $$;
