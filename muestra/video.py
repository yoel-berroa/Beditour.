"""Muestra privada de la voz con pausas (31-dic-2026). No publica nada ni toca la cola de redes."""
import sys,re,json
from pathlib import Path
import numpy as np
V=Path(__file__).resolve().parent.parent/'scripts/video';sys.path[:0]=[str(V),str(V/'estilos')]
src=(V/'crear.py').read_text().rstrip();assert src.endswith('main()')
# El guion se lee de una sola vez: cada escena usa su trozo, sin silencios añadidos entre escenas.
for x,y in (('(.12 if h else .5)+len','0+len'),('.35 if h else .55','0'),('2.2 if h else 2.8','0'),('(a+(.12 if h else .5),v)','(a,v)')):
    assert x in src;src=src.replace(x,y)
g={'__file__':str(V/'crear.py'),'__name__':'crear'};exec(compile(src[:-6],'crear','exec'),g)
import voz,guiones,elegir
S='assets/saona/';O=S+'originales/'
def e(escena,t,dice,**k):return dict(escena=escena,titulo=t,voz=dice,**k)
G={'muestra-es':dict(tipo='excursion',idioma='es',tour='Isla Saona',ruta='/isla-saona',titulo='La piscina natural',caption='',tags='',escenas=[
 e('inicio','La piscina natural','En Isla Saona, sí puedes.'),
 e('piscina','En medio del mar','Navegamos por el mar Caribe y paramos en la piscina natural.'),
 e('piscina','Hay chalecos para todos','¿No sabes nadar? Tranquilo, hay chalecos para todos.'),
 e('cierre','Mándaselo a tu compañero de viaje','¿Con quién irías? Mándale este video y reserva en Beditours.com.',precio='Reserva hoy')])}
guiones.todos=lambda:G
vestir=elegir.vestir
def mio(spec,gg,estilo,comienzo='pregunta'):
    vestir(spec,gg,estilo,comienzo)
    q='¿Te bañarías en medio del mar?';spec['escenas'][0].update(titulo=q,voz=q)
    fotos=[[O+'piscina-natural.webp',S+'piscina.webp',O+'catamaran-saona.webp'],[S+'aerea.webp',O+'catamaran-costa.webp'],[S+'piscina.webp',O+'piscina-natural.webp'],[O+'embarcaciones.webp',O+'costa-caribe.webp'],[O+'catamaran-saona.webp',S+'playa-turistas.webp']]
    for esc,f in zip(spec['escenas'],fotos):esc['foto']=f[0];esc['fotos']=f;esc.pop('tramos',None)
    return spec
elegir.vestir=mio
def trozos():
    spec={'escenas':[dict(x) for x in G['muestra-es']['escenas']]};mio(spec,G['muestra-es'],'liquido')
    textos=[x['voz'] for x in spec['escenas']]
    # Velocidad normal de conversación: unas 155 palabras por minuto (al leer todo junto el modelo se acelera).
    junto=' '.join(textos);meta_s=len(junto.split())*60/155;vel=.84
    for _ in range(4):
        voz.VOZ['es']=('ef_dora',round(vel,3));todo=voz.narrar(junto,'es');s_=len(todo)/44100
        print('Velocidad',round(vel,3),'->',round(s_,1),'s, meta',round(meta_s,1))
        if abs(s_-meta_s)<.8:break
        vel=max(.5,min(1,vel*s_/meta_s))
    n=441;r=np.array([np.sqrt(np.mean(todo[i:i+n]**2)) for i in range(0,len(todo),n)]);q=r<.02
    huecos=[];i=0
    while i<len(q):
        j=i
        while j<len(q) and q[j]:j+=1
        if j-i>=5 and i>0 and j<len(q):huecos.append(((i+j)//2*n,j-i))
        i=max(j,i+1)
    largo=[len(voz.fonemas(voz.hablado(t,'es'),'es')) for t in textos];cortes=[0]
    for k in range(1,len(textos)):
        meta=len(todo)*sum(largo[:k])/sum(largo)
        c=min((h for h in huecos if h[0]>cortes[-1]),key=lambda h:abs(h[0]-meta)-h[1]*n)[0];cortes.append(c)
    cortes.append(len(todo))
    print('Cortes (s):',[round(c/44100,2) for c in cortes])
    return {t:todo[cortes[k]:cortes[k+1]] for k,t in enumerate(textos)}
T=trozos();voz.narrar=lambda t,l:T[t]
sys.argv=['crear','salida','--clave','muestra-es','--estilo','liquido','--historial','h.json']
g['main']()
