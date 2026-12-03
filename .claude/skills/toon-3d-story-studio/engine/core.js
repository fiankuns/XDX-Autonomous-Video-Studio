const canvas = document.getElementById('gl');
const wrap = document.getElementById('stage-wrap');
const controlsEl = document.getElementById('controls');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#201c1a');

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

const camera = new THREE.PerspectiveCamera(52, 9/16, 0.1, 80);
camera.position.set(0, 1.65, 5.15);

const orbit = new OrbitControls(camera, canvas);
orbit.enableDamping = true;
orbit.enabled = false;

let rtWidth = 540, rtHeight = 960;
const depthTexture = new THREE.DepthTexture(rtWidth, rtHeight);
depthTexture.type = THREE.UnsignedIntType;

const colorRT = new THREE.WebGLRenderTarget(rtWidth, rtHeight, {
  minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
  format: THREE.RGBAFormat, depthTexture, depthBuffer: true
});
const normalRT = new THREE.WebGLRenderTarget(rtWidth, rtHeight, {
  minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
  format: THREE.RGBAFormat
});
const normalOverrideMat = new THREE.MeshNormalMaterial();

const SKIP_NORMAL_MESHES = [];
function markSkipNormal(mesh) { SKIP_NORMAL_MESHES.push(mesh); return mesh; }
function withPos(obj, x, y, z) { obj.position.set(x, y, z); return obj; }

const texContactShadow = (() => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 8, 64, 64, 60);
  gr.addColorStop(0, 'rgba(15,10,8,0.52)');
  gr.addColorStop(0.65, 'rgba(15,10,8,0.22)');
  gr.addColorStop(1, 'rgba(15,10,8,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
function addContactShadow(parent, x, y, z, rx, rz=rx) {
  const m = markSkipNormal(new THREE.Mesh(
    new THREE.PlaneGeometry(rx*2, rz*2),
    new THREE.MeshBasicMaterial({ map: texContactShadow, transparent: true, depthWrite: false })
  ));
  m.rotation.x = -Math.PI/2;
  m.position.set(x, y + 0.004, z);
  parent.add(m);
  return m;
}

const postScene = new THREE.Scene();
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

const sobelMat = new THREE.ShaderMaterial({
  uniforms: {
    tColor: { value: colorRT.texture },
    tNormal: { value: normalRT.texture },
    tDepth: { value: depthTexture },
    uRes: { value: new THREE.Vector2(rtWidth, rtHeight) },
    uNear: { value: camera.near },
    uFar: { value: camera.far },
    uLineEnabled: { value: 1.0 },
    uInkColor: { value: new THREE.Color('#130f0d') }
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
  fragmentShader: `
    uniform sampler2D tColor;
    uniform sampler2D tNormal;
    uniform sampler2D tDepth;
    uniform vec2 uRes;
    uniform float uNear;
    uniform float uFar;
    uniform float uLineEnabled;
    uniform vec3 uInkColor;
    varying vec2 vUv;

    float readDepth(vec2 coord) {
      float z = texture2D(tDepth, coord).x * 2.0 - 1.0;
      return (2.0 * uNear * uFar) / (uFar + uNear - z * (uFar - uNear));
    }
    void main() {
      vec4 col = texture2D(tColor, vUv);
      if (uLineEnabled < 0.5) { gl_FragColor = col; return; }
      vec2 px = 1.7 / uRes;

      float dC = readDepth(vUv);
      float dL = readDepth(vUv - vec2(px.x, 0.0));
      float dR = readDepth(vUv + vec2(px.x, 0.0));
      float dU = readDepth(vUv + vec2(0.0, px.y));
      float dD = readDepth(vUv - vec2(0.0, px.y));

      float depthDiff = (abs(dL - dR) + abs(dU - dD)) / max(dC * 0.14, 0.18);
      float depthEdge = smoothstep(0.34, 0.70, depthDiff);

      vec3 nL = texture2D(tNormal, vUv - vec2(px.x, 0.0)).rgb;
      vec3 nR = texture2D(tNormal, vUv + vec2(px.x, 0.0)).rgb;
      vec3 nU = texture2D(tNormal, vUv + vec2(0.0, px.y)).rgb;
      vec3 nD = texture2D(tNormal, vUv - vec2(0.0, px.y)).rgb;

      float normalDiff = length(nL - nR) + length(nU - nD);
      float normalEdge = smoothstep(0.70, 1.12, normalDiff);

      float distFade = 1.0 - smoothstep(13.0, 28.0, dC);
      float edge = clamp(max(depthEdge, normalEdge * 0.82) * distFade, 0.0, 1.0);

      vec2 vc = vUv - 0.5;
      float vig = 1.0 - dot(vc, vc) * 0.22;
      vec3 finalCol = mix(col.rgb * vig, uInkColor, edge * 0.86);
      gl_FragColor = vec4(finalCol, 1.0);
    }
  `
});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), sobelMat));

