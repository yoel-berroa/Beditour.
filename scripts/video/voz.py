"""Voz de la cotorra: texto → fonemas (espeak-ng) → Kokoro, un modelo libre que vive fuera del repositorio (KOKORO=/ruta con m.onnx y v.bin)."""
import os,re,subprocess,numpy as np
V={';':1,':':2,',':3,'.':4,'!':5,'?':6,'—':9,'…':10,'"':11,'(':12,')':13,' ':16,'\u0303':17,'ʣ':18,'ʥ':19,'ʦ':20,'ʨ':21,'ᵝ':22,'A':24,'I':25,'O':31,'Q':33,'S':35,'T':36,'W':39,'Y':41,'ᵊ':42,'a':43,'b':44,'c':45,'d':46,'e':47,'f':48,'h':50,'i':51,'j':52,'k':53,'l':54,'m':55,'n':56,'o':57,'p':58,'q':59,'r':60,'s':61,'t':62,'u':63,'v':64,'w':65,'x':66,'y':67,'z':68,'ɑ':69,'ɐ':70,'ɒ':71,'æ':72,'β':75,'ɔ':76,'ɕ':77,'ç':78,'ɖ':80,'ð':81,'ʤ':82,'ə':83,'ɚ':85,'ɛ':86,'ɜ':87,'ɟ':90,'ɡ':92,'ɥ':99,'ɨ':101,'ɪ':102,'ʝ':103,'ɯ':110,'ɰ':111,'ŋ':112,'ɳ':113,'ɲ':114,'ɴ':115,'ø':116,'ɸ':118,'θ':119,'œ':120,'ɹ':123,'ɾ':125,'ɻ':126,'ʁ':128,'ɽ':129,'ʂ':130,'ʃ':131,'ʈ':132,'ʧ':133,'ʊ':135,'ʋ':136,'ʌ':138,'ɣ':139,'ɤ':140,'χ':142,'ʎ':143,'ʒ':147,'ʔ':148,'ˈ':156,'ˌ':157,'ː':158,'ʰ':162,'ʲ':164}
H=['doce','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once'];HE=['twelve','one','two','three','four','five','six','seven','eight','nine','ten','eleven']
MIN={0:'',10:' y diez',15:' y cuarto',30:' y media',45:' y cuarenta y cinco',59:' y cincuenta y nueve'};MINE={0:"",10:' ten',15:' fifteen',30:' thirty',45:' forty-five',59:' fifty-nine'}
SUST={'es':[(r'Beditours\.com','Beditúrs punto com'),('Beditours','Beditúrs'),(r'snorkeling|snorkel','esnórquel'),('Funtastic','Fantástic'),('Explorer','Explórer'),('Royal Excellence','Róyal Éxelens'),('WhatsApp','guásap'),('PayPal','péipal'),('Kayo','cayo'),(r'\bATV\b','a te ve'),('four wheel','for uíl'),(r'\bVIP\b','víp'),('buffet','bufé'),('buggy','bógui'),(r'\bzip ?lines?\b','zip láin'),(r'\bmotomarán','motomarán')],
 'pt':[(r'Beditours\.com','Beditúrs ponto com'),('Beditours','Beditúrs'),(r'\bBedi\b','Bédi'),('Funtastic','Fantástic'),('Explorer','Explórer'),('Royal Excellence','Róial Éxelens'),('WhatsApp','uótsap'),('PayPal','pei pal'),('buggy','búgui'),('cenote','cenôte'),('snorkel','esnórquel'),(r'\bATV\b','a tê vê'),('off-road','ófi rôud'),('open bar','ôupen bar')],
 'en':[(r'\bBedi\b','Beddy'),(r'Beditours\.com','Beddy-tours dot com'),('Beditours','Beddy-tours'),('Bayah[ií]be','Bah-yah-eebay'),('Saona','Sah-ohna'),('Samaná','Sah-mah-nah'),('Cayo Levantado','Kai-yo Leh-vahn-tah-doe'),('El Limón','El Lee-moan'),('Cañitas','Kahn-yeetas'),('Bacard[ií]','Bah-car-dee'),('Los Tres Ojos','Lohs Trays Oh-hoes'),('Macao','Mah-cow'),('Taíno','Tah-eeno'),('Catuano','Cah-too-ahno'),('Mano Juan','Mah-no Hwahn'),('Malecón','Mah-leh-cone'),('Alcázar','Al-cah-sar'),('Santo Domingo','Santo Doh-ming-go'),('Kayo','Kai-yo'),('Excellen','Excellen'),('WhatsApp','Whats-app')]}
