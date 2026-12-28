#!/bin/sh
# Sculpts the eight friends and leaves them ready for the game: ../../friends/*.glb. Needs gcc and Python with numpy, scipy, scikit-image, xatlas, fast-simplification and Pillow.
set -e
cd "$(dirname "$0")"; mkdir -p ../../friends
for n in ${*:-perico iggy tuco dore mora canelo tito alba}; do
  gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC $n.c -o $n.so -lm
  python3 sculpt.py $n 0.0065 /tmp/$n.npz && python3 game.py $n 9000 1024 ../../friends/$n.glb
done
