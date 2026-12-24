#!/bin/bash
# Films of "Evals & error analysis": plan and music, pictures from Blender, and the web version in film/.   bash films/evals-render.sh onelap replay
# Stops and goes on where it was. BLENDER=<path> if Blender isn't in its usual place
cd "$(dirname "$0")/.."; B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.2/blender.exe}"
declare -A POSTER=([onelap]=3.4 [replay]=9 [crashes]=8 [worst]=20 [testtrack]=14 [scales]=11 [marshal]=5 [whochecks]=2 [luck]=3 [corner]=9 [greenlight]=8 [secret]=11 [slowest]=4 [fuel]=6 [tradeoff]=3.4 [tower]=2.6 [blackbox]=13 [paddock]=2.4)
for f in "$@"; do
  [ "$NOPLAN" ] || python films/evals.py $f || exit 1; d=films/out/evals-frames/$f; mkdir -p $d
  [ "$ONLYCUT" ] || "$B" -b -P tools/blender/film.py -- $f $d ${SAMPLES:-20} 2>&1 | grep -E "^film|rror"
  ffmpeg -y -v error -framerate 24 -i $d/%05d.jpg -i films/out/evals-$f.wav -filter_complex "[0:v]hqdn3d=2:2:5:5,format=gbrp,split[a][b];[b]curves=all='0/0 .74/0 1/1',gblur=sigma=15[c];[a][c]blend=all_mode=screen:all_opacity=.5,unsharp=5:5:.3,format=yuv420p[v]" -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 27 -g 48 -af "loudnorm=I=-16:TP=-2:LRA=11,aresample=48000" -c:a aac -b:a 128k -movflags +faststart -shortest film/evals-$f.mp4 && cp films/out/evals-$f.vtt film/ && ffmpeg -y -v error -ss ${POSTER[$f]} -i film/evals-$f.mp4 -frames:v 1 -q:v 4 film/evals-$f.jpg && ls -la film/evals-$f.mp4 | awk '{print $5, $9}'
done
