#!/usr/bin/env python3
"""Render all 14 Three.js v0.187.0 scientific cutaway shots + 4 Remotion-math motion-graphics shots
for mars_100_hari at native 1080x1920 @ 30fps using headless Chrome WebGL + deterministic Mulberry32 PRNG.
"""
from __future__ import annotations

import argparse
import base64
import functools
import http.server
import json
import socketserver
import subprocess
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

HTML_TEMPLATE = r"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; padding: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0B1219; }
  canvas { display: block; }
</style>
</head>
<body>
<canvas id="out" width="1080" height="1920"></canvas>
<script type="module">
import * as THREE from '/node_modules/three/build/three.module.js';

const W = 1080, H = 1920, GLW = 540, GLH = 960, FPS = 30;
const outCanvas = document.getElementById('out');
const outCtx = outCanvas.getContext('2d');

const glCanvas = document.createElement('canvas');
glCanvas.width = GLW; glCanvas.height = GLH;
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(GLW, GLH, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const hudCanvas = document.createElement('canvas');
hudCanvas.width = W; hudCanvas.height = H;
const ctx = hudCanvas.getContext('2d');

function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function easeInOut(u) { u = clamp(u, 0, 1); return u < 0.5 ? 4*u*u*u : 1 - Math.pow(-2*u + 2, 3) / 2; }
function springEval(frame, fps = 30, stiffness = 170, damping = 14, mass = 0.9) {
  let x = 0, v = 0;
  const dt = 1 / (fps * 4);
  const steps = Math.max(0, Math.round(frame * 4));
  for (let i = 0; i < steps; i++) {
    const f = -stiffness * (x - 1) - damping * v;
    v += (f / mass) * dt;
    x += v * dt;
  }
  return x;
}

function roundRect(c, x, y, w, h, r, fill, stroke, lw = 3) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}

function drawTopHeader(tag, title, subtitle, accent = '#5FF2E0') {
  roundRect(ctx, 64, 108, 952, 208, 28, 'rgba(13, 23, 34, 0.86)', accent, 3);
  ctx.fillStyle = accent;
  ctx.font = '800 30px "DejaVu Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(tag, 104, 164);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 44px "DejaVu Sans", sans-serif';
  ctx.fillText(title, 104, 224);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 26px "DejaVu Sans", sans-serif';
  ctx.fillText(subtitle, 104, 276, 872);
}

function drawBottomMetricCard(label, bigValue, subNote, accent = '#FFD166', y = 1230) {
  roundRect(ctx, 74, y, 932, 220, 28, 'rgba(13, 23, 34, 0.88)', accent, 3);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 28px "DejaVu Sans", sans-serif';
  ctx.fillText(label, W / 2, y + 54);
  ctx.fillStyle = accent;
  ctx.font = '900 74px "DejaVu Sans", sans-serif';
  ctx.fillText(bigValue, W / 2, y + 138);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 29px "DejaVu Sans", sans-serif';
  ctx.fillText(subNote, W / 2, y + 190);
}

function clearScene(scene) {
  while (scene.children.length > 0) {
    const o = scene.children[0];
    scene.remove(o);
    if (o.geometry) o.geometry.dispose();
  }
}

function addStandardLights(scene, rimColor = 0x5ff2e0) {
  const amb = new THREE.AmbientLight(0xdbeafe, 0.75);
  const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
  key.position.set(4, 6, 5);
  const rim = new THREE.DirectionalLight(rimColor, 1.5);
  rim.position.set(-4, 3, -3);
  scene.add(amb, key, rim);
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 200);

