import sys,json,datetime,re
sys.path.insert(0,'/tmp/claude-0/s/941407730521/scratchpad');import publica as P
k,i=sys.argv[1:3];v=P.D[k];s=json.load(open(P.S+f'v_{k}/spec.json'))['dur'];q=round(s)
now=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-4))).replace(microsecond=0).isoformat()
f='/home/claude/beditour._/scripts/parque/videos.py';t=open(f).read();r=v['r'];
e=dict(id=i,portada=f"assets/parque/video-{k.replace('_','-')}-es.webp",subido=now,dura=f'PT{q//60}M{q%60}S',minutos=max(1,round(s/60)),nombre=v['t'],corto=v['t'].replace(': así es la excursión,',',').replace(': así es,',','),alt=v['alt'],cuenta=f'Bedi, la cotorra de Beditours, explica {r}.')
a="}\ndef video(slug):";assert t.count(a)==1 and v['url'] not in t
t=t.replace(a,',\n'+repr(v['url'])+':dict('+','.join(f'{x}={y!r}' for x,y in e.items())+')'+a);open(f,'w').write(t)
