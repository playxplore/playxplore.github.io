#!/bin/bash
# Renders films of "SQL basics" one after the other: page, video.   bash films/hotel-render.sh keyrack only
cd "$(dirname "$0")/.."
for f in "$@"; do node films/hotel.mjs $f && npx hyperframes render films -c hotel-$f.html -o films/out/hotel-${f}_hd.mp4 --quality high --workers ${WORKERS:-3} --quiet --skill hyperframes; ls -la films/out/hotel-${f}_hd.mp4 | awk '{print $5, $8, $9}'; done
