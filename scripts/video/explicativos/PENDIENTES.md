# Videos explicativos por crear (español)

Orden del propietario, 28-dic-2026: crear los de todas las excursiones que faltan, una versión por cada lugar de salida, y poner cada uno en su página. En este orden. Cada video se guarda en la rama `videos-youtube` y se le envía por el chat para que lo evalúe; se sube después de su visto bueno, respetando el tope de YouTube. Al terminar cada video, cambiar su casilla y anotar la clave y el enlace.

1. Saona VIP
   - [x] Punta Cana · `saona-vip-4-playas` — hecho, en la rama `videos-youtube` (`Isla-Saona-VIP-desde-Punta-Cana.mp4`), clave `saona-vip-punta-cana-es`; subido el 30-dic y en su página: https://www.youtube.com/watch?v=dutzxequYpA
   - [x] Bayahíbe · `saona-vip-desde-bayahibe` — hecho, en la rama `videos-youtube` (`Isla-Saona-VIP-desde-Bayahibe.mp4`), clave `saona-vip-bayahibe-es`; subido el 30-dic y en su página: https://www.youtube.com/watch?v=1jJDApbmaAs
   - [x] Santo Domingo · `saona-vip-desde-santo-domingo` — hecho, en la rama `videos-youtube` (`Isla-Saona-VIP-desde-Santo-Domingo.mp4`), clave `saona-vip-santo-domingo-es`; subido el 30-dic y en su página: https://www.youtube.com/watch?v=LerknOaqFHM
2. Isla Catalina
   - [x] Punta Cana · `isla-catalina` — hecho, en la rama `videos-youtube` (`Isla-Catalina-desde-Punta-Cana.mp4`), clave `catalina-punta-cana-es`; subido el 30-dic y en su página: https://www.youtube.com/watch?v=OxuZdzRWtro
   - [x] Bayahíbe · `isla-catalina-desde-bayahibe` — hecho, en la rama `videos-youtube` (`Isla-Catalina-desde-Bayahibe.mp4`), clave `catalina-bayahibe-es`; subido el 30-dic y en su página: https://www.youtube.com/watch?v=OmHmPSpGjFo
   - [x] Santo Domingo · `isla-catalina-desde-santo-domingo` — hecho, en la rama `videos-youtube` (`Isla-Catalina-desde-Santo-Domingo.mp4`), clave `catalina-santo-domingo-es`; subido el 30-dic y en su página: https://www.youtube.com/watch?v=dCR2tw_urS4
3. Santo Domingo
   - [x] Punta Cana · `santo-domingo` — en YouTube y en su página (31-dic), `AjW_PqTBKvw`
   - [ ] Punta Cana, en inglés · `en/santo-domingo` — hecho y aprobado el 29-dic; clave `ciudad-punta-cana-en`; subida programada para el 1-ene. Al subirlo: `id` y `subido` en `scripts/i18n/videos.json` (página `santo-domingo`) y `python3 scripts/i18n/build.py`
   - [x] Bayahíbe · `santo-domingo-desde-bayahibe` — en YouTube y en su página (31-dic), `7caluKi0GSA`
4. Samaná (explicar qué cambia en temporada de ballenas, con lo que diga su ficha)
   - [x] Punta Cana · `samana` — hecho, en la rama `videos-youtube` (`Samana-desde-Punta-Cana.mp4`), clave `samana-punta-cana-es`; subido el 30-dic y en su página: https://www.youtube.com/watch?v=fL0Lvv6XD_8
   - [ ] Punta Cana, en inglés · `en/samana` — hecho el 29-dic (`Samana-from-Punta-Cana.mp4` en la rama `videos-youtube`), clave `samana-punta-cana-en`; aprobado por el propietario el 29-dic; subida programada para el 1-ene
   - [x] Bayahíbe · `samana-desde-bayahibe` — en YouTube y en su página (31-dic), `iZ3hyggAFR8`
5. Buggy a Playa Macao
   - [x] Punta Cana · `buggy` — en YouTube y en su página (31-dic), `metyXy0_Nj4`
6. Jet ski
   - [x] Punta Cana · `jet-ski-punta-cana` — en YouTube y en su página (31-dic), `msQIACLVBrk`
7. Lancha privada (Saona o Catalina)
   - [x] Embarque en Bayahíbe · `lancha-privada` — en YouTube y en su página (31-dic), `ApWAEGDFKj0`
8. Barco privado (Saona o Catalina)
   - [x] Embarque en Bayahíbe · `barco-privado` — en YouTube y en su página (31-dic), `gQzcpBjSP9s`

## En inglés, tanda 1 (30-dic): aprobados por el propietario el 30-dic; en la lista de YouTube, subida programada para el 1-ene
En la rama `videos-youtube` (mp4, jpg, webp y srt con el mismo nombre):
- [ ] `saona-vip-punta-cana-en` · `Saona-VIP-from-Punta-Cana`
- [ ] `saona-vip-bayahibe-en` · `Saona-VIP-from-Bayahibe`
- [ ] `saona-vip-santo-domingo-en` · `Saona-VIP-from-Santo-Domingo`
- [ ] `ciudad-bayahibe-en` · `Santo-Domingo-from-Bayahibe`
- [ ] `macao-en` · `Buggy-Macao-Beach`
- [ ] `catalina-punta-cana-en` · `Catalina-Island-from-Punta-Cana`

## Subida
Las 14 filas ya están en `bt_social.youtube_videos` (estado `listo`). Con cada uno subido: `python3 scripts/salidas/video.py <página> <id de YouTube>`, que lo pone en su página y pasa las comprobaciones. No más de 7 por noche.

## Tiempos por carretera
Se dicen solo los confirmados en `.devcore/PREGUNTAS_GUIA.md` o ya dichos en un video publicado. Los que falten se dejan sin tiempo; no se calculan ni se buscan.
