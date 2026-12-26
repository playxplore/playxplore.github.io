#!/bin/bash
# Renders films of "Context engineering": page, video, web version.   bash films/context-render.sh budget toomuch
# It works in a small folder of its own (BUILD), because HyperFrames looks through every file of a project first, and films/assets is huge.
cd "$(dirname "$0")/.."; BUILD="${BUILD:-films/out/stage-build}"; mkdir -p "$BUILD/assets/voice" "$BUILD/assets/stage/base" "$BUILD/scenes"
for f in "$@"; do node films/context.mjs $f || exit 1; cp films/context.js films/ease.js films/hyperframes.json "$BUILD/"; cp films/scenes/context.js "$BUILD/scenes/"; cp -ru films/assets/sfx "$BUILD/assets/"; cp -ru films/assets/stage/cut "$BUILD/assets/stage/"; cp -u films/assets/stage/base/empty.jpg "$BUILD/assets/stage/base/"; cp -u films/assets/gsap.min.js films/assets/ebgaramond-*.woff2 "$BUILD/assets/"
  cp films/assets/voice/context-$f-*.wav "$BUILD/assets/voice/"; cp films/context-$f.html "$BUILD/index.html"
  npx hyperframes@0.10.72 render "$BUILD" -o films/out/context-${f}_hd.mp4 --quality high --workers 2 --quiet --skill hyperframes; node films/context-web.mjs $f; done
