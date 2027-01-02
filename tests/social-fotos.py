"""Reglas del propietario (31-dic-2026), aprendidas de errores: .devcore/REDES_LECCIONES.md.
Cada foto es de esa excursión, nunca de otra. Ninguna de las 11 fotos de un mismo día (6 historias y 5 del carrusel) se repite, y todas existen."""
import json, sys
from pathlib import Path
sys.dont_write_bytecode = True
from unittest.mock import MagicMock
for m in ("PIL", "PIL.Image", "playwright", "playwright.sync_api", "numpy", "cv2", "retoque"):
    try: __import__(m)
    except ImportError: sys.modules[m] = MagicMock()  # aquí solo se leen las listas de fotos
sys.path.insert(0, "scripts/social")
import carrusel, historias
CAT = json.loads(Path("scripts/video/estilos/catalogo.json").read_text())
PARQUE = ("/buggy-vip-punta-cana", "/polaris-punta-cana", "/zip-line-punta-cana", "/paseo-a-caballo-punta-cana", "/sacred-river-punta-cana")
# Rutas cuyas fotos también valen: destinos de las privadas y el mismo recorrido visto de día.
AFINES = {"private": ("/isla-saona", "/isla-catalina"), "barco": ("/isla-saona", "/isla-catalina"),
 "polarisnoche": ("/polaris-punta-cana",), "sacrednoche": ("/sacred-river-punta-cana",)}
CARPETA = {"city": "santo-domingo", "saona": "saona", "vip": "saona-vip", "catalina": "catalina", "samana": "samana", "buggy": "buggy", "private": "lancha-privada", "barco": "barco-privado", "delfines": "delfines", "jetski": "jet-ski"}
def propia(t, ruta, f):
    c = CAT.get(f"assets/{f}.webp")
    if not c: return f.split("/")[0] == CARPETA.get(t)
    if t.endswith("noche") and c["ruta"] == "/bavaro-adventure-park-punta-cana": return c["temas"][0] in ("cenote", "piscina_cascada")
    return c["ruta"] == ruta or ruta in c.get("tambien", ()) or c["ruta"] in AFINES.get(t, ())
for t, v in historias.TEMAS.items():
    f = [x[0] for x in v] + [historias.PORTADA[t]] + [x[0] for x in carrusel.TEMAS[t][1]]
    assert len(f) == 11 and len(set(f)) == 11, (t, sorted(x for x in set(f) if f.count(x) > 1))
    ajenas = [x for x in f if not propia(t, carrusel.TEMAS[t][0], x)]
    assert not ajenas, (t, "fotos de otra excursión", ajenas)
    for x in f: assert Path("assets", x + ".webp").exists(), x
    for n in [*range(1, 7), "portada"]: assert Path(f"assets/social/historias/{t}-{n}.jpg").exists(), (t, n)
print("Redes:", len(historias.TEMAS), "temas con 11 fotos distintas al día")

# Segunda vuelta: preguntas nuevas (propietario, 2-ene-2027), sin precios y sin repetir nada del mismo día ni de la primera.
import datetime, re, vueltas
V2 = json.loads(Path("scripts/social/vuelta2.json").read_text())
assert set(vueltas.ROTACION) <= set(V2) and len(vueltas.ROTACION) == 18
for t in vueltas.ROTACION:
    v = V2[t]; i = 1 if v["idioma"] == "es" else 3; q = v["historias"] + v["carrusel"] + [v["portada"]]
    assert v["idioma"] == ("es", "en")[vueltas.ROTACION.index(t) % 2], t
    assert len(v["historias"]) == 6 and len(v["carrusel"]) == 4 and len({x[0] for x in q}) == 11, t
    viejos = {x[i] for x in historias.TEMAS[t]} | {x[i] for x in carrusel.TEMAS[t][1]}
    assert not viejos & {x[0] for x in q}, t
    assert all("?" in x[0] and len(x[0]) <= 32 and len(x[1]) <= 62 for x in q), (t, [x for x in q if len(x[0]) > 32 or len(x[1]) > 62 or "?" not in x[0]])
    assert not re.search(r"US\$|RD\$|\$\s*\d", json.dumps(v, ensure_ascii=False)), t
    for n in range(6, 10): assert Path(f"assets/social/carrusel/{t}-{v['idioma']}-{n}.jpg").exists(), (t, n)
dia = lambda s: vueltas.listas(datetime.date.fromisoformat(s), historias.TEMAS, carrusel.TEMAS, V2)
for n in range(54):  # el tema del día: vuelta 1 y 3, los de siempre; vuelta 2, los nuevos
    d = datetime.date(2027, 1, 1) + datetime.timedelta(n); t = vueltas.ROTACION[n % 18]; h, c = dia(d.isoformat())
    nuevo = h[t][0][V2[t]["idioma"]] == V2[t]["historias"][0]
    assert nuevo == (n // 18 == 1) and c[t][V2[t]["idioma"]][0].endswith("-6.jpg") == nuevo, (d, t)

voz = Path("scripts/video/voz.py").read_text()
assert "zip láin" in voz, "La voz en español debe decir zip láin"
