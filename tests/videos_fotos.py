"""Comprueba que ningún guion de video enseña una foto de otra cosa ni dice un precio.  python3 tests/videos_fotos.py [-v]"""
import sys;from pathlib import Path
R=Path(__file__).resolve().parent.parent;sys.path[:0]=[str(R/'scripts/video'),str(R/'scripts/video/estilos')]
import guiones,elegir,fotos,json
mal=[f'no existe {f}' for f in fotos.CAT if not (R/f).exists()];n=0
for g in json.loads((R/'scripts/video/estilos/ganchos.json').read_text()).values():
 for t in g['textos']:mal+=[f'gancho sin catalogar: {f}' for f in t['fotos'] if f not in fotos.CAT]
crudo={**json.loads((R/'scripts/video/excursiones.json').read_text()),**json.loads((R/'scripts/video/guias.json').read_text())}
for k,v in crudo.items():
 for l in ('es','en') if k!='_' else ():
  if guiones.con_precio(dict(v[l],titulo='')):mal.append(f'{k}-{l}: el guion dice un precio')
for g in json.loads((R/'scripts/video/estilos/ganchos.json').read_text()).values():
 for t in g['textos']:
  if any(not t.get(k) or '?' in t[k] or len(t[k])>62 for k in ('dato_es','dato_en')):mal.append('comienzo con dato: '+t['es'])
assert [elegir.turno([0]*n) for n in range(5)]==['pregunta','pregunta','dato','dato','pregunta']
for g in json.loads((R/'scripts/video/estilos/ganchos.json').read_text()).values():
 if guiones.PRECIO.search(json.dumps(g,ensure_ascii=False)):mal.append('gancho con precio')
G=guiones.todos(cola=True)
for k,g in G.items():
 sp={'escenas':[dict(e) for e in g['escenas']]};elegir.vestir(sp,g,elegir.elegir(k,G))
 for e in sp['escenas'][1:]:
  if '-v' in sys.argv:print(k[:34],e['escena'],'|',e['voz'][:120],'|',' > '.join(q['motivo']+'='+q['foto'].split('/')[-1] for q in e['tramos']))
  for q in e['tramos']:
   n+=1
   if q['motivo'] not in ('general','indicada en el guion') and not fotos.muestra(q['foto'],q['motivo']):mal.append(f"{k}: dice {q['motivo']} y enseña {q['foto']}")
   if q['foto'] in fotos.CAT and q['motivo'] in ('general','indicada en el guion') and g['ruta']!='/' and not fotos.de(fotos.CAT[q['foto']],g['ruta']):mal.append(f"{k}: foto de otra excursión {q['foto']}")
  if e['escena']=='cierre' and g['ruta']!='/' and any(c['ruta']==g['ruta'] and 'general' in c['temas'] for c in fotos.CAT.values()):
   mal+=[f"{k}: el final enseña otra excursión {q['foto']}" for q in e['tramos'] if q['foto'] in fotos.CAT and fotos.CAT[q['foto']]['ruta']!=g['ruta']]
  if e['escena']!='cierre':
   for c,t in fotos.menciones(e['voz']):
    if fotos.busca(t,g['ruta'],[]) and not any(fotos.muestra(q['foto'],t) for q in e['tramos']) and e['tramos'][0]['motivo']!='indicada en el guion':mal.append(f'{k}: nombra {t} y no lo enseña')
# Un dato que cambia de ortografía en la web descartaba el guion y ese día salía un video de otra cosa (Samaná, 6-ene-2027).
import datetime
for q in guiones.ROTACION:
 for l in ('es','en'):
  if f'{q}-{l}' not in G:mal.append(f'{q}-{l}: guion descartado, revisar «verifica» en excursiones.json')
 if not any(k.startswith(f'v2-{q}-') for k in G):mal.append(f'{q}: sin preguntas de segunda vuelta')
E_=json.loads((R/'scripts/video/excursiones.json').read_text())
for j in range(5,90):
 d=datetime.date(2027,1,1)+datetime.timedelta(j);k=guiones.rotacion(d-datetime.timedelta(6),['zipline-es'],G)
 if k not in G or G[k]['ruta']!=E_[guiones.ROTACION[j%18]]['ruta']:mal.append(f'{d}: {k} no es de la excursión del día')
 if 18<=j<36 and not k.startswith('v2-'):mal.append(f'{d}: {k} repite el video de la primera vuelta')
sys.modules.setdefault('numpy',__import__('types').ModuleType('numpy'))
import re,voz
for k,g in G.items():
 for e in g['escenas']:
  if re.search(r'\d[.,]\d',voz.hablado(e['voz'],g['idioma'])):mal.append(f"{k}: la voz se cortaría en un número con punto: {e['voz']}")
assert voz.hablado('La estatura mínima es de 1.30 metros.','es')=='La estatura mínima es de un metro 30.'
print(f'{len(G)} guiones, {n} fotos revisadas,',len(mal),'errores');print('\n'.join(mal));sys.exit(bool(mal))
