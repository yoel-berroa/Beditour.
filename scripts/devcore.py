#!/usr/bin/env python3
"""Contexto incremental, validación y publicación de un snapshot DEV CORE. Solo stdlib."""
import argparse, datetime, json, os, pathlib, re, subprocess, sys, urllib.request
ROOT=pathlib.Path(__file__).resolve().parents[1]
D=ROOT/'.devcore'
STATES={'Pendiente','En desarrollo','En pruebas','Bloqueada','Implementada','Desplegada','Verificada','Cancelada'}
PRIORITIES={'Crítica':0,'Alta':1,'Media':2,'Baja':3}
TERMINAL={'Verificada','Cancelada'}
def load(name): return json.loads((D/name).read_text())
def write(name,obj): (D/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def choose(tasks):
    active=[t for t in tasks if t['estado'] in ('En desarrollo','En pruebas')]
    done={t['id'] for t in tasks if t['estado']=='Verificada'}
    eligible=[t for t in tasks if t['estado'] in ('Pendiente','Implementada','Desplegada') and not t['bloqueos'] and set(t['dependencias'])<=done]
    return (active[0] if active else None), next(iter(sorted(eligible,key=lambda t:(PRIORITIES[t['prioridad']],t['id']))),None)
def fmt(t): return f"{t['id']} — {t['descripcion']}" if t else 'Ninguna resoluble registrada'
def git(*args):
    try:return subprocess.check_output(['git','-c','core.quotepath=off',*args],cwd=ROOT,text=True,stderr=subprocess.DEVNULL).rstrip()
    except (OSError,subprocess.CalledProcessError):return ''
def short(s,n):
    s=' '.join(str(s).split());return s if len(s)<=n else s[:n-1].rstrip()+'…'
def entries():
    """Historial: una entrada por línea y la más reciente arriba."""
    return re.findall(r'^- (\d{4}-\d\d-\d\d(?:T[\d:+-]+)?)\s*[·—:]\s*(.+)$',(D/'CHANGELOG.md').read_text(),re.M)
def pending():
    """Lo que está en Git pero no en la memoria: commits posteriores a la última nota y archivos sin guardar."""
    last=git('log','-1','--format=%H','--','.devcore/CHANGELOG.md')
    commits=git('log','--format=%h %cs %s',last+'..HEAD').splitlines() if last else []
    files=[x[3:] for x in git('status','--porcelain').splitlines()] if (ROOT/'.git').exists() else []
    return commits,files
def auto():
    """Deriva el estado del historial y de Git; no se escribe a mano."""
    s=load('PROJECT_STATE.json');e=entries();a,n=choose(load('TASKS.json'))
    files=git('status','--porcelain').splitlines()
    files=[x.split(maxsplit=1)[1] for x in files] or git('show','--format=','--name-only','HEAD').splitlines()
    s.update(updated_at=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-4))).isoformat(timespec='seconds'),baseline_commit=git('rev-parse','HEAD') or s['baseline_commit'],
        ultimo_avance=e[0][1],cambios=' | '.join(short(t,160) for _,t in e[1:4]),archivos_modificados=files[:15]+(['… y '+str(len(files)-15)+' más'] if len(files)>15 else []),
        tarea_activa=a['id'] if a else None,tarea_siguiente=n['id'] if n else None)
    write('PROJECT_STATE.json',s)
def inicio():
    print((D/'START_HERE.md').read_text())
    commits,files=pending()
    if commits:print('ATENCIÓN · Commits posteriores a la última nota de la memoria (leerlos y anotarlos):\n'+'\n'.join('- '+c for c in commits[:20]))
    if files:print('ATENCIÓN · Cambios locales sin guardar:\n'+'\n'.join('- '+f for f in files[:20]))
    if not commits and not files:print('Memoria al día con Git: HEAD '+git('rev-parse','--short','HEAD')+'.')
