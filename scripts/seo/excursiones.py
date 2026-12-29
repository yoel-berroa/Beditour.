"""Lista de excursiones para el SEO, siempre al día (propietario, 29-dic-2026): toda página con formulario de reserva que esté en el sitemap entra sola.
La llama scripts/i18n/build.py en cada publicación. La leen, sin volver a desplegar nada: el ciclo de SEO (growth-cycle), las búsquedas de los lunes (busquedas.ts) y el estudio de los martes."""
import json,re,datetime
from pathlib import Path
R=Path(__file__).resolve().parents[2];F=R/'scripts/seo/excursiones.json'
LUGAR=re.compile(r'\b(punta cana|bayahibe|santo domingo|samana|saona|catalina)\b')
def frase(slug):
 """Cómo lo buscaría una persona, sacado de la dirección de la página."""
 s=slug.replace('-',' ');resto=re.sub(r'\b(isla|desde)\b','',LUGAR.sub('',s)).strip()
 if not LUGAR.search(s):s+=' punta cana'
 return ('excursion ' if not resto else '')+s
def paginas():
 mapa=(R/'sitemap.xml').read_text()
 return sorted(f.stem for f in R.glob('*.html') if re.search(r'<form[^>]*id="(bt-form|booking-form)"',f.read_text()) and f'<loc>https://beditours.com/{f.stem}</loc>' in mapa)
def actualizar():
 antes={x['page']:x for x in json.loads(F.read_text())} if F.exists() else {};hoy=(datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(hours=4)).date().isoformat()
 L=[dict(page='/'+s,frase=frase(s),alta=antes.get('/'+s,{}).get('alta',hoy)) for s in paginas()]
 o=R/'supabase/functions/growth-cycle/optimizer.ts';t=o.read_text();n=re.sub(r'const respaldo=\[.*?\];',lambda m:'const respaldo='+json.dumps([x['page'] for x in L],separators=(',',':'))+';',t,count=1);assert 'const respaldo=' in t;n==t or o.write_text(n)
 F.write_text('[\n'+',\n'.join(' '+json.dumps(x,ensure_ascii=False) for x in L)+'\n]\n');return [x for x in L if x['page'] not in antes]
if __name__=='__main__':print('Nuevas:',[x['page'] for x in actualizar()])
