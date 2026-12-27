# Cola de guías

Una vez por semana Claude prepara las guías (tarea programada). Cada mañana `.github/workflows/guias.yml` publica una con `publicar.py`, sin IA. Los archivos de `cola/` no son páginas de la web: `.assetsignore` excluye `scripts/`.

Cada guía son dos archivos con el nombre de la ruta:

- `cola/guia-ejemplo.html`: página completa en español, con el formato de las guías publicadas (resumen, preguntas frecuentes, Article). Sin los bloques `bt-i18n-*` ni `FAQPage`, que pone el programa. `datePublished` y `dateModified` llevan `{{fecha}}`.
- `cola/guia-ejemplo.json`:
  - `titulo` (el visible en la tarjeta), `motivo` (una frase sencilla para el propietario), `frase` (búsqueda elegida; no se repite), `orden` (1, 2, 3…) y, solo si el propietario fijó un día, `fecha`.
  - `tarjeta`: `texto`, `img` (`/assets/...`), `alt`, `width`, `height`.
  - `textos`: `{"texto en español": {"en","fr","pt","it","de"}}` con todo lo que falte en `translations.json`, incluidos título, descripciones, tarjeta y pies de foto.
  - `comprobar`: `[{"pagina":"/samana","texto":"1 hora y 20 minutos"}]`, con cada dato de Beditours que pueda cambiar (horas, duraciones, días, qué incluye, edades). El texto debe aparecer igual en esa página el día de publicar; si no, la guía espera.
  - `externos`: horas o duraciones que no son de Beditours, con su fuente enlazada en la guía.

  - `video` (obligatorio al validar la cola): el guion del video que resume la guía, con lo investigado. Mismo formato que cada entrada de `scripts/video/guias.json`: `tour`, `ruta` (de qué excursión salen las fotos; `/` si habla de varias), `tags`, y en `es` y `en`: `caption`, `verifica` (textos de la guía en español que deben seguir ahí) y de 4 a 7 `escenas` (`escena`, `titulo`, `texto`, `voz`), la primera `inicio`. Sin precios. Frases completas y con lógica, un dato útil por escena. El cierre y el enlace a la guía los pone el programa. `python tests/videos_fotos.py` lo revisa también en la cola.

**Precios:** nunca a mano. `{{precio:isla-saona:Adulto (9+ años)}}`; el nombre es el de `offers` en la ficha y `*2` multiplica (`{{precio:isla-saona:Adulto (9+ años)*2}}`). También dentro de `textos`, en la clave y en los cinco idiomas. El programa pone el número y el formato de cada idioma.

Al publicar se comprueba que el precio sea el mismo en el repositorio y en la web, y que la excursión pasara la última revisión diaria de reservas. Si algo no cuadra, esa guía espera, se prueba la siguiente y se avisa.

Órdenes: `python scripts/guias/publicar.py validar` (obligatoria antes de subir la cola; sin red, `--sin-web`), `lista` (actualiza `.devcore/GUIAS_SEMANA.md`) y `python tests/guias_cola.py`. Para parar todo: crear `scripts/guias/PAUSA`.

## Precios de las guías ya publicadas

`precios.json` dice de qué ficha sale cada precio de cada guía, en el orden en que aparece. Cuando cambia una ficha, `.github/workflows/precios-guias.yml` pone el precio nuevo en las guías, en los seis idiomas y también en los totales y los datos para Google; lo repasa cada mañana. Las guías nuevas se apuntan solas al publicarse. Si en una guía publicada se añade, quita o mueve un precio, hay que cambiar su lista (`python scripts/guias/precios.py ver guia-…` la enseña); `tests/catalog.py` avisa si no cuadra. Pruebas: `python tests/guias_precios.py`.
