"""Hoteles que se reconocen al reservar. Uso: python3 scripts/hoteles/agregar.py  (se puede repetir)
Cruce de Google Maps, Expedia, el mapa de hoteles de Punta Cana Travel Blog y noticias de aperturas (1/1/2027).
Añade a assets/hoteles.json (general), al parque y a delfines SIN hora: el cliente elige turno y la hora se le da después (propietario).
Los de la capital van aparte: assets/hoteles-capital.json. También escribe scripts/hoteles/conocidos.sql para los avisos de hotel nuevo.
Casa de Campo y los hoteles de la ciudad de La Romana quedan fuera a propósito: no tienen taxi fijado; van por coordinar."""
import json,re,unicodedata
from pathlib import Path
R=Path(__file__).resolve().parents[2]
limpio=lambda s:re.sub(r'[^a-z0-9]+',' ',re.sub(r'\bhotel\b','',''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c)).lower())).strip()
def zona(z,t):return [(p[0].strip(),z,[a.strip() for a in p[1:]]) for p in (l.split('|') for l in t.strip().split('\n'))]
NUEVOS=zona('Bávaro','''Lopesan Caoba Lagoon|Caoba Lagoon
Lopesan Splash Cove|Splash Cove
Lopesan Serenity Bay|Serenity Bay
Unique by Lopesan|Unique by Lopesan Costa Bavaro
Riu Palace Macao|Hotel Riu Palace Macao
Royalton Splash|Royalton Splash Punta Cana
Royalton Hideaway|Royalton Hideaway Punta Cana
HM Bávaro Beach|HM Bavaro Beach
Tropical Deluxe Princess
Caribe Deluxe Princess
Princess Family Club Bávaro|Princess Family Club
Iberostar Selection Coral Bávaro|Iberostar Coral Bavaro
Bahía Príncipe Esmeralda|Bahia Principe Luxury Esmeralda|Bahia Principe Explore Esmeralda
Bahía Príncipe Turquesa|Bahia Principe Grand Turquesa|Bahia Principe Explore Turquesa
Bahía Príncipe Legend|Bahia Principe Explore Legend|Bahia Principe Leyend
VIK Cayena Beach|VIK Hotel Cayena Beach
Impressive Royal|Impressive Royal Punta Cana
Royal Beach Hotel|Royal Beach Hotel Punta Cana
AC Hotel Punta Cana|AC Hotel by Marriott Punta Cana
NH Punta Cana|NH Punta Cana Hotel
DoubleTree Punta Cana Downtown|Doubletree by Hilton Punta Cana Downtown
Cortecito Inn|Hotel Cortecito Inn Bavaro|Cortesito Inn|Hotel Cortesito Inn Bavaro
Check-In El Cortecito|Hotel Checkin El Cortecito|Hotel Checkin El Cortecito Beach
Los Corales Beach Village
The Sanctuary at Los Corales
Art Villa Dominicana|Hotel Art Villa Dominicana
Las Rosas de Punta Cana|Hotel Las Rosas de Punta Cana|Hostal las Rosas
Noé Hotel|Noe Hotel Punta Cana
Hotel Maracas|Hotel Maracas Punta Cana
Hotel Marimba|Hotel Marimba Punta Cana
Hotel Canela
Hotel El Imperio|Hotel El Imperio Punta Cana
Honky Tonk Punta Cana
Hotel Flamboyan|Bavaro Punta Cana Hotel Flamboyan
Yara Hotel
The MT Hotel|MT Hotel
Ruka Hotel
Hotel Neon
Hotel Castillo Real
Casas del Mar|Casas del Mar Hotel Beach & Spa
Karimar Beach Condo|Karimar Beach Condo Hotel
Costa Atlántica|Costa Atlantica Bavaro
Playa Coral Condominium
Sunset Club Tropical|Sunset Club Tropical & Suites
Capriccio Mare|Hotel Capriccio Mare y Restaurante
La Piazzetta Grand Hotel|La Piazetta Grand Hotel Bavaro Beach|La Piazzetta Suites
Villa Blanca Beach Club
Next Nivel|Apartahotel Next Nivel
Riviera Punta Cana|Riviera Punta Cana Eco Travelers House
Gava Hostel
Punta Cana Hostel
Bella Vida Hotel|Bella Vida Hotel Punta Cana''')+zona('Macao / Bávaro','''Moon Palace The Grand|Moon Palace The Grand Punta Cana|Moon Palace Punta Cana
Hostal Johnnier Macao|Hostal Johnnier Macao Punta Cana
Privaty Macao''')+zona('Uvero Alto','''W Punta Cana|W Hotel Punta Cana
Le Sivory Punta Cana
Playa Palmera|Playa Palmera Beach Resort
El Beso at Ocean El Faro|Ocean El Faro El Beso''')+zona('Cabeza de Toro','''Hyatt Vivid|Hyatt Vivid Punta Cana
Catalonia Punta Cana
Serenade Caribe Club
Serenade All Suites|Serenade All Suites Resort
Bakour Suites|Bakour Suites Punta Cana|Bakur Punta Cana''')+zona('Cap Cana','''Azul Beach Cap Cana|Azul Beach Punta Cana|Azul Beach Resort Cap Cana
AlSol Del Mar|Al Sol Del Mar|Del Mar by Joy Resorts
AlSol Tiara|AlSol Tiara Collection Cap Cana|Al Sol Tiara
AlSol Luxury Village|Al Sol Luxury Village
Golden Bear Lodge|Golden Bear Lodge Cap Cana''')+zona('Punta Cana','''Serena Village
Hotel Costa Love|Costa Love
Bavaro Green|Hotel Bavaro Green
Gran Real Punta Cana|Hotel Gran Real Punta Cana|Hostal Gran Real Punta Cana
My Home Hotel|My Home Hotel Punta Cana''')+zona('Bayahibe','''Villa Iguana|Hotel Villa Iguana
Villa Baya|Aparta-Hotel Villa Baya|Apartahotel Villa Baya
Hotel Bayahibe (en el pueblo)
Bayahibe Guesthouse|Bayahibe Guest House
All Seasons Bayahibe|Hotel All Seasons Bayahibe|All Seasons Hotel Bayahibe
El Pulpo|Hotel El Pulpo|Bayahibe Hotel El Pulpo
Casual On the Beach|Casual On the Beach Bayahibe|Hotel Soficu On The Beach
Casual Green Village|Green Village Bayahibe|Casual Green Village Bayahibe
Casual Edén Bayahibe|Casual Eden Bayahibe|El Eden Dominicus|Soficu Hotel El Eden Dominicus
Llave del Mar|Llave Del Mar Hotel
Cadaqués Caribe|Cadaques Caribe Resort & Villas|Cadaques Caribe Apartment
Tracadero|Tracadero Beach Resort
Hotel Alkquimia
Capriccio Bayahibe|Hotel Capriccio by Alkquimia
Villa Luna Bayahibe|B&B Villa Luna
Azure Breeze|Hotel Azure Breeze
Ki-Ra Holistic Living
Hostal Magallanes Bayahibe
Caribbean Revelation|Hotel Boutique Caribbean Revelation
Playa Blanca Bayahibe|Playa Blanca Bed & Breakfast
Up Bayahibe
Altea Tropical Inn|Altea Lodge
Whala Bayahibe|whala!bayahibe''')
# Nombres nuevos de hoteles que ya estaban.
ALIAS={'Caribe Club Princess':['Caribe Club Princess Beach Resort'],'Princess Bávaro':['Grand Bavaro Princess','Bavaro Princess'],'Iberostar Dominicana':['Iberostar Waves Dominicana'],'Iberostar Punta Cana':['Iberostar Waves Punta Cana'],'Iberostar Bávaro':['Iberostar Selection Bavaro Suites'],
 'Bahía Príncipe Aquamarina':['Bahia Principe Escape Aquamarine','Bahia Principe Grand Aquamarine'],'Bahía Príncipe Ámbar':['Bahia Principe Escape Ambar'],'Bahía Príncipe Punta Cana':['Bahia Principe Explore Punta Cana','Bahia Principe Grand Punta Cana'],'Bahía Príncipe Fantasía':['Bahia Principe Fantasia Punta Cana'],'Bahía Príncipe Bávaro':['Bahia Principe Grand Bavaro'],
 'Chic':['Royalton Chic','Royalton CHIC Punta Cana'],'Excellence del Carmen':['Excellence Carmen Punta Cana'],'Ocean Blue':['Ocean Blue & Sand'],'Serenade':['Serenade Punta Cana','Serenade Punta Cana Beach & Spa Resort'],'Whalas Bávaro':['whala!bavaro','Whala Bavaro'],'Urban Whalas':['whala!urban punta cana','Whala Urban'],'Vista Sol':['Vista Sol Punta Cana'],
 'Iberostar Hacienda':['Iberostar Hacienda Dominicus'],'Alma Bayahibe':['HM Alma de Bayahibe','Hotel HM Alma de Bayahibe'],'Viva Beach':['Viva Dominicus Beach by Wyndham'],'Viva Palace':['Viva Dominicus Palace by Wyndham'],'Dreams Dominicus':['Dreams Dominicus La Romana'],'Sunscape Dominicus':['Sunscape Dominicus La Romana'],'Memories':['Grand Memories Punta Cana','Memories Splash Punta Cana'],
 'Secrets Tides':['Secrets Tides Punta Cana'],'Wyndham Alltra':['Wyndham Alltra Punta Cana'],'Breathless':['Breathless Punta Cana'],'Nickelodeon':['Nickelodeon Punta Cana'],'Dreams Macao':['Dreams Macao Beach','Dreams Macao Beach Punta Cana'],'Secrets Royal':['Secrets Royal Beach Punta Cana'],'Dreams Royal':['Dreams Royal Beach Punta Cana'],'Dreams Onyx':['Dreams Onyx Punta Cana'],'Live Aqua':['Live Aqua Punta Cana'],'Punta Cana Princess':['Punta Cana Princess All Suites'],'Presidential Suites':['Presidential Suites Punta Cana'],'Dreams Flora':['Dreams Flora Resort'],'Sunscape Coco':['Sunscape Coco Punta Cana'],'Club Med':['Club Med Punta Cana'],'St. Regis Cap Cana':['The Residences at The St. Regis Cap Cana'],'Margaritaville Cap Cana':['Margaritaville Island Reserve Cap Cana Hammock']}