// ============================================================
// 3. PROCEDURAL HIGH-DETAIL 2D TEXTURES
// ============================================================
function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
  }
  t.anisotropy = 4;
  return t;
}

const texFloorTile = makeCanvasTex(512, 512, (g, w, h) => {
  const step = 128;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      g.fillStyle = ((x/step + y/step) % 2 === 0) ? '#7a6c60' : '#6e6054';
      g.fillRect(x, y, step, step);
    }
  }
  g.strokeStyle = '#4a3f37'; g.lineWidth = 4;
  for (let i = 0; i <= w; i += step) {
    g.beginPath(); g.moveTo(i,0); g.lineTo(i,h); g.stroke();
    g.beginPath(); g.moveTo(0,i); g.lineTo(w,i); g.stroke();
  }
}, 4, 4);

const texKitchenTiles = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#e7ecef'; g.fillRect(0, 0, w, h);
  const step = 64;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const shade = 228 + ((x*7 + y*13) % 14);
      g.fillStyle = `rgb(${shade},${shade+3},${shade+5})`;
      g.fillRect(x+2, y+2, step-4, step-4);
    }
  }
  g.strokeStyle = '#6b727a'; g.lineWidth = 3;
  for (let i = 0; i <= w; i += step) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke();
  }
}, 3, 2);

const texMintWall = makeCanvasTex(512, 512, (g, w, h) => {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#789e98'); grad.addColorStop(1, '#8fb2ac');
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.16)';
  const clouds = [[90,110,42],[280,80,50],[430,150,36],[170,290,48],[380,340,44],[70,420,38]];
  for (const [cx, cy, r] of clouds) {
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI*2); g.arc(cx+r*0.7, cy+6, r*0.75, 0, Math.PI*2); g.arc(cx-r*0.7, cy+8, r*0.7, 0, Math.PI*2); g.fill();
  }
}, 2, 1);

const texWoodPlank = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#8b5a34'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) {
    g.fillStyle = y % 16 === 0 ? 'rgba(55,28,12,0.12)' : 'rgba(255,210,160,0.06)';
    g.fillRect(0, y, w, 4);
  }
  g.strokeStyle = '#3d2210'; g.lineWidth = 4;
  for (let y = 128; y < h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
});

const texPainting = makeCanvasTex(256, 192, (g, w, h) => {
  g.fillStyle = '#f3d8a8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d9483b'; g.beginPath(); g.arc(170, 52, 22, 0, Math.PI*2); g.fill();
  g.fillStyle = '#8c7258'; g.beginPath(); g.moveTo(0,192); g.lineTo(75,78); g.lineTo(155,192); g.fill();
  g.fillStyle = '#5c4a3a'; g.beginPath(); g.moveTo(95,192); g.lineTo(185,90); g.lineTo(256,192); g.fill();
});

// Dynamic Flipping Wall Calendar Texture (OXNEET "bertahun-tahun" gag!)
function makeCalendarTex(yearStr, monthStr) {
  return makeCanvasTex(256, 320, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c81e1e'; g.fillRect(0, 0, w, 118);
    g.fillStyle = '#fde047'; g.font = 'bold 19px sans-serif'; g.textAlign = 'center';
    g.fillText('TOKO EMAS SINAR JAYA', w/2, 32);
    g.fillStyle = '#ffffff'; g.font = '900 56px sans-serif'; g.fillText(yearStr, w/2, 86);
    g.fillStyle = '#fecaca'; g.font = 'bold 18px sans-serif'; g.fillText(monthStr, w/2, 110);
    g.font = 'bold 22px sans-serif';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        g.fillStyle = c === 0 ? '#dc2626' : '#18181b';
        g.fillText(String(r*5 + c + 1), 32 + c*48, 162 + r*38);
      }
    }
    g.strokeStyle = '#14100d'; g.lineWidth = 8; g.strokeRect(4, 4, w-8, h-8);
  });
}
const CAL_PAGES = [
  makeCalendarTex('2026', 'DESEMBER'),
  makeCalendarTex('2018', 'AGUSTUS'),
  makeCalendarTex('2008', 'MEI'),
  makeCalendarTex('1995', 'JANUARI')
];

