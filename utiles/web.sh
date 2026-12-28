#!/bin/bash
# web.sh clave id "Nombre"
set -e
S=/tmp/claude-0/s/941407730521/scratchpad;u=$(cd $S;python3 -c "import publica;print(publica.D['$1']['url'])");cd /home/claude/beditour._;git pull -q
python3 $S/pagina.py $1 $2;python3 scripts/parque/videos.py>/dev/null;python3 scripts/i18n/build.py|tail -1;git status --short;python3 tests/parque.py|tail -1;python3 tests/catalog.py|tail -1;node $S/web.js $u;bash $S/pub.sh "$3" $u $2
