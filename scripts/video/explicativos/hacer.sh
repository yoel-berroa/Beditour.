#!/bin/bash
# Video completo. Uso: KOKORO=/ruta/modelo hacer.sh <guion> <informe.json> <carpeta> <Nombre-del-archivo>
set -e
A=$(cd "$(dirname "$0")" && pwd);W=$(cd "$A/../../.." && pwd);g=$1;d=$3;n=$4;mkdir -p "$d/f" "$d/pis";inf=$(realpath "$2");d=$(realpath "$d")
python3 - "$W/assets/saona" "$d/f" <<'P'
import sys,glob,os
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*.webp')+glob.glob(sys.argv[1]+'/originales/*.webp'):
 if not os.path.basename(f).startswith('video-'):Image.open(f).convert('RGB').save(sys.argv[2]+'/'+os.path.basename(f)[:-5]+'.jpg',quality=93)
P
[ -f "$d/pis/0001.jpg" ] || ffmpeg -y -loglevel error -i "$W/assets/saona/originales/piscina-natural.mp4" -vf fps=30,scale=1280:-2 -q:v 3 "$d/pis/%04d.jpg"
python3 "$A/armar.py" "$g" "$inf" "$d"
[ "$5" = muestra ] && { python3 "$A/render.py" "$g" "$d" muestra;ffmpeg -y -loglevel error -pattern_type glob -i "$d/mu/*.jpg" -vf scale=400:-1,tile=6x7 -frames:v 1 "$d/hoja.jpg";exit; }
rm -f "$d"/parte*.mp4;python3 "$A/render.py" "$g" "$d" 0 2 & a=$!;python3 "$A/render.py" "$g" "$d" 1 2;wait $a
printf 'file parte0.mp4\nfile parte1.mp4\n' > "$d/l.txt"
ffmpeg -y -loglevel error -f concat -i "$d/l.txt" -i "$d/mezcla.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$d/$n.mp4"
ffprobe -v error -show_entries format=duration,size -of csv "$d/$n.mp4"
