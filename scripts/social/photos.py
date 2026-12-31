"""Fotos para redes: recorte 3:4 desde las originales de assets/ con el sello de Bedi en el estilo de cada temática.
Las fotos se ven COMPLETAS (decisión del propietario). Tres archivos por foto:
  tema-N.jpg    1080x1440 con la foto entera en la zona libre de texto (versión del publicador anterior a las tarjetas, y aviso de Google Maps)
  tema-N-p.jpg  tarjeta 1080x1350 para publicaciones, con la franja de abajo libre para el texto
  tema-N-v.jpg  tarjeta 1080x1920 para reels e historias, igual
Uso: python3 scripts/social/photos.py [carpeta] [temas...]   (sin carpeta, assets/social; sin temas, todos)"""
import base64, io, sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps
from playwright.sync_api import sync_playwright

W, H = 1080, 1440
# tema: (original relativo a assets/, centrado horizontal, centrado vertical) para las fotos 1, 2 y 3
SOURCES = {
    "barco": [("barco-privado/barco-privado-bayahibe.webp", 0.3, 0.2), ("barco-privado/barco-aguas-turquesas.webp", 0.5, 0.2), ("barco-privado/saludo-desde-la-proa.webp", 0.5, 0.2)],
    "buggy": [("buggy/caravana-buggies-punta-cana.webp", 0.5, 0.2), ("buggy/buggy-aventura.webp", 0.5, 0.2), ("buggy/buggy-azul-grupo.webp", 0.56, 0.2)],
    "catalina": [("catalina/playa-vista-aerea.webp", 0.5, 0.2), ("catalina/playa-palmeras.webp", 0.5, 0.2), ("catalina/playa-lancha.webp", 0.5, 0.2)],
    "city": [("santo-domingo/catedral-atardecer.webp", 0.5, 0.2), ("santo-domingo/recorrido-17.webp", 0.5, 0.2), ("santo-domingo/tres-ojos-mirador.webp", 0.5, 0.2)],
    "delfines": [("delfines/abrazo.webp", 0.05, 0.5), ("delfines/encuentro.webp", 0.88, 0.5), ("delfines/explorer.webp", 0.08, 0.5)],
    "family": [("saona/originales/playa-agua.webp", 0.5, 0.2), ("saona/originales/playa-tumbonas.webp", 0.5, 0.2), ("samana/cayo-levantado-costa.webp", 0.0, 0.5)],
    "faq": [("saona/originales/catamaran-velas.webp", 0.0, 0.5), ("catalina/playa-palmeras.webp", 0.5, 0.2), ("saona/originales/playa-agua.webp", 0.5, 0.2)],
    "pickup": [("saona/embarque.webp", 0.5, 0.2), ("saona/originales/embarcaciones.webp", 0.5, 0.2), ("saona/originales/catamaran-costa.webp", 0.5, 0.2)],
    "private": [("lancha-privada/lancha-junto-a-la-playa.webp", 0.0, 0.2), ("lancha-privada/lancha-privada-bayahibe.webp", 0.5, 0.2), ("lancha-privada/interior-lancha.webp", 0.5, 0.2)],
    "samana": [("samana/cayo-levantado-costa.webp", 0.0, 0.5), ("samana/cascada-piscina.webp", 0.5, 0.2), ("samana/casitas-coloridas.webp", 0.5, 0.2)],
    "saona": [("saona/originales/playa-palmeras.webp", 0.5, 0.2), ("saona/originales/catamaran-saona.webp", 0.5, 0.2), ("saona/originales/piscina-natural.webp", 0.5, 0.2)],
    "park": [("parque/cenote-aereo.webp", 0.5, 0.2), ("parque/zipline-splash.webp", 0.5, 0.2), ("parque/buggy-charco.webp", 0.5, 0.2)],
    "buggyvip": [("parque/buggy-lodo.webp", 0.5, 0.2), ("parque/buggy-entrada.webp", 0.5, 0.2), ("parque/buggy-ruta.webp", 0.5, 0.2)],
    "polaris": [("parque/polaris-lodo.webp", 0.5, 0.2), ("parque/polaris-agua.webp", 0.5, 0.2), ("parque/polaris-pista.webp", 0.5, 0.2)],
    "zipline": [("parque/zipline-llegada.webp", 0.5, 0.2), ("parque/zipline-puente.webp", 0.5, 0.2), ("parque/zipline-altura.webp", 0.5, 0.2)],
    "caballo": [("parque/caballos-pareja.webp", 0.5, 0.2), ("parque/caballo-dinosaurio.webp", 0.5, 0.2), ("parque/caballos-sendero.webp", 0.5, 0.2)],
    "sacred": [("parque/sacred-river-canon.webp", 0.5, 0.2), ("parque/jungle-river.webp", 0.5, 0.2), ("parque/sacred-river-rostro.webp", 0.5, 0.2)],
    "polarisnoche": [("parque/noche-polaris.webp", 0.5, 0.2), ("parque/noche-bano.webp", 0.5, 0.2), ("parque/noche-cena.webp", 0.5, 0.2)],
    "sacrednoche": [("parque/noche-sacred-river.webp", 0.5, 0.2), ("parque/noche-pareja.webp", 0.5, 0.2), ("parque/noche-antorcha.webp", 0.5, 0.2)],
    "catamaran": [("parque/catamaran-grupo.webp", 0.5, 0.2), ("parque/catamaran.webp", 0.5, 0.2), ("parque/catamaran-grupo.webp", 0.5, 0.2)],
    "jetski": [("jet-ski/pareja-mar-abierto.webp", 0.5, 0.2), ("jet-ski/grupo-manglares.webp", 0.5, 0.2), ("jet-ski/pareja-navegando.webp", 0.5, 0.2)],
    "vip": [("saona-vip/1430655.webp", 0.5, 0.2), ("saona-vip/1430699.webp", 0.5, 0.2), ("saona-vip/1430801.webp", 0.5, 0.2)],
}
# tema: (estilo, figuras 3D para cada foto)
ESTILO = {
    "barco": ("cristal", "lancha coctel ola"), "buggy": ("show", "brujula gafas sol"), "catalina": ("liquido", "pez sol palma"),
    "city": ("collage", "camara brujula pin"), "delfines": ("liquido", "delfin ola delfin"), "family": ("pegatinas", "sombrilla sol palma"),
    "faq": ("pegatinas", "pin sol brujula"), "pickup": ("pegatinas", "bus velero ola"), "private": ("cristal", "lancha coctel sol"),
    "samana": ("trazo", "palma ola camara"), "saona": ("liquido", "sol velero ola"), "vip": ("liquido", "palma tortuga aro"),
    "park": ("show", "brujula camara sol"), "buggyvip": ("show", "gafas brujula sol"), "polaris": ("show", "brujula gafas palma"), "zipline": ("show", "sol gotas palma"),
    "caballo": ("trazo", "brujula camara palma"), "sacred": ("liquido", "gotas aro palma"), "polarisnoche": ("show", "gafas coctel palma"), "sacrednoche": ("collage", "gotas camara brujula"),
    "catamaran": ("cristal", "velero coctel ola"), "jetski": ("liquido", "ola sol gafas"),
}
V = Path("scripts/video"); N = V / "estilos"
sys.path.insert(0, str(N))
import numpy as np
import retoque  # solo lo que le falta a cada foto, con topes
b64 = lambda f: base64.b64encode(Path(f).read_bytes()).decode()


