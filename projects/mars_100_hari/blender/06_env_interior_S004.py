# XDX mars_100_hari — 06: Habitat Interior + Digital Scale (SCN_02, Beat B02 S004-S007: 70 kg -> 27 kg).
# Pure bmesh + data API (no bpy.ops). Replaces environment & props while compatible with 02_raka + 03_piko.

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

M_floor = mat("MAT_HabFloor", "#46525C", 0.65, 0.15)
M_tile = mat("MAT_HabTile", "#586672", 0.55, 0.1)
M_wall = mat("MAT_HabWall", "#EAE4D8", 0.55)
M_rib = mat("MAT_HabRibIn", "#6B7882", 0.45, 0.25)
M_accent = mat("MAT_HabTeal", "#2BB3A3", 0.4)
M_mars_out = mat("MAT_MarsOutside", "#C96A3B", 0.8, emit="#C96A3B", emit_strength=1.2)
M_glass = mat("MAT_WindowGlass", "#BFE6F2", 0.08, alpha=0.22)
M_scale_body = mat("MAT_ScaleBody", "#F2F2EE", 0.35, 0.1)
M_scale_pad = mat("MAT_ScalePad", "#2E3A45", 0.5)
M_screen = mat("MAT_ScaleScreen", "#0D171E", 0.2)
M_digit_mars = mat("MAT_DigitMars", "#5FF2E0", 0.25, emit="#5FF2E0", emit_strength=3.2)
M_digit_warn = mat("MAT_DigitAmber", "#FFD166", 0.3, emit="#FFD166", emit_strength=2.8)

world = scene.world or bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bgn = world.node_tree.nodes.get("Background")
bgn.inputs["Color"].default_value = (*srgb("#2A343D"), 1.0)
bgn.inputs["Strength"].default_value = 0.55

# Deck floor + modular floor plates
box("ENV_FloorBase", (6.0, 6.0, 0.12), M_floor, ENV, loc=(0, 1.2, -0.06), bw=0.01)
for ix in (-1.2, 0.0, 1.2):
    for iy in (0.2, 1.4, 2.6):
        box(f"ENV_DeckTile_{ix:.1f}_{iy:.1f}", (1.14, 1.14, 0.02), M_tile, ENV, loc=(ix, iy, 0.005), bw=0.008)

# Curved back wall + structural ribs + Mars porthole window
box("ENV_BackWall", (5.6, 0.22, 3.4), M_wall, ENV, loc=(0, -0.65, 1.7), bw=0.04)
for i, x in enumerate((-2.1, -0.85, 0.85, 2.1)):
    box(f"ENV_WallRib_{i}", (0.14, 0.28, 3.4), M_rib, ENV, loc=(x, -0.58, 1.7), bw=0.02)
box("ENV_DadoStripe", (5.4, 0.04, 0.10), M_accent, ENV, loc=(0, -0.53, 1.05), bw=0.008)

# Circular Mars porthole showing dusty orange horizon outside
cyl("ENV_PortholeRim", 0.62, 0.62, 0.08, M_rib, ENV, loc=(0.0, -0.52, 1.95), rot=(math.radians(90), 0, 0), seg=40)
cyl("ENV_PortholeMars", 0.52, 0.52, 0.03, M_mars_out, ENV, loc=(0.0, -0.485, 1.95), rot=(math.radians(90), 0, 0), seg=40)
cyl("ENV_PortholeGlass", 0.52, 0.52, 0.015, M_glass, ENV, loc=(0.0, -0.465, 1.95), rot=(math.radians(90), 0, 0), seg=40)

