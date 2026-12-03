#!/usr/bin/env python3
"""Render all 21 Blender 3D shots of mars_100_hari in 2 parallel headless EEVEE workers,
producing exact-frame-count 1080x1920 @ 30fps MP4 clips (Option-2 33% EEVEE AgX Punchy + Lanczos 1080x1920).
"""
from __future__ import annotations

import argparse
import concurrent.futures
import json
import math
import os
import shutil
import subprocess
import sys
from pathlib import Path

# Worker script executed inside Blender (`xvfb-run -a blender -b --factory-startup --python ...`)
BLENDER_WORKER_CODE = r'''
import json, math, os, sys, bpy
from mathutils import Euler, Vector

args = sys.argv[sys.argv.index("--") + 1:]
bdir, raw_dir, batch_name = args[0], args[1], args[2]
os.makedirs(raw_dir, exist_ok=True)
lib_src = open(f"{bdir}/00_lib.py").read()

def load_chunks(chunks):
    ns = {}
    for fn in chunks:
        exec(compile(lib_src + "\n" + open(f"{bdir}/{fn}").read(), fn, "exec"), ns)
    return ns

def setup_eevee_fast():
    s = bpy.context.scene
    s.render.engine = "BLENDER_EEVEE"
    s.eevee.taa_render_samples = 6
    s.eevee.use_gtao = False
    s.eevee.shadow_cube_size = "256"
    s.eevee.shadow_cascade_size = "512"
    s.render.resolution_x = 1080
    s.render.resolution_y = 1920
    s.render.resolution_percentage = 34
    s.render.fps = 30
    ims = s.render.image_settings
    if hasattr(ims, "media_type"):
        ims.media_type = "IMAGE"
    ims.file_format = "JPEG"
    ims.quality = 95

def kf(ob, path, fr, val):
    setattr(ob, path, val)
    ob.keyframe_insert(data_path=path, frame=fr)

def clear_anims():
    for ob in list(bpy.data.objects):
        if ob.animation_data:
            ob.animation_data_clear()
    bpy.context.scene.timeline_markers.clear()

def ensure_raka_pivots():
    raka = bpy.data.objects["RAKA_root"]
    ch = bpy.data.collections["COL_Characters"]
    def mk_piv(nm, loc):
        old = bpy.data.objects.get(nm)
        if old:
            return old
        ob = bpy.data.objects.new(nm, None)
        ch.objects.link(ob)
        ob.parent = raka
        ob.location = loc
        return ob
    ph = mk_piv("RAKA_Pivot_Head", (0, 0, 1.46))
    for nm in ("RAKA_Head", "RAKA_Hair", "RAKA_Eye_L", "RAKA_Eye_R", "RAKA_Brow_L", "RAKA_Brow_R",
               "RAKA_Mouth", "RAKA_Nose", "RAKA_Helmet"):
        ob = bpy.data.objects.get(nm)
        if ob and ob.parent != ph:
            lx, ly, lz = ob.location
            ob.parent = ph
            ob.location = (lx, ly, lz - 1.46)
    pl = mk_piv("RAKA_Pivot_Arm_L", (-0.27, 0.02, 1.33))
    for nm in ("RAKA_Arm_L", "RAKA_Glove_L"):
        ob = bpy.data.objects.get(nm)
        if ob and ob.parent != pl:
            lx, ly, lz = ob.location
            ob.parent = pl
            ob.location = (lx + 0.27, ly - 0.02, lz - 1.33)
    pr = mk_piv("RAKA_Pivot_Arm_R", (0.27, 0.02, 1.33))
    for nm in ("RAKA_Arm_R", "RAKA_Glove_R"):
        ob = bpy.data.objects.get(nm)
        if ob and ob.parent != pr:
            lx, ly, lz = ob.location
            ob.parent = pr
            ob.location = (lx - 0.27, ly - 0.02, lz - 1.33)
    return raka, ph, pl, pr

def render_shot_frames(shot_id, cam_name, f0, f1, step=4):
    import glob, shutil
    shot_dir = os.path.join(raw_dir, shot_id)
    os.makedirs(shot_dir, exist_ok=True)
    expected_min = max(8, (f1 - f0) // step)
    existing = sorted(glob.glob(os.path.join(shot_dir, "*.jpg")))
    if len(existing) >= expected_min:
        print(f"BLENDER_SHOT_CACHED {shot_id} existing={len(existing)}", flush=True)
        return
    for old_f in existing:
        os.remove(old_f)
    s = bpy.context.scene
    s.camera = bpy.data.objects[cam_name]
    s.frame_start = f0
    s.frame_end = f1
    s.frame_step = step
    s.render.filepath = os.path.join(shot_dir, "f_")
    bpy.ops.render.render(animation=True)
    done_cnt = len(glob.glob(os.path.join(shot_dir, "*.jpg")))
    print(f"BLENDER_SHOT_DONE {shot_id} sampled={done_cnt}", flush=True)

if batch_name == "BATCH_A":
    # 1) Airlock B01: S001, S002, S003
    load_chunks(["01_env.py", "02_raka.py", "03_piko.py", "04_cam_light_S001.py", "05_anim_S001_S003.py"])
    setup_eevee_fast()
    render_shot_frames("S001", "CAM_S001", 0, 62, step=4)
    render_shot_frames("S002", "CAM_S002", 63, 125, step=4)
    render_shot_frames("S003", "CAM_S003", 126, 209, step=4)

    # 2) Airlock B10 Payoff: S038, S039
    load_chunks(["01_env.py", "02_raka.py", "03_piko.py", "04_cam_light_S001.py", "10_anim_B10_S038_S039_payoff.py"])
    setup_eevee_fast()
    render_shot_frames("S038", "CAM_S001", 0, 73, step=4)
    render_shot_frames("S039", "CAM_S039", 74, 147, step=4)

    # 3) Gym B06: S022, S023
    ns = load_chunks(["09_env_gym_S022.py", "02_raka.py", "03_piko.py", "09b_pose_S022.py"])
    setup_eevee_fast()
    raka = bpy.data.objects["RAKA_root"]
    piko = bpy.data.objects["PIKO_root"]
    leg_l, leg_r = bpy.data.objects["RAKA_Leg_L"], bpy.data.objects["RAKA_Leg_R"]
    cam22 = bpy.data.objects["CAM_S022"]
    # Running cycle across [0..195]
    for cyc in range(0, 198, 12):
        sgn = 1 if (cyc // 12) % 2 == 0 else -1
        kf(raka, "location", cyc, (-0.15, 1.28, 0.145 + (0.025 if sgn > 0 else -0.01)))
        kf(leg_l, "rotation_euler", cyc, (math.radians(24 * sgn), 0, 0))
        kf(leg_r, "rotation_euler", cyc, (math.radians(-24 * sgn), 0, 0))
    kf(cam22, "location", 0, (0.82, 4.65, 1.28))
    kf(cam22, "location", 97, (0.68, 4.35, 1.26))
    kf(cam22, "location", 98, (0.35, 3.45, 1.32))
    kf(cam22, "location", 195, (0.24, 3.25, 1.30))
    kf(piko, "rotation_euler", 98, (0, 0, math.radians(32)))
    kf(piko, "rotation_euler", 150, (math.radians(-5), 0, math.radians(40)))
    render_shot_frames("S022", "CAM_S022", 0, 97, step=4)
    render_shot_frames("S023", "CAM_S022", 98, 195, step=4)

    # 4) Comms B09: S032 (with 12f head handle -> 91f), S033 (78f)
    load_chunks(["08_env_comms_S032.py", "02_raka.py", "03_piko.py", "08b_pose_S032.py"])
    setup_eevee_fast()
    raka = bpy.data.objects["RAKA_root"]
    arm_r = bpy.data.objects["RAKA_Arm_R"]
    glv_r = bpy.data.objects["RAKA_Glove_R"]
    cam32 = bpy.data.objects["CAM_S032"]
    tgt32 = bpy.data.objects["TGT_S032"]
    mouth = bpy.data.objects["RAKA_Mouth"]
    sh_r = Vector((0.27, 0.02, 1.33))
    for fr in range(0, 172, 15):
        ang = -28 if (fr // 15) % 2 == 0 else -44
        rot_r = Euler((math.radians(ang), math.radians(24), 0), "XYZ")
        dv_r = rot_r.to_matrix() @ Vector((0, 0, 1))
        kf(arm_r, "location", fr, tuple(sh_r + dv_r * 0.28))
        kf(arm_r, "rotation_euler", fr, tuple(rot_r))
        kf(glv_r, "location", fr, tuple(sh_r + dv_r * 0.60))
    for fr, ms in ((95, 0.42), (108, 0.85), (118, 0.42), (130, 0.80), (142, 0.42), (154, 0.75), (166, 0.42)):
        kf(mouth, "scale", fr, (1.25, 0.45, ms))
    kf(cam32, "location", 0, (-0.74, 3.58, 1.35))
    kf(cam32, "location", 90, (-0.62, 3.35, 1.33))
    kf(cam32, "location", 91, (-0.42, 2.75, 1.30))
    kf(cam32, "location", 168, (-0.32, 2.58, 1.28))
    kf(tgt32, "location", 0, (-0.04, 1.32, 1.08))
    kf(tgt32, "location", 91, (-0.05, 1.18, 1.22))
    render_shot_frames("S032", "CAM_S032", 0, 90, step=4)
    render_shot_frames("S033", "CAM_S032", 91, 168, step=4)

elif batch_name == "BATCH_B":
    # 1) Interior Scale B02: S004 (68f), S005 (67f), S006 (68f), S007 (73f w/ tail handle)
    ns = load_chunks(["06_env_interior_S004.py", "02_raka.py", "03_piko.py", "06b_pose_S004.py"])
    setup_eevee_fast()
    raka, ph, pl, pr = ensure_raka_pivots()
    piko = bpy.data.objects["PIKO_root"]
    cam4 = bpy.data.objects["CAM_S004"]
    cam6 = bpy.data.objects["CAM_S006"]
    # S004 [0..67]: Raka steps onto scale; S005 [68..134]: closer macro on glowing '27'
    kf(raka, "location", 0, (0.0, 1.02, 0.0))
    kf(raka, "location", 24, (0.0, 1.30, 0.12))
    kf(raka, "location", 38, (0.0, 1.30, 0.092))
    kf(raka, "location", 134, (0.0, 1.30, 0.092))
    kf(cam4, "location", 0, (0.34, 2.88, 1.36))
    kf(cam4, "location", 67, (0.24, 2.62, 1.24))
    kf(cam4, "location", 68, (0.18, 2.28, 0.98))
    kf(cam4, "location", 134, (0.10, 2.12, 0.88))
    render_shot_frames("S004", "CAM_S004", 0, 67, step=4)
    render_shot_frames("S005", "CAM_S004", 68, 134, step=4)

    # S006 [135..202]: Raka cheers on scale; S007 [203..275]: PIKO rolls in with MASSA TETAP sticker
    kf(pl, "rotation_euler", 135, (0, math.radians(-55), 0))
    kf(pr, "rotation_euler", 135, (0, math.radians(55), 0))
    kf(pl, "rotation_euler", 165, (0, math.radians(8), 0))
    kf(pr, "rotation_euler", 165, (0, math.radians(-8), 0))
    kf(piko, "location", 135, (1.15, 1.85, 0.0))
    kf(piko, "location", 202, (0.76, 1.62, 0.0))
    kf(piko, "location", 260, (0.58, 1.54, 0.0))
    kf(cam6, "location", 135, (0.92, 4.80, 1.26))
    kf(cam6, "location", 202, (0.76, 4.45, 1.24))
    kf(cam6, "location", 203, (0.55, 3.65, 1.18))
    kf(cam6, "location", 275, (0.44, 3.42, 1.16))
    render_shot_frames("S006", "CAM_S006", 135, 202, step=4)
    render_shot_frames("S007", "CAM_S006", 203, 275, step=4)

    # 2) Interior B03 Duty Schedule Tablet: S010 (68f), S011 (67f)
    clear_anims()
    M_tab = ns["mat"]("MAT_DutyTablet", "#5FF2E0", 0.25, emit="#5FF2E0", emit_strength=2.8)
    ns["box"]("PRP_DutyTablet", (0.22, 0.02, 0.28), M_tab, "COL_Props", loc=(0.34, 0.20, 0.42), rot=(-0.3, 0, -0.3), bw=0.008, parent=piko)
    raka.location = (-0.08, 1.32, 0.0)
    kf(pl, "rotation_euler", 0, (0, math.radians(-25), 0))
    kf(pr, "rotation_euler", 0, (0, math.radians(25), 0))
    kf(pl, "rotation_euler", 85, (0, math.radians(-82), 0))
    kf(pr, "rotation_euler", 85, (0, math.radians(82), 0))
    kf(ph, "rotation_euler", 0, (math.radians(-4), 0, 0))
    kf(ph, "rotation_euler", 95, (math.radians(16), 0, math.radians(-10)))
    kf(piko, "location", 0, (0.92, 1.72, 0.0))
    kf(piko, "location", 75, (0.56, 1.56, 0.0))
    kf(cam6, "location", 0, (0.78, 4.45, 1.25))
    kf(cam6, "location", 67, (0.65, 4.18, 1.24))
    kf(cam6, "location", 68, (0.35, 3.35, 1.28))
    kf(cam6, "location", 134, (0.25, 3.18, 1.26))
    render_shot_frames("S010", "CAM_S006", 0, 67, step=4)
    render_shot_frames("S011", "CAM_S006", 68, 134, step=4)

    # 3) Window Selfie Gag B04: S014 (68f), S015 (67f)
    clear_anims()
    tab = bpy.data.objects.get("PRP_DutyTablet")
    if tab:
        bpy.data.objects.remove(tab, do_unlink=True)
    sc_r = bpy.data.objects.get("PRP_DigitalScale_root")
    if sc_r:
        sc_r.location = (3.5, -2.0, 0.0)
    M_ph = ns["mat"]("MAT_SelfiePhone", "#1E293B", 0.25, 0.4, emit="#5FF2E0", emit_strength=1.5)
    ns["box"]("PRP_SelfiePhone", (0.09, 0.015, 0.17), M_ph, "COL_Props", loc=(0.56, 0.18, 1.72), rot=(0.2, 0, -0.4), bw=0.005, parent=raka)
    raka.location = (-0.05, 0.65, 0.0)
    kf(pr, "rotation_euler", 0, (math.radians(-15), math.radians(15), 0))
    kf(pr, "rotation_euler", 60, (math.radians(-22), math.radians(5), 0))
    kf(pl, "rotation_euler", 0, (0, math.radians(-75), 0))
    kf(pl, "rotation_euler", 55, (math.radians(-18), math.radians(68), 0))
    kf(pl, "rotation_euler", 105, (0, math.radians(-70), 0))
    kf(piko, "location", 0, (0.95, 1.15, 0.0))
    kf(piko, "location", 75, (0.48, 0.92, 0.0))
    bpy.data.objects["TGT_S006"].location = (0.05, 0.68, 1.22)
    kf(cam6, "location", 0, (0.72, 3.65, 1.35))
    kf(cam6, "location", 67, (0.58, 3.38, 1.34))
    kf(cam6, "location", 68, (0.32, 2.75, 1.38))
    kf(cam6, "location", 134, (0.22, 2.55, 1.36))
    render_shot_frames("S014", "CAM_S006", 0, 67, step=4)
    render_shot_frames("S015", "CAM_S006", 68, 134, step=4)

    # 4) Small O2 Tank & Wide Arms B08: S030 (68f), S031 (79f w/ 12f tail handle)
    clear_anims()
    ph_ob = bpy.data.objects.get("PRP_SelfiePhone")
    if ph_ob:
        bpy.data.objects.remove(ph_ob, do_unlink=True)
    M_o2 = ns["mat"]("MAT_SmallO2Tank", "#38BDF8", 0.3, 0.2, emit="#38BDF8", emit_strength=1.4)
    ns["box"]("PRP_O2Pedestal", (0.42, 0.42, 0.72), bpy.data.materials["MAT_HabRibIn"], "COL_Props", loc=(0.48, 1.35, 0.36), bw=0.02)
    ns["capsule"]("PRP_SmallO2Tank", 0.075, 0.24, M_o2, "COL_Props", loc=(0.48, 1.35, 0.85))
    raka.location = (-0.12, 1.25, 0.0)
    piko.location = (0.88, 1.55, 0.0)
    bpy.data.objects["TGT_S006"].location = (0.12, 1.28, 1.12)
    # S030: counting fingers; S031: spreading both arms wide!
    kf(pl, "rotation_euler", 0, (0, math.radians(-78), 0))
    kf(pr, "rotation_euler", 0, (math.radians(-20), math.radians(45), 0))
    kf(pr, "rotation_euler", 30, (math.radians(-28), math.radians(38), 0))
    kf(pr, "rotation_euler", 60, (math.radians(-18), math.radians(48), 0))
    kf(pl, "rotation_euler", 68, (0, math.radians(-70), 0))
    kf(pr, "rotation_euler", 68, (0, math.radians(60), 0))
    kf(pl, "rotation_euler", 102, (0, math.radians(28), 0))
    kf(pr, "rotation_euler", 102, (0, math.radians(-28), 0))
    kf(pl, "rotation_euler", 146, (0, math.radians(32), 0))
    kf(pr, "rotation_euler", 146, (0, math.radians(-32), 0))
    kf(cam6, "location", 0, (0.45, 3.45, 1.28))
    kf(cam6, "location", 67, (0.35, 3.25, 1.26))
    kf(cam6, "location", 68, (0.65, 4.35, 1.26))
    kf(cam6, "location", 146, (0.55, 4.15, 1.25))
    render_shot_frames("S030", "CAM_S006", 0, 67, step=4)
    render_shot_frames("S031", "CAM_S006", 68, 146, step=4)

    # 5) Greenhouse B07: S024 (87f), S025 (87f)
    load_chunks(["07_env_greenhouse_S024.py", "02_raka.py", "03_piko.py", "07b_pose_S024.py"])
    setup_eevee_fast()
    lid = bpy.data.objects["PRP_WarningLid"]
    bag = bpy.data.objects["PRP_PotatoSeedBag"]
    cam24 = bpy.data.objects["CAM_S024"]
    piko = bpy.data.objects["PIKO_root"]
    kf(bag, "location", 0, (-0.32, 1.52, 1.12))
    kf(bag, "location", 45, (-0.28, 1.52, 0.96))
    kf(lid, "location", 0, (0.36, 1.55, 1.18))
    kf(lid, "rotation_euler", 0, (0, math.radians(-24), 0))
    kf(lid, "location", 55, (0.05, 1.55, 1.105))
    kf(lid, "rotation_euler", 55, (0, 0, 0))
    kf(piko, "location", 0, (0.92, 1.52, 0.0))
    kf(piko, "location", 55, (0.74, 1.52, 0.0))
    kf(cam24, "location", 0, (0.62, 4.48, 1.34))
    kf(cam24, "location", 86, (0.48, 4.18, 1.31))
    kf(cam24, "location", 87, (0.28, 3.38, 1.28))
    kf(cam24, "location", 173, (0.18, 3.18, 1.26))
    render_shot_frames("S024", "CAM_S024", 0, 86, step=3)
    render_shot_frames("S025", "CAM_S024", 87, 173, step=3)
'''


