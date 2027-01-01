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

voz = Path("scripts/video/voz.py").read_text()
assert "zip láin" in voz, "La voz en español debe decir zip láin"