# Ya existían en la lista general pero no en la hoja del parque (revisado a mano: los demás están con otro nombre).
FALTAN_PARQUE=['Radisson Blue','Jewel Palm Beach','Iberostar Grand','Meeting Point Riu','Palladium Royal','Alma Bayahibe','Secrets La Romana','Dreams La Romana','Sunscape Dominicus','Viva Palace','Meliá Zel','St. Regis Cap Cana','Margaritaville Cap Cana','Fishing Lodge Cap Cana','Casa Don Luis Cap Cana','Catalonia Royal La Romana','Palmera Bayahibe','Selectum Hacienda','Fiesta Americana Funeeq','Natura Park','Be Live Punta Cana','Bahía Príncipe Fantasía']
CAPITAL=[[x.strip() for x in l.split('|')] for l in '''Renaissance Jaragua|Jaragua|Hotel Jaragua|Renaissance Santo Domingo Jaragua
El Embajador|Embajador|Hotel El Embajador|El Embajador a Royal Hideaway Hotel
Dominican Fiesta|Dominican Fiesta Hotel|Dominican Fiesta Hotel Santo Domingo
Catalonia Santo Domingo
Barceló Santo Domingo|Barcelo Santo Domingo
Sheraton Santo Domingo|Sheraton Santo Domingo Hotel
Crowne Plaza Santo Domingo|Crowne Plaza
InterContinental Santo Domingo|InterContinental Real Santo Domingo|Real InterContinental
JW Marriott Santo Domingo|JW Marriott Hotel Santo Domingo
Marriott Piantini|Santo Domingo Marriott Hotel Piantini
Courtyard Santo Domingo|Courtyard by Marriott Santo Domingo
Courtyard Piantini|Courtyard by Marriott Santo Domingo Piantini
Aloft Piantini|Aloft Santo Domingo|Aloft by Marriott Santo Domingo Piantini
Embassy Suites Santo Domingo|Embassy Suites|Embassy Suites by Hilton Santo Domingo
Homewood Suites Santo Domingo|Homewood Suites|Homewood Suites by Hilton Santo Domingo
Holiday Inn Santo Domingo|Holiday Inn
Hyatt Centric Santo Domingo|Hyatt Centric
Radisson Santo Domingo|Radisson Hotel Santo Domingo
Ramada Princess Santo Domingo|Ramada|Ramada by Wyndham Princess Santo Domingo|Ramada Santo Domingo Princess
Kimpton Las Mercedes|Las Mercedes
Hodelpa Nicolás de Ovando|Nicolas de Ovando
Hodelpa Caribe Colonial|Caribe Colonial
Novus Plaza Hodelpa|Hodelpa Novus Plaza
Billini Hotel|Billini
Casas del XVI|Casas del 16
Boutique Hotel Palacio|Hotel Palacio
Mosquito Boutique Hotel|Mosquito Boutique Hotel Zona Colonial
Colonial Hotel Boutique
Hotel Villa Colonial|Villa Colonial
Hotel Mansión Colonial|Mansion Colonial
El Beaterio|El Beaterio Casa Museo
Conde de Peñalba|Hotel Conde de Penalba
Hotel Discovery
Hotel Doña Elvira|Dona Elvira
Hotel Riazor
Hotel Santander|Hotel Santander SD
Hotel Renacer
Hotel Merey
Hotel Colonial Blanco|Colonial Blanco
Hotel Class Colonial|Class Colonial
Honky Tonk Colonial
RIG Colonial Experience|RIG Puerto Malecon
Gran Hotel Europa|Gran Hotel Europa Santo Domingo
W&P Santo Domingo|W and P Santo Domingo
Mauad Hotel Boutique|Mauad
Weston Suites|Weston Suites & Hotel
Luca Hotel
Cataleya Hotel
Hotel Empyrean|Empyrean Art Deco
Napolitano|Hotel Napolitano|Napolitano Hotel
Hotel Conquistador Santo Domingo|Conquistador
Caribbean Hotel Santo Domingo
City Caribbean Hotel Boutique
Hotel Gazcue
Maison Gautreaux
Bamboo House
VBermor Hotel|VBermor
Hostal 53|Hostal Boutique 53
Hotel La Colonia
La Casona Dorada
Hotel Aladino
Hotel Casa Sánchez|Casa Sanchez Hotel
Hotel Casa Aluge|Casa Aluge
Hotel D' Cornelio|D Cornelio & Spa
Hotel Shakey
Hotel Plaza del Sol
Hotel Plaza Kavia|Plaza Kavia
Plaza Florida Suites|Plaza Florida
Central Suites Tower
Brickell Apart Hotel
Aparta Hotel Drake|Apartahotel Drake Bolivar
Aparta Hotel Tiempo
Apartahotel Alvear
Torres Apart Studio
Aston Rubí City Suites|Aston Rubi City Suites
Stay Here Suites
Hotel Anabella
Hotel Guarocuya|Guarocuya
Hotel San Marco
Hotel Riparbella
Hotel El Señorial
Hotel Lirios del Mar
Malecón Rooms|Malecon Rooms & Hotel
CEDOTURT Hotel Boutique
Hostal San Francisco de Asís
Island Life Hostel
Gato Colonial
Hotelito Bonito
Botanic Garden Hostal
Acuarium Resort Hotel|Acuarium
Tropical Residence & Suites'''.split('\n')]
def une(d,n,extra):
 a=d[n].setdefault('aliases',[]);v={limpio(x) for x in [n,*a]}
 for x in extra:
  if limpio(x) not in v:a.append(x);v.add(limpio(x))
