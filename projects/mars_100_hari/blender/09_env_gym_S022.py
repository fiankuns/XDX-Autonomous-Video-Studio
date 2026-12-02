# XDX mars_100_hari — 09: Habitat Gym + Treadmill & Bungee Harness (SCN_05, Beat B06 S022-S023: Bone loss exercise).
# Pure bmesh + data API (no bpy.ops). Compatible with 02_raka + 03_piko + 09b_pose_S022.py.

for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)
for c in list(bpy.data.collections):
    bpy.data.collections.remove(c)
for me in list(bpy.data.meshes):
    if me.users == 0:
        bpy.data.meshes.remove(me)
for n in ["COL_Environment", "COL_Characters", "COL_Props", "COL_Lighting", "COL_Cameras", "COL_VFX"]:
    col(n)

ENV = "COL_Environment"
PRP = "COL_Props"
CAMC = "COL_Cameras"
LGC = "COL_Lighting"

M_floor = mat("MAT_GymFloor", "#3C4650", 0.65, 0.1)
M_mat = mat("MAT_GymMat", "#2C353D", 0.8)
M_wall = mat("MAT_GymWall", "#EAE4D8", 0.55)
M_rib = mat("MAT_GymRib", "#63707A", 0.45, 0.25)
M_belt = mat("MAT_TreadBelt", "#1E252B", 0.75)
M_frame = mat("MAT_TreadFrame", "#D8D3C6", 0.45, 0.15)
M_bungee = mat("MAT_BungeeOrange", "#F28C38", 0.5)
M_teal = mat("MAT_GymTeal", "#2BB3A3", 0.35, emit="#2BB3A3", emit_strength=2.5)

world = scene.world or bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bgn = world.node_tree.nodes.get("Background")
bgn.inputs["Color"].default_value = (*srgb("#2A343D"), 1.0)
bgn.inputs["Strength"].default_value = 0.55

box("ENV_GymFloor", (6.0, 6.0, 0.12), M_floor, ENV, loc=(0, 1.2, -0.06), bw=0.01)
box("ENV_GymWall", (5.6, 0.22, 3.4), M_wall, ENV, loc=(0, -0.65, 1.7), bw=0.04)
for i, x in enumerate((-1.9, 0.0, 1.9)):
    box(f"ENV_GymRib_{i}", (0.14, 0.26, 3.4), M_rib, ENV, loc=(x, -0.56, 1.7), bw=0.02)
box("ENV_GymMat", (2.2, 1.5, 0.02), M_mat, ENV, loc=(0, 1.35, 0.01), bw=0.008)

# Treadmill ("treadmill") angled slightly for dynamic 3/4 view
tm = empty("PRP_Treadmill_root", PRP, loc=(-0.15, 1.30, 0.0), rot=(0, 0, math.radians(-18)))
box("PRP_TreadDeck", (0.72, 1.48, 0.11), M_frame, PRP, loc=(0, 0, 0.075), bw=0.025, parent=tm)
box("PRP_TreadBelt", (0.54, 1.32, 0.02), M_belt, PRP, loc=(0, -0.02, 0.132), bw=0.006, parent=tm)
for sx in (-0.31, 0.31):
    cyl(f"PRP_TreadPost_{sx}", 0.032, 0.038, 1.08, M_rib, PRP, loc=(sx, 0.62, 0.62), rot=(math.radians(-10), 0, 0), seg=16, parent=tm)
    # Anchor rings for bungee harness ("bungee_harness") pulling astronaut down to simulate gravity!
    cyl(f"PRP_BungeeAnchor_{sx}", 0.04, 0.04, 0.04, M_rib, PRP, loc=(sx * 1.12, 0.0, 0.14), seg=16, parent=tm)
    cyl(f"PRP_BungeeCord_{sx}", 0.016, 0.016, 0.82, M_bungee, PRP, loc=(sx * 0.92, 0.0, 0.54), rot=(0, sx * math.radians(-12), 0), seg=12, parent=tm)
box("PRP_TreadConsole", (0.68, 0.20, 0.14), M_frame, PRP, loc=(0, 0.70, 1.16), rot=(math.radians(28), 0, 0), bw=0.02, parent=tm)
box("PRP_TreadLed", (0.42, 0.02, 0.06), M_teal, PRP, loc=(0, 0.62, 1.18), rot=(math.radians(28), 0, 0), bw=0.004, parent=tm)

def light(name, kind, energy, hexrgb, loc, rot=(0, 0, 0), size=1.0):
    ld = bpy.data.lights.new(name, kind)
    ld.energy = energy
    ld.color = srgb(hexrgb)
    if kind == "AREA":
        ld.size = size
    ob = bpy.data.objects.new(name, ld)
    col(LGC).objects.link(ob)
    ob.location = loc
    ob.rotation_euler = rot
    return ob

light("LGT_GymKey", "AREA", 320.0, "#FFF2DF", (1.8, 3.5, 2.8), rot=(math.radians(52), 0, math.radians(150)), size=2.6)
light("LGT_GymFill", "AREA", 180.0, "#C7E2F5", (-2.2, 3.2, 2.1), rot=(math.radians(65), 0, math.radians(-145)), size=2.6)
light("LGT_GymRim", "AREA", 140.0, "#FFB884", (0.2, -0.2, 2.8), rot=(math.radians(-35), 0, 0), size=1.8)

cd = bpy.data.cameras.new("CAM_S022")
cd.lens = 36.0
cd.sensor_width = 36.0
cam = bpy.data.objects.new("CAM_S022", cd)
col(CAMC).objects.link(cam)
cam.location = (0.75, 4.55, 1.28)
tgt = empty("TGT_S022", CAMC, loc=(0.12, 1.35, 0.98))
tc = cam.constraints.new(type="TRACK_TO")
tc.target = tgt
tc.track_axis = "TRACK_NEGATIVE_Z"
tc.up_axis = "UP_Y"
scene.camera = cam

r = scene.render
eng = [e.identifier for e in r.bl_rna.properties["engine"].enum_items]
r.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in eng else ("BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in eng else eng[0])
r.resolution_x = 1080
r.resolution_y = 1920
r.fps = 30
vs = scene.view_settings
vs.view_transform = "AgX"
for lk in ("AgX - Punchy", "Punchy", "None"):
    try:
        vs.look = lk
        break
    except TypeError:
        pass
vs.exposure = 0.15
ims = r.image_settings
if hasattr(ims, "media_type"):
    ims.media_type = "IMAGE"
ims.file_format = "PNG"

print("XDX_09_GYM_OK", len(bpy.data.objects))
