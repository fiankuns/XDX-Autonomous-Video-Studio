# XDX mars_100_hari — 05: Keyframed animation for Beat B01 (S001 [0,63), S002 [63,126), S003 [126,210)).
# Pure data API + keyframe_insert (no bpy.ops). Requires 01_env, 02_raka, 03_piko, 04_cam_light_S001 loaded.

CAMC = "COL_Cameras"
CH = "COL_Characters"

# Ensure clean pivots on Raka for articulated head turn + right-arm helmet rub without rebuilding meshes
raka = bpy.data.objects["RAKA_root"]
piko = bpy.data.objects["PIKO_root"]

piv_head = bpy.data.objects.get("RAKA_Pivot_Head") or empty("RAKA_Pivot_Head", CH, loc=(0, 0, 1.46), parent=raka)
for nm in ("RAKA_Head", "RAKA_Hair", "RAKA_Eye_L", "RAKA_Eye_R", "RAKA_Brow_L", "RAKA_Brow_R",
           "RAKA_Mouth", "RAKA_Nose", "RAKA_Helmet"):
    ob = bpy.data.objects.get(nm)
    if ob is not None and ob.parent != piv_head:
        lx, ly, lz = ob.location
        ob.parent = piv_head
        ob.location = (lx, ly, lz - 1.46)

piv_arm_r = bpy.data.objects.get("RAKA_Pivot_Arm_R") or empty("RAKA_Pivot_Arm_R", CH, loc=(0.27, 0.02, 1.33), parent=raka)
for nm in ("RAKA_Arm_R", "RAKA_Glove_R"):
    ob = bpy.data.objects.get(nm)
    if ob is not None and ob.parent != piv_arm_r:
        lx, ly, lz = ob.location
        ob.parent = piv_arm_r
        ob.location = (lx - 0.27, ly - 0.02, lz - 1.33)

piv_arm_l = bpy.data.objects.get("RAKA_Pivot_Arm_L") or empty("RAKA_Pivot_Arm_L", CH, loc=(-0.27, 0.02, 1.33), parent=raka)
for nm in ("RAKA_Arm_L", "RAKA_Glove_L"):
    ob = bpy.data.objects.get(nm)
    if ob is not None and ob.parent != piv_arm_l:
        lx, ly, lz = ob.location
        ob.parent = piv_arm_l
        ob.location = (lx + 0.27, ly - 0.02, lz - 1.33)

# Clear prior animation data if re-running chunk
for ob in list(bpy.data.objects):
    if ob.animation_data:
        ob.animation_data_clear()
scene.timeline_markers.clear()

def kf(ob, path, frame, val):
    setattr(ob, path, val)
    ob.keyframe_insert(data_path=path, frame=frame)

def make_shot_cam(name, lens, loc_a, loc_b, tgt_a, tgt_b, f0, f1):
    for n in (name, f"TGT_{name}"):
        old = bpy.data.objects.get(n)
        if old is not None:
            bpy.data.objects.remove(old, do_unlink=True)
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_width = 36.0
    cam_ob = bpy.data.objects.new(name, cd)
    col(CAMC).objects.link(cam_ob)
    tgt_ob = empty(f"TGT_{name}", CAMC, loc=tgt_a)
    tc = cam_ob.constraints.new(type="TRACK_TO")
    tc.target = tgt_ob
    tc.track_axis = "TRACK_NEGATIVE_Z"
    tc.up_axis = "UP_Y"
    kf(cam_ob, "location", f0, loc_a)
    kf(cam_ob, "location", f1, loc_b)
    kf(tgt_ob, "location", f0, tgt_a)
    kf(tgt_ob, "location", f1, tgt_b)
    mk = scene.timeline_markers.new(name, frame=f0)
    mk.camera = cam_ob
    return cam_ob

