#!/bin/bash
# Renders films of "LangChain & LangGraph" one after the other: page, music, video.   bash films/paper-render.sh tubes column
cd "$(dirname "$0")/.."
for f in "$@"; do node films/paper.mjs $f && python films/paper.py $f && npx hyperframes render films -c paper-$f.html -o films/out/paper-${f}_hd.mp4 --quality high --workers 2 --quiet --skill hyperframes; ls -la films/out/paper-${f}_hd.mp4 | awk '{print $5, $8, $9}'; done
