# XDX mars_100_hari — 08b: Pose Raka seated at comms console waving gently to camera (after 08 + 02 + 03).
raka = bpy.data.objects["RAKA_root"]
piko = bpy.data.objects["PIKO_root"]

# Seated height at comms console, helmet off inside habitat
raka.location = (-0.06, 1.05, -0.26)
raka.rotation_euler = (0.0, 0.0, math.radians(-14))
for nm in ("RAKA_Helmet", "RAKA_HelmetCollar", "RAKA_Backpack"):
    ob = bpy.data.objects.get(nm)
    if ob is not None:
        ob.hide_render = True
        ob.hide_viewport = True

from mathutils import Euler
# Left hand resting near REC button, right hand raised in gentle wave toward comms monitor
arm_l = bpy.data.objects.get("RAKA_Arm_L")
glv_l = bpy.data.objects.get("RAKA_Glove_L")
if arm_l and glv_l:
    sh_l = Vector((-0.27, 0.02, 1.33))
    rot_l = Euler((math.radians(-115), math.radians(-12), 0), "XYZ")
    dv_l = rot_l.to_matrix() @ Vector((0, 0, 1))
    arm_l.location = tuple(sh_l + dv_l * 0.28)
    arm_l.rotation_euler = rot_l
    glv_l.location = tuple(sh_l + dv_l * 0.60)

arm_r = bpy.data.objects.get("RAKA_Arm_R")
glv_r = bpy.data.objects.get("RAKA_Glove_R")
if arm_r and glv_r:
    sh_r = Vector((0.27, 0.02, 1.33))
    rot_r = Euler((math.radians(-35), math.radians(24), 0), "XYZ")
    dv_r = rot_r.to_matrix() @ Vector((0, 0, 1))
    arm_r.location = tuple(sh_r + dv_r * 0.28)
    arm_r.rotation_euler = rot_r
    glv_r.location = tuple(sh_r + dv_r * 0.60)

# Soft gentle smile & relaxed brows ("Halo, Bu. Aku baik. Kentangnya belum.")
for sx, nm in ((-1, "L"), (1, "R")):
    ey = bpy.data.objects.get(f"RAKA_Eye_{nm}")
    br = bpy.data.objects.get(f"RAKA_Brow_{nm}")
    if ey:
        ey.scale = (1.0, 0.8, 0.85)
    if br:
        br.rotation_euler = (0, sx * -0.10, 0)
mouth = bpy.data.objects.get("RAKA_Mouth")
if mouth:
    mouth.scale = (1.25, 0.45, 0.42)

piko.location = (0.85, 1.25, 0.0)
piko.rotation_euler = (0.0, 0.0, math.radians(28))

for nm in ("MAT_CommsScreenGlow", "MAT_RecButton", "MAT_Piko_EyeGlow", "MAT_Raka_Led"):
    m = bpy.data.materials.get(nm)
    if m and m.node_tree and "Principled BSDF" in m.node_tree.nodes:
        m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 2.8

print("XDX_08B_POSE_OK")
