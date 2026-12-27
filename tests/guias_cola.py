"""Prueba la cola de guías en copias temporales, con una guía inventada que nunca toca el repositorio.  python tests/guias_cola.py"""
import sys,re,json,subprocess,shutil,contextlib,io
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts/guias'))
import publicar as P
LANGS=P.LANGS;MAL=[]
def caso(n,ok):print('ok   ' if ok else 'FALLA',n);ok or MAL.append(n)
def base():
 d=P.copia(R)
 for f in (d/'scripts/guias/cola').glob('*'):f.unlink()
 subprocess.run('git init -q && git add -A',cwd=d,shell=True,check=True);P.ROOT=d;return d
def mete(d,slug='guia-prueba-cola',**k):
 x=k.pop('extra','');s=(d/'guia-que-llevar-a-punta-cana.html').read_text();s=re.sub(r'<!-- bt-i18n-(head|nav):start -->[\s\S]*?<!-- bt-i18n-\1:end -->','',s).replace('guia-que-llevar-a-punta-cana',slug)
 s=re.sub(r',\{"@type":"FAQPage".*?\]\}(?=\]\}</script>)','',s,flags=re.S).replace('2026-12-26','{{fecha}}')
 tit='Prueba de cola '+slug;desc='Descripción de prueba '+slug
 s=re.sub(r'<title>.*?</title>','<title>'+tit+'</title>',s);s=re.sub(r'(<meta name="description" content=")[^"]*',r'\g<1>'+desc,s)
 par='Saona cuesta {{precio:isla-saona:Adulto (9+ años)}} y dos lanchas {{precio:lancha-privada:Grupo de 2 a 4 personas*2}}.'+x
 s=s.replace('<section class="bt-faq">','<p>'+par+'</p><section class="bt-faq">',1)
 g=dict(titulo=tit,motivo='Prueba.',frase='frase '+slug,orden=10,tarjeta=dict(texto=desc,img='/assets/saona/originales/playa-tumbonas.webp',alt='Zona de descanso en la playa',width=1280,height=850),
  comprobar=[],externos=[],textos={t:{l:l+' '+t for l in LANGS} for t in (tit,desc,par)});g.update(k)
 (d/'scripts/guias/cola'/(slug+'.html')).write_text(s);(d/'scripts/guias/cola'/(slug+'.json')).write_text(json.dumps(g,ensure_ascii=False));return g
def corre(d,dia='2099-01-05'):
 sys.argv=['x','--sin-web','--fecha',dia]
 with contextlib.redirect_stdout(io.StringIO()):P.publicar()
 return json.loads((d/'estado.json').read_text())
d=base();mete(d);mete(d,'guia-prueba-fijada',orden=90,fecha='2099-01-05');e=corre(d)
caso('sale primero el tema fijado para ese día',e['estado']=='publicada' and e['ruta']=='/guia-prueba-fijada' and e['quedan']==1)
t={l:(d/l/'guia-prueba-fijada.html').read_text() for l in LANGS};t['es']=(d/'guia-prueba-fijada.html').read_text()
caso('precios puestos y con el formato de cada idioma',all(a in t[l] and '{{' not in t[l] for l,a in dict(es='US$2,100',en='US$2,100',fr='2 100 US$',pt='US$2.100',it='US$2.100',de='2.100 US$').items()))
caso('fecha, sitemap, tarjeta, lista y registro','2099-01-05' in t['es'] and '/de/guia-prueba-fijada<' in (d/'sitemap.xml').read_text() and '/guia-prueba-fijada' in (d/'guias.html').read_text() and 'guia-prueba-cola' in (d/'.devcore/GUIAS_SEMANA.md').read_text() and '/guia-prueba-fijada' in (d/'.devcore/CHANGELOG.md').read_text())
caso('la que espera no es pública',not (d/'guia-prueba-cola.html').exists() and 'guia-prueba-cola' not in (d/'sitemap.xml').read_text() and 'scripts/' in (d/'.assetsignore').read_text())
caso('una al día',corre(d)['estado']=='ya');e=corre(d,'2099-01-06');caso('al día siguiente sale la otra',e['ruta']=='/guia-prueba-cola' and e['quedan']==0);caso('cola vacía: avisa',corre(d,'2099-01-07')['estado']=='sin-cola');shutil.rmtree(d)
def mala(n,msg,cambia=None,**k):
 d=base();g=mete(d,**k)
 if cambia:cambia(d,g)
 antes=(d/'sitemap.xml').read_text(),(d/'guias.html').read_text();e=corre(d);caso(n,e['estado']=='retenida' and msg in ' '.join(e['avisos']) and antes==((d/'sitemap.xml').read_text(),(d/'guias.html').read_text()) and e['quedan']==1);shutil.rmtree(d)
