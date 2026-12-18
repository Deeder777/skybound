Rebuilds the ten heroes. Needs Python with numpy, scipy, pillow and mapbox_earcut, and the CC0 VRoid sample .vrm files named in CREDITS.md.

    VROID_SAMPLES=path/to/samples/ python go.py kael aeris neris nox chronis ignis volt lyra silka lucent orin rosalind mercia garrick vespera kasim celestine morwen ossian astrea

The GLB files land in out/. cloth_atlas() in paint.py writes the fabric atlas. pack.mjs then compresses everything into assets/ (edit its two paths; it needs @gltf-transform and meshoptimizer).
