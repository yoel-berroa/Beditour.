"""Elige solo el estilo que mejor le va a la temática de cada video."""
import json,sys
from pathlib import Path
aqui=Path(__file__).resolve().parent
sys.path.insert(0,str(aqui))
import fotos
ESTILOS=('pegatinas','collage','show','trazo','liquido','cristal')
# Puntos por escena: qué se cuenta. Rutas y datos → pegatinas; agua → líquido; grupos → show; etc.
ESCENA={'camino':{'pegatinas':3},'hotel':{'pegatinas':3},'calendario':{'pegatinas':3},'pago':{'pegatinas':3},'maleta':{'pegatinas':2,'trazo':2},'muelle':{'pegatinas':1},
 'ballena':{'collage':3,'liquido':1},'ciudad':{'collage':3,'trazo':1},'cueva':{'liquido':2,'collage':2},'buggy':{'show':3,'trazo':1},'safari':{'show':2},
 'caballo':{'trazo':3},'rancho':{'trazo':1},'cascada':{'liquido':3},'delfin':{'liquido':3,'show':1},'arrecife':{'liquido':3},'piscina':{'liquido':3},'playa':{'liquido':2,'cristal':1},
 'catamaran':{'liquido':2,'cristal':1},'motomaran':{'liquido':1},'lancha':{'cristal':3,'liquido':1},'regreso':{'cristal':1},'foto':{'show':3}}
RUTA={'/saona-vip-4-playas':{'cristal':7},'/barco-privado':{'cristal':4},'/lancha-privada':{'cristal':3},'/buggy':{'show':3},'/santo-domingo':{'collage':3},'/delfines-punta-cana':{'liquido':2},'/samana':{'trazo':2},'/isla-saona':{'liquido':2},'/isla-catalina':{'liquido':2},'/jet-ski-punta-cana':{'liquido':3},
 '/bavaro-adventure-park-punta-cana':{'show':3},'/buggy-vip-punta-cana':{'show':3},'/polaris-punta-cana':{'show':3},'/zip-line-punta-cana':{'show':3},'/paseo-a-caballo-punta-cana':{'trazo':3},'/sacred-river-punta-cana':{'liquido':3},'/polaris-de-noche-punta-cana':{'show':3},'/sacred-river-de-noche-punta-cana':{'collage':3},'/catamaran-privado-punta-cana':{'cristal':4}}
def puntos(g):
 r=dict.fromkeys(ESTILOS,0.);n=[e['escena'] for e in g['escenas'] if e['escena'] not in('inicio','pregunta','cierre')]
 for s in n:
  for k,v in ESCENA.get(s,{}).items():r[k]+=v/max(1,len(n))**.8
 for k,v in RUTA.get(g['ruta'],{}).items():r[k]+=v*.35
 return r
def elegir(clave,G,usados=()):
 """Manda la temática: el estilo que más le conviene al video, aunque se repita (decisión del propietario)."""
 p=puntos(G[clave]);return max(ESTILOS,key=lambda s:(p[s],-ESTILOS.index(s)))
FIG={'camino':['bus','pin'],'hotel':['hotel','bus'],'muelle':['coctel','lancha'],'motomaran':['lancha','ola'],'ballena':['ballena','ola'],'safari':['bus','flor'],'caballo':['palma','brujula'],'cascada':['gotas','palma'],'rancho':['coco','flor'],'playa':['sombrilla','sol'],'regreso':['sol','bus'],'delfin':['delfin','gotas'],'arrecife':['mascara','pez'],'piscina':['aro','pez'],'buggy':['gafas','brujula'],'ciudad':['camara','brujula'],'cueva':['gotas','camara'],'pago':['check','calendario'],'calendario':['calendario','reloj'],'maleta':['gafas','sombrilla'],'catamaran':['velero','ola'],'lancha':['lancha','coctel'],'foto':['camara','flor'],'inicio':['sol','palma'],'pregunta':['sol','flor'],'cierre':['isla','sol']}
import re
def presentar(spec,l):
 """Bedi, la cotorra, saluda y dice su nombre al empezar cada video."""
 e=spec['escenas'][0];v=re.sub(r"^(¡Hola!|Hi!|Hello!)\s*",'',e['voz']);v=re.sub(r"^(Soy tu guía de Beditours\.|I'm your (guide from Beditours|Beditours guide)\.)\s*",'',v)
 e['voz']=("¡Hola! Soy Bedi, la cotorra. " if l=='es' else "Hi! I'm Bedi, the parrot. ")+v;spec['saludo']='Soy Bedi' if l=='es' else "I'm Bedi"
def turno(usados):
 """Prueba de dos comienzos (propietario, 29-dic-2026): dos videos con pregunta y dos con un dato, para que cada idioma pase por los dos."""
 return ('pregunta','dato')[len(usados)//2%2]
def gancho(spec,g,hoy=None,tipo='pregunta'):
 """Los primeros segundos: tres fotos impactantes del tema y una pregunta o un dato. Bedi se presenta justo después."""
 import datetime
 J=json.loads((aqui/'ganchos.json').read_text());hoy=hoy or datetime.date.today();temporada=(1,8)<=(hoy.month,hoy.day)<=(3,27)
 k='ballena' if temporada and any(e['escena']=='ballena' for e in g['escenas']) else g['ruta'] if g['ruta'] in J else '/'
 T=J[k]['textos'];q=T[(sum(map(ord,g['titulo']))+hoy.toordinal()//7)%len(T)];t=q[('dato_' if tipo=='dato' else '')+g['idioma']];spec['gancho']=tipo
 spec['escenas'].insert(0,dict(escena='gancho',titulo=t,voz=t,foto=q['fotos'][0],fotos=q['fotos'],motivo='gancho',fig=['sol','palma']))
def vestir(spec,g,estilo,comienzo='pregunta'):
 """Añade a cada escena sus fotos reales y sus figuras."""
 fotos.vestir(spec['escenas'],g['ruta'])
 for e in spec['escenas']:e['fig']=FIG.get(e['escena'],['sol','palma'])
 spec['estilo']=estilo;presentar(spec,g['idioma']);gancho(spec,g,tipo=comienzo);return spec
