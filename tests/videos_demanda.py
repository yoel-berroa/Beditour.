"""Elección de videos: lo más buscado primero, sin repetir excursión ni idioma seguidos y sin repetir video hasta gastar la lista."""
import sys;from pathlib import Path
sys.dont_write_bytecode=True;sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts/video'))
import guiones as v
G=v.todos();assert len(v.demanda())>=20,'demanda.json vacío'
u=[]
for _ in range(60):u.append(v.siguiente(u)[0])
assert len(set(u))==60,'video repetido'
assert all(G[a]['tour']!=G[b]['tour'] or G[a]['tour']=='General' for a,b in zip(u,u[1:])),'misma excursión seguida'
assert sum(G[a]['idioma']==G[b]['idioma'] for a,b in zip(u,u[1:]))<=2,'idiomas sin alternar'
D=v.demanda();m=lambda x:sum(v.interes(k,G[k],D) for k in x)/len(x)
assert m(u[:20])>m(list(G)),'no salen primero los más buscados'
v.demanda=lambda:[];assert v.siguiente([])[0] in G,'sin datos también elige'
print('Videos por demanda OK:',u[:5])
