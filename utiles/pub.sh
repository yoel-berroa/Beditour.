#!/bin/bash
# pub.sh "Nombre" slug id
set -e
cd /home/claude/beditour._;python3 - "$@" <<'P'
import sys;n,s,i=sys.argv[1:];p='.devcore/CHANGELOG.md';t=open(p).read();j=t.index('\n- ')+1
l=f"- 2026-12-28 · {n}: video explicativo en español, con dibujo animado propio de su recorrido, turnos, combos, qué incluye y quién puede ir, con los datos de su página. En YouTube (youtu.be/{i}, con subtítulos) y en /{s}.\n"
open(p,'w').write(t[:j]+l+t[j:])
P
python3 scripts/devcore.py refresh|tail -1;git add -A;git commit -qm "$1: video explicativo de Bedi en su página";git pull -q --rebase origin main;git push -q origin HEAD:main 2>&1|grep -v -e moved -e github||true;git status -sb|head -2;git log -1 --oneline
