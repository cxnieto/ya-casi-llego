#!/bin/sh
# Makes the pictures of the cards from the same models. The faces come from the sculpted friends: needs Python with bpy (PYTHON) and cwebp.
set -e
cd "$(dirname "$0")/blender" && ${PYTHON:-python3} build.py pictures "$@"
for f in pictures/*.png; do n=$(basename "$f" .png); case $n in face*) s='240 240' ;; card-*) s='420 276' ;; *) s='560 560' ;; esac; cwebp -quiet -q 84 -resize $s "$f" -o "../../art/$n.webp"; done
