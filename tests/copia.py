"""Copia de seguridad: la clave se crea en el panel, lo cifrado por el servidor se abre con ella y sin ella no."""
import json,re,base64,functools,threading,http.server
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
R=Path(__file__).resolve().parents[1]
src=(R/'supabase/functions/copia-semanal/index.ts').read_text()
a=src.index('const b64');cifrar='const b64'+src[a+9:src.index('\n',a)]+'\n'+src[src.index('export async function cifrar'):src.index('Deno.serve')]
cifrar=cifrar.replace('export ','').replace('(b:Uint8Array)','(b)').replace('(texto:string,publica:string)','(texto,publica)')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(R)));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/';sent={}
with sync_playwright() as p:
    b=p.chromium.launch()
    for vista in ({'width':1280,'height':900},{'width':390,'height':844}):
        q=b.new_page(viewport=vista,accept_downloads=True);errs=[];q.on('pageerror',lambda e:errs.append(str(e)))
        def red(r):
            u=r.request.url
            if 'beditour_backup_admin' in u:
                body=r.request.post_data_json['p']
                if body['op']=='set_key':sent['pub']=body['public_key']
                return r.fulfill(json={'key_created':'2026-12-30T22:00:00Z' if sent.get('pub') else None,'sent':None})
            if u.startswith(base):return r.continue_()
            r.abort()
        sent.clear();q.route('**/*',red);q.goto(base+'admin-reservas.html')
        q.evaluate("session='prueba';document.getElementById('login').hidden=true;document.getElementById('dashboard').hidden=false")
        q.click('#tabs [data-go=ajustes]');q.click('#copias > summary')
        expect(q.locator('#cp-estado')).to_contain_text('falta crear')
        with q.expect_download() as d:q.click('#cp-crear')
        clave=Path(d.value.path()).read_text();assert json.loads(clave)['kty']=='RSA'
        expect(q.locator('#cp-estado')).to_contain_text('clave-copias')
        assert q.evaluate("document.documentElement.scrollWidth<=innerWidth")
        datos=json.dumps({'datos':{'public.beditour_reservations':[{'reference':'X'}]*3}})
        copia=q.evaluate("async([t,k])=>{"+cifrar+";return cifrar(t,k)}",[datos,sent['pub']])
        assert 'reference' not in copia
        q.click('#copias details summary')
        q.set_input_files('#cp-copia',files=[{'name':'copia.json','mimeType':'application/json','buffer':copia.encode()}])
        q.set_input_files('#cp-clave',files=[{'name':'clave.json','mimeType':'application/json','buffer':clave.encode()}])
        with q.expect_download() as d:q.click('#cp-abrir')
        assert json.loads(Path(d.value.path()).read_text())==json.loads(datos)
        expect(q.locator('#cp-estado')).to_contain_text('Reservas dentro: 3')
        assert not errs,errs;q.close()
    b.close()
print('Copia de seguridad: crear clave, cifrar y abrir en computadora y teléfono OK')