def refresh():
    s=load('PROJECT_STATE.json');tasks=load('TASKS.json');active,nxt=choose(tasks);action=(active or nxt)
    blocked=[t['id']+': '+', '.join(t['bloqueos']) for t in tasks if t['bloqueos']]
    recent='\n'.join(f'  - {d[:10]} · {short(t,110)}' for d,t in entries()[1:7])
    start=f"""# DEV CORE · Inicio rápido
Beditours · https://beditours.com · yoel-berroa/Beditour. · main · español · US$0 adicionales.

- Estado: {s['estado']}
- Memoria: {s['updated_at']}
- Último avance: {short(s['ultimo_avance'],320)}
- Avances anteriores (detalle en CHANGELOG.md):
{recent}
- Base Git comprobada: `{s['baseline_commit']}` (el commit de memoria es posterior, comprobar diff).
- Tarea activa: {fmt(active)}
- Siguiente tarea: {fmt(nxt)}
- Acción exacta: {action['siguiente_accion'] if action else 'Revisar TASKS.json y resolver bloqueos.'}
- Bloqueos: {'; '.join(short(b,70) for b in blocked) or 'Ninguno registrado.'}
- Índice: `python3 scripts/devcore.py dato …` (precios, reglas) o `donde …` (código, base de datos); lista en INDICE.md.
- Mapa técnico: PROJECT_MAP.json; diagrama ARCHITECTURE.md; decisiones DECISIONS.md.
- Continuación: ejecutar `python3 scripts/devcore.py inicio`, leer HANDOFF.md, abrir solo módulo y archivos de la tarea. No repetir auditoría ni pruebas ajenas. Si se pide «Continúa Beditours», aplicar AGENTS.md.
"""
    (D/'START_HERE.md').write_text(start)
    hand=f"""# Continuidad DEV CORE
- Fecha: {s['updated_at']}
- Rama: {s['rama']}
- Último commit base verificado: `{s['baseline_commit']}` (la memoria se guarda después; no auto-referencia).
- Última tarea/avance confirmado: {s['ultimo_avance']}
- Tarea activa: {fmt(active)}
- Objetivo: {action['descripcion'] if action else 'Resolver bloqueos y seleccionar tarea.'}
- Archivos modificados: {', '.join(s['archivos_modificados'])}
- Avances anteriores: {s['cambios']}
- Pruebas: TEST_STATUS.json (solo resultados observados).
- Errores y operaciones pendientes: KNOWN_ISSUES.json y TASKS.json.
- Despliegue: {s['despliegue']}
- Siguiente acción exacta: {action['siguiente_accion'] if action else 'Consultar TASKS.json y resolver el primer bloqueo.'}
- Archivos de continuación: {', '.join(action['archivos']) if action else 'TASKS.json'}
- Permisos/bloqueos: {'; '.join(blocked) or 'Ninguno registrado.'}
"""
    (D/'HANDOFF.md').write_text(hand)
    import mapa;mapa.escribir()
    m=load('METRICS.json');m['memoria_activa_bytes']=sum(p.stat().st_size for p in D.rglob('*') if p.is_file() and 'archive' not in p.parts and p.name!='METRICS.json');m['tareas_verificadas']=sum(t['estado']=='Verificada' for t in tasks);m['tareas_registradas']=len(tasks);write('METRICS.json',m)
def check():
    tasks=load('TASKS.json');modules=load('PROJECT_MAP.json')['modules'];s=load('PROJECT_STATE.json')
    ids={t['id'] for t in tasks};mids={m['id'] for m in modules}
    assert len(ids)==len(tasks) and len(mids)==len(modules),'Identificadores duplicados'
    assert re.fullmatch('[0-9a-f]{40}',s['baseline_commit']),'SHA de referencia inválido'
    assert sum(t['estado'] in ('En desarrollo','En pruebas') for t in tasks)<=1,'Más de una tarea activa'
    graph={t['id']:t['dependencias'] for t in tasks}
    def visit(t,stack):
        assert t not in stack,'Dependencia circular: '+t
        for dep in graph[t]:visit(dep,stack|{t})
    for t in tasks:
        assert t['estado'] in STATES and t['prioridad'] in PRIORITIES and t['modulo'] in mids
        assert t['siguiente_accion'] and t['criterios_aceptacion'] and t['pruebas_requeridas']
        assert set(t['dependencias'])<=ids,'Dependencia no registrada'
        visit(t['id'],set())
    for m in modules:
        assert (ROOT/m['documentacion']).is_file(),m['documentacion']
        for p in m['archivos']+m['pruebas']:
            assert (ROOT/p).exists(),f"Ruta ausente: {p}"
    assert entries(),'El historial no tiene entradas legibles'
    assert len((D/'START_HERE.md').read_text().split())<500
    excluded=(ROOT/'.assetsignore').read_text().splitlines()
    assert all(x in excluded for x in ('AGENTS.md','.devcore/','scripts/','supabase/','tests/','.github/'))
    for path in list(D.rglob('*.json'))+list(D.rglob('*.md')):
        raw=path.read_text()
        assert not re.search(r'(?:sb_secret_[A-Za-z0-9_-]{15,}|re_[A-Za-z0-9_-]{25,}|[0-9]{7,15}:[A-Za-z0-9_-]{30,}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.)',raw),f'Posible secreto: {path.name}'
        if path.suffix=='.json':json.loads(raw)
    print(f'OK: {len(tasks)} tareas, {len(modules)} módulos, rutas y exclusiones, inicio <500 palabras.')
