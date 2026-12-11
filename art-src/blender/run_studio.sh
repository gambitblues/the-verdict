#!/bin/bash
# Final renders of the Apple-style studio set into ../out (st_<scene>.png + .jpg)
cd "$(dirname "$0")"
B=~/Applications/Blender.app/Contents/MacOS/Blender
for s in "$@"; do
  $B --background --python studio.py -- $s ../out/st_$s.png > ../out/st_$s.log 2>&1
  grep -E "POSTED|Error|Traceback|line [0-9]+, in" ../out/st_$s.log | head -3 | sed "s/^/$s: /"
done
echo STUDIODONE
