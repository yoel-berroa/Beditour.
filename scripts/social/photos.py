"""Fotos para redes: recorte 3:4 desde las originales de assets/ con el sello de Bedi en el estilo de cada temática.
La función social-cycle pone encima la marca arriba a la izquierda y el texto en la mitad de abajo;
por eso Bedi va arriba, dentro de los 810 px centrales que se ven también en reels e historias.
Uso: python3 scripts/social/photos.py [carpeta]   (sin carpeta, assets/social)"""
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
    "vip": [("saona-vip/1430655.webp", 0.5, 0.2), ("saona-vip/1430699.webp", 0.5, 0.2), ("saona-vip/1430801.webp", 0.5, 0.2)],
}
# tema: (estilo, figuras 3D para cada foto)
ESTILO = {
    "barco": ("cristal", "lancha coctel ola"), "buggy": ("show", "brujula gafas sol"), "catalina": ("liquido", "pez sol palma"),
    "city": ("collage", "camara brujula pin"), "delfines": ("liquido", "delfin ola delfin"), "family": ("pegatinas", "sombrilla sol palma"),
    "faq": ("pegatinas", "pin sol brujula"), "pickup": ("pegatinas", "bus velero ola"), "private": ("cristal", "lancha coctel sol"),
    "samana": ("trazo", "palma ola camara"), "saona": ("liquido", "sol velero ola"), "vip": ("liquido", "palma tortuga aro"),
}
LADO = {"barco-3": True, "delfines-2": True}  # fotos donde Bedi va a la izquierda para no tapar a nadie
V = Path("scripts/video"); N = V / "estilos"
b64 = lambda f: base64.b64encode(Path(f).read_bytes()).decode()


def main():
    out = Path(sys.argv[1] if len(sys.argv) > 1 else "assets/social"); out.mkdir(parents=True, exist_ok=True)
    motor = (V / "motor.js").read_text().replace("c=document.getElementById('c'),x=c.getContext", "c=document.getElementById('c');let x=c.getContext")
    with sync_playwright() as w:
        b = w.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]); p = b.new_page()
        p.set_content('<canvas id="c" width="1080" height="1920"></canvas><script>' + motor + "\n" + (N / "estilos.js").read_text() + "\n" + Path("scripts/social/sello.js").read_text() + "</script>")
        p.evaluate("""async f=>{window.IMG={};window.spec={escenas:[]};for(const k in f){const i=new Image();i.src='data:image/png;base64,'+f[k];await i.decode();IMG[k]=i}}""",
                   {**{"f:" + f: b64(N / "figuras" / (f + ".png")) for f in {q for _, v in ESTILO.values() for q in v.split()}}, "t:diario": b64(N / "texturas/diario.png")})
        for topic, items in SOURCES.items():
            for n, (path, cx, cy) in enumerate(items, 1):
                image = ImageOps.exif_transpose(Image.open("assets/" + path)).convert("RGB")
                image = ImageOps.fit(image, (W, H), Image.LANCZOS, centering=(cx, cy))
                image = image.filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=3))
                est, figs = ESTILO[topic]
                capa = p.evaluate("([e,f,n,l])=>sello(e,f,n,l)", [est, figs.split()[n - 1], n, LADO.get(f"{topic}-{n}", False)])
                capa = Image.open(io.BytesIO(base64.b64decode(capa))).convert("RGBA").crop((0, 0, W, H))
                image.paste(capa, (0, 0), capa)
                f = out / f"{topic}-{n}.jpg"
                for q in (88, 84, 80, 76):
                    image.save(f, quality=q, optimize=True, subsampling=0)
                    if f.stat().st_size < 850_000:
                        break
        b.close()


main()
