"""Blender --background --python shrink.py -- in.jpg out.jpg width quality   (resize keeping aspect; Pillow is not installed)"""
import bpy, sys
a = sys.argv[sys.argv.index('--') + 1:]
src, dst, w, q = a[0], a[1], int(a[2]), int(a[3])
img = bpy.data.images.load(src)
img.colorspace_settings.name = 'Non-Color'
h = round(img.size[1] * w / img.size[0])
img.scale(w, h)
img.file_format = 'JPEG'
img.filepath_raw = dst
img.save(quality=q)
print('SHRUNK', dst, w, h)