// Circular X-Ray Frozen Belly Badge (appears right on Anak's belly during "lemak di perut bakal membeku"!)
const texXrayFrozen = makeCanvasTex(512, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  // Glowing blue X-ray circle
  const gr = g.createRadialGradient(256, 256, 40, 256, 256, 235);
  gr.addColorStop(0, '#0c4a6e'); gr.addColorStop(0.85, '#075985'); gr.addColorStop(1, '#38bdf8');
  g.fillStyle = gr;
  g.beginPath(); g.arc(256, 256, 230, 0, Math.PI*2); g.fill();
  g.strokeStyle = '#140f0c'; g.lineWidth = 18; g.stroke();
  g.strokeStyle = '#bae6fd'; g.lineWidth = 8;
  g.beginPath(); g.arc(256, 256, 214, 0, Math.PI*2); g.stroke();

  // Cartoon stomach outline inside X-ray
  g.fillStyle = '#0369a1'; g.strokeStyle = '#7dd3fc'; g.lineWidth = 8;
  g.beginPath(); g.ellipse(256, 275, 130, 105, -0.2, 0, Math.PI*2); g.fill(); g.stroke();

  // Jagged frozen ice crystal block trapping yellow fat blobs!
  g.fillStyle = 'rgba(186,230,253,0.75)'; g.strokeStyle = '#e0f2fe'; g.lineWidth = 7;
  g.beginPath();
  g.moveTo(155, 225); g.lineTo(220, 175); g.lineTo(310, 185); g.lineTo(360, 255);
  g.lineTo(335, 345); g.lineTo(210, 355); g.lineTo(145, 295); g.closePath();
  g.fill(); g.stroke();

  // Trapped yellow bakso fat droplets
  const drops = [[210,250,24],[285,245,28],[245,305,26],[310,300,20],[195,305,19]];
  for (const [x,y,r] of drops) {
    g.fillStyle = '#facc15'; g.strokeStyle = '#140f0c'; g.lineWidth = 6;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill(); g.stroke();
  }

  // Snowflake icons + "BEKU?!" label
  g.fillStyle = '#ffffff'; g.font = '900 54px sans-serif'; g.textAlign = 'center';
  g.strokeStyle = '#140f0c'; g.lineWidth = 10;
  g.strokeText('❄️ BEKU?!', 256, 138); g.fillText('❄️ BEKU?!', 256, 138);
});

const texLabWall = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#b9cfc2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#6f8779'; g.lineWidth = 3;
  for (let i = 0; i <= 512; i += 64) {
    g.beginPath(); g.moveTo(i,0); g.lineTo(i,512); g.stroke();
    g.beginPath(); g.moveTo(0,i); g.lineTo(512,i); g.stroke();
  }
}, 3, 2);

const texChalkboard = makeCanvasTex(1024, 640, (g, w, h) => {
  g.fillStyle = '#244035'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#e8f0e8'; g.fillStyle = '#f5faf5'; g.lineWidth = 5;
  g.font = 'bold 52px sans-serif'; g.fillText('FAKTA MEDIS: AIR ES', 50, 88);
  g.beginPath(); g.moveTo(45, 112); g.lineTo(640, 112); g.stroke();
  g.fillStyle = '#7dd3fc'; g.font = 'bold 80px sans-serif'; g.fillText('0 KKAL', 65, 240);
  g.fillStyle = '#e8f0e8'; g.font = 'bold 34px sans-serif';
  g.fillText('Air Es Tawar = H₂O', 65, 305);
  g.fillText('Mustahil Tambah Lemak!', 65, 355);
  g.strokeStyle = '#fde047'; g.lineWidth = 6;
  g.strokeRect(560, 160, 405, 340);
  g.beginPath(); g.moveTo(600, 450); g.quadraticCurveTo(720, 250, 925, 225); g.stroke();
  g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(600, 450, 14, 0, Math.PI*2); g.fill();
  g.fillStyle = '#fb923c'; g.beginPath(); g.arc(925, 225, 14, 0, Math.PI*2); g.fill();
  g.fillStyle = '#fde047'; g.font = 'bold 32px sans-serif';
  g.fillText('4°C', 585, 490); g.fillText('37°C (LAMBUNG)', 670, 205);
  g.fillStyle = '#86efac'; g.font = 'bold 42px sans-serif';
  g.fillText('LEMAK TETAP CAIR ✓', 65, 480);
});

