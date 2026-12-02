# XDX mars_100_hari — 07b: Pose Raka behind planting bench + PIKO blocking soil pot (after 07 + 02 + 03).
raka = bpy.data.objects["RAKA_root"]
piko = bpy.data.objects["PIKO_root"]

raka.location = (-0.22, 1.02, 0.0)
raka.rotation_euler = (0.0, 0.0, math.radians(-8))
helm = bpy.data.objects.get("RAKA_Helmet")
if helm is not None:
    helm.hide_render = True
    helm.hide_viewport = True
collar = bpy.data.objects.get("RAKA_HelmetCollar")
if collar is not None:
    collar.hide_render = True
    collar.hide_viewport = True

from mathutils import Euler
for sx, nm in ((-1, "L"), (1, "R")):
    arm = bpy.data.objects.get(f"RAKA_Arm_{nm}")
    glv = bpy.data.objects.get(f"RAKA_Glove_{nm}")
    if arm and glv:
        sh = Vector((sx * 0.27, 0.02, 1.33))
        rot = Euler((math.radians(-128), sx * math.radians(16), 0), "XYZ")
        dvec = rot.to_matrix() @ Vector((0, 0, 1))
        arm.location = tuple(sh + dvec * 0.28)
        arm.rotation_euler = rot
        glv.location = tuple(sh + dvec * 0.60)

piko.location = (0.76, 1.52, 0.0)
piko.rotation_euler = (0.0, 0.0, math.radians(38))
# Raise PIKO's right eyebrow bar for "Kentangnya sabar. Kamu yang tidak."
box("PIKO_Brow_R", (0.055, 0.01, 0.010), bpy.data.materials["MAT_Piko_EyeGlow"], "COL_Characters",
    loc=(0.05, 0.19, 0.59), rot=(0, -0.22, 0), bw=0.002, parent=piko)

for nm in ("MAT_GrowLamp", "MAT_Piko_EyeGlow", "MAT_Raka_Led"):
    m = bpy.data.materials.get(nm)
    if m and m.node_tree and "Principled BSDF" in m.node_tree.nodes:
        m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 2.8

print("XDX_07B_POSE_OK")