lee=lambda p:json.loads((R/p).read_text())
def escribe(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
gen,par=lee('assets/hoteles.json'),lee('assets/parque/hoteles.json')
claves=lambda d:{limpio(x) for h,v in d.items() for x in [h,*v.get('aliases',[])]}
for n,ex in ALIAS.items():assert n in gen,n;une(gen,n,ex)
for n,z,a in NUEVOS:
 if n not in gen:
  assert not claves(gen)&{limpio(x) for x in [n,*a]},('repetido',n,claves(gen)&{limpio(x) for x in [n,*a]})
  gen[n]={'zone':z,**({'aliases':a} if a else {})}
escribe('assets/hoteles.json',gen)
# La hoja del parque junta hoteles del mismo complejo: comparten hora.
for n,ex in {'Bahía Príncipe Leyend / Esmeralda':['Bahía Príncipe Esmeralda','Bahía Príncipe Legend'],'Bahía Príncipe Bávaro / Turquesa':['Bahía Príncipe Bávaro','Bahía Príncipe Turquesa'],'Bahía Príncipe Aquamarine / Ámbar':['Bahía Príncipe Aquamarina','Bahía Príncipe Ámbar']}.items():
 for x in ex:une(par,n,[x,*gen[x].get('aliases',[])])
k=claves(par)
for n in FALTAN_PARQUE+[x[0] for x in NUEVOS]:
 a=gen[n].get('aliases',[])
 if n in par or k&{limpio(x) for x in [n,*a]}:continue
 par[n]={'zone':gen[n]['zone'],'aliases':a};k|={limpio(x) for x in [n,*a]}
escribe('assets/parque/hoteles.json',par)
# Delfines: las horas de la lista son solo la más temprana de la zona, para saber cuándo cierra; «pending» hace que nunca se muestren.
TURNOS={'Bayahibe':{'B':['08:45']},'Uvero Alto':{'3':['09:00']},'Cabeza de Toro':{'1':['08:35'],'3':['10:35'],'5':['13:10']},'Cap Cana':{'1':['07:55'],'3':['09:55'],'5':['12:25']},'Punta Cana':{'1':['07:55'],'3':['09:55'],'5':['12:25']},
 'Bávaro':{'1':['07:15'],'3':['09:15'],'5':['11:45']},'Macao / Bávaro':{'1':['07:35'],'3':['09:35'],'5':['12:05']}}
delf=lee('assets/delfines/hoteles.json')
# Un nombre que comparten dos hoteles no sirve de alias aquí: daría la hora del otro.
veces={}
for h,v in gen.items():
 for x in {limpio(x) for x in [h,*v.get('aliases',[])]}:veces[x]=veces.get(x,0)+1
solos=lambda n:[a for a in gen[n].get('aliases',[]) if veces[limpio(a)]==1]
for n in gen:
 if n in delf and solos(n):une(delf,n,solos(n))
for n in gen:
 if n not in delf:
  assert not claves(delf)&{limpio(x) for x in [n,*solos(n)]},('delfines repetido',n)
  z=gen[n]['zone'];delf[n]={'zone':z,'meeting':None,'slots':TURNOS[z],'pending':True,**({'days':[1,4],'supplement':15} if z=='Bayahibe' else {}),'aliases':solos(n)}
escribe('assets/delfines/hoteles.json',delf)
nuevos={n:{k:v for k,v in r.items() if k!='aliases'} for n,r in delf.items() if r.get('pending')}
porz={}
for n,r in nuevos.items():porz.setdefault(r['zone'],[]).append(n)
filas=',\n'.join("('"+z+"','"+json.dumps({k:v for k,v in nuevos[ns[0]].items()},ensure_ascii=False,separators=(',',':'))+"'::jsonb,$h$"+'|'.join(ns)+"$h$)" for z,ns in porz.items())
(R/'scripts/hoteles/delfines.sql').write_text('-- Generado por scripts/hoteles/agregar.py: hoteles que eligen turno sin hora.\ninsert into beditour_private.dolphin_routes(hotel,route) select h,v.r from (values\n'+filas+') v(z,r,hs),unnest(string_to_array(v.hs,\'|\')) h on conflict(hotel) do nothing;\n')
cap={};usados=claves(gen)
for n,*a in CAPITAL:
 assert not usados&{limpio(x) for x in [n,*a]},('igual que en Punta Cana',n);cap[n]={'zone':'Santo Domingo',**({'aliases':a} if a else {})}
escribe('assets/hoteles-capital.json',cap)
todo=sorted(claves(gen)|claves(par)|claves(cap))
(R/'scripts/hoteles/conocidos.sql').write_text('-- Generado por scripts/hoteles/agregar.py: nombres que ya se reconocen.\ninsert into bt_notify.hoteles_conocidos(clave) select unnest(string_to_array($h$'+'|'.join(todo)+'$h$,\'|\')) on conflict do nothing;\n')
if __name__=='__main__':print(len(nuevos),'delfines sin hora ·',len(gen),'generales ·',len(par),'parque ·',len(cap),'capital ·',len(todo),'nombres')