const texStomachWall = makeCanvasTex(512, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#c85a53'); gr.addColorStop(0.5, '#d96b62'); gr.addColorStop(1, '#a8433d');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(95,24,20,0.34)'; g.lineWidth = 14;
  for (let y = 24; y < h; y += 56) {
    g.beginPath();
    for (let x = 0; x <= w; x += 32) {
      const yy = y + Math.sin(x * 0.04 + y) * 14;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
}, 2, 2);

const texShirtStripes = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f7f4ef'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d14338';
  for (let y = 20; y < h; y += 64) g.fillRect(0, y, w, 30);
  g.fillStyle = '#18120f'; g.fillRect(0, 0, w, 14);
});

const texIbuDaster = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#5e824c'; g.fillRect(0, 0, w, h);
  for (let y = 32; y < h; y += 72) {
    for (let x = 32; x < w; x += 72) {
      const ox = x + ((y/72)%2)*32;
      g.fillStyle = '#e5cf7b'; g.beginPath(); g.arc(ox, y, 8, 0, Math.PI*2); g.fill();
      g.fillStyle = '#f7f1d5';
      for (let a = 0; a < 5; a++) {
        const ang = a * Math.PI * 2 / 5;
        g.beginPath(); g.arc(ox + Math.cos(ang)*11, y + Math.sin(ang)*11, 5, 0, Math.PI*2); g.fill();
      }
    }
  }
  g.fillStyle = '#3d5730'; g.fillRect(0, 0, w, 24);
});

const texDokterCoat = makeCanvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f2f4f7'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c5dff0'; g.fillRect(w*0.36, 0, w*0.28, h);
  g.fillStyle = '#255c8a';
  g.beginPath(); g.moveTo(w*0.5, 16); g.lineTo(w*0.45, h*0.75); g.lineTo(w*0.5, h*0.86); g.lineTo(w*0.55, h*0.75); g.closePath(); g.fill();
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(w*0.36, 0); g.lineTo(w*0.36, h); g.moveTo(w*0.64, 0); g.lineTo(w*0.64, h); g.stroke();
  g.strokeRect(w*0.68, h*0.36, w*0.2, h*0.18);
  g.fillStyle = '#ef4444'; g.fillRect(w*0.72, h*0.30, 14, 34);
});

function makeLabelTex(bg, fg, title, sub='') {
  return makeCanvasTex(512, 256, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#14100d'; g.lineWidth = 14; g.strokeRect(7, 7, w-14, h-14);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 72px sans-serif'; g.fillText(title, w/2, sub ? h*0.42 : h*0.52);
    if (sub) { g.font = '800 38px sans-serif'; g.fillText(sub, w/2, h*0.76); }
  });
}

// ============================================================
// 4. 3D OXNEET CHARACTER RIG (WITH CHUBBY/GENDUT MORPH!)
// ============================================================
function createRoundedSquircleHead(w=0.68, h=0.56, d=0.52) {
  const geo = new THREE.SphereGeometry(1, 28, 22);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    pos.setXYZ(i,
      Math.sign(x) * Math.pow(Math.abs(x), 0.72) * (w * 0.5),
      Math.sign(y) * Math.pow(Math.abs(y), 0.74) * (h * 0.5),
      Math.sign(z) * Math.pow(Math.abs(z), 0.80) * (d * 0.5)
    );
  }
  geo.computeVertexNormals();
  return geo;
}

function createCurvedFaceGeo() {
  const geo = new THREE.PlaneGeometry(0.54, 0.44, 16, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const nx = x / 0.34, ny = y / 0.28;
    pos.setZ(i, 0.288 - (nx*nx * 0.055 + ny*ny * 0.045));
  }
  geo.computeVertexNormals();
  return geo;
}

