# XDX mars_100_hari — shared helpers (prepended to every chunk sent over MCP).
# Context-free: bmesh + data API only (no bpy.ops), Android-safe temp handling via bpy.app.tempdir only.
import bpy, bmesh, math
from mathutils import Matrix, Vector

scene = bpy.context.scene


def srgb(h):
    h = h.lstrip("#")
    v = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    return tuple(((c + 0.055) / 1.055) ** 2.4 if c > 0.04045 else c / 12.92 for c in v)


def col(name):
    c = bpy.data.collections.get(name)
    if c is None:
        c = bpy.data.collections.new(name)
        scene.collection.children.link(c)
    return c


def mat(name, hexrgb, rough=0.6, metal=0.0, emit=None, emit_strength=0.0, alpha=1.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*srgb(hexrgb), 1.0)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit is not None:
        key = "Emission Color" if "Emission Color" in b.inputs else "Emission"
        b.inputs[key].default_value = (*srgb(emit), 1.0)
        b.inputs["Emission Strength"].default_value = emit_strength
    if alpha < 1.0:
        b.inputs["Alpha"].default_value = alpha
        if hasattr(m, "surface_render_method"):
            m.surface_render_method = "BLENDED"
        if hasattr(m, "blend_method"):
            m.blend_method = "BLEND"
    m.diffuse_color = (*srgb(hexrgb), alpha)
    return m


def _finish(name, bm, m, collection, loc, rot, smooth, parent):
    me = bpy.data.meshes.get(name)
    if me is not None:
        bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = smooth
    if m is not None:
        me.materials.append(m)
    old = bpy.data.objects.get(name)
    if old is not None:
        bpy.data.objects.remove(old, do_unlink=True)
    ob = bpy.data.objects.new(name, me)
    col(collection).objects.link(ob)
    ob.location = loc
    ob.rotation_euler = rot
    if parent is not None:
        ob.parent = parent
    return ob


def bevel_mod(ob, w=0.03, seg=3):
    md = ob.modifiers.new("Bevel", "BEVEL")
    md.width = w
    md.segments = seg
    md.limit_method = "ANGLE"
    return ob


def subsurf(ob, lv=2):
    md = ob.modifiers.new("Subsurf", "SUBSURF")
    md.levels = lv
    md.render_levels = lv
    return ob


def box(name, dims, m, collection, loc=(0, 0, 0), rot=(0, 0, 0), bw=0.03, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Diagonal((*dims, 1.0)))
    ob = _finish(name, bm, m, collection, loc, rot, False, parent)
    if bw > 0:
        bevel_mod(ob, bw)
    return ob


def sphere(name, radius, m, collection, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), seg=32, rings=16, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=radius,
                              matrix=Matrix.Diagonal((*scale, 1.0)))
    return _finish(name, bm, m, collection, loc, rot, True, parent)


def cyl(name, r1, r2, depth, m, collection, loc=(0, 0, 0), rot=(0, 0, 0), seg=32, caps=True, parent=None, smooth=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
    return _finish(name, bm, m, collection, loc, rot, smooth, parent)


def capsule(name, radius, length, m, collection, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), parent=None):
    """Rounded pill along local Z: stretched UV sphere (multi-ring, not a 12-tri box)."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=radius)
    half = max(0.0, length * 0.5 - radius)
    for v in bm.verts:
        v.co.z += half if v.co.z > 0 else -half
        v.co.x *= scale[0]
        v.co.y *= scale[1]
        v.co.z *= scale[2]
    return _finish(name, bm, m, collection, loc, rot, True, parent)


def empty(name, collection, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    old = bpy.data.objects.get(name)
    if old is not None:
        bpy.data.objects.remove(old, do_unlink=True)
    ob = bpy.data.objects.new(name, None)
    ob.empty_display_size = 0.2
    col(collection).objects.link(ob)
    ob.location = loc
    ob.rotation_euler = rot
    if parent is not None:
        ob.parent = parent
    return ob