# Cameras for S001 [0,63), S002 [63,126), S003 [126,210)
cam1 = bpy.data.objects.get("CAM_S001")
tgt1 = bpy.data.objects.get("TGT_S001")
if cam1 and tgt1:
    kf(cam1, "location", 0, (1.35, 6.20, 1.05))
    kf(cam1, "location", 62, (1.18, 5.75, 1.08))
    kf(tgt1, "location", 0, (0.12, 1.55, 1.12))
    kf(tgt1, "location", 62, (0.08, 1.68, 1.18))
    mk1 = scene.timeline_markers.new("CAM_S001", frame=0)
    mk1.camera = cam1

cam2 = make_shot_cam(
    "CAM_S002", 62.0,
    (0.24, 3.65, 1.72), (0.14, 3.35, 1.70),
    (0.0, 1.58, 1.66), (0.0, 1.65, 1.62),
    63, 125,
)
cam3 = make_shot_cam(
    "CAM_S003", 45.0,
    (-0.78, 4.15, 1.48), (-0.62, 3.85, 1.46),
    (0.10, 1.68, 1.38), (0.04, 1.60, 1.45),
    126, 209,
)

# --- S001 [0..62]: Low-gravity Mars hop + helmet bonk on 1.78m lintel at f=28 ---
kf(raka, "location", 0, (0.0, 1.24, 0.0))
kf(raka, "scale", 0, (1.0, 1.0, 1.0))
kf(raka, "location", 10, (0.0, 1.30, -0.05))
kf(raka, "scale", 10, (1.04, 1.04, 0.93))
kf(raka, "location", 28, (0.0, 1.56, 0.075))
kf(raka, "scale", 28, (0.98, 0.98, 1.03))
kf(raka, "location", 31, (0.0, 1.58, 0.035))
kf(raka, "scale", 31, (1.05, 1.05, 0.95))
kf(raka, "location", 54, (0.0, 1.76, 0.10))
kf(raka, "scale", 54, (1.0, 1.0, 1.0))
kf(raka, "location", 62, (0.0, 1.78, 0.10))

kf(raka, "rotation_euler", 0, (0.0, 0.0, 0.0))
kf(raka, "rotation_euler", 10, (math.radians(6), 0.0, 0.0))
kf(raka, "rotation_euler", 28, (math.radians(-4), 0.0, math.radians(3)))
kf(raka, "rotation_euler", 33, (math.radians(7), 0.0, math.radians(-3)))
kf(raka, "rotation_euler", 56, (0.0, 0.0, 0.0))

# Arms: lowered before jump -> flung up at apex -> recoil down
kf(piv_arm_l, "rotation_euler", 0, (0.0, math.radians(38), 0.0))
kf(piv_arm_r, "rotation_euler", 0, (0.0, math.radians(-38), 0.0))
kf(piv_arm_l, "rotation_euler", 28, (0.0, 0.0, 0.0))
kf(piv_arm_r, "rotation_euler", 28, (0.0, 0.0, 0.0))
kf(piv_arm_l, "rotation_euler", 50, (0.0, math.radians(32), 0.0))
kf(piv_arm_r, "rotation_euler", 50, (0.0, math.radians(-22), 0.0))

# Bump sparks pop only on impact frames [27..45] and [74..92] (for S002 close-up beat)
for i in range(4):
    sp = bpy.data.objects.get(f"VFX_BumpSpark_{i}")
    if sp is not None:
        for fr, sc in ((0, 0.001), (26, 0.001), (29, 1.15), (44, 0.001),
                       (72, 0.001), (76, 1.20), (94, 0.001)):
            kf(sp, "scale", fr, (sc, sc, sc))

# --- S002 [63..125]: Close-up impact wobble + right hand rises to rub helmet ---
kf(raka, "location", 63, (0.0, 1.57, 0.045))
kf(raka, "location", 75, (0.0, 1.58, 0.075))
kf(raka, "location", 82, (0.0, 1.62, 0.03))
kf(raka, "location", 108, (0.0, 1.78, 0.10))
kf(raka, "location", 125, (0.0, 1.78, 0.10))

