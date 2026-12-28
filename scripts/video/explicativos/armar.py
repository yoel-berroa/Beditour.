"""Voz, subtítulos, música y tiempos de un video explicativo. Uso: KOKORO=… python armar.py <guion> <informe.json> <carpeta>"""
import sys,os,json,numpy as np
from pathlib import Path
from scipy.io import wavfile
A=Path(__file__).parent;sys.path[:0]=[str(A.parent),str(A/'guiones')]
import voz,musica
g=__import__(sys.argv[1]);F=iter(json.load(open(sys.argv[2])));out=Path(sys.argv[3]);out.mkdir(parents=True,exist_ok=True)
a=0;voces=[];sal=[]
for i,e in enumerate(g.G):
 ini=a;t=a+(.35 if i==0 else .6);pp=[]
 for texto,vis,*h in e['p']:
  f=next(F);assert f['texto']==texto and f.get('voz',texto)==(h[0] if h else texto),texto
  v=voz.decir(f['fonemas'],*voz.VOZ[g.IDIOMA]);voces.append((t,v));pp.append(dict(t0=t,t1=t+len(v)/44100,sub=texto,v=vis));t+=len(v)/44100+.3
 a=round((t+(.25 if e['k']!='cierre' else 2.6))*30)/30;pp[0]['a']=ini
 for q in range(1,len(pp)):pp[q]['a']=pp[q]['t0']-.15
 for q in range(len(pp)):pp[q]['b']=pp[q+1]['a'] if q+1<len(pp) else a
 sal.append(dict(k=e['k'],n=e.get('n',0),t=e['t'],c=e['c'],r=e['r'],l=e.get('l',[]),a=ini,b=a,p=pp,h=e.get('h',[])))
P=np.zeros(int(a*44100)+44100)
for t,v in voces:i=int(t*44100);P[i:i+len(v)]+=v
rms=np.array([np.sqrt(np.mean(P[i*1470:i*1470+1470]**2)) for i in range(round(a*30))])
json.dump(dict(dur=a,esc=sal,v=getattr(g,'V',{}),boca=[round(float(z),2) for z in np.clip((rms-.025)/.2,0,1)]),open(out/'spec.json','w'),ensure_ascii=False)
musica.crear(str(out/'mezcla.wav'),a,[e['a'] for e in sal[1:]],1,P)
h=lambda s:'%02d:%02d:%02d,%03d'%(s//3600,s%3600//60,s%60,round(s%1*1000)%1000)
k=1;o=''
for e in sal:
 for q in e['p']:o+=f"{k}\n{h(q['t0'])} --> {h(q['t1']+.2)}\n{q['sub']}\n\n";k+=1
(out/'subtitulos.srt').write_text(o);print('DUR',round(a,1),[(e['k'],round(e['a'],1)) for e in sal])