const FACE_TYPES = ['deadpan', 'big_grin', 'shock', 'happy_arcs', 'skeptic', 'angry', 'rage'];
function makeFaceTextures() {
  const map = {};
  for (const mood of FACE_TYPES) {
    map[mood] = makeCanvasTex(512, 512, (g) => {
      g.clearRect(0, 0, 512, 512);
      g.lineCap = 'round'; g.lineJoin = 'round';
      const ink = '#140f0c';
      const lx = 186, rx = 326, ey = 232;

      if (mood === 'deadpan') {
        g.strokeStyle = ink; g.lineWidth = 11;
        for (const x of [lx, rx]) {
          g.fillStyle = '#fff'; g.beginPath(); g.arc(x, ey, 34, 0, Math.PI*2); g.fill(); g.stroke();
          g.fillStyle = ink; g.beginPath(); g.arc(x, ey+6, 10, 0, Math.PI*2); g.fill();
          g.fillStyle = '#f2c8a0'; g.fillRect(x-38, ey-38, 76, 36);
          g.beginPath(); g.moveTo(x-38, ey-2); g.lineTo(x+38, ey-2); g.stroke();
        }
        g.beginPath(); g.moveTo(222, 340); g.lineTo(290, 340); g.stroke();
      } else if (mood === 'big_grin') {
        g.strokeStyle = ink; g.lineWidth = 11;
        for (const x of [lx, rx]) {
          g.fillStyle = '#fff'; g.beginPath(); g.arc(x, ey-4, 38, 0, Math.PI*2); g.fill(); g.stroke();
          g.fillStyle = ink; g.beginPath(); g.arc(x, ey-4, 13, 0, Math.PI*2); g.fill();
          g.fillStyle = '#fff'; g.beginPath(); g.arc(x+5, ey-9, 4, 0, Math.PI*2); g.fill();
        }
        g.beginPath(); g.moveTo(lx-28, ey-54); g.lineTo(lx+24, ey-58);
        g.moveTo(rx-24, ey-58); g.lineTo(rx+28, ey-54); g.stroke();
        g.fillStyle = '#fff';
        g.beginPath(); g.ellipse(256, 338, 72, 38, 0, 0, Math.PI*2); g.fill(); g.stroke();
        g.lineWidth = 6;
        g.beginPath(); g.moveTo(186, 338); g.lineTo(326, 338); g.stroke();
        for (const tx of [215, 242, 270, 297]) { g.beginPath(); g.moveTo(tx, 304); g.lineTo(tx, 372); g.stroke(); }
      } else if (mood === 'shock') {
        g.strokeStyle = ink; g.lineWidth = 11;
        for (const x of [lx, rx]) {
          g.fillStyle = '#fff'; g.beginPath(); g.arc(x, ey, 42, 0, Math.PI*2); g.fill(); g.stroke();
          g.fillStyle = ink; g.beginPath(); g.arc(x, ey, 9, 0, Math.PI*2); g.fill();
        }
        g.lineWidth = 10;
        g.beginPath();
        g.moveTo(200, 346);
        g.quadraticCurveTo(220, 326, 238, 346);
        g.quadraticCurveTo(256, 366, 274, 346);
        g.quadraticCurveTo(292, 326, 312, 346);
        g.stroke();
      } else if (mood === 'happy_arcs') {
        g.strokeStyle = ink; g.lineWidth = 13;
        for (const x of [lx, rx]) { g.beginPath(); g.arc(x, ey+14, 30, Math.PI*1.15, Math.PI*1.85); g.stroke(); }
        g.fillStyle = 'rgba(239,100,97,0.38)';
        g.beginPath(); g.ellipse(lx-28, ey+34, 24, 12, 0, 0, Math.PI*2); g.fill();
        g.beginPath(); g.ellipse(rx+28, ey+34, 24, 12, 0, 0, Math.PI*2); g.fill();
        g.fillStyle = '#a83232'; g.lineWidth = 10;
        g.beginPath(); g.arc(256, 318, 48, 0, Math.PI); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#ef7b7b'; g.beginPath(); g.arc(256, 348, 24, Math.PI, 0); g.fill();
      } else if (mood === 'skeptic') {
        g.strokeStyle = ink; g.lineWidth = 11;
        for (const x of [lx, rx]) {
          g.fillStyle = '#fff'; g.beginPath(); g.arc(x, ey, 34, 0, Math.PI*2); g.fill(); g.stroke();
          g.fillStyle = ink; g.beginPath(); g.arc(x+8, ey, 11, 0, Math.PI*2); g.fill();
        }
        g.lineWidth = 12;
        g.beginPath(); g.moveTo(lx-32, ey-36); g.lineTo(lx+32, ey-44);
        g.moveTo(rx-32, ey-58); g.quadraticCurveTo(rx, ey-74, rx+32, ey-52); g.stroke();
        g.lineWidth = 10;
        g.beginPath(); g.moveTo(215, 344); g.quadraticCurveTo(265, 349, 298, 330); g.stroke();
      } else if (mood === 'angry' || mood === 'rage') {
        g.strokeStyle = ink; g.lineWidth = 11;
        for (const x of [lx, rx]) {
          g.fillStyle = '#fff'; g.beginPath(); g.arc(x, ey+4, 36, 0, Math.PI*2); g.fill(); g.stroke();
          g.fillStyle = ink; g.beginPath(); g.arc(x, ey+4, 12, 0, Math.PI*2); g.fill();
        }
        g.lineWidth = 13;
        g.beginPath(); g.moveTo(lx-38, ey-42); g.lineTo(lx+34, ey-16);
        g.moveTo(rx+38, ey-42); g.lineTo(rx-34, ey-16); g.stroke();
        if (mood === 'rage') {
          g.fillStyle = '#7a1616'; g.lineWidth = 10;
          g.beginPath(); g.ellipse(256, 344, 62, 46, 0, 0, Math.PI*2); g.fill(); g.stroke();
          g.fillStyle = '#fff'; g.fillRect(212, 304, 88, 18);
          g.fillStyle = '#e86868'; g.beginPath(); g.ellipse(256, 369, 36, 18, 0, 0, Math.PI*2); g.fill();
        } else {
          g.fillStyle = '#fff'; g.lineWidth = 9;
          g.beginPath(); g.roundRect(198, 320, 116, 42, 14); g.fill(); g.stroke();
          g.lineWidth = 6; g.beginPath(); g.moveTo(198, 341); g.lineTo(314, 341); g.stroke();
          for (const tx of [224, 256, 288]) { g.beginPath(); g.moveTo(tx, 320); g.lineTo(tx, 362); g.stroke(); }
        }
      }
    });
  }
  return map;
}
const FACE_TEX = makeFaceTextures();

