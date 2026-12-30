"""macao, en inglés: mismo contenido que macao_es. Sin precios."""
from en_base import pasar
IDIOMA='en'
G,V,U,_datos=pasar('macao_es');globals().update(_datos)
