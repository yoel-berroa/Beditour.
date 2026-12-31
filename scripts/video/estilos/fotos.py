"""Une lo que dice cada escena con una foto que de verdad muestra eso.
catalogo.json dice qué lugar es cada foto y qué se ve. Una foto que no está en el catálogo no se usa nunca.
Cuando la voz nombra varios lugares, la foto cambia en el momento en que se nombra cada uno («tramos»).
Si no hay foto de lo que se menciona, sale el dibujo de esa situación; si no se menciona nada concreto, una foto general de esa excursión."""
import json,re
from pathlib import Path
aqui=Path(__file__).resolve().parent
CAT=json.loads((aqui/'catalogo.json').read_text())
# tema: (cómo se menciona en español o inglés, dibujo si no hay foto)
TEMAS={
 'desayuno':(r'desayun|breakfast','muelle'),
 'hotel':(r'hotel|recog|pick(ed)?[ -]?(you )?up|hosped|alojamiento|apartament|apartment|staying|transporte (de|terrestre)|transport','hotel'),
 'carretera':(r'carretera|by road|(?<!to )(?<!can )(?<!you )\bdrive\b(?! the buggy)|de viaje\b|de camino|taxi|2 horas de|2 hours (from|away)|on the road','camino'),
 'ropa':(r'\bropa\b|clothes|clothing|traje de baño, toalla|swimsuit, towel|¿qué llevo|what (should|do) i (bring|wear)|muda|calzado|shoes',"maleta"),
 'pago':(r'tarjeta|paypal|efectivo|\bcash|\bcard\b|adelanto|deposit|40 ?%|cómo (se )?(pagar|reserv)|entra a beditours|go to beditours|how (do|to) .*(book|pay)','pago'),
 'fecha':(r'\bfecha|\bdates?\b|25 de diciembre|december 25|25 december|departures|what days|qué días|cancel|24 hor|24 hour|mal tiempo|bad weather|lluev|rains|cambio de planes|change of plans|turnos? cada|time slots|shifts','calendario'),
 'canitas':(r'cañitas|canitas',None),'ballena':(r'ballena|whale',None),'safari':(r'safari',None),'casitas':(r'casitas|colou?rful houses|pueblo de samaná|town of samaná|samaná town|santa bárbara',None),
 'caballo':(r'caballo|horse',None),'rancho':(r'\brancho|\branch',None),'cascada':(r'cascada|salto|waterfall|el limón',None),'cayo':(r'cayo levantado',None),
 'almuerzo':(r'almuerzo|almorz|almorzamos|lunch|vegetarian',None),
 'piscina_natural':(r'piscina natural|natural pool',None),'estrella':(r'estrella de mar|starfish',None),'catamaran':(r'catamar',None),'motomaran':(r'motomar|motorized catamaran|embarcamos|we board',None),'bayahibe':(r'bayah',None),
 'catuano':(r'catuano',None),'mano_juan':(r'mano juan',None),'tortugas':(r'tortuga|turtle',None),'toro':(r'el toro',None),'abanico':(r'abanico',None),'manglares':(r'manglar|mangrove',None),
 'snorkel':(r'snorkel|arrecife|\breef',None),
 'tres_ojos':(r'tres ojos',None),'faro':(r'faro a col|columbus lighthouse',None),'palacio':(r'palacio nacional|national palace',None),'malecon':(r'malecón',None),'colonial':(r'zona colonial|colonial (zone|city)',None),'catedral':(r'catedral|cathedral',None),'panteon':(r'panteón|pantheon',None),'alcazar':(r'alcázar',None),
 'macao':(r'macao',None),'cenote':(r'cenote',None),'kayo_familiar':(r'kayo familiar|family kayo',None),'familiar_tubos':(r'familiar de tubos|family tub',None),'clasico':(r'clásico|classic',None),'kayo':(r'\bkayo\b(?! familiar)',None),'atv':(r'\batv\b|four wheel',None),'buggy':(r'buggy|conduc|\bdriv',None),
 'foca':(r'foca|león marino|sea lion|\bseal\b',None),'aves':(r'\baves\b|aviario|bird|aviary',None),'delfin':(r'delf|dolphin|funtastic|explorer|excellen',None),
 # Bávaro Adventure Park
 'zipline':(r'zip ?line',None),'mega_splash':(r'mega splash',None),'puente':(r'puente colgante|hanging bridge',None),'polaris':(r'polaris',None),'sacred_river':(r'sacred river',None),'jungle_river':(r'jungle river',None),'piscina_cascada':(r'piscina con cascada|waterfall pool',None),'laberinto':(r'laberinto|\bmaze\b',None),'pueblo':(r'pueblo dominicano|dominican village',None),'coctel':(r'cóctel|cocktail',None),'cena':(r'\bcena\b|dinner',None),
 'lancha':(r'lancha|speedboat',None),'barco':(r'barco privado|private boat',None),'jetski':(r'jet ?ski',None),
 'playa':(r'(?<!macao )(?<!toro )(?<!abanico )\b(playas?|beach(es)?)\b(?! (macao|el toro|abanico))',None)}
