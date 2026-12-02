# XDX mars_100_hari — 03: char_piko (original one-wheel habitat robot, knee-high), faces +Y.
CH = "COL_Characters"
Wt = mat("MAT_Piko_Shell", "#F2F2EE", 0.5)
Tl = mat("MAT_Piko_Teal", "#2BB3A3", 0.4)
Dk = mat("MAT_Piko_Dark", "#1F2A33", 0.35)
Sc = mat("MAT_Piko_Screen", "#0E1418", 0.2)
Ey = mat("MAT_Piko_EyeGlow", "#5FF2E0", 0.3, emit="#5FF2E0", emit_strength=8.0)

root = empty("PIKO_root", CH, loc=(0.95, 2.35, 0.0), rot=(0, 0, math.radians(-25)))
cyl("PIKO_Wheel", 0.12, 0.12, 0.09, Dk, CH, loc=(0, 0, 0.12), rot=(0, math.radians(90), 0), parent=root)
cyl("PIKO_Hub", 0.05, 0.05, 0.1, Tl, CH, loc=(0, 0, 0.12), rot=(0, math.radians(90), 0), parent=root)
capsule("PIKO_Body", 0.2, 0.5, Wt, CH, loc=(0, 0, 0.47), scale=(1.0, 0.9, 1.0), parent=root)
cyl("PIKO_Band", 0.205, 0.205, 0.05, Tl, CH, loc=(0, 0, 0.36), parent=root).scale = (1.0, 0.9, 1.0)
box("PIKO_Screen", (0.24, 0.03, 0.15), Sc, CH, loc=(0, 0.17, 0.55), bw=0.025, parent=root)
# Flat, deadpan eyes (screen_eyes_flat)
for sx, nm in ((-1, "L"), (1, "R")):
    box(f"PIKO_Eye_{nm}", (0.05, 0.01, 0.012), Ey, CH, loc=(sx * 0.05, 0.188, 0.56), bw=0.003, parent=root)
box("PIKO_Tag", (0.1, 0.01, 0.035), Tl, CH, loc=(0, 0.165, 0.4), bw=0.004, parent=root)
cyl("PIKO_Antenna", 0.01, 0.01, 0.12, Dk, CH, loc=(0.06, 0, 0.78), seg=8, parent=root)
sphere("PIKO_AntennaTip", 0.022, Ey, CH, loc=(0.06, 0, 0.845), seg=12, rings=8, parent=root)
# Telescopic arm (3 segments) from right shoulder
cyl("PIKO_Shoulder", 0.045, 0.045, 0.06, Tl, CH, loc=(0.2, 0, 0.5), rot=(0, math.radians(90), 0), parent=root)
cyl("PIKO_Arm_1", 0.03, 0.03, 0.16, Wt, CH, loc=(0.26, 0.04, 0.44), rot=(0.5, 0.3, 0), seg=12, parent=root)
cyl("PIKO_Arm_2", 0.024, 0.024, 0.14, Dk, CH, loc=(0.3, 0.1, 0.37), rot=(0.7, 0.3, 0), seg=12, parent=root)
sphere("PIKO_Claw", 0.035, Tl, CH, loc=(0.32, 0.15, 0.32), seg=12, rings=8, parent=root)

print("XDX_03_PIKO_OK", len([o for o in bpy.data.objects if o.name.startswith("PIKO_")]))
