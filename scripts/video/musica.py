"""Música y efectos originales, sintetizados aquí: sin obras de terceros."""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
R=44100
def nota(m):return 440*2**((m-69)/12)
def crear(ruta,dur,cortes,tema=0,voz=None):
 n=int(R*dur);L=np.zeros(n+R*2);D=np.zeros(n+R*2);g=np.random.default_rng(7+tema)
 def pon(s,t,v,pan=0):
  i=int(t*R)
  if i<0 or i>=n:return
  s=s[:len(L)-i];L[i:i+len(s)]+=s*v*(1-pan)*.7;D[i:i+len(s)]+=s*v*(1+pan)*.7
 def marimba(m,l=.55):
  t=np.arange(int(R*l))/R;f=nota(m);return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*40))*np.minimum(1,t*400)
 def cuerda(m,l=.7):
  t=np.arange(int(R*l))/R;f=nota(m);return sum(np.sin(2*np.pi*f*k*t+k)/k*np.exp(-t*(4+k*1.6)) for k in range(1,7))*np.minimum(1,t*600)*.6
 def bajo(m,l=.36):
  t=np.arange(int(R*l))/R;f=nota(m);return np.tanh(1.6*np.sin(2*np.pi*f*t))*np.exp(-t*5)*np.minimum(1,t*200)
 def bombo():
  t=np.arange(int(R*.28))/R;return np.sin(2*np.pi*(48*t+9*(1-np.exp(-t*30))))*np.exp(-t*13)
 def ruido(l,a,b,dec):
  t=np.arange(int(R*l))/R;return sosfilt(butter(2,[a,b],'band',fs=R,output='sos'),g.standard_normal(len(t)))*np.exp(-t*dec)
 bpm=[108,100,116][tema%3];q=60/bpm;prog=[[(60,64,67),(57,60,64),(65,69,72),(67,71,74)],[(62,66,69),(59,62,66),(67,71,74),(69,73,76)],[(65,69,72),(62,65,69),(70,74,77),(72,76,79)]][tema%3]
 mel=[[0,2,1,2,3,2,1,0],[2,1,0,1,2,3,2,1],[3,2,1,2,0,1,2,3]][tema%3];pul=0;T=0
 while T<dur:
  c=prog[(pul//4)%4];b=pul%4;arr=list(c)+[c[0]+12]
  pon(bombo(),T,.75 if b in(0,2) else .4);pon(ruido(.12,1600,5200,34),T+q/2,.2,.2)
  for h in range(4):pon(ruido(.05,6000,12000,75),T+h*q/4,.10 if h%2 else .055,-.3)
  pon(bajo(c[0]-24+(7 if b==3 else 0)),T,.42)
  for h in (0,.75) if b%2==0 else (.5,):
   for m in c:pon(cuerda(m),T+h*q,.085,-.25)
  if T>q*3.9:
   for h in range(2):
    if g.random()<.86:pon(marimba(arr[mel[(pul*2+h)%8]]+12),T+h*q/2,.27,.25)
  pul+=1;T+=q
 for k in cortes: # ola en cada cambio de escena y campanita al entrar
  t=np.arange(int(R*.85))/R;s=sosfilt(butter(2,[350,3800],'band',fs=R,output='sos'),g.standard_normal(len(t)))*np.sin(np.pi*t/.85)**2;pon(s,k-.42,.38);pon(marimba(84,.7),k+.16,.22);pon(marimba(91,.7),k+.25,.18)
 t=np.arange(n)/R;env=np.minimum(1,t/.15)*np.minimum(1,(dur-t)/1.1);M=np.stack([L[:n],D[:n]],1)*env[:,None];M=np.tanh(M/np.max(np.abs(M))*1.35)*.82
 if voz is not None: # la música baja mientras habla la cotorra
  v=voz[:n]/max(1e-6,np.max(np.abs(voz)));b=np.convolve(np.abs(v)[::441]>.02,np.ones(45)/45,'same');b=np.interp(np.arange(n),np.arange(len(b))*441,np.clip(b*3,0,1));M=M*(.62-.44*b)[:,None]+np.tanh(v*1.5)[:,None]*.8;M=np.clip(M,-.97,.97)
 wavfile.write(ruta,R,(M*32767).astype(np.int16))
