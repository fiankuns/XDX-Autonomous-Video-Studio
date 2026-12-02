"""Run the XDX bpy chunks in a LOCAL Blender (cloud/PC) before sending them to the phone.

Usage: blender -b --factory-startup --python run_local_test.py -- <blender_dir> <out.png> [chunk ...]
Default chunks: 01_env.py 02_raka.py 03_piko.py 04_cam_light_S001.py
Renders a small Cycles preview (no denoiser needed) for a visual check.
"""
import sys, time, bpy

args = sys.argv[sys.argv.index("--") + 1:]
d, out = args[0], args[1]
chunks = args[2:] or ["01_env.py", "02_raka.py", "03_piko.py", "04_cam_light_S001.py"]
lib = open(f"{d}/00_lib.py").read()
for f in chunks:
    t = time.time()
    exec(compile(lib + "\n" + open(f"{d}/{f}").read(), f, "exec"), {})
    print(f, "%.0f ms" % ((time.time() - t) * 1000))
s = bpy.context.scene
s.render.engine = "CYCLES"
s.cycles.samples = 48
s.cycles.use_denoising = False
s.cycles.device = "CPU"
s.render.resolution_percentage = 40
ims = s.render.image_settings
if hasattr(ims, "media_type"):
    ims.media_type = "IMAGE"
ims.file_format = "PNG"
s.render.filepath = out
bpy.ops.render.render(write_still=True)
print("SAVED", out)
