"""buggy, en portugués: mismo contenido que buggy_es. Sin precios."""
from pt_base import pasar
IDIOMA='pt'
G,V,U,_datos=pasar('buggy_es');globals().update(_datos)
