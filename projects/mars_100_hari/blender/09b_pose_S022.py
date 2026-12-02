# XDX mars_100_hari — 09b: Pose Raka running on treadmill + PIKO holding stopwatch (after 09 + 02 + 03).
raka = bpy.data.objects["RAKA_root"]
piko = bpy.data.objects["PIKO_root"]

raka.location = (-0.15, 1.28, 0.145)
raka.rotation_euler = (math.radians(8), 0.0, math.radians(-18))
for nm in ("RAKA_Helmet", "RAKA_HelmetCollar", "RAKA_Backpack"):
    ob = bpy.data.objects.get(nm)
    if ob is not None:
        ob.hide_render = True
        ob.hide_viewport = True

# Running stride on legs & arms
leg_l = bpy.data.objects.get("RAKA_Leg_L")
leg_r = bpy.data.objects.get("RAKA_Leg_R")
boot_l = bpy.data.objects.get("RAKA_Boot_L")
boot_r = bpy.data.objects.get("RAKA_Boot_R")
if leg_l and leg_r and boot_l and boot_r:
    leg_l.rotation_euler = (math.radians(22), 0, 0)
    boot_l.location = (-0.11, -0.10, 0.09)
    leg_r.rotation_euler = (math.radians(-22), 0, 0)
    boot_r.location = (0.11, 0.16, 0.07)

from mathutils import Euler
arm_l = bpy.data.objects.get("RAKA_Arm_L")
glv_l = bpy.data.objects.get("RAKA_Glove_L")
arm_r = bpy.data.objects.get("RAKA_Arm_R")
glv_r = bpy.data.objects.get("RAKA_Glove_R")
if arm_l and glv_l and arm_r and glv_r:
    sh_l = Vector((-0.27, 0.02, 1.33))
    rot_l = Euler((math.radians(-125), math.radians(-10), 0), "XYZ")
    dv_l = rot_l.to_matrix() @ Vector((0, 0, 1))
    arm_l.location = tuple(sh_l + dv_l * 0.28)
    arm_l.rotation_euler = rot_l
    glv_l.location = tuple(sh_l + dv_l * 0.60)

    sh_r = Vector((0.27, 0.02, 1.33))
    rot_r = Euler((math.radians(150), math.radians(10), 0), "XYZ")
    dv_r = rot_r.to_matrix() @ Vector((0, 0, 1))
    arm_r.location = tuple(sh_r + dv_r * 0.28)
    arm_r.rotation_euler = rot_r
    glv_r.location = tuple(sh_r + dv_r * 0.60)

piko.location = (0.72, 1.58, 0.0)
piko.rotation_euler = (0.0, 0.0, math.radians(32))
# Stopwatch ("stopwatch") in PIKO's telescopic claw
M_sw = mat("MAT_Stopwatch", "#FFD166", 0.35, 0.3)
cyl("PRP_Stopwatch", 0.065, 0.065, 0.025, M_sw, "COL_Props", loc=(0.33, 0.16, 0.33), rot=(math.radians(80), 0, -0.3), seg=20, parent=piko)

for nm in ("MAT_GymTeal", "MAT_Piko_EyeGlow", "MAT_Raka_Led"):
    m = bpy.data.materials.get(nm)
    if m and m.node_tree and "Principled BSDF" in m.node_tree.nodes:
        m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 2.8

print("XDX_09B_POSE_OK")
