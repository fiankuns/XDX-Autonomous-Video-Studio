# XDX mars_100_hari — 06b: Pose Raka celebrating on the digital scale + PIKO beside him (after 06 + 02 + 03).
raka = bpy.data.objects["RAKA_root"]
piko = bpy.data.objects["PIKO_root"]

raka.location = (0.0, 1.30, 0.092)
raka.rotation_euler = (0.0, 0.0, math.radians(5))

# Inside habitat Raka has helmet off or cheerful smile expression
helm = bpy.data.objects.get("RAKA_Helmet")
if helm is not None:
    helm.location = (0.0, 0.0, 1.60)
mouth = bpy.data.objects.get("RAKA_Mouth")
if mouth is not None:
    mouth.scale = (1.35, 0.5, 0.55)

piko.location = (0.72, 1.62, 0.0)
piko.rotation_euler = (0.0, 0.0, math.radians(-32))
# Sticker prop in PIKO's claw ("MASSA TETAP")
M_st = mat("MAT_MassSticker", "#FFD166", 0.4)
box("PRP_MassSticker", (0.14, 0.01, 0.06), M_st, "COL_Props", loc=(0.33, 0.17, 0.34), rot=(0.2, 0, -0.3), bw=0.004, parent=piko)

for nm in ("MAT_DigitMars", "MAT_DigitAmber", "MAT_Piko_EyeGlow", "MAT_Raka_Led"):
    m = bpy.data.materials.get(nm)
    if m and m.node_tree and "Principled BSDF" in m.node_tree.nodes:
        m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 3.0

print("XDX_06B_POSE_OK")
