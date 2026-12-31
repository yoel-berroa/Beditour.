"""Versión en portugués de un guion aprobado en español: mismas escenas, fotos y orden; solo cambian los textos.
Si el español cambia una frase sin traducción en pt_textos.json, falla en vez de publicar algo distinto."""
import json,os
import en_base
_d=os.path.dirname(os.path.abspath(__file__))
T=json.load(open(os.path.join(_d,'pt_textos.json'),encoding='utf-8'))
ROTULOS=json.load(open(os.path.join(_d,'pt_rotulos.json'),encoding='utf-8'))
def pasar(nombre):
 en_base.T,en_base.ROTULOS,en_base.VOZ=T,ROTULOS,()
 return en_base.pasar(nombre)
