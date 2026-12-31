"""barco, en inglés: mismo contenido que barco_es. Sin precios."""
from en_base import pasar
IDIOMA='en'
G,V,U,_datos=pasar('barco_es');globals().update(_datos)
