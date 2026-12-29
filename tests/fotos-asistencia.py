# Fotos de asistencia: migración y permisos en un Postgres local desechable. Nunca contra producción.
import pathlib,re,shutil,subprocess,tempfile
R=pathlib.Path(__file__).resolve().parent.parent;M=(R/'supabase/migrations/20261229170000_beditours_fotos_asistencia.sql').read_text()
BASE='''
create role anon;create role authenticated;create role service_role;create schema auth;create schema bt_notify;create schema storage;
create function auth.role() returns text language sql as $$select coalesce(nullif(current_setting('t.role',true),''),'service_role')$$;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);create table storage.objects(bucket_id text,name text,metadata jsonb);
create table public.beditour_reservations(id uuid primary key default gen_random_uuid(),reference text default 'BED-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),customer_name text,excursion text,excursion_date date,whatsapp text,whatsapp_opt_in_at timestamptz,email text,notice_lang text default 'es',group_size int,passenger_count int default 2,pickup text,created_at timestamptz default now());
create view bt_notify.orders as select id,reference,customer_name,excursion,excursion_date,'confirmed'::text stage from public.beditour_reservations;
create table bt_notify.disputes(id text,booking uuid,status text,seen timestamptz default now());
create table bt_notify.contact(booking uuid,meeting text);
create table bt_notify.checkins(booking uuid references public.beditour_reservations,day date,link uuid default gen_random_uuid(),created timestamptz default now(),told timestamptz,noticed timestamptz,confirmed timestamptz,lat float8,lng float8,accuracy int,ip text,agent text,lang text,statement text,primary key(booking,day));
create function bt_notify.checkin_today() returns date language sql stable as $$select (now() at time zone 'America/Santo_Domingo')::date$$;
create function bt_notify.checkin_rows(d date) returns jsonb language sql stable as $$select '[]'::jsonb$$;
create function public.beditour_checkin(p jsonb) returns jsonb language plpgsql as $$declare c bt_notify.checkins;begin select * into c from bt_notify.checkins where link=(p->>'link')::uuid;return jsonb_build_object('confirmed',c.confirmed,'located',c.lat is not null);end$$;
create function public.bt_notify_checkin(p jsonb) returns jsonb language plpgsql as $$begin return (select jsonb_build_object('reference',r.reference,
   'checks',(select '[]'::jsonb)) from public.beditour_reservations r where r.reference=p->>'ref');end$$;
create function bt_notify.checkin_prepare() returns void language plpgsql as $$declare d date:=bt_notify.checkin_today();begin
 with fresh as (insert into bt_notify.checkins(booking,day) select o.id,d from bt_notify.orders o where o.excursion_date=d on conflict do nothing returning booking) select null from fresh into d;end$$;
'''
T='''
do $t$ declare d date:=bt_notify.checkin_today();ana uuid;luis uuid;eva uuid;ra text;rl text;re text;g uuid;l uuid;k uuid;a jsonb;
begin
 insert into public.beditour_reservations(customer_name,excursion,excursion_date) values('Ana','Saona',d) returning id,reference into ana,ra;
 insert into public.beditour_reservations(customer_name,excursion,excursion_date) values('Luis','Saona',d) returning id,reference into luis,rl;
 insert into public.beditour_reservations(customer_name,excursion,excursion_date) values('Eva','Buggy',d) returning id,reference into eva,re;
 perform bt_notify.checkin_prepare();perform bt_notify.checkin_prepare();
 assert (select count(*) from bt_notify.guide_links)=2,'un enlace por excursión';
 select link into l from bt_notify.checkins where booking=ana;
 assert public.beditour_trip_photo(jsonb_build_object('op','check','link',l)) is null,'selfie antes del check-in';
 update bt_notify.checkins set confirmed=now() where booking=ana;
 assert (public.beditour_checkin(jsonb_build_object('link',l))->>'camera')::boolean,'pide la cámara';
 k:=(public.beditour_trip_photo(jsonb_build_object('op','check','link',l))->>'id')::uuid;
 begin perform public.beditour_trip_photo(jsonb_build_object('op','save','id',k,'link',l,'bytes',9000,'sha',repeat('a',64)));raise 'sin archivo';exception when raise_exception then assert sqlerrm='Foto incompleta',sqlerrm;end;
 insert into storage.objects values('beditours-pruebas',k||'.jpg','{"size":9000}');
 a:=public.beditour_trip_photo(jsonb_build_object('op','save','id',k,'link',l,'bytes',9000,'sha',repeat('a',64)));
 assert a->>'kind'='selfie' and a->'refs'=jsonb_build_array(ra),'selfie';
 assert public.beditour_trip_photo(jsonb_build_object('op','check','link',l)) is null,'una sola selfie';
 assert (public.beditour_checkin(jsonb_build_object('link',l))->>'selfie')::boolean,'la página lo sabe';
 select token into g from bt_notify.guide_links where tour='Saona';
 a:=public.beditour_trip_photo(jsonb_build_object('op','guide','guide',g));
 assert jsonb_array_length(a->'rows')=2 and not a::text like '%Eva%' and (a->>'open')::boolean,'solo su excursión';
 assert public.beditour_trip_photo(jsonb_build_object('op','check','guide',g,'who',jsonb_build_array(re))) is null,'no marca clientes de otra excursión';
 k:=gen_random_uuid();insert into storage.objects values('beditours-pruebas',k||'.jpg','{"size":9000}');
 a:=public.beditour_trip_photo(jsonb_build_object('op','save','id',k,'guide',g,'who',jsonb_build_array(ra,re),'bytes',9000,'sha',repeat('b',64)));
 assert a->'refs'=jsonb_build_array(ra),'solo la marcada';
 a:=bt_notify.checkin_rows(d);
 assert (select count(*) from jsonb_array_elements(a) x where x->>'group' is not null)=1 and (select count(*) from jsonb_array_elements(a) x where x->>'guide' is not null)=3,'pasos';
 a:=public.bt_notify_checkin(jsonb_build_object('op','proof','ref',ra));assert jsonb_array_length(a->'photos')=2 and a->'photos'->0->>'kind'='selfie','prueba con las dos';
 assert jsonb_array_length(public.bt_notify_checkin(jsonb_build_object('op','proof','ref',rl))->'photos')=0,'Luis sin fotos';
 update bt_notify.guide_links set day=d-3 where token=g;update bt_notify.checkins set day=d-3 where booking in(ana,luis);
 a:=public.beditour_trip_photo(jsonb_build_object('op','guide','guide',g));assert not (a->>'open')::boolean and a->'rows'='[]','vencido no enseña nombres';
 assert public.beditour_trip_photo(jsonb_build_object('op','check','guide',g,'who',jsonb_build_array(ra))) is null,'vencido no sube';
 assert public.beditour_trip_photo(jsonb_build_object('op','guide','guide',gen_random_uuid())) is null,'enlace ajeno';
 update bt_notify.trip_photos set day=d-180 where id=k;assert public.beditour_trip_photo('{"op":"old"}')='[]','día 180: se conserva';
 update bt_notify.trip_photos set day=d-181 where id=k;insert into bt_notify.disputes values('X',ana,'UNDER_REVIEW');assert public.beditour_trip_photo('{"op":"old"}')='[]','reclamación abierta: se conserva';
 update bt_notify.disputes set status='RESOLVED';assert public.beditour_trip_photo('{"op":"old"}')='[]','recién cerrada: se conserva';
 update bt_notify.disputes set seen=now()-interval '31 days';assert public.beditour_trip_photo('{"op":"old"}')=jsonb_build_array(k),'caducan';
 perform public.beditour_trip_photo(jsonb_build_object('op','purged','ids',jsonb_build_array(k)));assert public.beditour_trip_photo('{"op":"old"}')='[]','borradas';
 assert not has_function_privilege('anon','public.beditour_trip_photo(jsonb)','execute') and not (select public from storage.buckets),'privado';
 begin perform set_config('t.role','anon',true);perform public.beditour_trip_photo('{"op":"old"}');raise 'abierta';exception when insufficient_privilege then null;end;
end $t$;
'''
B=next(p for p in sorted(pathlib.Path('/usr/lib/postgresql').glob('*/bin'),reverse=True));d=tempfile.mkdtemp();shutil.chown(d,'postgres','postgres')
run=lambda *a,**k:subprocess.run(['runuser','-u','postgres','--',*map(str,a)],cwd='/tmp',capture_output=True,text=True,**k)
try:
 run(B/'initdb','-D',d+'/d','-A','trust','--no-sync');run(B/'pg_ctl','-D',d+'/d','-o',f"-k {d} -c listen_addresses=''",'-w','-l',d+'/log','start')
 r=run(B/'psql','-h',d,'-U','postgres','-v','ON_ERROR_STOP=1','-q',input=BASE+M+(R/'supabase/migrations/20261229180000_beditours_fotos_180_dias.sql').read_text()+T);assert r.returncode==0,r.stderr
finally:run(B/'pg_ctl','-D',d+'/d','-m','immediate','stop');shutil.rmtree(d,ignore_errors=True)
print('Fotos de asistencia: enlaces por excursión, selfie, foto del guía, vencimiento, borrado y permisos OK')