const texSweat = makeCanvasTex(128, 128, (g) => {
  g.fillStyle = '#5cd6ff'; g.strokeStyle = '#140f0c'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(64, 14); g.bezierCurveTo(104, 64, 102, 112, 64, 114);
  g.bezierCurveTo(26, 112, 24, 64, 64, 14); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(50, 72, 8, 16, -0.3, 0, Math.PI*2); g.fill();
});
const texDread = makeCanvasTex(256, 128, (g) => {
  const gr = g.createLinearGradient(0,0,0,120);
  gr.addColorStop(0,'rgba(56,115,220,0.92)'); gr.addColorStop(1,'rgba(56,115,220,0)');
  g.strokeStyle = gr; g.lineWidth = 10;
  for (let x = 24; x < 240; x += 28) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x, 115); g.stroke(); }
});
const texVein = makeCanvasTex(128, 128, (g) => {
  g.strokeStyle = '#7c2ae8'; g.lineWidth = 14; g.lineCap = 'round';
  const corners = [[18,18,52,52],[110,18,76,52],[18,110,52,76],[110,110,76,76]];
  for (const [x1,y1,x2,y2] of corners) { g.beginPath(); g.moveTo(x1, y2); g.quadraticCurveTo(x2, y2, x2, y1); g.stroke(); }
});
const texSteam = makeCanvasTex(128, 128, (g) => {
  g.fillStyle = '#f8fafc'; g.strokeStyle = '#140f0c'; g.lineWidth = 7;
  g.beginPath(); g.arc(44, 72, 24, 0, Math.PI*2); g.arc(76, 62, 28, 0, Math.PI*2); g.arc(62, 86, 22, 0, Math.PI*2); g.fill(); g.stroke();
});

const SHARED_HEAD_GEO = createRoundedSquircleHead(0.68, 0.56, 0.52);
const SHARED_FACE_GEO = createCurvedFaceGeo();

