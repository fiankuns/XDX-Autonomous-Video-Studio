# XDX mars_100_hari — 01: reset scene, world, Mars ground, rocks, habitat + airlock (env_mars_habitat_airlock).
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
M_ground = mat("MAT_MarsGround", "#B5552B", 0.95)
M_rock = mat("MAT_MarsRock", "#7A3A22", 0.9)
M_shell = mat("MAT_HabShell", "#E8E2D6", 0.55)
M_trim = mat("MAT_HabTrim", "#5B6770", 0.45, 0.3)
M_inner = mat("MAT_HabInner", "#3A4650", 0.6)
M_warn = mat("MAT_WarnStripe", "#F2B632", 0.5)
M_lamp = mat("MAT_DoorLamp", "#2BB3A3", 0.3, emit="#2BB3A3", emit_strength=6.0)

world = scene.world or bpy.data.worlds.new("World")
scene.world = world
world.use_nodes = True
bgn = world.node_tree.nodes.get("Background")
bgn.inputs["Color"].default_value = (*srgb("#D9A06B"), 1.0)
bgn.inputs["Strength"].default_value = 0.8

# Ground: subdivided grid with gentle dunes behind the habitat
bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=40, y_segments=40, size=20.0)
for v in bm.verts:
    x, y = v.co.x, v.co.y
    if y > 3.0:
        v.co.z = 0.35 * math.sin(x * 0.45) * math.cos(y * 0.35) + 0.04 * (y - 3.0)
_finish("ENV_MarsGround", bm, M_ground, ENV, (0, 0, 0), (0, 0, 0), True, None)

for i, (x, y, s) in enumerate([(-2.4, 3.4, 0.35), (2.7, 4.6, 0.5), (-4.0, 7.0, 0.8), (1.5, 2.9, 0.16), (4.6, 2.4, 0.3), (-1.4, 5.6, 0.25)]):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=s)
    for v in bm.verts:
        v.co.z *= 0.55
        v.co.x *= 1.0 + 0.15 * math.sin(v.co.y * 9 + i)
    _finish(f"ENV_Rock_{i:02d}", bm, M_rock, ENV, (x, y, s * 0.2), (0, 0, 0.7 * i), False, None)

# Habitat: half-buried horizontal cylinder along X, behind airlock (camera looks toward -Y)
cyl("ENV_HabitatModule", 2.4, 2.4, 6.0, M_shell, ENV, loc=(0, -1.8, 0.0), rot=(0, math.radians(90), 0), seg=64)
for i, x in enumerate([-2.7, -1.35, 1.35, 2.7]):
    cyl(f"ENV_HabRib_{i}", 2.47, 2.47, 0.12, M_trim, ENV, loc=(x, -1.8, 0.0), rot=(0, math.radians(90), 0), seg=64)

# Airlock vestibule toward camera (+Y). Door clear height 1.78 m -> helmet-bump gag.
box("ENV_AirlockBody", (1.8, 1.3, 2.35), M_shell, ENV, loc=(0, 0.85, 1.175), bw=0.14)
box("ENV_DoorFrame_L", (0.14, 0.14, 1.86), M_trim, ENV, loc=(-0.52, 1.52, 0.93))
box("ENV_DoorFrame_R", (0.14, 0.14, 1.86), M_trim, ENV, loc=(0.52, 1.52, 0.93))
box("ENV_DoorFrame_Top", (1.18, 0.16, 0.16), M_trim, ENV, loc=(0, 1.52, 1.86))
box("ENV_DoorStripe", (1.0, 0.02, 0.05), M_warn, ENV, loc=(0, 1.605, 1.86), bw=0.005)
box("ENV_DoorOpening", (0.9, 0.04, 1.78), M_inner, ENV, loc=(0, 1.47, 0.89), bw=0.0)
box("ENV_DoorLamp", (0.08, 0.05, 0.08), M_lamp, ENV, loc=(0.72, 1.53, 1.72), bw=0.01)
box("ENV_Step", (1.3, 0.55, 0.1), M_trim, ENV, loc=(0, 1.85, 0.05))
cyl("ENV_Antenna", 0.025, 0.025, 1.2, M_trim, ENV, loc=(-1.6, -1.2, 2.6), seg=8)
sphere("ENV_AntennaTip", 0.06, M_lamp, ENV, loc=(-1.6, -1.2, 3.22), seg=12, rings=8)

print("XDX_01_ENV_OK", len(bpy.data.objects))
