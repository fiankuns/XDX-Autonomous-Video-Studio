# XDX mars_100_hari — 04: S001 camera (medium, 9:16, slight low angle), lighting, render settings.
CAMC = "COL_Cameras"
LGC = "COL_Lighting"

for n in ["CAM_S001", "TGT_S001", "LGT_Sun", "LGT_Fill", "LGT_Rim"]:
    o = bpy.data.objects.get(n)
    if o is not None:
        bpy.data.objects.remove(o, do_unlink=True)

cd = bpy.data.cameras.new("CAM_S001")
cd.lens = 32.0
cd.sensor_width = 36.0
cam = bpy.data.objects.new("CAM_S001", cd)
col(CAMC).objects.link(cam)
cam.location = (1.35, 6.2, 1.05)
tgt = empty("TGT_S001", CAMC, loc=(0.15, 1.6, 1.15))
tc = cam.constraints.new(type="TRACK_TO")
tc.target = tgt
tc.track_axis = "TRACK_NEGATIVE_Z"
tc.up_axis = "UP_Y"
scene.camera = cam

def light(name, kind, energy, hexrgb, loc, rot=(0, 0, 0), size=1.0):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = energy
    ld.color = srgb(hexrgb)
    if kind == "AREA":
        ld.size = size
    if kind == "SUN":
        ld.angle = math.radians(3.0)
    ob = bpy.data.objects.new(name, ld)
    col(LGC).objects.link(ob)
    ob.location = loc
    ob.rotation_euler = rot
    return ob

light("LGT_Sun", "SUN", 3.2, "#FFE2C2", (4, 6, 8), rot=(math.radians(50), 0, math.radians(150)))
light("LGT_Fill", "AREA", 220.0, "#C9DDF2", (-3.0, 4.5, 2.2), rot=(math.radians(70), 0, math.radians(-145)), size=3.0)
light("LGT_Rim", "AREA", 160.0, "#FFB27A", (1.5, -0.6, 3.2), rot=(math.radians(-40), 0, 0), size=1.5)

# S001 blocking: Raka airborne mid-hop, helmet top meets the low door frame (1.78 m)
bpy.data.objects["RAKA_root"].location = (0.0, 1.58, 0.075)
bpy.data.objects["RAKA_root"].rotation_euler = (math.radians(-4), 0, math.radians(4))
# Comic bump sparks at the contact point (COL_VFX)
SPK = mat("MAT_BumpSpark", "#FFD34D", 0.3, emit="#FFD34D", emit_strength=12.0)
for i, (dx, dz, s) in enumerate([(-0.22, 0.02, 0.035), (0.2, 0.06, 0.03), (0.05, 0.12, 0.025), (-0.1, 0.13, 0.02)]):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=s)
    for v in bm.verts:
        v.co *= 1.0 + 0.9 * (abs(v.co.x) + abs(v.co.z)) / (2 * s)
    _finish(f"VFX_BumpSpark_{i}", bm, SPK, "COL_VFX", (dx, 1.62, 1.86 + dz), (0, 0, 0), False, None)

r = scene.render
eng = [e.identifier for e in r.bl_rna.properties["engine"].enum_items]
r.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in eng else ("BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in eng else eng[0])
r.resolution_x = 1080
r.resolution_y = 1920
r.resolution_percentage = 100
r.fps = 30
scene.frame_start = 0
scene.frame_end = 62
# Colour pipeline validated on device (option-2 test v2): AgX + Punchy look, +0.15 EV, emissives at 3.0
vs = scene.view_settings
vs.view_transform = "AgX"
for lk in ("AgX - Punchy", "Punchy", "None"):
    try:
        vs.look = lk
        break
    except TypeError:
        pass
vs.exposure = 0.15
for nm in ("MAT_BumpSpark", "MAT_DoorLamp", "MAT_Piko_EyeGlow"):
    bpy.data.materials[nm].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 3.0
ims = scene.render.image_settings
if hasattr(ims, "media_type"):
    ims.media_type = "IMAGE"  # Blender 5.x: required before choosing PNG/JPEG
ims.file_format = "PNG"

print("XDX_04_S001_OK", r.engine, scene.camera.name)