function buildOxneetChar({ role='anak', shirtTex=texShirtStripes, skin='#f4cca3', hairColor='#38261e', hasBun=false, hasGlasses=false, sitting=false, heightScale=1.0 }) {
  const root = new THREE.Group();
  const baseSkinColor = new THREE.Color(skin);
  const rageSkinColor = new THREE.Color('#e34f3d');

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.27, 0.62, 22),
    new THREE.MeshStandardMaterial({ map: shirtTex, roughness: 0.78, metalness: 0.02 })
  );
  body.position.y = 0.72; body.castShadow = true; body.receiveShadow = true;
  root.add(body);

  // Round inflatable chubby belly sphere (scales up during "bikin badan gemuk!" beat!)
  const chubbyBelly = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 22, 18),
    new THREE.MeshStandardMaterial({ map: shirtTex, roughness: 0.78 })
  );
  chubbyBelly.position.set(0, 0.66, 0.08);
  chubbyBelly.scale.set(0.001, 0.001, 0.001);
  root.add(chubbyBelly);

  const limbMat = new THREE.MeshStandardMaterial({ color: '#453b36', roughness: 0.72 });
  const shoeGeo = new THREE.SphereGeometry(0.065, 14, 10); shoeGeo.scale(1.1, 0.55, 1.5);
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#2b221e', roughness: 0.8 });

  if (sitting) {
    const thighGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.24, 12);
    const shinGeo  = new THREE.CylinderGeometry(0.035, 0.035, 0.36, 12);
    for (const sx of [-0.11, 0.11]) {
      const th = withPos(new THREE.Mesh(thighGeo, limbMat), sx, 0.42, 0.11); th.rotation.x = Math.PI/2;
      root.add(th, withPos(new THREE.Mesh(shinGeo, limbMat), sx, 0.24, 0.22), withPos(new THREE.Mesh(shoeGeo, shoeMat), sx, 0.06, 0.25));
    }
  } else {
    const legGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.44, 12);
    root.add(
      withPos(new THREE.Mesh(legGeo, limbMat), -0.11, 0.22, 0),
      withPos(new THREE.Mesh(legGeo, limbMat),  0.11, 0.22, 0),
      withPos(new THREE.Mesh(shoeGeo, shoeMat), -0.11, 0.03, 0.03),
      withPos(new THREE.Mesh(shoeGeo, shoeMat),  0.11, 0.03, 0.03)
    );
  }

  const armL = new THREE.Group(); armL.position.set(-0.24, 0.96, 0);
  const handL = withPos(new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), new THREE.MeshStandardMaterial({ color: skin, roughness: 0.7 })), 0, -0.43, 0);
  armL.add(withPos(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.44, 12), limbMat), 0, -0.21, 0), handL);
  root.add(armL);

  const armR = new THREE.Group(); armR.position.set(0.24, 0.96, 0);
  const handR = withPos(new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), new THREE.MeshStandardMaterial({ color: skin, roughness: 0.7 })), 0, -0.43, 0);
  armR.add(withPos(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.44, 12), limbMat), 0, -0.21, 0), handR);
  root.add(armR);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.29, 0);
  root.add(headPivot);

  const headMat = new THREE.MeshStandardMaterial({ color: baseSkinColor.clone(), roughness: 0.68, metalness: 0.02 });
  const headMesh = new THREE.Mesh(SHARED_HEAD_GEO, headMat);
  headMesh.castShadow = true; headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.62 });
  const hairCapGeo = new THREE.SphereGeometry(1, 24, 18, 0, Math.PI*2, 0, Math.PI*0.46);
  const hp = hairCapGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
    hp.setXYZ(i,
      Math.sign(x)*Math.pow(Math.abs(x),0.72)*0.365,
      Math.sign(y)*Math.pow(Math.abs(y),0.74)*0.305 + 0.03,
      Math.sign(z)*Math.pow(Math.abs(z),0.80)*0.285
    );
  }
  hairCapGeo.computeVertexNormals();
  headPivot.add(new THREE.Mesh(hairCapGeo, hairMat));

  if (role === 'anak') {
    headPivot.add(withPos(new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.10, 0.08), hairMat), 0, 0.21, 0.22));
  } else if (hasBun) {
    headPivot.add(withPos(new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 14), hairMat), 0, 0.36, -0.02));
    const tie = withPos(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 10, 20), new THREE.MeshStandardMaterial({ color: '#d9483b', roughness: 0.6 })), 0, 0.29, -0.02);
    tie.rotation.x = Math.PI/2; headPivot.add(tie);
  }

  const faceMat = new THREE.MeshBasicMaterial({ map: FACE_TEX.deadpan, transparent: true, depthWrite: false });
  const faceMesh = markSkipNormal(withPos(new THREE.Mesh(SHARED_FACE_GEO, faceMat), 0, -0.02, 0.005));
  faceMesh.renderOrder = 5;
  headPivot.add(faceMesh);

  if (hasGlasses) {
    const gMat = new THREE.MeshStandardMaterial({ color: '#181412', roughness: 0.4 });
    headPivot.add(
      markSkipNormal(withPos(new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.012, 10, 24), gMat), -0.102, 0.005, 0.295)),
      markSkipNormal(withPos(new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.012, 10, 24), gMat), 0.102, 0.005, 0.295)),
      markSkipNormal(withPos(new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.014, 0.014), gMat), 0, 0.005, 0.295))
    );
  }

  const fxSweat = markSkipNormal(withPos(new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), new THREE.MeshBasicMaterial({ map: texSweat, transparent: true, depthWrite: false })), 0.28, 0.11, 0.295));
  fxSweat.visible = false; fxSweat.renderOrder = 6;
  const fxDread = markSkipNormal(withPos(new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.17), new THREE.MeshBasicMaterial({ map: texDread, transparent: true, depthWrite: false })), 0, 0.16, 0.298));
  fxDread.visible = false; fxDread.renderOrder = 6;
  const fxVein = markSkipNormal(withPos(new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), new THREE.MeshBasicMaterial({ map: texVein, transparent: true, depthWrite: false })), 0.23, 0.17, 0.30));
  fxVein.visible = false; fxVein.renderOrder = 6;
  const fxSteamL = markSkipNormal(withPos(new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: texSteam, transparent: true, depthWrite: false })), -0.24, 0.42, 0.05));
  fxSteamL.visible = false; fxSteamL.renderOrder = 6;
  const fxSteamR = markSkipNormal(withPos(new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: texSteam, transparent: true, depthWrite: false })), 0.24, 0.44, 0.05));
  fxSteamR.visible = false; fxSteamR.renderOrder = 6;
  headPivot.add(fxSweat, fxDread, fxVein, fxSteamL, fxSteamR);

  root.scale.setScalar(heightScale);
  return {
    root, headPivot, body, chubbyBelly, armL, armR, handL, handR,
    setExpr(mood, fx={}) {
      faceMat.map = FACE_TEX[mood] || FACE_TEX.deadpan;
      headMat.color.copy(mood === 'rage' ? rageSkinColor : baseSkinColor);
      fxSweat.visible = !!fx.sweat; fxDread.visible = !!fx.dread;
      fxVein.visible = !!fx.vein; fxSteamL.visible = !!fx.steam; fxSteamR.visible = !!fx.steam;
    },
    setChubby(amount) {
      // amount 0..1 inflates torso, round belly & chubby cheeks!
      const s = 1 + amount * 0.72;
      body.scale.set(s, 1.0, s);
      const bs = amount > 0.02 ? (0.4 + amount * 1.15) : 0.001;
      chubbyBelly.scale.set(bs, bs * 0.92, bs * 1.05);
      headPivot.scale.set(1 + amount * 0.18, 1 - amount * 0.04, 1 + amount * 0.14);
      armL.position.x = -0.24 - amount * 0.20;
      armR.position.x =  0.24 + amount * 0.20;
    },
    fxSteamL, fxSteamR
  };
}