def hablado(s,l):
 """Convierte precios, horas y abreviaturas en palabras."""
 es=l=='es'
 # Una medida como 1.30 no lleva pausa en el punto: «un metro treinta» (propietario, 31-dic-2026).
 s=re.sub(r'\b(\d)[.,](\d\d) ?(?:metros|m)\b',lambda m:('un metro' if m[1]=='1' else m[1]+' metros')+' '+m[2],s) if es else re.sub(r'\b(\d)[.,](\d\d) ?(?:metros|m)\b',lambda m:('um metro' if m[1]=='1' else m[1]+' metros')+' e '+m[2],s) if l=='pt' else re.sub(r'\b(\d)\.(\d)0 ?meters?\b',r'\1 point \2 meters',s)
 if l=='pt':
  s=s.replace('–',' a ').replace('·',',').replace('(',', ').replace(')',',')
  s=re.sub(r'(\d)\s*%',r'\1 por cento',s)
  s=re.sub(r'\b(\d{1,2}):(\d\d)\b',lambda m:f'{m[1]} e {m[2]}' if m[2]!='00' else f'{m[1]} horas',s)
  for a,b in SUST[l]:s=re.sub(a,b,s,flags=re.I)
  return re.sub(r'\s+',' ',s.replace(' ,',',').replace(',,',',').replace(',.','.')).strip()
 s=s.replace('–',' a ' if es else ' to ').replace('·',',').replace('(',', ').replace(')',',').replace('100 % personalizable','cien por ciento personalizable')
 s=re.sub(r'US\$(\d[\d,]*\d|\d)',lambda m:m[1].replace(',','')+('\0' if es else ' dollars'),s)
 s=s.replace('\0',' dólares')
 s=re.sub(r'(\d)\s*%',r'\1 por ciento' if es else r'\1 percent',s)
 def hora(m):
  h,mi=int(m[1]),int(m[2]);r=(H if es else HE)[h%12]+(MIN if es else MINE).get(mi,f' {mi}');suf=(m[3] or '').replace(' ','').replace('.','').lower()
  if not suf:return r
  if es:return r+(' de la mañana' if suf=='am' else ' de la noche' if h%12>=7 else ' de la tarde')
  return r+(' in the morning' if suf=='am' else ' at night' if h%12>=9 else ' in the evening' if h%12>=6 else ' in the afternoon')
 s=re.sub(r'\b(\d{1,2}):(\d\d)(?:\s*([ap]\.?\s?m)\b(?:\.(?!$))?)?',hora,s,flags=re.I)
 if es:
  s=re.sub(r'\b1 de (?=[a-z])','primero de ',s);s=re.sub(r'\b1 hora','una hora',s);s=re.sub(r'\b1 metro','un metro',s);s=s.replace('9+ años','de 9 años en adelante')
  s=re.sub(r'\b21 (?=personas|dólares)','veintiún ',s)
 else:s=re.sub(r'ages? 9\+','age 9 and up',s).replace('9+','9 and up')
 for a,b in SUST[l]:s=re.sub(a,b,s,flags=re.I)
 return re.sub(r'\s+',' ',s.replace(' ,',',').replace(',,',',').replace(',.','.')).strip()
def fonemas(texto,l):
 """espeak-ng quita los signos: se fonetiza por tramos y se vuelven a poner."""
 r=''
 for tramo,signo in re.findall(r'([^,.;:!?¿¡]+)([,.;:!?]*)',texto):
  if not tramo.strip(' ¿¡'):continue
  f=subprocess.run(['espeak-ng','-q','--ipa','-v',{'es':'es-419','pt':'pt-br'}.get(l,'en-us'),tramo.strip(' ¿¡')],capture_output=True,text=True,check=True).stdout
  f=re.sub(r'\([a-z-]+\)','',' '.join(f.split())).replace('\u0361','').replace('\u200d','').replace('g','ɡ')
  f=f.replace('tʃ','ʧ').replace('dʒ','ʤ')
  if l=='en':
   for a,b in (('eɪ','A'),('aɪ','I'),('oʊ','O'),('ɔɪ','Y'),('aʊ','W'),('əʊ','O'),('ɚ','əɹ'),('ɜː','ɜɹ'),('ɾ','T'),('r','ɹ'),('ː',''),('ɐ','ə'),('n̩','ᵊn'),('l̩','ᵊl')):f=f.replace(a,b)
  r+=(' ' if r else '')+''.join(c for c in f if c in V)+(signo[:1] or '')
 return r if r[-1] in '.!?' else r+'.'
_s=None
def decir(fon,voz='ef_dora',vel=.84,tono=(25,22)):
 """Devuelve audio a 44100 Hz; tono>1 la hace más aguda, y vel compensa la duración."""
 global _s
 import onnxruntime as ort
 from scipy.signal import resample_poly
 k=os.environ.get('KOKORO','/home/claude/kokoro')
 if _s is None:_s=ort.InferenceSession(k+'/m.onnx',providers=['CPUExecutionProvider']),np.load(k+'/v.bin',allow_pickle=False)
 t=[V[c] for c in fon if c in V][:508];a=_s[0].run(None,{i.name:x for i,x in zip(_s[0].get_inputs(),[np.array([[0,*t,0]],np.int64),_s[1][voz][len(t)].astype(np.float32),np.array([vel],np.float32)])})[0].ravel()
 a=resample_poly(a,tono[1],tono[0]);a=resample_poly(a,147,80)
 on=np.flatnonzero(np.abs(a)>.012);a=a[max(0,on[0]-900):on[-1]+2600];a[-1500:]*=np.linspace(1,0,1500);return a/np.max(np.abs(a))
VOZ={'es':('ef_dora',.84),'pt':('pf_dora',.9),'en':('af_heart',.88)}
def narrar(texto,l):return decir(fonemas(hablado(texto,l),l),*VOZ[l])
