#!/bin/bash
# Final renders (PNG + post-processed JPG) into ../out
cd "$(dirname "$0")"
B=~/Applications/Blender.app/Contents/MacOS/Blender
for s in docs phone cctv contract box; do
  $B --background --python evidence_set.py -- $s ../out/ev_$s.png > ../out/ev_$s.log 2>&1
  grep -E "POSTED|Error|Traceback" ../out/ev_$s.log | sed "s/^/$s: /"
done
$B --background --python courtroom.py -- ../out/courtroom_v2.png > ../out/courtroom_v2.log 2>&1
grep -E "POSTED|Error|Traceback" ../out/courtroom_v2.log | sed "s/^/courtroom: /"
echo ALLFINAL
