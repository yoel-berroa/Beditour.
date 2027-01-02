"""Textos de las historias y fotos del carrusel según la vuelta de la rotación (propietario, 2-ene-2027: cada vez que vuelve
una excursión, preguntas nuevas en las fotos y en el video). Escribe historias/lista.json y carrusel/lista.json.
Un tema cambia el día después de su turno, así el día en curso nunca se toca. Vueltas pares, textos de siempre; impares, vuelta2.json.
Uso: python3 scripts/social/vueltas.py [AAAA-MM-DD]"""
import datetime, json, sys
from pathlib import Path
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).parent))
# Igual que bt_social.tema_rotacion.
ROTACION = ["zipline", "saona", "buggy", "city", "delfines", "samana", "sacred", "private", "polaris", "catalina", "caballo", "barco",
 "sacrednoche", "vip", "jetski", "park", "buggyvip", "polarisnoche"]
INICIO = datetime.date(2027, 1, 1)


def vuelta(tema, hoy):
    """Vuelta (0, 1, 2…) de la próxima vez que sale ese tema, contando hoy."""
    return max(0, -((INICIO + datetime.timedelta(ROTACION.index(tema)) - hoy).days // len(ROTACION)))


def listas(hoy, TEMAS, CARR, v2):
    h, c = {}, {}
    for t, v in TEMAS.items():
        h[t] = [{"f": f"{t}-{n}.jpg", "es": [x[1], x[2]], "en": [x[3], x[4]]} for n, x in enumerate(v, 1)]
        c[t] = {lang: [f"{t}-{lang}-{i}.jpg" for i in range(2, 6)] for lang in ("es", "en")}
        if t in ROTACION and vuelta(t, hoy) % 2:
            n = v2[t]; lang = n["idioma"]
            for x, y in zip(h[t], n["historias"]): x[lang] = y
            c[t][lang] = [f"{t}-{lang}-{i}.jpg" for i in range(6, 10)]
    return h, c


if __name__ == "__main__":
    import carrusel, historias
    hoy = datetime.date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=4)).date()
    h, c = listas(hoy, historias.TEMAS, carrusel.TEMAS, json.loads((Path(__file__).parent / "vuelta2.json").read_text()))
    d = dict(ensure_ascii=False, separators=(",", ":"))
    Path("assets/social/historias/lista.json").write_text(json.dumps(h, **d) + "\n")
    Path("assets/social/carrusel/lista.json").write_text(json.dumps(c, **d) + "\n")
