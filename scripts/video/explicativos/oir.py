"""Prepara los fonemas de cada guion y comprueba con un transcriptor que la voz se entiende, frase por frase.
Uso (en GitHub, con espeak-ng): KOKORO=… python oir.py salida [guion …]"""
import sys,json,re,difflib,unicodedata,importlib.util,numpy as np
from pathlib import Path
A=Path(__file__).parent;sys.path[:0]=[str(A.parent),str(A/'guiones')]
import voz
from faster_whisper import WhisperModel
from scipy.signal import resample_poly
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);M=WhisperModel('small',device='cpu',compute_type='int8')
N={'0':'zero','1':'one','6':'six','3':'three','10':'ten','24':'twenty four','25':'twenty five','35':'thirty five','100':'one hundred'}
def plano(s,l):
 s=re.sub(r'(\d+):(\d\d)',r'\1 \2',s)
 if l=='en':s=re.sub(r'\d+',lambda m:N.get(m[0],m[0]),s.replace('%',' percent'))
 return re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
for f in sys.argv[2:] or sorted(p.stem for p in (A/'guiones').glob('*.py')):
 g=__import__(f);r=[]
 for e in g.G:
  for texto,_ in e['p']:
   d=voz.hablado(texto,g.IDIOMA);fo=voz.fonemas(d,g.IDIOMA);v=voz.decir(fo,*voz.VOZ[g.IDIOMA])
   s,_i=M.transcribe(resample_poly(v,160,441).astype(np.float32),language=g.IDIOMA,initial_prompt='Bedi, Beditours, Bayahíbe, Saona, Punta Cana.');o=' '.join(x.text.strip() for x in s)
   n=max(difflib.SequenceMatcher(None,plano(q,g.IDIOMA),plano(o,g.IDIOMA),autojunk=False).ratio() for q in(texto,d))
   r.append(dict(escena=e['k'],texto=texto,fonemas=fo,oido=o,nota=round(n,3),seg=round(len(v)/44100,2)));print(round(n,2),'|',texto,'|',o,flush=True)
 (out/f'{f}.json').write_text(json.dumps(r,ensure_ascii=False,indent=1))
