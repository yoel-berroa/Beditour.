# Videos explicativos

Los que faltan por crear, en orden: `PENDIENTES.md`.

Horizontales (1920×1080), de unos 3 minutos: Bedi explica la excursión paso a paso. Uno por lugar de salida y por idioma. Van solo a YouTube y a su página; nunca a Instagram ni Facebook. No se guarda copia del video. Nunca dicen precios.

1. **Guion** en `guiones/<excursion>_<salida>_<idioma>.py` (`IDIOMA`, `SALIDA`, `G` escenas, `U` rótulos traducidos). `escena-<salida>.js` dibuja: mapas, vehículos y ruta de esa salida.
2. **Voz:** al subir el guion a main, el flujo `explicativos.yml` hace los fonemas y transcribe cada frase. Informe en la rama `explicativos-voz`. Las notas por debajo de 1 se leen y, si cambia el sentido, se cambia la frase.
3. **Muestra:** `KOKORO=… bash hacer.sh <guion> <informe.json> <carpeta> <Nombre> muestra` y mirar `hoja.jpg`. Para mirar de cerca una escena, `ver.py`. Después, sin `muestra`, el video entero (unos 4 minutos con dos núcleos).
4. **Portada:** `portada.py`.
5. **YouTube:** el archivo va un momento a la rama `videos-youtube`, se anota en `bt_social.youtube_videos` y se sube con `select bt_social.youtube_subir('clave')`. La fila nace en `private`: al aprobarlo el propietario, poner `visibilidad='public'` ANTES de subirlo. Si ya subió en privado, cambiar `visibilidad='public', estado='listo'` y repetir `youtube_subir`: con `youtube_id` solo cambia quién lo ve, no sube otra copia. Comprobar siempre que `visibilidad` diga `public`. Capítulos de 10 segundos o más, el primero en 0:00. El canal tiene un tope diario propio (`uploadLimitExceeded`): unas 8 subidas en 24 horas. Una es del Short diario de las 7:30 p. m.: máximo 7 explicativos al día; si `youtube_subir` responde `cupo_del_dia`, esperar. Leer `datos.json` con la dirección del commit, porque la de la rama queda en caché unos minutos.
6. **Página:** español, bloque `bt-solo-es` de la ficha o campo `video` en `scripts/salidas/crear.py`; otros idiomas, `scripts/i18n/videos.json`. Después `python3 scripts/salidas/crear.py && python3 scripts/i18n/build.py`.
   Delfines: `python3 scripts/salidas/delfines.py <funtastic|explorer|royal-excellence> <id de YouTube>` y después `build.py`; datos en `scripts/salidas/videos-delfines.json`.
   Saona VIP, Catalina, Samaná, Santo Domingo, buggy, jet ski, lancha y barco: `python3 scripts/salidas/video.py <página> <id de YouTube>`; datos en `scripts/salidas/videos-rutas.json`. Guiones y mapas de ruta en `rutas_base.py` y `escena-rutas-dibujos.js`.
   Actividades del parque: `VIDEO` en `scripts/parque/videos.py` y ejecutarlo (no `crear.py`, que está atrasado).
7. **Comprobar** en vivo y pedir al propietario que borre la rama `videos-youtube` (Claude no puede borrar ramas).

En cada actividad se dice cómo se desarrolla, sus turnos y duración, y con qué otras se puede combinar, con los datos de su propia página y del catálogo. Sin tiempo de trayecto al parque. Escena: `escena-parque.js`, con el recorrido de cada actividad en `escena-parque-dibujos.js`; las frases comunes, en `parque_base.py` y `noche_base.py`. Si una palabra extranjera se pronuncia mal, la frase lleva un tercer dato con lo que se dice en voz alta.

La voz (Kokoro) tiene español (`ef_dora`), inglés (`af_heart`), francés, portugués e italiano. No tiene alemán.