def guarda(image, f):
    for q in (90, 86, 82, 78, 74):
        image.save(f, quality=q, optimize=True, subsampling=0)
        if f.stat().st_size < 850_000:
            break


def main(args=None):
    args = sys.argv[1:] if args is None else args
    out = Path(args[0] if args else "assets/social"); out.mkdir(parents=True, exist_ok=True)
    motor = (V / "motor.js").read_text().replace("c=document.getElementById('c'),x=c.getContext", "c=document.getElementById('c');let x=c.getContext")
    with sync_playwright() as w:
        b = w.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); p = b.new_page()
        fuentes = "".join("@font-face{font-family:%s;font-weight:100 900;src:url(data:font/ttf;base64,%s)}" % (n, b64(f)) for n, f in (("Poppins", V / "fuentes/Poppins-Bold.ttf"), ("Anton", N / "fuentes/Anton.ttf"), ("Comic", N / "fuentes/Comic.ttf")))
        p.set_content('<style>' + fuentes + '</style><canvas id="c" width="1080" height="1920"></canvas><script>' + motor + "\n" + (N / "estilos.js").read_text() + "\n" + Path("scripts/social/sello.js").read_text() + "</script>")
        p.evaluate("document.fonts.load('800 40px Poppins')")
        p.evaluate("""async f=>{window.IMG={};window.spec={escenas:[]};for(const k in f){const i=new Image();i.src='data:image/png;base64,'+f[k];await i.decode();IMG[k]=i}}""",
                   {**{"f:" + f: b64(N / "figuras" / (f + ".png")) for f in {q for _, v in ESTILO.values() for q in v.split()}}, "t:diario": b64(N / "texturas/diario.png"), "t:kraft": b64(N / "texturas/kraft.jpg")})
        for topic, items in SOURCES.items():
            if args[1:] and topic not in args[1:]:
                continue
            for n, (path, cx, cy) in enumerate(items, 1):
                image = ImageOps.exif_transpose(Image.open("assets/" + path)).convert("RGB")
                image.thumbnail((1600, 1600), Image.LANCZOS)
                image = Image.fromarray(retoque.retocar(np.asarray(image)[:, :, ::-1].copy())[0][:, :, ::-1])
                est, figs = ESTILO[topic]; figs = figs.split()
                f = io.BytesIO(); image.save(f, "PNG"); chica = image.copy(); chica.thumbnail((540, 540)); g = io.BytesIO(); chica.filter(ImageFilter.GaussianBlur(7)).save(g, "PNG")
                p.evaluate("""async([a,b])=>{for(const [k,v] of [['foto',a],['b:foto',b]]){const i=new Image();i.src='data:image/png;base64,'+v;await i.decode();IMG[k]=i}}""", [base64.b64encode(q.getvalue()).decode() for q in (f, g)])
                r = p.evaluate("n=>libre('foto',n)", (n - 1) % 3 + 1)
                guarda(Image.open(io.BytesIO(base64.b64decode(r))).convert("RGB"), out / f"{topic}-{n}.jpg")
                for sufijo, vertical in (("-p", False), ("-v", True)):
                    r = p.evaluate("([e,f,n,v])=>tarjeta(e,f,'foto',n,v)", [est, [figs[(n - 1) % 3], figs[n % 3]], (n - 1) % 3 + 1, vertical])
                    guarda(Image.open(io.BytesIO(base64.b64decode(r))).convert("RGB"), out / f"{topic}-{n}{sufijo}.jpg")
        b.close()


if __name__ == "__main__":
    main()
