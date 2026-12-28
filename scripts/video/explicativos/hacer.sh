#!/bin/bash
# Video completo. Uso: KOKORO=/ruta/modelo hacer.sh <guion> <informe.json> <carpeta> <Nombre-del-archivo>
set -e
A=$(cd "$(dirname "$0")" && pwd);W=$(cd "$A/../../.." && pwd);g=$1;d=$3;n=$4;mkdir -p "$d/f" "$d/pis";inf=$(realpath "$2");d=$(realpath "$d")
python3 - "$W" "$d/f" "$A/guiones" "$g" <<'P'
import sys,glob,os
from PIL import Image
sys.path[:0]=[sys.argv[3],sys.argv[3]+'/..'];sys.dont_write_bytecode=True;G=__import__(sys.argv[4]).G
for c in {os.path.dirname(v) for e in G for p in e['p'] for v in p[1] if v.startswith('assets')}:
 for f in glob.glob(f'{sys.argv[1]}/{c}/*.webp'):
  n=os.path.basename(f)
  if n.startswith('video-'):continue
  i=Image.open(f).convert('RGB')
  if n=='cenote-blue-lagoon.webp':i=i.crop((0,12,i.width,i.height-12))   # franja negra del original
  i.save(f'{sys.argv[2]}/{n[:-5]}.jpg',quality=93)
# Si dos carpetas tienen una foto con el mismo nombre, manda la que pide el guion (y no puede pedir las dos).
u={}
for v in {v for e in G for p in e['p'] for v in p[1] if v.startswith('assets')}:
 n=os.path.basename(v);assert u.setdefault(n,v)==v,('dos fotos con el mismo nombre',n)
 if n!='cenote-blue-lagoon.webp':Image.open(f'{sys.argv[1]}/{v}').convert('RGB').save(f'{sys.argv[2]}/{n[:-5]}.jpg',quality=93)
P
grep -q "v:piscina" "$A/guiones/$g.py" $(sed -n "s#^from \([a-z_]*_base\) import.*#$A/\1.py#p" "$A/guiones/$g.py" | sort -u) && { [ -f "$d/pis/0001.jpg" ] || ffmpeg -y -loglevel error -i "$W/assets/saona/originales/piscina-natural.mp4" -vf fps=30,scale=1280:-2 -q:v 3 "$d/pis/%04d.jpg"; } || true
python3 "$A/armar.py" "$g" "$inf" "$d"
[ "$5" = muestra ] && { python3 "$A/render.py" "$g" "$d" muestra;ffmpeg -y -loglevel error -pattern_type glob -i "$d/mu/*.jpg" -vf scale=400:-1,tile=6x7 -frames:v 1 "$d/hoja.jpg";exit; }
rm -f "$d"/parte*.mp4;python3 "$A/render.py" "$g" "$d" 0 2 & a=$!;python3 "$A/render.py" "$g" "$d" 1 2;wait $a
printf 'file parte0.mp4\nfile parte1.mp4\n' > "$d/l.txt"
ffmpeg -y -loglevel error -f concat -i "$d/l.txt" -i "$d/mezcla.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$d/$n.mp4"
# GitHub no admite archivos de más de 100 MB en la rama temporal: si pesa más, se ajusta a unos 94 MB.
if [ $(stat -c %s "$d/$n.mp4") -gt 97000000 ];then s=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$d/$n.mp4");k=$(python3 -c "print(int(94e6*8/$s/1000-200))");ffmpeg -y -loglevel error -i "$d/$n.mp4" -c:v libx264 -preset medium -b:v ${k}k -maxrate $((k*2))k -bufsize $((k*3))k -pix_fmt yuv420p -g 60 -c:a copy -movflags +faststart "$d/t.mp4" && mv "$d/t.mp4" "$d/$n.mp4";fi
ffprobe -v error -show_entries format=duration,size -of csv "$d/$n.mp4"
