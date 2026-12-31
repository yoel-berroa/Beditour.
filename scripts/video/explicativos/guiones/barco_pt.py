"""barco, en portugués: mismo contenido que barco_es. Sin precios."""
from pt_base import pasar
IDIOMA='pt'
G,V,U,_datos=pasar('barco_es');globals().update(_datos)
