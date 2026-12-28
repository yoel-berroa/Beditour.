"""Pone el video explicativo de cada actividad en su página del parque, sin regenerar la página.
Uso: python3 scripts/parque/videos.py && python3 scripts/i18n/build.py
crear.py está atrasado respecto a las páginas publicadas («Todo esto está incluido» y el nombre): no usarlo para esto."""
import json,re,html
from pathlib import Path
R=Path(__file__).resolve().parents[2];e=html.escape
VIDEO={'zip-line-punta-cana':dict(id='O2JfFNRxpbg',portada='assets/parque/video-zipline-es.webp',subido='2026-12-28T00:10:00-04:00',dura='PT3M53S',minutos=4,nombre='Zip line en Punta Cana: así es la excursión, paso a paso',corto='Zip line en Punta Cana, paso a paso',alt='Mujer con casco aterriza en el agua en la zip line, junto a la cotorra Bedi',
 cuenta='Bedi, la cotorra de Beditours, explica el zip line en Punta Cana: recogida en el hotel, charla de seguridad, circuito de seis líneas con puente colgante, Mega Splash, cenote, almuerzo, turnos, combos, qué incluye y qué llevar.'),
'buggy-vip-punta-cana':dict(id='asEGWz7jDVw',portada='assets/parque/video-buggy-es.webp',subido='2026-12-28T01:01:31-04:00',dura='PT3M57S',minutos=4,nombre='Buggy en Punta Cana: así es la excursión, paso a paso',corto='Buggy en Punta Cana, paso a paso',alt='Dos personas cubiertas de lodo en un buggy, junto a la cotorra Bedi',cuenta='Bedi, la cotorra de Beditours, explica cómo es el buggy de Bávaro Adventure Park, en Punta Cana: la recogida en tu hotel, la ruta privada, la pista todoterreno, el cenote Blue Lagoon, el almuerzo y los combos que puedes armar.'),
'polaris-punta-cana':dict(id='CDTg00crQY8',portada='assets/parque/video-polaris-es.webp',subido='2026-12-28T01:10:27-04:00',dura='PT3M59S',minutos=4,nombre='Polaris en Punta Cana: así es la excursión, paso a paso',corto='Polaris en Punta Cana, paso a paso',alt='Dos todoterrenos cruzan un charco de lodo, junto a la cotorra Bedi',cuenta='Bedi, la cotorra de Beditours, explica cómo es el Polaris de Bávaro Adventure Park, en Punta Cana: la recogida en tu hotel, la ruta de la selva, la pista todoterreno, el cenote Blue Lagoon, el almuerzo y los combos que puedes armar.'),
'paseo-a-caballo-punta-cana':dict(id='wmG4rxEoYDU',portada='assets/parque/video-caballo-es.webp',subido='2026-12-28T01:18:56-04:00',dura='PT3M36S',minutos=4,nombre='Paseo a caballo en Punta Cana: así es la excursión, paso a paso',corto='Paseo a caballo en Punta Cana, paso a paso',alt='Dos personas a caballo por un sendero verde, junto a la cotorra Bedi',cuenta='Bedi, la cotorra de Beditours, explica cómo es el paseo a caballo en Punta Cana: la recogida en tu hotel, los senderos con guía, el cenote Blue Lagoon, el almuerzo y los combos que puedes armar.')}
def video(slug):return bloque(VIDEO[slug]) if slug in VIDEO else ''
def bloque(v):
 b=re.search(r'<!-- bt-solo-es:start -->[\s\S]*?<!-- bt-solo-es:end -->',(R/'isla-saona.html').read_text())[0];viejo=re.search(r'watch\?v=([\w-]+)',b)[1]
 j=json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',b)[1]);j.update(name=v['nombre'],description=v['cuenta'],thumbnailUrl='https://beditours.com/'+v['portada'],uploadDate=v['subido'],duration=v['dura'],embedUrl='https://www.youtube-nocookie.com/embed/'+v['id'])
 for patron,nuevo in ((r'(</h2><p>)[^<]*',f"Bedi, nuestra cotorra guía, te lo cuenta todo en {v['minutos']} minutos."),(r'(id="bt-video" [^>]*aria-label=")[^"]*','Reproducir el video: '+e(v['corto'])),(r'(<img src=")[^"]*',v['portada']),(r'(<img [^>]*alt=")[^"]*',e(v['alt'])),(r"(f\.title=')[^']*",v['nombre']),(r'(<script type="application/ld\+json">).*?(?=</script>)',json.dumps(j,ensure_ascii=False,separators=(',',':')))):
  b,n=re.subn(patron,lambda m:m[1]+nuevo,b);assert n==1,(v['id'],patron)
 return b.replace(viejo,v['id'])
for slug in VIDEO if __name__=='__main__' else ():
 f=R/(slug+'.html');s=re.sub(r'<!-- bt-solo-es:start -->[\s\S]*?<!-- bt-solo-es:end -->','',f.read_text());k='<section aria-labelledby="jet-gallery-title"';assert s.count(k)==1,slug
 f.write_text(s.replace(k,video(slug)+k));print(slug)
