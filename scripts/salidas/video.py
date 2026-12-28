"""Pone en su página el video explicativo (español) de una excursión, cuando ya está en YouTube.
Uso: python3 scripts/salidas/video.py <página> <id de YouTube>   Ej.: python3 scripts/salidas/video.py samana AbCdEfGhIjK
Sin argumentos vuelve a colocar los que ya tienen id. Datos en videos-rutas.json. Las páginas por salida las escribe crear.py."""
import sys,json,re,subprocess,datetime
from pathlib import Path
R=Path(__file__).resolve().parents[2];F=R/'scripts/salidas/videos-rutas.json';sys.path.insert(0,str(R/'scripts/parque'))
V=json.loads(F.read_text())
def bloque(slug):
 import videos
 return videos.bloque(V[slug]) if V.get(slug,{}).get('id') else ''
SOLO=r'<!-- bt-solo-es:start -->[\s\S]*?<!-- bt-solo-es:end -->';GAL=r'<section(?: class="[\w-]*gallery"[^>]*| aria-labelledby="jet-gallery-title")>'
def pon(t,slug):
 b=bloque(slug);t=re.sub(SOLO,'',t);assert len(re.findall(GAL,t))==1,slug
 return re.sub(GAL,lambda m:b+m[0],t)
if __name__=='__main__':
 if len(sys.argv)==3:
  slug,i=sys.argv[1:];assert re.fullmatch(r'[\w-]{11}',i) and slug in V,'página o id no válidos'
  V[slug].update(id=i,subido=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-4))).replace(microsecond=0).isoformat());F.write_text(json.dumps(V,ensure_ascii=False,indent=1)+'\n')
 for slug in V:
  f=R/(slug+'.html')
  if '-desde-' not in slug and V[slug]['id']:f.write_text(pon(f.read_text(),slug));print(slug)
 # Dos veces: la primera crea las versiones pequeñas de la portada en la página española y la segunda las lleva a los demás idiomas.
 for c in (['scripts/salidas/crear.py'],['scripts/fotos.py'],['scripts/i18n/build.py'],['scripts/i18n/build.py'],['tests/catalog.py']):subprocess.run([sys.executable,*c],cwd=R,check=True)
