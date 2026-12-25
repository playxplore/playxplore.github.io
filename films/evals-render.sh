#!/bin/bash
# Films of "Evals & error analysis": plan and sound, pictures from Blender, and the web version in film/.   bash films/evals-render.sh onelap replay
# Stops and goes on where it was. BLENDER=<path> if Blender isn't in its usual place
cd "$(dirname "$0")/.."; B="${BLENDER:-/c/Program Files/Blender Foundation/Blender 5.2/blender.exe}"
for f in "$@"; do
  [ "$NOPLAN" ] || python films/evals.py $f || exit 1; d=films/out/evals-shots/$f; mkdir -p $d
  [ "$ONLYCUT" ] || "$B" -b -P tools/blender/film.py -- $f $d ${SAMPLES:-20} 2>&1 | grep -E "^film|rror"
  python films/evals.py --cut $f || exit 1
done