window.renderShotFrame = function(shotId, frame, totalFrames, seed) {
  clearScene(scene);
  ctx.clearRect(0, 0, W, H);
  const u = totalFrames > 1 ? frame / (totalFrames - 1) : 0;
  const eu = easeInOut(u);
  const sp = springEval(frame, FPS);
  const rng = mulberry32(seed);

  if (shotId === 'S008' || shotId === 'S009') {
    // Dual 3D Clocks: Earth 24h00m vs Mars Sol 24h37m (+61h bonus over 100 sols)
    scene.background = new THREE.Color(0x0f1a24);
    addStandardLights(scene, 0xf28c38);
    camera.position.set(0, 0.1, shotId === 'S008' ? 6.8 - 0.5 * eu : 6.1 - 0.4 * eu);
    camera.lookAt(0, -0.1, 0);

    const makeClock = (yPos, rimHex, speedMul) => {
      const grp = new THREE.Group();
      grp.position.set(0, yPos, 0);
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.10, 20, 64),
        new THREE.MeshStandardMaterial({ color: rimHex, roughness: 0.35, metalness: 0.35 }));
      const face = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.10, 48),
        new THREE.MeshStandardMaterial({ color: 0x162432, roughness: 0.5 }));
      face.rotation.x = Math.PI / 2;
      grp.add(bezel, face);
      for (let k = 0; k < 12; k++) {
        const tk = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.04),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: rimHex, emissiveIntensity: 0.35 }));
        const a = (k / 12) * Math.PI * 2;
        tk.position.set(Math.sin(a) * 0.80, Math.cos(a) * 0.80, 0.07);
        tk.rotation.z = -a;
        grp.add(tk);
      }
      const ang = (u * Math.PI * 4 + (shotId === 'S009' ? Math.PI * 4 : 0)) * speedMul;
      const handPivot = new THREE.Group();
      handPivot.position.z = 0.09;
      handPivot.rotation.z = -ang;
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.04),
        new THREE.MeshStandardMaterial({ color: rimHex, emissive: rimHex, emissiveIntensity: 0.6 }));
      hand.position.y = 0.30;
      handPivot.add(hand);
      grp.add(handPivot);
      scene.add(grp);
    };
    makeClock(1.15, 0x38bdf8, 1.0);
    makeClock(-1.05, 0xf28c38, 24.0 / 24.6167);
    renderer.render(scene, camera);

    drawTopHeader('FAKTA WAKTU MARS · ESA', '1 Sol Mars = 24 Jam 37 Menit', 'Lebih panjang 37 menit dibanding hari Bumi', '#5FF2E0');
    ctx.textAlign = 'center';
    ctx.font = '800 32px "DejaVu Sans", sans-serif';
    ctx.fillStyle = '#38BDF8'; ctx.fillText('BUMI · 24 JAM 00 MENIT', W / 2, 420);
    ctx.fillStyle = '#F28C38'; ctx.fillText('MARS (1 SOL) · 24 JAM 37 MENIT', W / 2, 1185);
    const sols = shotId === 'S008' ? Math.round(1 + 29 * eu) : Math.round(30 + 70 * eu);
    const bonusH = (sols * (37.37 / 60)).toFixed(1);
    drawBottomMetricCard(`AKUMULASI HARI KE-${sols} (SOL)`, `+${bonusH} JAM BONUS`, '100 Sol = lebih dari 61 jam ekstra!', '#FFD166', 1245);

  } else if (shotId === 'S012' || shotId === 'S013') {
    // Sectional Mars Atmosphere: 95% CO2, 6.36 mbar (<1% Earth), -65 C
    scene.background = new THREE.Color(shotId === 'S012' ? 0x1a1418 : 0x0d1b2a);
    addStandardLights(scene, shotId === 'S012' ? 0xf28c38 : 0x67e8f9);
    camera.position.set(0.35 - 0.3 * eu, 0.25, 6.4 - 0.45 * eu);
    camera.lookAt(0, 0, 0);

    // Mars ground slice + translucent atmospheric column
    const crust = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xb5552b, roughness: 0.85 }));
    crust.position.y = -1.55;
    const atmo = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.7, 1.75),
      new THREE.MeshPhysicalMaterial({ color: shotId === 'S012' ? 0xd97757 : 0x38bdf8, transparent: true, opacity: 0.20, roughness: 0.2 }));
    atmo.position.y = 0.1;
    scene.add(crust, atmo);

    // Sparse CO2 molecule triads (O=C=O) + frost crystals in S013
    for (let i = 0; i < 26; i++) {
      const x = (rng() - 0.5) * 2.1;
      const y = -1.0 + ((rng() * 2.3 + u * 0.45) % 2.3);
      const z = (rng() - 0.5) * 1.3;
      const mol = new THREE.Group();
      mol.position.set(x, y, z);
      mol.rotation.set(u * 2 + i, i * 0.7, 0);
      if (shotId === 'S012') {
        const cAtom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 10), new THREE.MeshStandardMaterial({ color: 0x475569 }));
        const o1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.3 }));
        const o2 = o1.clone();
        o1.position.x = -0.11; o2.position.x = 0.11;
        mol.add(cAtom, o1, o2);
      } else {
        const ice = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0),
          new THREE.MeshStandardMaterial({ color: 0xa5f3fc, emissive: 0x38bdf8, emissiveIntensity: 0.45, roughness: 0.15 }));
        mol.add(ice);
      }
      scene.add(mol);
    }
    renderer.render(scene, camera);

    if (shotId === 'S012') {
      drawTopHeader('ATMOSFER MARS · NASA NSSDC', '95% Karbon Dioksida (CO₂)', 'Tekanan permukaan 6,36 mbar (< 1% Bumi)', '#F28C38');
      drawBottomMetricCard('BAROMETER PERMUKAAN MARS', '0,6% Tekanan Bumi', 'Tanpa pakaian tekan, manusia tak bisa bernapas', '#5FF2E0', 1245);
    } else {
      const tempVal = Math.round(-15 - 50 * eu);
      drawTopHeader('SUHU EKSTREM · NASA', 'Dingin Beku Rata-Rata −65 °C', 'Panas matahari tak tertahan atmosfer tipis', '#67E8F9');
      drawBottomMetricCard('TERMOMETER RATA-RATA PLANET', `${tempVal} °C  (−85 °F)`, 'Lebih dingin dari musim dingin Antarktika', '#67E8F9', 1245);
    }

  } else if (shotId === 'S016' || shotId === 'S017') {
    // Cosmic Rays piercing thin Mars atmosphere onto habitat roof (0.64 mSv/day Curiosity RAD)
    scene.background = new THREE.Color(0x090d16);
    addStandardLights(scene, 0xf472b6);
    camera.position.set(0, shotId === 'S016' ? 0.5 : -0.35, shotId === 'S016' ? 6.6 : 4.9 - 0.35 * eu);
    camera.lookAt(0, shotId === 'S016' ? -0.1 : -0.9, 0);

    const ground = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.4, 48),
      new THREE.MeshStandardMaterial({ color: 0x9c4221, roughness: 0.9 }));
    ground.position.y = -1.75;
    const shieldShell = new THREE.Mesh(new THREE.SphereGeometry(2.8, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshPhysicalMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.13, wireframe: false }));
    shieldShell.position.y = -1.7;
    const hab = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.9, 12, 24),
      new THREE.MeshStandardMaterial({ color: 0xe8e2d6, roughness: 0.5 }));
    hab.rotation.z = Math.PI / 2;
    hab.position.set(0, -1.35, 0);
    scene.add(ground, shieldShell, hab);

    for (let i = 0; i < 22; i++) {
      const x0 = (rng() - 0.5) * 2.6;
      const z0 = (rng() - 0.5) * 1.2;
      const prog = (rng() + u * 1.4) % 1.0;
      const y = 2.2 - prog * 3.5;
      const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.005, 0.65, 8),
        new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf43f5e, emissiveIntensity: 2.2 }));
      ray.position.set(x0 * (1 - 0.35 * prog), y, z0);
      ray.rotation.z = x0 * 0.12;
      scene.add(ray);
    }
    renderer.render(scene, camera);

    drawTopHeader('RADIASI ANTARIKSA · CURIOSITY RAD', 'Tanpa Perisai Magnet Kuat', 'Sinar kosmik menembus atmosfer tipis Mars', '#F472B6');
    drawBottomMetricCard('DOSIS HARIAN PERMUKAAN MARS', '±0,64 mSv / Hari', 'Data instrumen RAD Curiosity (Hassler dkk., Science)', '#FFD166', 1245);

  } else if (shotId === 'S018' || shotId === 'S019') {
    // Remotion Motion-Graphics HUD: Dosimeter rolling 0.64 -> 64.0 mSv across 100 Days

    const dayStart = shotId === 'S018' ? 1 : 51;
    const dayEnd = shotId === 'S018' ? 50 : 100;
    const day = Math.round(dayStart + (dayEnd - dayStart) * eu);
    const dose = (day * 0.64).toFixed(2);
    const frac = day / 100.0;

    drawTopHeader('MONITOR DOSIMETER · 100 HARI', 'Akumulasi Dosis Radiasi Raka', '0,64 mSv × jumlah hari di permukaan Mars', '#FFD166');

    // Circular gauge center
    const cx = W / 2, cy = 835, rad = 250;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, Math.PI * 0.75, Math.PI * 2.25);
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 36; ctx.lineCap = 'round'; ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, rad, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * frac));
    ctx.strokeStyle = day > 75 ? '#FB7185' : '#FFD166'; ctx.lineWidth = 36; ctx.lineCap = 'round'; ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#5FF2E0'; ctx.font = '800 34px "DejaVu Sans", sans-serif';
    ctx.fillText(`KALENDER MISI · HARI KE-${String(day).padStart(3, '0')}`, cx, cy - 315);
    ctx.fillStyle = '#F8FAFC'; ctx.font = '900 104px "DejaVu Sans", sans-serif';
    ctx.fillText(`${dose}`, cx, cy + 24);
    ctx.fillStyle = '#FFD166'; ctx.font = '800 38px "DejaVu Sans", sans-serif';
    ctx.fillText('milisievert (mSv)', cx, cy + 88);

    drawBottomMetricCard('TOTAL 100 HARI DI PERMUKAAN', '≈ 64 milisievert', 'Setara puluhan foto rontgen dada berturut-turut', '#FB7185', 1245);

  } else if (shotId === 'S020' || shotId === 'S021') {
    // 3D Translucent Astronaut Femur Bone Density Loss (-1% to -1.5% / month)
    scene.background = new THREE.Color(0x0d1822);
    addStandardLights(scene, 0x5ff2e0);
    camera.position.set(0, 0.1, shotId === 'S020' ? 6.0 - 0.4 * eu : 5.2 - 0.3 * eu);
    camera.lookAt(0, 0, 0);

    const boneGrp = new THREE.Group();
    boneGrp.rotation.y = u * Math.PI * 0.9 + (shotId === 'S021' ? 1.4 : 0.2);
    boneGrp.rotation.z = 0.18;
    const boneMat = new THREE.MeshPhysicalMaterial({ color: 0xf1efe7, transparent: true, opacity: 0.36, roughness: 0.25 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 2.3, 28), boneMat);
    boneGrp.add(shaft);
    for (const [dx, dy, r] of [[-0.28, 1.22, 0.36], [0.22, 1.10, 0.28], [-0.24, -1.18, 0.34], [0.24, -1.18, 0.34]]) {
      const kn = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), boneMat);
      kn.position.set(dx, dy, 0);
      boneGrp.add(kn);
    }
    const lossThreshold = shotId === 'S020' ? 0.25 * eu : 0.25 + 0.45 * eu;
    for (let i = 0; i < 65; i++) {
      const py = (rng() - 0.5) * 2.1;
      const px = (rng() - 0.5) * 0.36;
      const pz = (rng() - 0.5) * 0.36;
      const dimmed = (i / 65) < lossThreshold;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(dimmed ? 0.032 : 0.052, 10, 8),
        new THREE.MeshStandardMaterial({
          color: dimmed ? 0xf59e0b : 0x5ff2e0,
          emissive: dimmed ? 0x78350f : 0x5ff2e0,
          emissiveIntensity: dimmed ? 0.2 : 1.4,
        }));
      dot.position.set(px, py, pz);
      boneGrp.add(dot);
    }
    scene.add(boneGrp);
    renderer.render(scene, camera);

    drawTopHeader('KEPADATAN TULANG · NASA HRS', 'Tulang Menipis Tanpa Beban', '1% s/d 1,5% massa tulang hilang per bulan di antariksa', '#5FF2E0');
    drawBottomMetricCard('MITIGASI DI HABITAT MARS', 'Olahraga Beban Wajib!', 'Efek gravitasi 0,38g jangka panjang belum pernah diukur', '#FFD166', 1245);

  } else if (shotId === 'S026' || shotId === 'S027') {
    // Macro 3D Mars Regolith Soil Grains & Reactive Perchlorate (ClO4-)
    scene.background = new THREE.Color(0x1c100d);
    addStandardLights(scene, 0xffd166);
    camera.position.set(0, 0, shotId === 'S026' ? 6.2 - 0.8 * eu : 5.1 - 0.5 * eu);
    camera.lookAt(0, 0, 0);

    for (let i = 0; i < 36; i++) {
      const gx = (rng() - 0.5) * 2.8;
      const gy = (rng() - 0.5) * 2.6;
      const gz = (rng() - 0.5) * 1.4;
      const isPerchlorate = (i % 4 === 0);
      const highlight = shotId === 'S027' && isPerchlorate;
      const pulse = highlight ? 0.6 + 0.6 * Math.sin(u * Math.PI * 6 + i) : 0.0;
      const gr = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.16 + rng() * 0.10, 0),
        new THREE.MeshStandardMaterial({
          color: highlight ? 0xfacc15 : 0xb54e28,
          emissive: highlight ? 0xf59e0b : 0x000000,
          emissiveIntensity: pulse * 1.8,
          roughness: 0.75,
        })
      );
      gr.position.set(gx, gy, gz);
      gr.rotation.set(u * 0.8 + i, u * 0.6 - i, 0);
      scene.add(gr);
    }
    renderer.render(scene, camera);

    drawTopHeader('KIMIA TANAH MARS · NASA PHOENIX', 'Senyawa Perklorat (ClO₄⁻)', 'Ditemukan wahana pendarat Phoenix di regolith Mars', '#FFD166');
    drawBottomMetricCard('STATUS PERTANIAN LANGSUNG', 'Reaktif — Perlu Dicuci/Diolah', 'Tanah mentah Mars belum siap langsung ditanami kentang', '#FB7185', 1245);

  } else if (shotId === 'S028' || shotId === 'S029') {
    // MOXIE Cutaway: CO2 intake -> 122g O2 bubbles (10 hours small dog breathing)
    scene.background = new THREE.Color(0x0d1924);
    addStandardLights(scene, 0x38bdf8);
    camera.position.set(0, 0.15, shotId === 'S028' ? 6.4 - 0.4 * eu : 5.8 - 0.3 * eu);
    camera.lookAt(0, 0, 0);

    const cellBox = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.35, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.32, metalness: 0.45 }));
    const windowCut = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.95, 1.14),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0xf59e0b, emissiveIntensity: 0.35 }));
    scene.add(cellBox, windowCut);

    for (let i = 0; i < 18; i++) {
      const p = (i / 18 + u * 1.2) % 1.0;
      if (p < 0.48) {
        // Incoming CO2 (red-orange) from left
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.6 }));
        m.position.set(-2.1 + p * 3.2, (rng() - 0.5) * 0.7, 0.65);
        scene.add(m);
      } else {
        // Outgoing pure O2 bubbles (glowing cyan) rising right
        const q = (p - 0.48) / 0.52;
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x5ff2e0, emissiveIntensity: 1.4 }));
        m.position.set(0.55 + q * 1.5, -0.2 + q * 1.1 + (rng() - 0.5) * 0.4, 0.65);
        scene.add(m);
      }
    }
    renderer.render(scene, camera);

    const grams = shotId === 'S028' ? Math.round(25 + 70 * eu) : Math.round(95 + 27 * eu);
    drawTopHeader('EKSPERIMEN MOXIE · NASA JPL', 'Elektrolisis CO₂ → Oksigen (O₂)', 'Memecah udara Mars menjadi oksigen murni yang bisa dihirup', '#38BDF8');
    drawBottomMetricCard('TOTAL PRODUKSI UJI MOXIE', `${grams} Gram Oksigen`, '122 g O₂ ≈ napas anjing kecil selama 10 jam', '#5FF2E0', 1245);

  } else if (shotId === 'S034' || shotId === 'S035') {
    // 3D Heliocentric Earth-Mars Orbit Signal Delay (3-22 min one-way, ~45 min round-trip)
    scene.background = new THREE.Color(0x070d17);
    addStandardLights(scene, 0x38bdf8);
    camera.position.set(0, -3.6, 5.2 - 0.35 * eu);
    camera.lookAt(0, 0.1, 0);

    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfbbf24, emissiveIntensity: 2.0 }));
    const orbE = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.015, 12, 64),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 0.5 }));
    const orbM = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.015, 12, 80),
      new THREE.MeshStandardMaterial({ color: 0xf28c38, emissive: 0xf28c38, emissiveIntensity: 0.5 }));
    scene.add(sun, orbE, orbM);

    const posE = new THREE.Vector3(-0.92, -0.50, 0.0);
    const posM = new THREE.Vector3(1.18, 1.25, 0.0);
    const earth = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x1d4ed8, emissiveIntensity: 0.4 }));
    earth.position.copy(posE);
    const mars = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0xe05a2b, emissive: 0x9c4221, emissiveIntensity: 0.4 }));
    mars.position.copy(posM);
    scene.add(earth, mars);

    const sigPos = new THREE.Vector3().lerpVectors(
      shotId === 'S034' ? posM : posE,
      shotId === 'S034' ? posE : posM,
      eu
    );
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0x5ff2e0, emissive: 0x5ff2e0, emissiveIntensity: 2.6 }));
    pulse.position.copy(sigPos);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18 + 0.14 * ((u * 4) % 1), 0.015, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffd166, emissiveIntensity: 1.8 }));
    ring.position.copy(sigPos);
    scene.add(pulse, ring);
    renderer.render(scene, camera);

    const mins = shotId === 'S034' ? Math.round(3 + 19 * eu) : Math.round(22 + 22 * eu);
    drawTopHeader('JEDA KOMUNIKASI · CAHAYA RADIO', 'Jarak Bumi ↔ Mars Berubah-ubah', 'Sinyal cahaya butuh 3 s/d 22 menit sekali jalan', '#5FF2E0');
    drawBottomMetricCard(
      shotId === 'S034' ? 'PESAN TERKIRIM (MARS → BUMI)' : 'MENUNGGU BALASAN (PULANG-PERGI)',
      `${mins} Menit`,
      'Tak bisa telepon langsung — percakapan butuh kesabaran', '#FFD166', 1245
    );

  } else if (shotId === 'S036' || shotId === 'S037') {
    // Remotion Motion-Graphics HUD: Day 99->100 Flip & 100 vs 378 Days CHAPEA Timeline

    drawTopHeader('MISI ANALOG CHAPEA · NASA (2024)', '100 Hari Baru Permulaan!', '4 relawan NASA tinggal 378 hari di habitat tiruan Mars', '#5FF2E0');

    if (shotId === 'S036') {
      const shownDay = u < 0.38 ? 99 : 100;
      const cardScale = u < 0.38 ? 1.0 : 0.92 + 0.08 * springEval((u - 0.38) * totalFrames, FPS);
      ctx.save();
      ctx.translate(W / 2, 790);
      ctx.scale(cardScale, cardScale);
      roundRect(ctx, -310, -210, 620, 420, 36, '#152536', shownDay === 100 ? '#5FF2E0' : '#64748B', 6);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#94A3B8'; ctx.font = '800 36px "DejaVu Sans", sans-serif';
      ctx.fillText('PENGHITUNG HARI HABITAT', 0, -115);
      ctx.fillStyle = shownDay === 100 ? '#5FF2E0' : '#F8FAFC';
      ctx.font = '900 180px "DejaVu Sans", sans-serif';
      ctx.fillText(String(shownDay), 0, 75);
      ctx.fillStyle = '#FFD166'; ctx.font = '800 36px "DejaVu Sans", sans-serif';
      ctx.fillText('SOL MARS SELESAI', 0, 155);
      ctx.restore();
      drawBottomMetricCard('PENCAPAIAN RAKA & PIKO', 'HARI KE-100 TERCAPAI!', 'Tapi seberapa panjang rekor simulasi sesungguhnya?', '#5FF2E0', 1245);
    } else {
      // Bar comparison 100 days vs 378 days CHAPEA
      const bx = 96, bw = 888;
      roundRect(ctx, 74, 540, 932, 560, 30, 'rgba(15, 27, 40, 0.92)', '#334155', 3);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#F28C38'; ctx.font = '800 34px "DejaVu Sans", sans-serif';
      ctx.fillText('MISI RAKA SAAT INI · 100 HARI (26%)', bx, 635);
      roundRect(ctx, bx, 660, bw, 68, 18, '#1E293B', null);
      roundRect(ctx, bx, 660, Math.max(40, bw * (100 / 378) * clamp(sp, 0, 1.05)), 68, 18, '#F28C38', null);

      ctx.fillStyle = '#5FF2E0'; ctx.font = '800 34px "DejaVu Sans", sans-serif';
      ctx.fillText('MISI CHAPEA-1 NASA · 378 HARI PENUH!', bx, 845);
      roundRect(ctx, bx, 870, bw, 68, 18, '#1E293B', null);
      roundRect(ctx, bx, 870, Math.max(40, bw * eu), 68, 18, '#2BB3A3', null);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFD166'; ctx.font = '900 46px "DejaVu Sans", sans-serif';
      ctx.fillText('100 HARI? BARU PEMANASAN!', W / 2, 1035);
      drawBottomMetricCard('MISI CHAPEA-1 SELESAI 6 JULI 2024', '378 Hari Terkunci', 'Meneliti gizi, olahraga, kebun, & psikologi kru Mars', '#FFD166', 1245);
    }
  }

  const isPureRemotion = (shotId === 'S018' || shotId === 'S019' || shotId === 'S036' || shotId === 'S037');
  if (isPureRemotion) {
    outCtx.fillStyle = (shotId === 'S018' || shotId === 'S019') ? '#0b131e' : '#0c1620';
    outCtx.fillRect(0, 0, W, H);
  } else {
    outCtx.drawImage(glCanvas, 0, 0, W, H);
  }
  outCtx.drawImage(hudCanvas, 0, 0);
  return outCanvas.toDataURL('image/jpeg', 0.93);
};
window.__READY = true;
</script>
</body>
</html>
"""


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work-dir", required=True)
    args = ap.parse_args()

    repo_dir = Path.cwd()
    work_dir = Path(args.work_dir)
    shots_dir = work_dir / "shots"
    shots_dir.mkdir(parents=True, exist_ok=True)

    html_path = work_dir / "_web_renderer.html"
    html_path.write_text(HTML_TEMPLATE, encoding="utf-8")

    class DualHandler(http.server.SimpleHTTPRequestHandler):
        def translate_path(self, path_str: str) -> str:
            if path_str.startswith("/_web_renderer.html"):
                return str(html_path)
            return super().translate_path(path_str)

        def log_message(self, format: str, *a) -> None:
            pass

    handler = functools.partial(DualHandler, directory=str(repo_dir))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    srv_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    srv_thread.start()

    sb = json.loads((repo_dir / "projects/mars_100_hari/package/storyboard.json").read_text(encoding="utf-8"))
    web_shots = [s for s in sb["shots"] if s["primary_engine"] in ("threejs", "remotion")]

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/usr/bin/google-chrome",
            headless=True,
            args=[
                "--use-gl=angle",
                "--use-angle=swiftshader",
                "--enable-webgl",
                "--ignore-gpu-blocklist",
                "--no-sandbox",
                "--disable-dev-shm-usage",
            ],
        )
        page = browser.new_page(viewport={"width": 1080, "height": 1920, "device_scale_factor": 1})
        page.goto(f"http://127.0.0.1:{port}/_web_renderer.html")
        page.wait_for_function("window.__READY === true")

        for s in web_shots:
            sid = s["shot_id"]
            ts = s["transition_spec"]
            rf = s["duration_frames"] + ts["render_handle_frames_head"] + ts["render_handle_frames_tail"]
            out_mp4 = shots_dir / f"{sid}.mp4"

            # Keep valid already-encoded S008/S009 clips
            if out_mp4.is_file() and out_mp4.stat().st_size > 20000:
                chk = subprocess.run(
                    ["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0",
                     "-show_entries", "stream=nb_read_frames", "-of", "default=nw=1:nk=1", str(out_mp4)],
                    capture_output=True, text=True,
                )
                if chk.returncode == 0 and chk.stdout.strip() == str(rf):
                    print(f"WEB_SHOT_CACHED {sid} frames={rf}", flush=True)
                    continue
            if out_mp4.is_file():
                out_mp4.unlink()

            seed = 202600 + int(sid[1:])
            step = 1 if s["primary_engine"] == "remotion" else 2
            sampled = list(range(0, rf, step))
            if sampled[-1] != rf - 1:
                sampled.append(rf - 1)
            in_fps = len(sampled) / (rf / 30.0)

            ff = subprocess.Popen(
                [
                    "ffmpeg", "-y", "-nostdin", "-v", "error",
                    "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", f"{in_fps:.6f}", "-i", "-",
                    "-vf", "fps=30,format=yuv420p",
                    "-frames:v", str(rf),
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "16",
                    str(out_mp4),
                ],
                stdin=subprocess.PIPE,
            )
            assert ff.stdin is not None
            for fr in sampled:
                data_url = page.evaluate(f"window.renderShotFrame('{sid}', {fr}, {rf}, {seed})")
                jpg_bytes = base64.b64decode(data_url.split(",", 1)[1])
                ff.stdin.write(jpg_bytes)
            ff.stdin.close()
            rc = ff.wait()
            if rc != 0:
                raise RuntimeError(f"FFmpeg failed encoding {sid}")
            print(f"ENCODED_WEB_SHOT {sid} ({s['primary_engine']}) frames={rf}", flush=True)

        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
