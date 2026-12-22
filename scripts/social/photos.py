"""Fotos para redes: recorte 3:4 desde las originales de assets/, reducido o ampliado con Lanczos.
Uso: python3 scripts/social/photos.py"""
from PIL import Image, ImageFilter, ImageOps

W, H = 1080, 1440
# tema: (original relativo a assets/, centrado horizontal, centrado vertical) para las fotos 1, 2 y 3
SOURCES = {
    "barco": [("barco-privado/barco-privado-bayahibe.webp", 0.3, 0.2), ("barco-privado/barco-aguas-turquesas.webp", 0.5, 0.2), ("barco-privado/saludo-desde-la-proa.webp", 0.5, 0.2)],
    "buggy": [("buggy/caravana-buggies-punta-cana.webp", 0.5, 0.2), ("buggy/buggy-aventura.webp", 0.5, 0.2), ("buggy/buggy-naranja-salpicaduras.webp", 0.5, 0.2)],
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
for topic, items in SOURCES.items():
    for n, (path, cx, cy) in enumerate(items, 1):
        image = ImageOps.exif_transpose(Image.open("assets/" + path)).convert("RGB")
        image = ImageOps.fit(image, (W, H), Image.LANCZOS, centering=(cx, cy))
        image = image.filter(ImageFilter.UnsharpMask(radius=1.2, percent=55, threshold=3))
        image.save(f"assets/social/{topic}-{n}.jpg", quality=88, optimize=True, subsampling=0)
