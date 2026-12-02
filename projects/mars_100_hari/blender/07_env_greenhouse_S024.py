# XDX mars_100_hari — 07: Greenhouse + Perchlorate Mars Soil Pot & Potato Seed Bag (SCN_06, S024-S025).
# Pure bmesh + data API (no bpy.ops). Compatible with 02_raka + 03_piko loaded afterward + 07b_pose_S024.py.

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

M_floor = mat("MAT_GhFloor", "#3E4A52", 0.65, 0.1)
M_wall = mat("MAT_GhWall", "#E5E2D7", 0.55)
M_frame = mat("MAT_GhFrame", "#5B6770", 0.45, 0.3)
M_bench = mat("MAT_GhBench", "#6D7A84", 0.5, 0.2)
M_pot = mat("MAT_SoilPot", "#D8CFC0", 0.55)
M_regolith = mat("MAT_MarsSoil", "#B54E28", 0.92)
M_warn = mat("MAT_HazardYellow", "#F2B632", 0.45)
M_dark = mat("MAT_HazardDark", "#222A30", 0.5)
M_leaf = mat("MAT_HydroLeaf", "#4CAF6A", 0.55)
M_grow = mat("MAT_GrowLamp", "#F5B8FF", 0.25, emit="#F5B8FF", emit_strength=2.8)
M_bag = mat("MAT_SeedBag", "#C99E67", 0.85)

world = scene.world or bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bgn = world.node_tree.nodes.get("Background")
bgn.inputs["Color"].default_value = (*srgb("#2B3836"), 1.0)
bgn.inputs["Strength"].default_value = 0.55

box("ENV_GhFloor", (6.0, 6.0, 0.12), M_floor, ENV, loc=(0, 1.2, -0.06), bw=0.01)
box("ENV_GhWall", (5.6, 0.22, 3.4), M_wall, ENV, loc=(0, -0.75, 1.7), bw=0.04)

# Hydroponic vertical shelves in background (safe water-grown greens vs forbidden raw Mars soil!)
for side_x in (-1.35, 1.35):
    box(f"ENV_RackPostL_{side_x}", (0.07, 0.07, 2.2), M_frame, ENV, loc=(side_x - 0.45, -0.35, 1.1), bw=0.01)
    box(f"ENV_RackPostR_{side_x}", (0.07, 0.07, 2.2), M_frame, ENV, loc=(side_x + 0.45, -0.35, 1.1), bw=0.01)
    for sz in (0.65, 1.25, 1.85):
        box(f"ENV_Tray_{side_x}_{sz}", (0.96, 0.36, 0.08), M_bench, ENV, loc=(side_x, -0.35, sz), bw=0.01)
        box(f"ENV_GrowBar_{side_x}_{sz}", (0.86, 0.06, 0.03), M_grow, ENV, loc=(side_x, -0.35, sz + 0.34), bw=0.005)
        for lx in (-0.28, 0.0, 0.28):
            sphere(f"ENV_Leaf_{side_x}_{sz}_{lx}", 0.085, M_leaf, ENV, loc=(side_x + lx, -0.35, sz + 0.09), scale=(1.1, 1.0, 0.75), seg=16, rings=10)

# Foreground Planting Workbench + Mars Soil Pot + Hazard Lid
box("PRP_WorkBenchTop", (1.35, 0.62, 0.07), M_bench, PRP, loc=(0.0, 1.55, 0.78), bw=0.02)
for lx in (-0.58, 0.58):
    for ly in (1.30, 1.80):
        box(f"PRP_BenchLeg_{lx}_{ly}", (0.07, 0.07, 0.76), M_frame, PRP, loc=(lx, ly, 0.38), bw=0.01)

cyl("PRP_MarsSoilPot", 0.20, 0.25, 0.28, M_pot, PRP, loc=(0.05, 1.55, 0.955), seg=32)
sphere("PRP_MarsSoilMound", 0.22, M_regolith, PRP, loc=(0.05, 1.55, 1.06), scale=(1.0, 1.0, 0.32), seg=24, rings=12)

# Hazard Warning Lid ("warning_lid") poised sliding over the pot
lid = cyl("PRP_WarningLid", 0.265, 0.265, 0.035, M_warn, PRP, loc=(0.14, 1.55, 1.13), rot=(0, math.radians(-12), 0), seg=32)
box("PRP_WarnStripe1", (0.30, 0.045, 0.01), M_dark, PRP, loc=(0.0, 0.0, 0.02), rot=(0, 0, math.radians(35)), bw=0.002, parent=lid)
box("PRP_WarnStripe2", (0.30, 0.045, 0.01), M_dark, PRP, loc=(0.0, 0.0, 0.02), rot=(0, 0, math.radians(-35)), bw=0.002, parent=lid)

# Potato seed bag ("potato_seed_bag")
capsule("PRP_PotatoSeedBag", 0.13, 0.30, M_bag, PRP, loc=(-0.34, 1.52, 0.96), rot=(0, math.radians(14), math.radians(10)), scale=(1.1, 0.85, 1.0))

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

light("LGT_GhKey", "AREA", 300.0, "#FFF2DF", (1.7, 3.6, 2.7), rot=(math.radians(52), 0, math.radians(150)), size=2.5)
light("LGT_GhFill", "AREA", 170.0, "#D4F0E8", (-2.1, 3.2, 2.0), rot=(math.radians(65), 0, math.radians(-145)), size=2.6)
light("LGT_GhRim", "AREA", 130.0, "#F5C2FF", (0.0, -0.2, 2.8), rot=(math.radians(-35), 0, 0), size=1.8)

cd = bpy.data.cameras.new("CAM_S024")
cd.lens = 38.0
cd.sensor_width = 36.0
cam = bpy.data.objects.new("CAM_S024", cd)
col(CAMC).objects.link(cam)
cam.location = (0.55, 4.35, 1.32)
tgt = empty("TGT_S024", CAMC, loc=(0.05, 1.35, 1.08))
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

print("XDX_07_GREENHOUSE_OK", len(bpy.data.objects))
