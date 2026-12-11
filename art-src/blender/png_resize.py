"""Blender --background --python png_resize.py -- in.png out.png size   (square PNG for the app icons)"""
import bpy, sys
a = sys.argv[sys.argv.index('--') + 1:]
im = bpy.data.images.load(a[0]); n = int(a[2]); m = int(a[3]) if len(a) > 3 else n; im.scale(n, m)
im.file_format = 'PNG'; im.filepath_raw = a[1]; im.save(); print('PNG', a[1], n)