mala('precio escrito a mano: no sale','escrito a mano',extra=' Cuesta US$65.')
mala('hora sin comprobar: no sale','hay que comprobar',extra=' Salimos a las 6:30.')
mala('dato que cambió en la web: no sale','ya no dice',comprobar=[dict(pagina='/samana',texto='dato que ya no está')])
def quita(d,g):f=d/'isla-saona.html';f.write_text(f.read_text().replace('Adulto (9+ años)','Adulto'))
mala('precio que ya no existe: no sale','ya no tiene el precio',quita)
def sin(d,g):g['textos'].pop(next(iter(g['textos'])));(d/'scripts/guias/cola/guia-prueba-cola.json').write_text(json.dumps(g))
mala('traducción que falta: no sale','faltan traducciones',sin)
d=base();mete(d,frase='misma');mete(d,'guia-prueba-dos',frase='Misma');e=corre(d);caso('tema repetido: no sale',e['estado']=='retenida' and 'repetido' in e['avisos'][0]);shutil.rmtree(d)
d=base();mete(d,'guia-prueba-a',extra=' US$9',orden=1);mete(d,orden=2);e=corre(d);caso('si una falla, sale la siguiente y avisa',e['ruta']=='/guia-prueba-cola' and len(e['avisos'])==1);shutil.rmtree(d)
ESC=[dict(escena='inicio',titulo='a',voz='Hola.')]+[dict(escena='playa',titulo='b',voz='Una playa.')]*3
VID=dict(tour='General',ruta='/',tags='#a',es=dict(caption='c',verifica=['Prueba de cola'],escenas=ESC),en=dict(caption='c',verifica=[],escenas=ESC))
d=base();(d/'scripts/video').mkdir(parents=True,exist_ok=True);(d/'scripts/video/guias.json').write_text('{}');mete(d,video=VID);e=corre(d);caso('la guía publicada deja su video y el origen de sus precios',e['estado']=='publicada' and 'guia-prueba-cola' in json.loads((d/'scripts/video/guias.json').read_text()) and json.loads((d/'scripts/guias/precios.json').read_text())['guia-prueba-cola']['precios']==['isla-saona:Adulto (9+ años)','lancha-privada:Grupo de 2 a 4 personas*2'] and not e['avisos']);shutil.rmtree(d)
mala('video con precio: no sale','no puede decir precios',video={**VID,'en':{**VID['en'],'caption':'From US$9'}})
d=base();mete(d);(d/'scripts/guias/PAUSA').write_text('');caso('en pausa no publica',corre(d)['estado']=='pausa');shutil.rmtree(d)
# Web publicada distinta o revisión de reservas con fallo.
d=base();real=(d/'isla-saona.html').read_text();ahora=P.datetime.datetime.now(P.datetime.timezone.utc).isoformat()
def web(ficha,items,when=ahora):P.trae=lambda u:json.dumps(dict(when=when,items=items)) if 'botones' in u else ficha;D=P.Datos(d,True);return D
def dice(D):
 try:return D.pon('{{precio:isla-saona:Adulto (9+ años)}}','es')
 except P.Retenida as e:return str(e)
bien=[dict(name='Isla Saona')];caso('web igual y revisión buena: pone el precio',dice(web(real,bien)).startswith('US$'));caso('web con otro precio: no sale','no son iguales' in dice(web(real.replace('"price":','"price":1'),bien)));caso('revisión con fallo: no sale','no salió bien' in dice(web(real,bien+[dict(name='Isla Saona con PayPal',error='x')])));caso('revisión vieja: no sale','más de dos días' in dice(web(real,bien,'2020-01-01T00:00:00+00:00')));shutil.rmtree(d)
print(len(MAL),'fallos');sys.exit(bool(MAL))
