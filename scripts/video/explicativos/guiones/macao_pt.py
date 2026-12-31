"""macao, en portugués: mismo contenido que macao_es. Sin precios."""
from pt_base import pasar
IDIOMA='pt'
G,V,U,_datos=pasar('macao_es');globals().update(_datos)
