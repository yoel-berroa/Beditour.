"""Aviso de publicaciones de redes que no salen. Base PostgreSQL local y temporal: no toca la real ni envía mensajes."""
import os,re,subprocess,tempfile,glob,shutil
from pathlib import Path
R=Path(__file__).resolve().parents[1];B=sorted(glob.glob('/usr/lib/postgresql/*/bin'))
if not B:print('Aviso de redes: sin PostgreSQL local, prueba omitida');raise SystemExit
B=B[-1];pre=['runuser','-u','postgres','--'] if os.geteuid()==0 else []
D=tempfile.mkdtemp(prefix='aviso-redes-')
if pre:shutil.chown(D,'postgres','postgres')
run=lambda *a,**k:subprocess.run([*pre,*a],check=True,cwd='/tmp',capture_output=True,text=True,**k)
base="""create role anon;create role authenticated;create schema bt_social;create schema bt_notify;
create table bt_social.config(id int,mode text,paused bool,authorized bool,fb bool,ig bool,tt bool);insert into bt_social.config values(1,'autonomous',false,true,true,true,false);
create table bt_social.media(id uuid,path text,filename text,mime text,bytes bigint,tour text,digest text,rights bool,automatic bool,state text,origin text);
create table bt_social.creative_jobs(job_key text,topic text,language text,format text,state text,error text,attempts int);
create table bt_social.drafts(id uuid default gen_random_uuid(),platform text,language text,tour text,source_path text,caption text,media_id uuid,target_at timestamptz,fingerprint text,state text,attempts int default 0,last_error text,published_at timestamptz,topic_code text,creative_key text);
create table bt_social.editorial_topics(code text,es jsonb);insert into bt_social.editorial_topics values('family','{"title":"Excursiones en familia"}');
create table bt_social.connections(platform text,observed timestamptz,result jsonb);insert into bt_social.connections values('facebook',now(),'{"token_debug":{"status":"valid"}}');
create table bt_social.runs(finished timestamptz,state text,result jsonb);insert into bt_social.runs values(now(),'ok','{}');
create table bt_notify.rate_notices(id uuid default gen_random_uuid(),day date default current_date,kind text constraint rate_notices_kind_check check(true),text text,made timestamptz default now(),claimed timestamptz,sent timestamptz,unique(day,kind));
create function bt_notify.owner_notice(k text,t text) returns uuid language sql as $$ insert into bt_notify.rate_notices(kind,text) values(k,t) returning id $$;
"""
try:
 run(B+'/initdb','-D',D+'/d','-A','trust','--no-sync')
 run(B+'/pg_ctl','-D',D+'/d','-o',f"-k {D} -c listen_addresses=''",'-w','-l',D+'/log','start')
 try:
  m=(R/'supabase/migrations/20261227170000_beditours_aviso_publicacion_fallida.sql').read_text().split('do $patch$')[0]
  n=(R/'supabase/migrations/20261229113000_beditours_plan_diario.sql').read_text();f=lambda x:re.search(r'create (?:or replace )?function bt_social\.'+x+r'\(.*?\$f\$;',n,re.S).group(0)
  m+='alter table bt_social.drafts add clase text;create table bt_social.tiktok_config(activo bool);insert into bt_social.tiktok_config values(true);'+'\n'.join(map(f,('hora','pieza','failures','failure_text')))
  r=subprocess.run([*pre,B+'/psql','-h',D,'-U','postgres','-v','ON_ERROR_STOP=1','-q'],input=base+m+(R/'tests/aviso-redes.sql').read_text(),cwd='/tmp',capture_output=True,text=True)
  assert r.returncode==0 and 'AVISO_REDES_OK' in r.stderr,r.stderr[-900:]
 finally:run(B+'/pg_ctl','-D',D+'/d','-m','immediate','stop')
finally:shutil.rmtree(D,ignore_errors=True)
print('Aviso de publicaciones que no salen: fallos, motivos, reemplazos, pausa y sin repetir OK')
