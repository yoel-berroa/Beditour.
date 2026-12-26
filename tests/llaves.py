"""El buscador de llaves reconoce cada tipo y deja pasar lo que es público. Las llaves de prueba se arman aquí: no son reales."""
import base64, json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent.parent / 'scripts'))
from llaves import buscar
x = 'aB3dE5gH7jK9' * 12
b = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
jwt = lambda rol: '.'.join([b({'alg': 'HS256', 'typ': 'JWT'}), b({'role': rol, 'iss': 'supabase'}), x[:43]])
MALAS = ['123456789' + ':AA' + x[:33], 'sb_' + 'secret_' + x[:20], 'sbp_' + 'a1' * 20, 'EA' + 'A' + x[:90], 'gh' + 'p_' + x[:36], 're' + '_' + x[:8] + '_' + x[:20],
         'whsec' + '_' + x[:30], 'sk-' + 'ant-' + x[:40], 'AI' + 'za' + x[:35], 'AKI' + 'A' + 'ABCD1234EFGH5678', '-----BEGIN ' + 'PRIVATE KEY-----\n' + x[:40],
         'postgres' + '://u:' + 'clave@host', jwt('service_role'), 'client_' + 'secret = "' + x[:40] + '"']
BUENAS = [jwt('anon'), 'const secret=env("PAYPAL_LIVE_CLIENT_SECRET")', 'password: "escribe tu contraseña"', 'AAAA' + x[:20] + '+EA' + 'A' + x[:90] + '/x', '/^whsec_/']
f = [m[:12] for m in MALAS if not list(buscar(m))] + ['pública marcada: ' + m[:12] for m in BUENAS if list(buscar(m))]
print(len(MALAS), 'tipos de llave,', len(f), 'fallos', f or '')
sys.exit(bool(f))