// ============================================================
// 5. GLOBAL LIGHTING & ENCLOSED 3D ROOM BUILDER
// ============================================================
scene.add(new THREE.HemisphereLight('#fff5e8', '#465464', 1.15));
const keyLight = new THREE.DirectionalLight('#fff2df', 1.35);
keyLight.position.set(3.2, 5.5, 4.8);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const rimWarm = new THREE.PointLight('#ff9f43', 3.0, 12);
rimWarm.position.set(0.45, 2.35, -1.6);
scene.add(rimWarm);

function buildEnclosedRoom(parent, { w=6.4, h=4.5, d=8.5, wallMat, lowerWallMat=null, floorMat, ceilingColor='#e8e2d8' }) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
  fl.rotation.x = -Math.PI/2; fl.position.set(0, 0, d/2 - 2.2); fl.receiveShadow = true; parent.add(fl);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: ceilingColor, roughness: 0.9 }));
  cl.rotation.x = Math.PI/2; cl.position.set(0, h, d/2 - 2.2); parent.add(cl);
  if (lowerWallMat) {
    parent.add(
      withPos(new THREE.Mesh(new THREE.BoxGeometry(w, 2.1, 0.2), lowerWallMat), 0, 1.05, -2.2),
      withPos(new THREE.Mesh(new THREE.BoxGeometry(w, h-2.1, 0.2), wallMat), 0, 2.1 + (h-2.1)/2, -2.2)
    );
  } else {
    parent.add(withPos(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.2), wallMat), 0, h/2, -2.2));
  }
  const sideMat = lowerWallMat || wallMat;
  parent.add(
    withPos(new THREE.Mesh(new THREE.BoxGeometry(0.2, h, d), sideMat), -w/2, h/2, d/2 - 2.2),
    withPos(new THREE.Mesh(new THREE.BoxGeometry(0.2, h, d), sideMat),  w/2, h/2, d/2 - 2.2)
  );
  const trimMat = new THREE.MeshStandardMaterial({ color: '#5c3c24', roughness: 0.75 });
  parent.add(
    withPos(new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.06), trimMat), 0, 0.07, -2.08),
    withPos(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, d), trimMat), -w/2+0.12, 0.07, d/2 - 2.2),
    withPos(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, d), trimMat),  w/2-0.12, 0.07, d/2 - 2.2)
  );
}

