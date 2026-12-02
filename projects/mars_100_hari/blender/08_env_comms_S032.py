# XDX mars_100_hari — 08: Comms Room Console (SCN_08, Beat B09 S032-S033: Video message home, 3-22 min delay).
# Pure bmesh + data API (no bpy.ops). Compatible with 02_raka + 03_piko + 08b_pose_S032.py.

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

M_floor = mat("MAT_CommsFloor", "#2A333B", 0.65, 0.15)
M_wall = mat("MAT_CommsWall", "#39454F", 0.6, 0.1)
M_desk = mat("MAT_CommsDesk", "#D9D4C7", 0.45, 0.1)
M_trim = mat("MAT_CommsTrim", "#56636E", 0.4, 0.3)
M_scr_bg = mat("MAT_CommsScreenBg", "#101B24", 0.2)
M_scr_glow = mat("MAT_CommsScreenGlow", "#4FD1C5", 0.25, emit="#4FD1C5", emit_strength=2.5)
M_rec = mat("MAT_RecButton", "#FF5A5F", 0.25, emit="#FF5A5F", emit_strength=3.2)
M_frame_wood = mat("MAT_PhotoFrame", "#9C6B43", 0.55)
M_photo = mat("MAT_PhotoWarm", "#F4D8B8", 0.5, emit="#F4D8B8", emit_strength=0.6)
M_dusk = mat("MAT_MarsDusk", "#8C4227", 0.8, emit="#8C4227", emit_strength=1.0)

world = scene.world or bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bgn = world.node_tree.nodes.get("Background")
bgn.inputs["Color"].default_value = (*srgb("#18222B"), 1.0)
bgn.inputs["Strength"].default_value = 0.45

box("ENV_CommsFloor", (5.5, 5.5, 0.12), M_floor, ENV, loc=(0, 1.2, -0.06), bw=0.01)
box("ENV_CommsWall", (5.2, 0.22, 3.4), M_wall, ENV, loc=(0, -0.65, 1.7), bw=0.04)

# Dusk porthole in upper left background
cyl("ENV_CommsPortholeRim", 0.46, 0.46, 0.12, M_trim, ENV, loc=(-0.95, -0.52, 2.05), rot=(math.radians(90), 0, 0), seg=36)
cyl("ENV_CommsPortholeSky", 0.39, 0.39, 0.04, M_dusk, ENV, loc=(-0.95, -0.55, 2.05), rot=(math.radians(90), 0, 0), seg=36)

# Comms Console Desk + Monitor + Glowing REC button + Small Family Photo Frame
box("PRP_CommsDeskTop", (1.45, 0.65, 0.07), M_desk, PRP, loc=(0.0, 1.62, 0.76), bw=0.025)
box("PRP_CommsPedestal", (0.95, 0.45, 0.74), M_trim, PRP, loc=(0.0, 1.66, 0.37), bw=0.03)

# Tilted comms display facing Raka (3/4 readable to camera)
scr = box("PRP_CommsMonitor", (0.56, 0.05, 0.36), M_trim, PRP, loc=(0.18, 1.72, 1.05), rot=(math.radians(-14), 0, math.radians(24)), bw=0.015)
box("PRP_CommsScreen", (0.50, 0.015, 0.30), M_scr_bg, PRP, loc=(0, -0.022, 0), bw=0.006, parent=scr)
box("PRP_CommsWaveBar", (0.34, 0.01, 0.04), M_scr_glow, PRP, loc=(0, -0.028, -0.06), bw=0.003, parent=scr)
sphere("PRP_CamLensDot", 0.016, M_rec, PRP, loc=(0, -0.028, 0.125), seg=12, rings=8, parent=scr)

# Record button ("record_button") on desk
cyl("PRP_RecRing", 0.065, 0.075, 0.022, M_trim, PRP, loc=(-0.18, 1.50, 0.805), seg=24)
cyl("PRP_RecButton", 0.048, 0.048, 0.028, M_rec, PRP, loc=(-0.18, 1.50, 0.818), seg=24)

# Family photo frame ("family_photo") on left corner of console
pf = box("PRP_FamilyPhotoFrame", (0.18, 0.03, 0.22), M_frame_wood, PRP, loc=(-0.46, 1.60, 0.90), rot=(math.radians(-12), 0, math.radians(-22)), bw=0.008)
box("PRP_FamilyPhotoCard", (0.14, 0.01, 0.18), M_photo, PRP, loc=(0, -0.014, 0), bw=0.003, parent=pf)

# Astronaut stool
cyl("PRP_StoolSeat", 0.22, 0.20, 0.07, M_trim, PRP, loc=(-0.05, 1.05, 0.52), seg=28)
cyl("PRP_StoolStem", 0.045, 0.06, 0.50, M_trim, PRP, loc=(-0.05, 1.05, 0.25), seg=16)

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

# Intimate screen-lit teal key + warm amber rim for emotional B09 isolation beat
light("LGT_CommsScreenKey", "AREA", 210.0, "#B8F2EB", (0.55, 2.55, 1.55), rot=(math.radians(68), 0, math.radians(156)), size=1.6)
light("LGT_CommsWarmFill", "AREA", 150.0, "#FFD7B0", (-1.6, 2.8, 1.9), rot=(math.radians(62), 0, math.radians(-142)), size=2.2)
light("LGT_CommsRim", "AREA", 110.0, "#FF9E6D", (-0.4, -0.1, 2.5), rot=(math.radians(-35), 0, 0), size=1.5)

cd = bpy.data.cameras.new("CAM_S032")
cd.lens = 48.0
cd.sensor_width = 36.0
cam = bpy.data.objects.new("CAM_S032", cd)
col(CAMC).objects.link(cam)
cam.location = (-0.68, 3.45, 1.34)
tgt = empty("TGT_S032", CAMC, loc=(-0.04, 1.32, 1.08))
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

print("XDX_08_COMMS_OK", len(bpy.data.objects))