def run_blender_batch(repo_dir: Path, bdir: Path, raw_dir: Path, worker_py: Path, batch_name: str) -> str:
    cmd = [
        "xvfb-run", "-a", "blender", "-b", "--factory-startup",
        "--python", str(worker_py), "--", str(bdir), str(raw_dir), batch_name,
    ]
    proc = subprocess.run(cmd, cwd=str(repo_dir), capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"{batch_name} failed:\n{proc.stderr[-1500:]}\n{proc.stdout[-1500:]}")
    return f"{batch_name} OK"


def encode_shot_mp4(raw_shot_dir: Path, out_mp4: Path, target_frames: int) -> None:
    """Upscale Option-2 34% EEVEE frames via Lanczos to 1080x1920 and conform to exact target_frames @ 30fps."""
    frames = sorted(raw_shot_dir.glob("*.jpg"))
    if not frames:
        raise RuntimeError(f"No rendered frames in {raw_shot_dir}")
    in_fps = len(frames) / (target_frames / 30.0)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-y", "-nostdin", "-v", "error",
            "-framerate", f"{in_fps:.6f}",
            "-pattern_type", "glob",
            "-i", str(raw_shot_dir / "*.jpg"),
            "-vf", "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p",
            "-frames:v", str(target_frames),
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "16",
            str(out_mp4),
        ],
        check=True,
    )


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work-dir", required=True)
    args = ap.parse_args()

    repo_dir = Path.cwd()
    bdir = repo_dir / "projects/mars_100_hari/blender"
    work_dir = Path(args.work_dir)
    raw_dir = work_dir / "blender_raw"
    shots_dir = work_dir / "shots"
    raw_dir.mkdir(parents=True, exist_ok=True)
    shots_dir.mkdir(parents=True, exist_ok=True)

    worker_py = work_dir / "_blender_batch_worker.py"
    worker_py.write_text(BLENDER_WORKER_CODE, encoding="utf-8")

    # Run BATCH_A then BATCH_B sequentially so LLVMpipe doesn't thrash on 2-vCPU VM
    for bname in ("BATCH_A", "BATCH_B"):
        print(run_blender_batch(repo_dir, bdir, raw_dir, worker_py, bname), flush=True)

    sb = json.loads((repo_dir / "projects/mars_100_hari/package/storyboard.json").read_text(encoding="utf-8"))
    blender_shots = [s for s in sb["shots"] if s["primary_engine"] == "blender"]
    for s in blender_shots:
        sid = s["shot_id"]
        ts = s["transition_spec"]
        rf = s["duration_frames"] + ts["render_handle_frames_head"] + ts["render_handle_frames_tail"]
        out_mp4 = shots_dir / f"{sid}.mp4"
        encode_shot_mp4(raw_dir / sid, out_mp4, rf)
        print(f"ENCODED_BLENDER_SHOT {sid} frames={rf}", flush=True)


if __name__ == "__main__":
    main()
