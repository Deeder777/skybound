import sys
from tailor import *
import heroes1
mods=[heroes1]
for x in ('heroes2','heroes3','heroes4','heroes5'):
    try:mods.append(__import__(x))
    except ModuleNotFoundError as e:
        if x not in str(e):raise
for n in sys.argv[1:]:
    for m in mods:
        if hasattr(m,n):getattr(m,n)()
