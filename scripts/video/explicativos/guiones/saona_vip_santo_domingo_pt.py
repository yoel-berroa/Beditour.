"""saona_vip_santo_domingo, en portugués: mismo contenido que saona_vip_santo_domingo_es. Sin precios."""
from pt_base import pasar
from saona_vip_base import guion as _es  # hacer.sh busca aquí la piscina natural
IDIOMA='pt'
G,V,U,_datos=pasar('saona_vip_santo_domingo_es');globals().update(_datos)
