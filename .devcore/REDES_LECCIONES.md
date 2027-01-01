# Lecciones de las redes

Orden del propietario (31-dic-2026): el sistema de redes aprende de sus errores y no los repite. Esta lista se lee **antes** de crear o cambiar una historia, un carrusel o un video. La tabla viva es `bt_social.lecciones`.

Cómo funciona:
1. Un error entra solo cuando falla una publicación o cuando el propietario pulsa «No publicarlo» y contesta qué estaba mal. Si lo dice en el chat, se anota con `select bt_social.leccion('codigo','propietario','qué pasó')`.
2. Se corrige la causa, no solo esa pieza, y se añade una comprobación automática que lo impida.
3. Se marca `estado='corregida', corregida=now()`, con `regla` y `control`, y se añade abajo. Si vuelve a salir, se reabre sola y cuenta como repetida: la comprobación no bastaba y hay que reforzarla.

| Regla | Comprobación |
|---|---|
| Un día, un carrusel y un video enseñan solo su excursión o lugares que esa excursión incluye. Nada de otras actividades, tampoco por los combos. | `tests/social-fotos.py`, `tests/videos_fotos.py` |
| Once fotos distintas al día: seis historias y cinco del carrusel. | `tests/social-fotos.py` |
| No enseñar un lugar que la página de la excursión no diga que incluye (Polaris y caballo no llevan Jungle River; Polaris de noche no lleva Sacred River). | `tests/social-fotos.py` |
| En los videos en español, «zip line» se dice «zip láin». | `tests/social-fotos.py` |
| La voz no se corta en una medida con punto: 1.30 metros se dice «un metro treinta». | `tests/videos_fotos.py` |
| Los videos no dicen precios. | `tests/videos_fotos.py` |
| El video llega por Telegram desde las 8:00 con «No publicarlo», antes de salir a las 7:30 de la noche. | Botón probado en `tests/social-telegram.mjs` |

Las pruebas corren en cada cambio y antes de crear cada video: si una falla, el video no se crea.
