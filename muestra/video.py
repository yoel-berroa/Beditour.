"""Muestra privada de la voz con pausas (31-dic-2026). No publica nada ni toca la cola de redes."""
import sys,re,json
from pathlib import Path
import numpy as np
V=Path(__file__).resolve().parent.parent/'scripts/video';sys.path[:0]=[str(V),str(V/'estilos')]
src=(V/'crear.py').read_text().rstrip();assert src.endswith('main()')
g={'__file__':str(V/'crear.py'),'__name__':'crear'};exec(compile(src[:-6],'crear','exec'),g)
import voz,guiones,elegir
S='assets/saona/';O=S+'originales/'
def e(escena,t,dice,**k):return dict(escena=escena,titulo=t,voz=dice,**k)
G={'muestra-es':dict(tipo='excursion',idioma='es',tour='Isla Saona',ruta='/isla-saona',titulo='La piscina natural',caption='',tags='',escenas=[
 e('inicio','La piscina natural','En Isla Saona, sí puedes.'),
 e('piscina','En medio del mar','Navegamos por el mar Caribe. Y paramos en la piscina natural.'),
 e('piscina','Hay chalecos para todos','¿No sabes nadar? Tranquilo. Hay chalecos para todos.'),
 e('cierre','Mándaselo a tu compañero de viaje','¿Con quién irías? Mándale este video. Y reserva en Beditours.com.',precio='Reserva hoy')])}
guiones.todos=lambda:G
vestir=elegir.vestir
def mio(spec,gg,estilo,comienzo='pregunta'):
    vestir(spec,gg,estilo,comienzo)
    q='¿Te bañarías en medio del mar?';spec['escenas'][0].update(titulo=q,voz=q)
    fotos=[[O+'piscina-natural.webp',S+'piscina.webp',O+'catamaran-saona.webp'],[S+'aerea.webp',O+'catamaran-costa.webp'],[S+'piscina.webp',O+'piscina-natural.webp'],[O+'embarcaciones.webp',O+'costa-caribe.webp'],[O+'catamaran-saona.webp',S+'playa-turistas.webp']]
    for esc,f in zip(spec['escenas'],fotos):esc['foto']=f[0];esc['fotos']=f;esc.pop('tramos',None)
    return spec
elegir.vestir=mio
def narrar(texto,l):
    """Cada frase corrida y a velocidad normal; la pausa va solo entre frases."""
    partes=re.split(r'(?<=[.!?])\s+',voz.hablado(texto,l));r=[]
    for p in partes:r+=[voz.decir(voz.fonemas(p.replace(',',''),l),'ef_dora',.84),np.zeros(int(.45*44100))]
    return np.concatenate(r[:-1])
voz.narrar=narrar
sys.argv=['crear','salida','--clave','muestra-es','--estilo','liquido','--historial','h.json']
g['main']()
