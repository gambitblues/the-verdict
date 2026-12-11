"""Blender --background --python post_only.py -- in.png out.jpg   (re-run the post-processing on an existing render)"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from common import *
a = argv()
post(a[0], a[1])