# Digital Floor Scale ("digital_scale") at center stage
sc_root = empty("PRP_DigitalScale_root", PRP, loc=(0.0, 1.35, 0.0))
box("PRP_ScaleBase", (0.62, 0.62, 0.07), M_scale_body, PRP, loc=(0, 0, 0.045), bw=0.025, parent=sc_root)
box("PRP_ScalePad_L", (0.21, 0.36, 0.015), M_scale_pad, PRP, loc=(-0.14, -0.05, 0.085), bw=0.008, parent=sc_root)
box("PRP_ScalePad_R", (0.21, 0.36, 0.015), M_scale_pad, PRP, loc=(0.14, -0.05, 0.085), bw=0.008, parent=sc_root)
box("PRP_ScaleScreen", (0.36, 0.14, 0.018), M_screen, PRP, loc=(0, 0.20, 0.086), bw=0.006, parent=sc_root)

# 7-segment "27" oriented for camera at +Y looking -Y (+X is screen left, -X is screen right, -Y is screen top)
# Digit '2' on screen left (+0.065), Digit '7' on screen right (-0.055)
segs_27 = [
    (0.065, 0.166, (0.075, 0.016, 0.008)),   # '2' top bar
    (0.032, 0.184, (0.016, 0.038, 0.008)),   # '2' upper-right vertical
    (0.065, 0.202, (0.075, 0.016, 0.008)),   # '2' middle bar
    (0.098, 0.220, (0.016, 0.038, 0.008)),   # '2' lower-left vertical
    (0.065, 0.238, (0.075, 0.016, 0.008)),   # '2' bottom bar
    (-0.055, 0.166, (0.075, 0.016, 0.008)),  # '7' top bar
    (-0.088, 0.202, (0.016, 0.076, 0.008)),  # '7' right vertical
]
for idx, (sx, sy, dm) in enumerate(segs_27):
    box(f"PRP_ScaleSeg27_{idx}", dm, M_digit_mars, PRP, loc=(sx, sy, 0.098), bw=0.002, parent=sc_root)
# Mode indicator dot (Mars amber badge on screen right)
box("PRP_ScaleBadgeMars", (0.045, 0.035, 0.008), M_digit_warn, PRP, loc=(-0.145, 0.20, 0.098), bw=0.002, parent=sc_root)

# Load Raka & PIKO via standard chunks if executed standalone, or place roots if present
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

light("LGT_HabKey", "AREA", 320.0, "#FFF1DC", (1.6, 3.4, 2.8), rot=(math.radians(52), 0, math.radians(152)), size=2.6)
light("LGT_HabFill", "AREA", 180.0, "#C7E2F5", (-2.2, 3.2, 2.1), rot=(math.radians(65), 0, math.radians(-145)), size=2.8)
light("LGT_HabRim", "AREA", 140.0, "#FFB884", (0.0, -0.1, 2.9), rot=(math.radians(-35), 0, 0), size=1.8)

# Camera S006 (medium Raka on scale + PIKO beside scale) & S004 (tabletop insert on scale + boots)
cd_med = bpy.data.cameras.new("CAM_S006")
cd_med.lens = 35.0
cd_med.sensor_width = 36.0
cam_med = bpy.data.objects.new("CAM_S006", cd_med)
col(CAMC).objects.link(cam_med)
cam_med.location = (0.85, 4.65, 1.25)
tgt_med = empty("TGT_S006", CAMC, loc=(0.18, 1.35, 0.92))
tc1 = cam_med.constraints.new(type="TRACK_TO")
tc1.target = tgt_med
tc1.track_axis = "TRACK_NEGATIVE_Z"
tc1.up_axis = "UP_Y"

cd_ins = bpy.data.cameras.new("CAM_S004")
cd_ins.lens = 58.0
cd_ins.sensor_width = 36.0
cam_ins = bpy.data.objects.new("CAM_S004", cd_ins)
col(CAMC).objects.link(cam_ins)
cam_ins.location = (0.28, 2.68, 1.28)
tgt_ins = empty("TGT_S004", CAMC, loc=(0.0, 1.45, 0.14))
tc2 = cam_ins.constraints.new(type="TRACK_TO")
tc2.target = tgt_ins
tc2.track_axis = "TRACK_NEGATIVE_Z"
tc2.up_axis = "UP_Y"

scene.camera = cam_med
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

print("XDX_06_INTERIOR_OK", len(bpy.data.objects))
