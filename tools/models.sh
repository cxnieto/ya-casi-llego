#!/bin/sh
# Rebuilds models.glb from the Blender scripts. Needs Python with bpy (PYTHON) and npx.
set -e
cd "$(dirname "$0")/blender" && ${PYTHON:-python3} build.py models && npx --yes @gltf-transform/cli meshopt models.raw.glb ../../models.glb
