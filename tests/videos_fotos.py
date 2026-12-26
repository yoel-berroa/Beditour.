"""Comprueba que ningún guion de video enseña una foto de otra cosa.  python3 tests/videos_fotos.py [-v]"""
import sys;from pathlib import Path
R=Path(__file__).resolve().parent.parent;sys.path[:0]=[str(R/'scripts/video'),str(R/'scripts/video/estilos')]
import guiones,elegir,fotos,json
mal=[f'no existe {f}' for f in fotos.CAT if not (R/f).exists()];n=0
for g in json.loads((R/'scripts/video/estilos/ganchos.json').read_text()).values():
 for t in g['textos']:mal+=[f'gancho sin catalogar: {f}' for f in t['fotos'] if f not in fotos.CAT]
G=guiones.todos()
for k,g in G.items():
 sp={'escenas':[dict(e) for e in g['escenas']]};elegir.vestir(sp,g,elegir.elegir(k,G))
 for e in sp['escenas'][1:]:
  if '-v' in sys.argv:print(k[:34],e['escena'],'|',e['voz'][:120],'|',' > '.join(q['motivo']+'='+q['foto'].split('/')[-1] for q in e['tramos']))
  for q in e['tramos']:
   n+=1
   if q['motivo'] not in ('general','indicada en el guion') and not fotos.muestra(q['foto'],q['motivo']):mal.append(f"{k}: dice {q['motivo']} y enseña {q['foto']}")
   if q['foto'] in fotos.CAT and q['motivo'] in ('general','indicada en el guion') and g['ruta']!='/' and not fotos.de(fotos.CAT[q['foto']],g['ruta']):mal.append(f"{k}: foto de otra excursión {q['foto']}")
  if e['escena']!='cierre':
   for c,t in fotos.menciones(e['voz']):
    if fotos.busca(t,g['ruta'],[]) and not any(fotos.muestra(q['foto'],t) for q in e['tramos']) and e['tramos'][0]['motivo']!='indicada en el guion':mal.append(f'{k}: nombra {t} y no lo enseña')
print(f'{len(G)} guiones, {n} fotos revisadas,',len(mal),'errores');print('\n'.join(mal));sys.exit(bool(mal))