kf(piv_head, "rotation_euler", 63, (0.0, 0.0, 0.0))
kf(piv_head, "rotation_euler", 76, (math.radians(-10), math.radians(5), 0.0))
kf(piv_head, "rotation_euler", 84, (math.radians(8), math.radians(-5), 0.0))
kf(piv_head, "rotation_euler", 96, (math.radians(-4), math.radians(2), 0.0))
kf(piv_head, "rotation_euler", 120, (math.radians(3), 0.0, 0.0))

# Right arm reaches inward onto helmet crown (in 02_raka arm is +55 deg outward; -75 deg on Y brings glove onto helmet)
kf(piv_arm_r, "rotation_euler", 70, (0.0, math.radians(-18), 0.0))
kf(piv_arm_r, "rotation_euler", 94, (math.radians(-10), math.radians(-74), 0.0))
kf(piv_arm_r, "rotation_euler", 110, (math.radians(-16), math.radians(-78), 0.0))
kf(piv_arm_r, "rotation_euler", 125, (math.radians(-10), math.radians(-74), 0.0))

# --- S003 [126..209]: Reaction, dialogue mouth pulse, suspicious look back at doorframe ---
kf(raka, "location", 126, (0.0, 1.78, 0.10))
kf(raka, "location", 209, (0.0, 1.78, 0.10))
kf(piv_arm_l, "rotation_euler", 126, (0.0, math.radians(-85), 0.0))
kf(piv_arm_l, "rotation_euler", 209, (0.0, math.radians(-85), 0.0))
kf(piv_arm_r, "rotation_euler", 140, (math.radians(-14), math.radians(-76), 0.0))
kf(piv_arm_r, "rotation_euler", 162, (math.radians(-8), math.radians(-72), 0.0))
kf(piv_arm_r, "rotation_euler", 198, (math.radians(-6), math.radians(-68), 0.0))

# Suspicious head turn toward top lintel behind him
kf(piv_head, "rotation_euler", 126, (math.radians(4), 0.0, 0.0))
kf(piv_head, "rotation_euler", 158, (math.radians(2), math.radians(-4), math.radians(-8)))
kf(piv_head, "rotation_euler", 182, (math.radians(-14), math.radians(4), math.radians(26)))
kf(piv_head, "rotation_euler", 209, (math.radians(-12), math.radians(3), math.radians(24)))

# Dialogue mouth movement f=165..206 ("Aduh! Pintunya yang pendek, atau aku yang terbang?")
mouth = bpy.data.objects.get("RAKA_Mouth")
if mouth is not None:
    kf(mouth, "scale", 0, (1.2, 0.5, 0.8))
    kf(mouth, "scale", 163, (1.1, 0.5, 0.45))
    for fr, sz in ((167, 1.15), (172, 0.45), (177, 1.05), (183, 0.50),
                   (189, 1.10), (195, 0.45), (201, 1.00), (207, 0.40)):
        kf(mouth, "scale", fr, (1.2, 0.5, sz))

# PIKO subtle roll-in + deadpan tilt across B01
kf(piko, "location", 0, (1.05, 2.48, 0.0))
kf(piko, "location", 45, (0.92, 2.32, 0.0))
kf(piko, "location", 126, (0.86, 2.26, 0.0))
kf(piko, "location", 209, (0.84, 2.24, 0.0))
kf(piko, "rotation_euler", 0, (0.0, 0.0, math.radians(-25)))
kf(piko, "rotation_euler", 35, (math.radians(-3), math.radians(4), math.radians(-20)))
kf(piko, "rotation_euler", 180, (0.0, math.radians(-3), math.radians(-16)))

scene.frame_start = 0
scene.frame_end = 209
scene.frame_set(28)
scene.camera = cam1
print("XDX_05_ANIM_B01_OK", scene.frame_start, scene.frame_end, len(scene.timeline_markers))