# Al nombrar otro destino sale una foto general de ese destino.
DESTINOS={'/saona-vip-4-playas':r'saona vip','/isla-saona':r'(isla )?saona(?! vip)( island)?','/isla-catalina':r'(isla )?catalina( island)?','/santo-domingo':r'santo domingo','/samana':r'samaná','/buggy':r'(?!)','/delfines-punta-cana':r'(?!)'}
NEGADO=re.compile(r"sin (el avistamiento|ballenas)|fuera de la temporada de ballenas|without (the )?whales?( watching)?|outside (of )?whale season|except whale[^.,]*",re.I)
def de(c,ruta):
 """La foto es de esa página, o de otra que la comparte («tambien»)."""
 return c['ruta']==ruta or ruta in c.get('tambien',())
def menciones(txt):
 """[(posición, tema)] en el orden en que se dicen; el tema «/ruta» es un destino."""
 s=NEGADO.sub(lambda m:' '*len(m[0]),txt);r=[]
 for k,p in [*((k,p) for k,(p,_) in TEMAS.items()),*DESTINOS.items()]:
  r+=[(m.start(),m.end(),k) for m in re.finditer(p,s,re.I)]
 fin=-1;v=[]
 for a,b,k in sorted(r,key=lambda q:(q[0],-q[1])):
  if a>=fin:v.append((a,k));fin=b
 return v
def busca(tema,ruta,usadas):
 """Foto que muestra ese tema, «d:dibujo» si no hay foto, o None."""
 if tema.startswith('/'):ruta,tema=tema,'general'
 L=[f for f,c in CAT.items() if tema in c['temas'] and (de(c,ruta) or ruta=='/' and tema!='playa')]
 if L:return min(L,key=usadas.count)
 return 'd:'+TEMAS[tema][1] if tema in TEMAS and TEMAS[tema][1] else None
def muestra(foto,tema):
 if foto.startswith('d:'):return tema in TEMAS and TEMAS[tema][1]==foto[2:]
 return CAT[foto]['ruta']==tema if tema.startswith('/') else tema in CAT[foto]['temas']
def general(ruta,usadas):
 L=[f for f,c in CAT.items() if 'general' in c['temas'] and (de(c,ruta) or ruta=='/' and 'playa' in c['temas'])]
 L=[f for f in L if CAT[f]['ruta']==ruta] or L # propietario, 31-dic-2026: un video de una excursión solo enseña esa excursión
 return min(L,key=lambda f:(usadas.count(f),usadas.count(CAT[f]['ruta'])))
def tramos(e,ruta,usadas):
 """Lista de {c: letra de la voz donde cambia, foto, motivo}."""
 r=[]
 for c,k in menciones(e['voz']) if e['escena']!='cierre' else []:
  if r and muestra(r[-1]['foto'],k):continue
  f=busca(k,ruta,usadas+[q['foto'] for q in r])
  if f:r.append(dict(c=c,foto=f,motivo=k))
 if not r and e['escena']!='cierre':
  for _,k in menciones(' · '.join(filter(None,(e.get('titulo'),e.get('texto'))))):
   f=busca(k,ruta,usadas)
   if f:r=[dict(c=0,foto=f,motivo=k)];break
 r=r or [dict(c=0,foto=general(ruta,usadas),motivo='general')]
 r[0]['c']=0;return r
def vestir(escenas,ruta):
 usadas=[]
 for e in escenas:
  if e['escena']=='gancho':malas=[f for f in e['fotos'] if f not in CAT]
  else:
   if e.get('foto'):e['tramos']=[dict(c=0,foto=e['foto'],motivo='indicada en el guion')]
   else:e['tramos']=tramos(e,ruta,usadas)
   e['foto']=e['tramos'][0]['foto'];malas=[q['foto'] for q in e['tramos'] if not q['foto'].startswith('d:') and q['foto'] not in CAT]
  if malas:raise SystemExit('Foto sin catalogar: '+', '.join(malas))
  for q in e.get('tramos') or [dict(foto=f) for f in e['fotos']]:
   usadas.append(q['foto'])
   if q['foto'] in CAT:usadas.append(CAT[q['foto']]['ruta'])
