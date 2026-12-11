"""Blender --background --python montage.py -- out.jpg in1.png in2.png ...   (contact sheet, 5 per row; for checking renders)"""
import bpy, sys, numpy as np
a = sys.argv[sys.argv.index('--') + 1:]
out_path, files = a[0], a[1:]
tiles = []
for f in files:
    im = bpy.data.images.load(f); im.colorspace_settings.name = 'Non-Color'
    w, h = im.size
    arr = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(arr); tiles.append(arr.reshape(h, w, 4))
per = 5
rows = [np.concatenate(tiles[i:i + per] + [np.ones_like(tiles[0])] * (per - len(tiles[i:i + per])), axis=1) for i in range(0, len(tiles), per)]
m = np.concatenate(rows[::-1], axis=0)
H, W = m.shape[:2]
o = bpy.data.images.new('m', W, H, alpha=False); o.colorspace_settings.name = 'Non-Color'
o.pixels.foreach_set(m.ravel()); o.file_format = 'JPEG'; o.filepath_raw = out_path; o.save(); print('MONTAGE', W, H)
