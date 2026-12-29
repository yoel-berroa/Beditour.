"""Un archivo de redes solo se borra si salió en todas las redes. Base PostgreSQL local y temporal: no toca la real."""
import os,re,subprocess,tempfile,glob,shutil
from pathlib import Path
R=Path(__file__).resolve().parents[1];B=sorted(glob.glob('/usr/lib/postgresql/*/bin'))
if not B:print('Borrado de redes: sin PostgreSQL local, prueba omitida');raise SystemExit
B=B[-1];pre=['runuser','-u','postgres','--'] if os.geteuid()==0 else []
D=tempfile.mkdtemp(prefix='borrado-redes-')
if pre:shutil.chown(D,'postgres','postgres')
run=lambda *a:subprocess.run([*pre,*a],check=True,cwd='/tmp',capture_output=True,text=True)
base="""create schema bt_social;
create table bt_social.media(id uuid,path text,filename text,mime text,bytes bigint,tour text,description text,digest text,rights bool,automatic bool,state text,origin text,parent_media_id uuid,sent_at timestamptz,created_at timestamptz);
create table bt_social.drafts(id uuid default gen_random_uuid(),platform text,language text,tour text,source_path text,caption text,media_id uuid,target_at timestamptz,fingerprint text,state text,published_at timestamptz,clase text);
create table bt_social.tiktok_config(activo bool);insert into bt_social.tiktok_config values(true);
create table bt_social.tiktok_posts(media_id uuid,tipo text default 'publicar',texto text,estado text,creado timestamptz default now());
"""
try:
 run(B+'/initdb','-D',D+'/d','-A','trust','--no-sync')
 run(B+'/pg_ctl','-D',D+'/d','-o',f"-k {D} -c listen_addresses=''",'-w','-l',D+'/log','start')
 try:
  f=re.search(r'create function bt_social\.borrable.*?\$f\$;',(R/'supabase/migrations/20261229200000_beditours_borrar_solo_confirmado.sql').read_text().split('-- Facebook e Instagram')[1],re.S).group(0)
  r=subprocess.run([*pre,B+'/psql','-h',D,'-U','postgres','-v','ON_ERROR_STOP=1','-q'],input=base+f+(R/'tests/borrado-redes.sql').read_text(),cwd='/tmp',capture_output=True,text=True)
  assert r.returncode==0 and 'BORRADO_REDES_OK' in r.stderr,r.stderr[-900:]
 finally:run(B+'/pg_ctl','-D',D+'/d','-m','immediate','stop')
finally:shutil.rmtree(D,ignore_errors=True)
print('Borrado de archivos de redes: solo con todas las redes confirmadas OK')
