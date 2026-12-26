"""El índice contesta preguntas reales entre los tres primeros datos.  python3 tests/indice.py"""
import sys;from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'scripts'));import indice
C={'niños menores de 1 metro gratis delfines':'menores de 1 metro participan gratis','licencia para conducir buggy':'licencia de conducir','los niños pagan en saona':'0 a 3','a qué hora regresa samaná':'6:30 y las 7:30','cancelar excursión privada':'no se admiten cancelaciones','hay que saber nadar en explorer':'hay que saber nadar','precio lancha privada 8 personas':'1,995','edad mínima jet ski':'16','qué días sale catalina':'lunes a viernes','qué llevo al buggy':'no te importe ensuciar','se ven ballenas siempre':'No se garantiza'}
mal=[q for q,r in C.items() if not any(r in d[2] for d in indice.busca(q,3))]
print(len(C),'preguntas,',len(mal),'sin respuesta',mal);
import mapa
M={'recibo telegram':'recibo.ts','retoque foto':'retoque.py','hora recogida cliente':'recogida.ts','datos chofer':'chofer.ts','estilos video':'estilos.js','formulario delfines':'delfines.js','traducciones':'translations.json','video cola registrar social':'beditour_social_video'}
no=[q for q,r in M.items() if not any(r in t for t in mapa.busca(q,6))]
print(len(M),'búsquedas en el código,',len(no),'sin encontrar',no);sys.exit(bool(mal or no))
