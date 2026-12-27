#!/bin/bash
# Dibuja video_k01 entero; si la gráfica se cae, borra el fotograma vacío y sigue. Luego monta los dos MP4.
cd "$(dirname "$0")" || exit 1
B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"; FIN=2915; O=../out/tilunino/k01-rojo-amarillo-azul
faltan() { local n=0 f; for i in $(seq -f %04g 1 $FIN); do f=video_frames/f_$i.png; [ -e "$f" ] && [ ! -s "$f" ] && rm -- "$f"; [ -e "$f" ] || n=$((n+1)); done; echo $n; }
antes=-1; nulos=0
while n=$(faltan); [ "$n" -gt 0 ]; do
  echo "$(date +%T) faltan $n"
  [ "$n" = "$antes" ] && nulos=$((nulos+1)) || nulos=0
  [ $nulos -ge 3 ] && { echo "ERROR: tres intentos sin avanzar"; exit 1; }
  antes=$n
  "$B" --gpu-backend opengl -b -P video_k01.py -- anim > render.log 2>&1; echo "$(date +%T) blender salió con $?"
  sleep 15
done
ffmpeg -v error -y -framerate 30 -i video_frames/f_%04d.png -i ../public/tilunino/k01.mp3 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest $O.mp4 &&
ffmpeg -v error -y -i $O.mp4 -vf scale=1280:-2 -c:v libx264 -crf 27 -preset slow -c:a aac -b:a 128k -movflags +faststart $O-movil.mp4 && echo LISTO
