#!/bin/sh
# Makes the pictures of the cards and the faces from the same models: needs Python with bpy (PYTHON) and cwebp.
set -e
cd "$(dirname "$0")/blender" && ${PYTHON:-python3} build.py pictures "$@"
for f in pictures/*.png; do n=$(basename "$f" .png); case $n in face*) s=240 ;; *) s=560 ;; esac; cwebp -quiet -q 86 -resize $s $s "$f" -o "../../art/$n.webp"; done
