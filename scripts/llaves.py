#!/usr/bin/env python3
"""Busca llaves y contraseñas que se hayan colado en el repositorio (público). Nunca muestra el valor.

python3 scripts/llaves.py              archivos actuales
python3 scripts/llaves.py --historial  además, todas las versiones guardadas en git
"""
import base64, json, re, subprocess, sys

PATRONES = {k: re.compile(v) for k, v in {
    'bot de Telegram': r'(?<![A-Za-z0-9])\d{8,10}:AA[A-Za-z0-9_-]{33}(?![A-Za-z0-9_-])',
    'clave secreta de Supabase': r'sb_secret_[A-Za-z0-9_-]{10,}',
    'acceso personal de Supabase': r'\bsbp_[a-f0-9]{30,}',
    'Meta (Facebook e Instagram)': r'(?<![A-Za-z0-9+/_-])EAA[A-Za-z0-9]{60,}(?![A-Za-z0-9+/=])',
    'GitHub': r'\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})',
    'Resend': r'\bre_[A-Za-z0-9]{6,}_[A-Za-z0-9]{15,}',
    'firma de avisos (webhook)': r'\bwhsec_[A-Za-z0-9+/=]{24,}',
    'inteligencia artificial': r'\bsk-(?:ant-|proj-)[A-Za-z0-9_-]{30,}',
    'Google': r'\b(?:AIza[A-Za-z0-9_-]{35}|GOCSPX-[A-Za-z0-9_-]{20,}|ya29\.[A-Za-z0-9_-]{30,}|1//0[A-Za-z0-9_-]{30,})',
    'Amazon': r'\bAKIA[A-Z0-9]{16}\b',
    'llave privada': r'-----BEGIN [A-Z ]*PRIVATE KEY-----\s+[A-Za-z0-9+/]{20,}',
    'base de datos con contraseña': r'postgres(?:ql)?://[^\s:"\'<]+:[^\s@"\'<$\[{]+@',
    'JWT': r'\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}',
    'contraseña o secreto escrito': r'(?i)(?:secret|password|passwd|contraseña|api_?key|access_?token)["\']?\s*[:=]\s*["\'](?=[^"\']*\d)(?=[^"\']*[A-Za-z])[A-Za-z0-9_\-+/=.]{24,}["\']',
}.items()}


def buscar(texto):
    for tipo, patron in PATRONES.items():
        for m in patron.finditer(texto):
            if tipo == 'JWT':
                # La llave pública (anon) de la web es visible por diseño; cualquier otra no.
                try:
                    c = m.group(0).split('.')[1]
                    rol = json.loads(base64.urlsafe_b64decode(c + '=' * (-len(c) % 4))).get('role')
                except Exception:
                    rol = 'desconocido'
                if rol == 'anon':
                    continue
                yield f'JWT con permiso «{rol}»', m.start()
            else:
                yield tipo, m.start()


def git(*a):
    return subprocess.run(['git', *a], capture_output=True, check=True).stdout


def revisar(historial=False):
    if historial:
        nombres = {}
        for l in git('rev-list', '--objects', '--all').decode('utf8', 'replace').splitlines():
            h, _, f = l.partition(' ')
            if f:
                nombres.setdefault(h, f)
    else:
        nombres = {}
        for l in git('ls-files', '-s', '-z').decode('utf8', 'replace').split('\0'):
            if l:
                m, f = l.split('\t', 1)
                nombres[m.split()[1]] = f
    halladas, n = set(), 0
    p = subprocess.Popen(['git', 'cat-file', '--batch'], stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    for h, f in nombres.items():
        p.stdin.write((h + '\n').encode()); p.stdin.flush()
        cab = p.stdout.readline().split()
        if len(cab) < 3:
            continue
        d = p.stdout.read(int(cab[2])); p.stdout.read(1)
        if cab[1] != b'blob' or b'\0' in d[:4000]:
            continue
        n += 1
        t = d.decode('utf8', 'ignore')
        for tipo, i in buscar(t):
            halladas.add((f, t.count('\n', 0, i) + 1, tipo, h[:8]))
    p.stdin.close()
    return n, sorted(halladas)


if __name__ == '__main__':
    todo = '--historial' in sys.argv
    n, h = revisar(todo)
    for f, linea, tipo, v in h:
        print(f'LLAVE A LA VISTA · {tipo} · {f}:{linea} (versión {v})')
    print(f'{n} archivos revisados{" en todo el historial" if todo else ""}, {len(h)} llaves a la vista')
    if h:
        print('Cámbiala en el servicio que la creó: borrarla del repositorio no basta, porque ya se pudo copiar.')
    sys.exit(bool(h))