def snapshot(commit):
    assert re.fullmatch('[0-9a-f]{40}',commit),'SHA inválido'
    if (ROOT/'.git').exists():
        head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
        assert head==commit,'El commit no coincide con HEAD'
        assert not subprocess.check_output(['git','status','--porcelain'],cwd=ROOT,text=True).strip(),'No sincronizar un árbol sin guardar'
    s=load('PROJECT_STATE.json');tasks=load('TASKS.json');a,n=choose(tasks)
    return {'available':True,'commit':commit,'updated_at':s['updated_at'],'state':s['estado'],'last_completed':s['ultimo_avance'],'deployment':s['despliegue'],'active':a,'next':n,'blockers':[t['id']+': '+', '.join(t['bloqueos']) for t in tasks if t['bloqueos']], 'tasks':tasks,'modules':load('PROJECT_MAP.json')['modules'],'tests':load('TEST_STATUS.json')['tests'],'issues':load('KNOWN_ISSUES.json')['issues'],'history':[{'fecha':d,'resumen':t} for d,t in entries()[:15]],'metrics':load('METRICS.json')}
def dato(q):
    import indice
    for t,s,x,p in indice.busca(q):print(f'• [{t} · {s}] {x[:420]}  → {p}')
def donde(q):
    import mapa
    print('\n'.join('• '+t for t in mapa.busca(q)) or 'Nada con esas palabras.')
def main():
    # Índice de DEV CORE: «dato» busca en el negocio y «donde», en el código y la base de datos.
    if len(sys.argv)>2 and sys.argv[1] in ('dato','donde'):return (dato if sys.argv[1]=='dato' else donde)(' '.join(sys.argv[2:]))
    p=argparse.ArgumentParser();p.add_argument('command',choices=['inicio','next','refresh','check','snapshot','snapshot-sql','sync']);p.add_argument('--commit');args=p.parse_args()
    if args.command=='next':
        a,n=choose(load('TASKS.json')); print(json.dumps({'activa':a,'siguiente':n},ensure_ascii=False,indent=2));return
    if args.command=='inicio':inicio();return
    if args.command=='refresh':auto();refresh();check();return
    if args.command=='check':check();return
    if not args.commit:p.error('--commit (SHA verificado) es obligatorio')
    data=json.dumps(snapshot(args.commit),ensure_ascii=False,separators=(',',':'))
    assert len(data.encode())<=120000,'Snapshot demasiado grande; archiva historial'
    if args.command=='snapshot': print(data);return
    if args.command=='snapshot-sql':
        print("insert into bt_devcore.snapshot(singleton,payload,synced_at) values(true,'"+data.replace("'","''")+"'::jsonb,now()) on conflict(singleton) do update set payload=excluded.payload,synced_at=excluded.synced_at;");return
    key=os.environ.get('SUPABASE_SERVICE_ROLE_KEY')
    if not key:sys.exit('Falta entorno de servicio autorizado; usa snapshot-sql mediante el conector administrativo.')
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kwargs):return None
    req=urllib.request.Request('https://hgiiutdstgqdorvdoyww.supabase.co/rest/v1/rpc/beditour_devcore_publish',data=json.dumps({'p_snapshot':json.loads(data)}).encode(),headers={'apikey':key,'Authorization':'Bearer '+key,'Content-Type':'application/json'},method='POST')
    with urllib.request.build_opener(NoRedirect).open(req,timeout=20) as r:
        result=json.load(r);assert result.get('synced') and result.get('commit')==args.commit
    print('Snapshot sincronizado:',args.commit)
if __name__=='__main__':main()
