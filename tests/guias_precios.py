"""Las guías publicadas siguen los precios de las fichas. Todo en copias temporales.  python tests/guias_precios.py"""
import sys,re,json,shutil
from pathlib import Path
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'scripts/guias'))
import publicar as P,precios as Q
MAL=[]
def caso(n,ok):print('ok   ' if ok else 'FALLA',n);ok or MAL.append(n)
caso('cada precio de cada guía tiene origen',Q.estructura(R)==[])
r,av=Q.cambios(R,Q.Precios(R,False));caso('hoy todas las guías están al día',not r and not av)
caso('formatos de cada idioma',Q.montos('US$1,050 y US$65')==[1050,65]==Q.montos('1 050 US$ et 65 US$')==Q.montos('1.050 US$ und 65 US$') and Q.pone('de 2 565 US$ ; 85 US$',[2700,90],'fr')=='de 2 700 US$ ; 90 US$' and Q.pone('US$95',[1000],'pt')=='US$1.000' and Q.pone('US$95',[1000],'en')=='US$1,000')
def sube(d,t,k,n):
 f=d/(t+'.html');s=f.read_text()
 def g(m):
  x=json.loads(m[2])
  for q in x.get('@graph',[]):
   if q['@type']=='TouristTrip':
    for o in q['offers']:
     if o['name']==k:o['price']=n
  return m[1]+json.dumps(x,ensure_ascii=False)+m[3]
 f.write_text(re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)',g,s,flags=re.S))
A='Adulto (9+ años)';d=P.copia(R)
sube(d,'saona-vip-4-playas',A,110);sube(d,'lancha-privada','Grupo de 2 a 4 personas',1100)
D=Q.Precios(d,False);r,av=Q.cambios(d,D);caso('un precio nuevo afecta a las guías que lo dicen',{'guia-barco-privado-en-punta-cana','guia-excursion-isla-saona-clasica-vip-o-privada','guia-preguntas-frecuentes','guia-que-hacer-en-punta-cana','guia-snorkel-en-punta-cana-catalina-o-saona-vip'}==set(r) and not av)
for g,v in r.items():Q.aplica(d,g,v,'2099-01-01')
b=P.subprocess.run([sys.executable,'scripts/i18n/build.py'],cwd=d,capture_output=True,text=True);caso('sin traducciones pendientes','requiring review: 0' in b.stdout)
V=P.visible
for l,x in dict(en='US$220',fr='US$220',de='US$220').items():caso('totales nuevos en '+l,x in V((d/l/'guia-excursion-isla-saona-clasica-vip-o-privada.html').read_text()))
t=V((d/'fr/guia-preguntas-frecuentes.html').read_text());caso('francés: precio nuevo y formato',bool(re.search(r'1\s100 US\$|US\$1[,.]?\s?100',t)) and not re.search(r'1\s050 US\$|US\$1,050',t))
t=(d/'guia-preguntas-frecuentes.html').read_text();caso('también en los datos para Google','US$110 por adulto' in t.split('FAQPage')[1] and '"dateModified":"2099-01-01"' in t)
s=V((d/'guia-excursion-isla-saona-clasica-vip-o-privada.html').read_text());caso('por persona, recalculado','unos US$275 con 4 personas' in s)
caso('después no queda nada viejo',Q.cambios(d,Q.Precios(d,False))==({},[]));shutil.rmtree(d)
d=P.copia(R);sube(d,'isla-catalina',A,70);r,av=Q.cambios(d,Q.Precios(d,False));caso('si dos dejan de costar igual, avisa y no toca esa guía','guia-saona-o-catalina' not in r and any('lo mismo' in x for x in av) and 'guia-snorkel-en-punta-cana-catalina-o-saona-vip' in r);shutil.rmtree(d)
d=P.copia(R);f=d/'guia-saona-o-catalina.html';f.write_text(f.read_text().replace('</article>','<p>US$9</p></article>'));caso('un precio sin origen se detecta',len(Q.estructura(d))==1);shutil.rmtree(d)
P.trae=lambda u:'';caso('si la web no coincide, espera','todavía tiene otros precios' in ' '.join(Q.cambios(R,Q.Precios(R,True))[1]))
print(len(MAL),'fallos');sys.exit(bool(MAL))
