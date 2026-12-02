# XDX mars_100_hari — 10: Day 100 Payoff Animation (SCN_09, Beat B10 S038-S039 [0..147] local frames).
# Raka approaches the same 1.78m airlock lintel, ducks smoothly underneath without bumping, and winks at PIKO.
# Pure data API + keyframe_insert (no bpy.ops). Run after 01_env + 02_raka + 03_piko + 04_cam_light_S001.

CAMC = "COL_Cameras"
CH = "COL_Characters"

raka = bpy.data.objects["RAKA_root"]
piko = bpy.data.objects["PIKO_root"]

# Hide Day-1 bump sparks for Day-100 smooth ducking payoff!
for i in range(4):
    sp = bpy.data.objects.get(f"VFX_BumpSpark_{i}")
    if sp is not None:
        sp.hide_render = True
        sp.hide_viewport = True

piv_head = bpy.data.objects.get("RAKA_Pivot_Head") or empty("RAKA_Pivot_Head", CH, loc=(0, 0, 1.46), parent=raka)
for nm in ("RAKA_Head", "RAKA_Hair", "RAKA_Eye_L", "RAKA_Eye_R", "RAKA_Brow_L", "RAKA_Brow_R",
           "RAKA_Mouth", "RAKA_Nose", "RAKA_Helmet"):
    ob = bpy.data.objects.get(nm)
    if ob is not None and ob.parent != piv_head:
        lx, ly, lz = ob.location
        ob.parent = piv_head
        ob.location = (lx, ly, lz - 1.46)

piv_arm_l = bpy.data.objects.get("RAKA_Pivot_Arm_L") or empty("RAKA_Pivot_Arm_L", CH, loc=(-0.27, 0.02, 1.33), parent=raka)
for nm in ("RAKA_Arm_L", "RAKA_Glove_L"):
    ob = bpy.data.objects.get(nm)
    if ob is not None and ob.parent != piv_arm_l:
        lx, ly, lz = ob.location
        ob.parent = piv_arm_l
        ob.location = (lx + 0.27, ly - 0.02, lz - 1.33)

piv_arm_r = bpy.data.objects.get("RAKA_Pivot_Arm_R") or empty("RAKA_Pivot_Arm_R", CH, loc=(0.27, 0.02, 1.33), parent=raka)
for nm in ("RAKA_Arm_R", "RAKA_Glove_R"):
    ob = bpy.data.objects.get(nm)
    if ob is not None and ob.parent != piv_arm_r:
        lx, ly, lz = ob.location
        ob.parent = piv_arm_r
        ob.location = (lx - 0.27, ly - 0.02, lz - 1.33)

for ob in list(bpy.data.objects):
    if ob.animation_data:
        ob.animation_data_clear()
scene.timeline_markers.clear()

def kf(ob, path, frame, val):
    setattr(ob, path, val)
    ob.keyframe_insert(data_path=path, frame=frame)

# Confident smile instead of Day-1 wince
mouth = bpy.data.objects.get("RAKA_Mouth")
if mouth:
    mouth.scale = (1.35, 0.45, 0.45)
for sx, nm in ((-1, "L"), (1, "R")):
    ey = bpy.data.objects.get(f"RAKA_Eye_{nm}")
    br = bpy.data.objects.get(f"RAKA_Brow_{nm}")
    if ey:
        ey.scale = (1.0, 0.85, 0.95)
    if br:
        br.rotation_euler = (0, sx * -0.12, 0)

# S038 [0..73] medium approach + smooth duck under 1.78m lintel; S039 [74..147] wink + PIKO thumbs-up
cam38 = bpy.data.objects.get("CAM_S001")
tgt38 = bpy.data.objects.get("TGT_S001")
if cam38 and tgt38:
    kf(cam38, "location", 0, (1.28, 5.95, 1.08))
    kf(cam38, "location", 73, (1.10, 5.45, 1.10))
    kf(tgt38, "location", 0, (0.15, 1.55, 1.12))
    kf(tgt38, "location", 73, (0.20, 1.85, 1.12))
    mk38 = scene.timeline_markers.new("CAM_S038", frame=0)
    mk38.camera = cam38

for n in ("CAM_S039", "TGT_S039"):
    old = bpy.data.objects.get(n)
    if old is not None:
        bpy.data.objects.remove(old, do_unlink=True)
cd39 = bpy.data.cameras.new("CAM_S039")
cd39.lens = 45.0
cd39.sensor_width = 36.0
cam39 = bpy.data.objects.new("CAM_S039", cd39)
col(CAMC).objects.link(cam39)
tgt39 = empty("TGT_S039", CAMC, loc=(0.32, 2.00, 1.18))
tc39 = cam39.constraints.new(type="TRACK_TO")
tc39.target = tgt39
tc39.track_axis = "TRACK_NEGATIVE_Z"
tc39.up_axis = "UP_Y"
kf(cam39, "location", 74, (0.85, 4.35, 1.28))
kf(cam39, "location", 147, (0.72, 4.10, 1.28))
mk39 = scene.timeline_markers.new("CAM_S039", frame=74)
mk39.camera = cam39

# Smooth ducking trajectory in front of doorway plane (y >= 1.58) with forward bow (-18 deg X) clearing 1.78m lintel
kf(raka, "location", 0, (0.0, 1.58, 0.0))
kf(raka, "scale", 0, (1.0, 1.0, 1.0))
kf(raka, "rotation_euler", 0, (0.0, 0.0, 0.0))

kf(raka, "location", 34, (0.0, 1.66, -0.06))
kf(raka, "scale", 34, (1.04, 1.04, 0.90))
kf(raka, "rotation_euler", 34, (math.radians(-20), 0.0, 0.0))

kf(raka, "location", 68, (0.0, 1.86, 0.10))
kf(raka, "scale", 68, (1.0, 1.0, 1.0))
kf(raka, "rotation_euler", 68, (0.0, 0.0, math.radians(-10)))

kf(raka, "location", 147, (0.05, 1.98, 0.10))
kf(raka, "rotation_euler", 147, (0.0, 0.0, math.radians(-18)))

# Relaxed arms at sides -> cheerful wave/salute at f=95..135
kf(piv_arm_l, "rotation_euler", 0, (0.0, math.radians(-85), 0.0))
kf(piv_arm_r, "rotation_euler", 0, (0.0, math.radians(85), 0.0))
kf(piv_arm_r, "rotation_euler", 85, (0.0, math.radians(80), 0.0))
kf(piv_arm_r, "rotation_euler", 105, (math.radians(-15), math.radians(-20), 0.0))
kf(piv_arm_r, "rotation_euler", 140, (0.0, math.radians(75), 0.0))

# Wink on right eye at f=102..112
ey_r = bpy.data.objects.get("RAKA_Eye_R")
if ey_r:
    kf(ey_r, "scale", 96, (1.0, 0.85, 0.95))
    kf(ey_r, "scale", 104, (1.25, 0.85, 0.12))
    kf(ey_r, "scale", 114, (1.0, 0.85, 0.95))

# PIKO turns happily & raises telescopic arm in thumbs-up
kf(piko, "location", 0, (0.88, 2.28, 0.0))
kf(piko, "location", 100, (0.78, 2.18, 0.0))
kf(piko, "rotation_euler", 0, (0.0, 0.0, math.radians(-28)))
kf(piko, "rotation_euler", 100, (math.radians(-4), 0.0, math.radians(-38)))

scene.frame_start = 0
scene.frame_end = 147
scene.frame_set(34)
scene.camera = cam38
print("XDX_10_PAYOFF_B10_OK", scene.frame_start, scene.frame_end)
