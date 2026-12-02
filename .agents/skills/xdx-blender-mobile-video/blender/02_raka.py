# XDX mars_100_hari — 02: char_raka (original stylized astronaut, big-head 1:5.5 proportions).
# Built under an empty root so shots can move/keyframe the whole character. Faces +Y (toward camera).
CH = "COL_Characters"
O = mat("MAT_Raka_Suit", "#F28C38", 0.6)
G = mat("MAT_Raka_Panel", "#5B6770", 0.45, 0.2)
W = mat("MAT_Raka_Cream", "#E8E2D6", 0.55)
D = mat("MAT_Raka_Dark", "#2E3A45", 0.5)
S = mat("MAT_Raka_Skin", "#B97A52", 0.55)
H = mat("MAT_Raka_Hair", "#1C1714", 0.7)
E = mat("MAT_Raka_Eye", "#111111", 0.2)
V = mat("MAT_Raka_Visor", "#BFE6F2", 0.05, alpha=0.18)

root = empty("RAKA_root", CH, loc=(0, 1.58, 0.0))
root.location.z = 0.0  # set per shot (S001 airborne lift applied in 04)
# Boots + legs
for sx, nm in ((-1, "L"), (1, "R")):
    box(f"RAKA_Boot_{nm}", (0.16, 0.28, 0.13), D, CH, loc=(sx * 0.11, 0.03, 0.065), bw=0.04, parent=root)
    capsule(f"RAKA_Leg_{nm}", 0.09, 0.74, O, CH, loc=(sx * 0.11, 0.0, 0.5), parent=root)
    cyl(f"RAKA_KneePad_{nm}", 0.095, 0.095, 0.08, G, CH, loc=(sx * 0.11, 0.0, 0.5), parent=root)
# Torso
capsule("RAKA_Torso", 0.21, 0.66, O, CH, loc=(0, 0, 1.13), scale=(1.12, 0.82, 1.0), parent=root)
cyl("RAKA_Belt", 0.225, 0.225, 0.07, G, CH, loc=(0, 0, 0.88), parent=root).scale = (1.12, 0.84, 1.0)
box("RAKA_ChestPanel", (0.22, 0.05, 0.16), W, CH, loc=(0, 0.17, 1.2), bw=0.02, parent=root)
box("RAKA_ChestLight", (0.04, 0.02, 0.04), mat("MAT_Raka_Led", "#2BB3A3", 0.3, emit="#2BB3A3", emit_strength=5.0),
    CH, loc=(0.06, 0.2, 1.22), bw=0.005, parent=root)
box("RAKA_Backpack", (0.38, 0.2, 0.46), W, CH, loc=(0, -0.24, 1.18), bw=0.05, parent=root)
# Arms raised slightly from the jump, gloves
ARM_UP = math.radians(55)  # S001 jump pose: arms flung up-outward
for sx, nm in ((-1, "L"), (1, "R")):
    sh = Vector((sx * 0.27, 0.02, 1.33))
    dvec = Vector((sx * math.sin(ARM_UP), 0.12, math.cos(ARM_UP))).normalized()
    capsule(f"RAKA_Arm_{nm}", 0.072, 0.6, O, CH, loc=tuple(sh + dvec * 0.28), rot=(-0.12, sx * ARM_UP, 0), parent=root)
    sphere(f"RAKA_Glove_{nm}", 0.085, D, CH, loc=tuple(sh + dvec * 0.6), parent=root)
# Neck ring, head, face
cyl("RAKA_NeckRing", 0.17, 0.17, 0.06, G, CH, loc=(0, 0, 1.46), parent=root)
head = sphere("RAKA_Head", 0.155, S, CH, loc=(0, 0.0, 1.6), scale=(1.0, 0.95, 1.05), parent=root)
sphere("RAKA_Hair", 0.162, H, CH, loc=(0, -0.025, 1.645), scale=(1.0, 0.95, 0.8), parent=root)
# Wince expression: squeezed eyes, open mouth, raised brows
for sx, nm in ((-1, "L"), (1, "R")):
    sphere(f"RAKA_Eye_{nm}", 0.022, E, CH, loc=(sx * 0.055, 0.14, 1.62), scale=(1.3, 0.6, 0.35), seg=12, rings=8, parent=root)
    box(f"RAKA_Brow_{nm}", (0.055, 0.015, 0.014), H, CH, loc=(sx * 0.058, 0.142, 1.665), rot=(0, sx * 0.35, 0), bw=0.004, parent=root)
sphere("RAKA_Mouth", 0.03, mat("MAT_Raka_Mouth", "#5A1E1E", 0.6), CH, loc=(0.01, 0.142, 1.545), scale=(1.2, 0.5, 0.8), seg=12, rings=8, parent=root)
sphere("RAKA_Nose", 0.018, S, CH, loc=(0, 0.155, 1.59), seg=12, rings=8, parent=root)
# Helmet: glass bubble + collar
sphere("RAKA_Helmet", 0.245, V, CH, loc=(0, 0.0, 1.6), seg=40, rings=20, parent=root)
cyl("RAKA_HelmetCollar", 0.2, 0.22, 0.06, W, CH, loc=(0, 0, 1.40), parent=root)

print("XDX_02_RAKA_OK", len([o for o in bpy.data.objects if o.name.startswith("RAKA_")]))
