#!/bin/bash
# Final renders of the category scenes, home hero and verdict banner into ../out (cat_<scene>.png + .jpg)
cd "$(dirname "$0")"
B=~/Applications/Blender.app/Contents/MacOS/Blender
for s in "$@"; do
  $B --background --python category_scenes.py -- $s ../out/cat_$s.png > ../out/cat_$s.log 2>&1
  grep -E "POSTED|Error|Traceback|line [0-9]+, in" ../out/cat_$s.log | head -4 | sed "s/^/$s: /"
done
echo CATDONE
