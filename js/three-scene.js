(function () {
  const canvas = document.getElementById('bg');
  if (!canvas) return;

  if (typeof window.THREE === 'undefined') {
    init2DFallback(canvas);
    return;
  }

  initThreeDustScene(canvas, window.THREE);
})();

function init2DFallback(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const count = 300;
  const particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 2 + 0.9,
  }));

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  function draw() {
    ctx.fillStyle = '#03060f';
    ctx.fillRect(0, 0, width, height);

    const sections = Array.from(document.querySelectorAll('main > section[id]'));
    const mid = window.innerHeight * 0.5;
    let activeIdx = 0;
    sections.forEach((sec, idx) => {
      if (sec.getBoundingClientRect().top <= mid) activeIdx = idx;
    });

    const isLeftCard = activeIdx === 0 || activeIdx === 1 || activeIdx === 3 || activeIdx === 5;
    const cx = width <= 820 ? width * 0.5 : isLeftCard ? width * 0.76 : width * 0.24;
    const cy = height * 0.5;
    const t = performance.now() * 0.002;

    particles.forEach((p, i) => {
      const norm = i / count;
      const a = norm * Math.PI * 2 + t * 0.35;
      const r = activeIdx === 0 ? 70 + (i % 5) * 18 : 110 + Math.sin(norm * 12) * 35;
      const tx = cx + Math.cos(a) * r;
      const ty = cy + Math.sin(a) * r;
      p.x += (tx - p.x) * 0.08;
      p.y += (ty - p.y) * 0.08;

      ctx.fillStyle = i % 3 === 0 ? 'rgba(45, 212, 191, 0.75)' : 'rgba(56, 189, 248, 0.6)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    if (!reducedMotionQuery.matches) {
      requestAnimationFrame(draw);
    }
  }

  draw();
}

function createDustSprite(THREE) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(224, 250, 255, 0.9)');
  grad.addColorStop(0.62, 'rgba(45, 212, 191, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function buildHumanBustPattern(count) {
  const buf = new Float32Array(count * 3);
  const waveMask = new Float32Array(count); // >0 for forearm & waving hand
  let idx = 0;

  const pushPoint = (x, y, z, mask = 0) => {
    if (idx >= count) return;
    buf[idx * 3] = x;
    buf[idx * 3 + 1] = y;
    buf[idx * 3 + 2] = z;
    waveMask[idx] = mask;
    idx++;
  };

  // 1. Head & Face Shell (860 pts)
  for (let i = 0; i < 860; i++) {
    const u = Math.random();
    const v = Math.random();
    // Bias slightly toward front face (+Z) so facial silhouette reads crisply
    const theta = (u < 0.65 ? (Math.random() - 0.5) * Math.PI * 1.05 : Math.random() * Math.PI * 2);
    const phi = Math.acos(2 * v - 1);
    const rx = 1.68;
    const ry = 2.15;
    const rz = 1.75;
    // Taper lower jaw
    const yNorm = Math.cos(phi);
    const jawTaper = yNorm < 0 ? 1 + yNorm * 0.28 : 1;
    const x = rx * Math.sin(phi) * Math.sin(theta) * jawTaper;
    const y = 3.85 + ry * yNorm;
    const z = rz * Math.sin(phi) * Math.cos(theta) * (yNorm < -0.3 ? 0.85 : 1);
    pushPoint(x, y, z);
  }

  // 2. Eyes + Brows (220 pts)
  [-0.6, 0.6].forEach((ex) => {
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() < 0.45 ? Math.random() * 0.14 : 0.24;
      pushPoint(ex + Math.cos(a) * r * 1.15, 4.18 + Math.sin(a) * r * 0.65, 1.65 + Math.random() * 0.12);
    }
    for (let i = 0; i < 40; i++) {
      const t = (i / 39 - 0.5) * 0.68;
      pushPoint(ex + t, 4.62 - t * t * 0.35 + (Math.random() - 0.5) * 0.05, 1.62);
    }
  });

  // 3. Nose Bridge & Tip (80 pts)
  for (let i = 0; i < 80; i++) {
    const t = i / 79;
    const x = (Math.random() - 0.5) * (0.14 + t * 0.16);
    const y = 4.25 - t * 0.85;
    const z = 1.68 + Math.sin(t * Math.PI * 0.65) * 0.34;
    pushPoint(x, y, z);
  }

  // 4. Smile / Lips & Chin Contour (140 pts)
  for (let i = 0; i < 80; i++) {
    const t = (i / 79 - 0.5) * 1.05;
    pushPoint(t, 2.88 + t * t * 0.32 + (Math.random() - 0.5) * 0.06, 1.62);
  }
  for (let i = 0; i < 60; i++) {
    const t = (i / 59 - 0.5) * 2.2;
    pushPoint(t, 1.92 + t * t * 0.35 + (Math.random() - 0.5) * 0.08, 1.15 - Math.abs(t) * 0.3);
  }

  // 5. Neck (160 pts)
  for (let i = 0; i < 160; i++) {
    const a = Math.random() * Math.PI * 2;
    const y = 0.72 + Math.random() * 1.25;
    const r = 0.72 + (1.9 - y) * 0.12 + (Math.random() - 0.5) * 0.08;
    pushPoint(Math.cos(a) * r, y, Math.sin(a) * r);
  }

  // 6. Shoulders & Upper Torso (840 pts)
  for (let i = 0; i < 840; i++) {
    const t = Math.random(); // 0 = top shoulders (y=0.75), 1 = waist (y=-4.4)
    const y = 0.75 - t * 5.15;
    const shoulderCurve = t < 0.18 ? Math.sin((t / 0.18) * (Math.PI * 0.5)) : 1;
    const halfW = (2.15 + (1 - t) * 1.25) * shoulderCurve;
    const halfD = 1.05 + (1 - t) * 0.42;
    const angle = Math.random() * Math.PI * 2;
    const shell = 0.82 + Math.random() * 0.22;
    pushPoint(
      Math.cos(angle) * halfW * shell,
      y,
      Math.sin(angle) * halfD * shell
    );
  }

  // 7. Left Arm (resting downward-outward, 220 pts)
  for (let i = 0; i < 220; i++) {
    const t = Math.random();
    const angle = Math.random() * Math.PI * 2;
    const r = 0.48 - t * 0.14;
    const cx = -3.15 - t * 1.05;
    const cy = 0.25 - t * 4.3;
    const cz = t * 0.35;
    pushPoint(cx + Math.cos(angle) * r, cy, cz + Math.sin(angle) * r);
  }

  // 8. Right Upper Arm (shoulder -> elbow at (4.55, 0.95, 0.35), 120 pts)
  for (let i = 0; i < 120; i++) {
    const t = Math.random();
    const angle = Math.random() * Math.PI * 2;
    const r = 0.48 - t * 0.08;
    const cx = 3.15 + t * 1.4;
    const cy = 0.25 + t * 0.7;
    const cz = t * 0.35;
    pushPoint(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r * 0.45, cz + Math.sin(angle) * r);
  }

  // 9. Right Forearm + Waving Open Hand (pivots at elbow (4.55, 0.95, 0.35), remaining pts)
  const remaining = count - idx;
  const forearmPts = Math.floor(remaining * 0.52);
  for (let i = 0; i < forearmPts; i++) {
    const t = Math.random();
    const angle = Math.random() * Math.PI * 2;
    const r = 0.4 - t * 0.12;
    const cx = 4.55 + t * 0.55;
    const cy = 0.95 + t * 2.55;
    const cz = 0.35 + t * 0.25;
    pushPoint(cx + Math.cos(angle) * r, cy, cz + Math.sin(angle) * r, 1.0);
  }

  // Palm & 5 Fingers
  const palmCenter = { x: 5.15, y: 3.72, z: 0.62 };
  const handPts = count - idx;
  const palmPts = Math.floor(handPts * 0.42);
  for (let i = 0; i < palmPts; i++) {
    const px = palmCenter.x + (Math.random() - 0.5) * 0.82;
    const py = palmCenter.y + (Math.random() - 0.5) * 0.92;
    const pz = palmCenter.z + (Math.random() - 0.5) * 0.26;
    pushPoint(px, py, pz, 1.0);
  }

  const fingerSpecs = [
    { dx: -0.58, dy: 0.2, len: 0.72, tilt: -0.55 }, // Thumb
    { dx: -0.32, dy: 0.45, len: 0.98, tilt: -0.14 }, // Index
    { dx: -0.06, dy: 0.5, len: 1.08, tilt: 0.02 }, // Middle
    { dx: 0.2, dy: 0.45, len: 0.96, tilt: 0.15 }, // Ring
    { dx: 0.42, dy: 0.36, len: 0.78, tilt: 0.28 }, // Pinky
  ];
  while (idx < count) {
    const f = fingerSpecs[idx % fingerSpecs.length];
    const t = Math.random();
    const sx = palmCenter.x + f.dx + Math.sin(f.tilt) * f.len * t + (Math.random() - 0.5) * 0.09;
    const sy = palmCenter.y + f.dy + Math.cos(f.tilt) * f.len * t;
    const sz = palmCenter.z + (Math.random() - 0.5) * 0.14;
    pushPoint(sx, sy, sz, 1.0);
  }

  return { buf, waveMask };
}

function buildSectionPatterns(count) {
  const patterns = [];
  const makeBuffer = () => new Float32Array(count * 3);

  // 0. Hero (Empty Right): Human Face & Upper Body + Waving Arm
  const human = buildHumanBustPattern(count);
  patterns.push(human.buf);

  // 1. Introduction (Empty Right): Neural Mind / Dual-Hemisphere Brain Network
  {
    const buf = makeBuffer();
    for (let i = 0; i < count; i++) {
      if (i < count * 0.74) {
        const hemi = i % 2 === 0 ? -1 : 1;
        const u = Math.random();
        const v = Math.random();
        const theta = u * Math.PI * 2;
        const phi = Math.acos(2 * v - 1);
        const r = 0.72 + Math.random() * 0.32;
        const fold = 1 + 0.12 * Math.sin(theta * 5) * Math.sin(phi * 4);
        buf[i * 3] = hemi * 1.75 + Math.sin(phi) * Math.cos(theta) * 2.55 * r * fold;
        buf[i * 3 + 1] = Math.cos(phi) * 3.1 * r * fold + 0.4;
        buf[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * 3.6 * r * fold;
      } else {
        // Orbiting neural data arcs around the mind
        const arc = i % 2 === 0 ? 1 : -1;
        const t = (i / count) * Math.PI * 10;
        const rad = 5.4 + (Math.random() - 0.5) * 0.55;
        buf[i * 3] = Math.cos(t) * rad;
        buf[i * 3 + 1] = Math.sin(t) * rad * 0.48 * arc;
        buf[i * 3 + 2] = Math.sin(t * 0.5) * 2.8;
      }
    }
    patterns.push(buf);
  }

  // 2. Projects (Empty Left): Healthcare Cross + ECG Heartbeat Pulse + Mobile Frame
  {
    const buf = makeBuffer();
    for (let i = 0; i < count; i++) {
      const part = i / count;
      if (part < 0.42) {
        // 3D Medical Cross
        const horizontal = i % 2 === 0;
        const wx = horizontal ? (Math.random() - 0.5) * 5.6 : (Math.random() - 0.5) * 1.9;
        const wy = horizontal ? (Math.random() - 0.5) * 1.9 : (Math.random() - 0.5) * 5.6;
        const wz = (Math.random() - 0.5) * 1.1;
        buf[i * 3] = wx;
        buf[i * 3 + 1] = wy + 1.0;
        buf[i * 3 + 2] = wz;
      } else if (part < 0.72) {
        // ECG Heartbeat Pulse Wave
        const xNorm = ((part - 0.42) / 0.3) * 2 - 1; // -1..1
        const x = xNorm * 6.5;
        let y = 0;
        if (Math.abs(xNorm) < 0.25) {
          const p = xNorm / 0.25;
          y = p < -0.35 ? -0.9 : p < 0.1 ? 3.2 : p < 0.5 ? -1.4 : 0.7;
        } else {
          y = Math.sin(xNorm * 8) * 0.22;
        }
        buf[i * 3] = x;
        buf[i * 3 + 1] = y - 2.6 + (Math.random() - 0.5) * 0.28;
        buf[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
      } else {
        // Rounded Mobile / Dashboard Frame
        const perim = ((part - 0.72) / 0.28) * 4;
        const side = Math.floor(perim);
        const f = perim - side;
        const hw = 4.4;
        const hh = 6.2;
        let x = 0;
        let y = 0;
        if (side === 0) { x = -hw + f * hw * 2; y = hh; }
        else if (side === 1) { x = hw; y = hh - f * hh * 2; }
        else if (side === 2) { x = hw - f * hw * 2; y = -hh; }
        else { x = -hw; y = -hh + f * hh * 2; }
        buf[i * 3] = x + (Math.random() - 0.5) * 0.24;
        buf[i * 3 + 1] = y + (Math.random() - 0.5) * 0.24;
        buf[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
      }
    }
    patterns.push(buf);
  }

  // 3. Skills (Empty Right): Tech Stack Atom & Orbital Rings
  {
    const buf = makeBuffer();
    const coreCount = Math.floor(count * 0.26);
    for (let i = 0; i < count; i++) {
      if (i < coreCount) {
        // Dense Fibonacci core
        const golden = Math.PI * (3 - Math.sqrt(5));
        const y = 1 - (i / Math.max(1, coreCount - 1)) * 2;
        const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = golden * i;
        const r = 2.1;
        buf[i * 3] = Math.cos(theta) * rAtY * r;
        buf[i * 3 + 1] = y * r;
        buf[i * 3 + 2] = Math.sin(theta) * rAtY * r;
      } else {
        // 3 Tilted Atomic Orbitals
        const ringIdx = i % 3;
        const a = (i / count) * Math.PI * 24 + Math.random() * 0.15;
        const rx = 6.4;
        const ry = 2.35;
        const px = Math.cos(a) * rx + (Math.random() - 0.5) * 0.3;
        const py = Math.sin(a) * ry + (Math.random() - 0.5) * 0.3;
        const pz = (Math.random() - 0.5) * 0.35;

        const tilt = ringIdx === 0 ? 0.55 : ringIdx === 1 ? -0.55 : Math.PI * 0.5;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);
        buf[i * 3] = px * cosT - py * sinT;
        buf[i * 3 + 1] = px * sinT + py * cosT;
        buf[i * 3 + 2] = pz + Math.sin(a) * (ringIdx === 2 ? 1.8 : 0.9);
      }
    }
    patterns.push(buf);
  }

  // 4. Experience (Empty Left): Ascending Career Double Helix + Milestone Rings
  {
    const buf = makeBuffer();
    for (let i = 0; i < count; i++) {
      if (i < count * 0.72) {
        const t = i / (count * 0.72);
        const strand = i % 2 === 0 ? 1 : -1;
        const y = (t - 0.5) * 12.2;
        const angle = t * Math.PI * 5;
        const rad = 3.1;
        buf[i * 3] = Math.cos(angle) * rad * strand + (Math.random() - 0.5) * 0.35;
        buf[i * 3 + 1] = y;
        buf[i * 3 + 2] = Math.sin(angle) * rad * strand + (Math.random() - 0.5) * 0.35;
      } else {
        // 3 Career Milestone Rings (2021 Intern, 2022 Trainer, 2025 Developer)
        const level = i % 3;
        const y = level === 0 ? -3.6 : level === 1 ? 0 : 3.6;
        const a = Math.random() * Math.PI * 2;
        const r = 4.3 + (Math.random() - 0.5) * 0.3;
        buf[i * 3] = Math.cos(a) * r;
        buf[i * 3 + 1] = y + (Math.random() - 0.5) * 0.22;
        buf[i * 3 + 2] = Math.sin(a) * r;
      }
    }
    patterns.push(buf);
  }

  // 5. Education (Empty Right): 3D Graduation Cap (Mortarboard) & Tassel
  {
    const buf = makeBuffer();
    for (let i = 0; i < count; i++) {
      const part = i / count;
      if (part < 0.58) {
        // Flat diamond mortarboard tilted cleanly
        const u = Math.random() * 2 - 1;
        const v = Math.random() * 2 - 1;
        const lx = (u - v) * 3.8;
        const lz = (u + v) * 3.8;
        const ly = 1.65 + (Math.random() - 0.5) * 0.22 - lx * 0.14;
        buf[i * 3] = lx;
        buf[i * 3 + 1] = ly;
        buf[i * 3 + 2] = lz;
      } else if (part < 0.88) {
        // Skullcap dome underneath
        const a = Math.random() * Math.PI * 2;
        const h = Math.random();
        const r = 2.65 - h * 0.35;
        buf[i * 3] = Math.cos(a) * r;
        buf[i * 3 + 1] = 1.2 - h * 2.1;
        buf[i * 3 + 2] = Math.sin(a) * r;
      } else {
        // Hanging Tassel on right corner
        const t = (part - 0.88) / 0.12;
        buf[i * 3] = 3.55 + t * 0.45 + (Math.random() - 0.5) * (t > 0.7 ? 0.45 : 0.12);
        buf[i * 3 + 1] = 1.15 - t * 3.2;
        buf[i * 3 + 2] = 0.2 + (Math.random() - 0.5) * 0.22;
      }
    }
    patterns.push(buf);
  }

  // 6. Contact (Empty Left): 3D Message Envelope & Expanding Signal Arcs
  {
    const buf = makeBuffer();
    for (let i = 0; i < count; i++) {
      const part = i / count;
      if (part < 0.64) {
        // Envelope Frame & Flap V
        const hw = 4.6;
        const hh = 2.9;
        const seg = i % 6;
        const t = Math.random();
        let x = 0;
        let y = 0;
        if (seg === 0) { x = -hw + t * hw * 2; y = hh - 1.4; }
        else if (seg === 1) { x = hw; y = hh - 1.4 - t * hh * 2; }
        else if (seg === 2) { x = hw - t * hw * 2; y = -hh - 1.4; }
        else if (seg === 3) { x = -hw; y = -hh - 1.4 + t * hh * 2; }
        else if (seg === 4) { x = -hw + t * hw; y = hh - 1.4 - t * hh * 1.15; }
        else { x = hw - t * hw; y = hh - 1.4 - t * hh * 1.15; }
        buf[i * 3] = x + (Math.random() - 0.5) * 0.25;
        buf[i * 3 + 1] = y + (Math.random() - 0.5) * 0.25;
        buf[i * 3 + 2] = (Math.random() - 0.5) * 0.55;
      } else {
        // Expanding Signal Beacon Arcs above envelope
        const arc = i % 3;
        const radius = 2.2 + arc * 1.55;
        const angle = (Math.random() - 0.5) * Math.PI * 0.78 + Math.PI * 0.5;
        buf[i * 3] = Math.cos(angle) * radius;
        buf[i * 3 + 1] = 1.6 + Math.sin(angle) * radius;
        buf[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      }
    }
    patterns.push(buf);
  }

  return { patterns, waveMask: human.waveMask };
}

function initThreeDustScene(targetCanvas, THREE) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: targetCanvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    init2DFallback(targetCanvas);
    return;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03060f);
  scene.fog = new THREE.FogExp2(0x03060f, 0.018);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    120
  );
  camera.position.set(0, 0, 22);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const PARTICLE_COUNT = 2800;
  const { patterns, waveMask } = buildSectionPatterns(PARTICLE_COUNT);

  const currentPositions = new Float32Array(PARTICLE_COUNT * 3);
  currentPositions.set(patterns[0]);

  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const seeds = new Float32Array(PARTICLE_COUNT);
  const palette = [
    new THREE.Color(0x2dd4bf),
    new THREE.Color(0x38bdf8),
    new THREE.Color(0xf8fafc),
    new THREE.Color(0xff6347),
  ];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const r = Math.random();
    const c =
      r < 0.44
        ? palette[0]
        : r < 0.78
          ? palette[1]
          : r < 0.92
            ? palette[2]
            : palette[3];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
    seeds[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.36,
    map: createDustSprite(THREE),
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const dustCloud = new THREE.Points(geometry, material);
  scene.add(dustCloud);

  // Subtle sparse background star dust
  const bgDustCount = 420;
  const bgPos = new Float32Array(bgDustCount * 3);
  for (let i = 0; i < bgDustCount; i++) {
    bgPos[i * 3] = (Math.random() - 0.5) * 65;
    bgPos[i * 3 + 1] = (Math.random() - 0.5) * 45;
    bgPos[i * 3 + 2] = (Math.random() - 0.5) * 30 - 6;
  }
  const bgGeo = new THREE.BufferGeometry();
  bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
  const bgMat = new THREE.PointsMaterial({
    size: 0.18,
    map: createDustSprite(THREE),
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const bgDust = new THREE.Points(bgGeo, bgMat);
  scene.add(bgDust);

  // Side alignment per section: +1 = empty space on RIGHT, -1 = empty space on LEFT
  const sectionSides = [1, 1, -1, 1, -1, 1, -1];
  const sections = Array.from(document.querySelectorAll('main > section[id]'));

  const pointer = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };
  const scrollMorph = { targetProgress: 0, currentProgress: 0 };
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = null;
  let elapsed = 0;
  let lastTime = performance.now();
  let lastScrollY = window.scrollY;
  let scrollWaveEnergy = 0;
  let wavePhase = 0;

  // Pivot point at right elbow for waving hand
  const ELBOW_X = 4.55;
  const ELBOW_Y = 0.95;

  function getEmptySideMagnitude() {
    if (window.innerWidth <= 820) return 0;
    const halfH = Math.tan(THREE.MathUtils.degToRad(55 * 0.5)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    return Math.min(10.2, halfW * 0.52);
  }

  function computeScrollSectionProgress() {
    if (!sections.length) return 0;
    const viewportMid = window.scrollY + window.innerHeight * 0.48;
    const centers = sections.map((sec) => {
      const rect = sec.getBoundingClientRect();
      return window.scrollY + rect.top + rect.height * 0.35;
    });

    if (viewportMid <= centers[0]) return 0;
    const lastIdx = centers.length - 1;
    if (viewportMid >= centers[lastIdx]) return lastIdx;

    for (let i = 0; i < lastIdx; i++) {
      if (viewportMid >= centers[i] && viewportMid <= centers[i + 1]) {
        const span = Math.max(1, centers[i + 1] - centers[i]);
        return i + (viewportMid - centers[i]) / span;
      }
    }
    return 0;
  }

  const onScroll = () => {
    const dy = Math.abs(window.scrollY - lastScrollY);
    lastScrollY = window.scrollY;
    scrollWaveEnergy = Math.min(1.6, scrollWaveEnergy + dy * 0.015);

    scrollMorph.targetProgress = computeScrollSectionProgress();
    if (reducedMotionQuery.matches) {
      scrollMorph.currentProgress = scrollMorph.targetProgress;
      updateDustPositions(0);
      renderer.render(scene, camera);
    }
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  window.addEventListener(
    'pointermove',
    (e) => {
      if (reducedMotionQuery.matches) return;
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    if (reducedMotionQuery.matches) {
      updateDustPositions(0);
      renderer.render(scene, camera);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !reducedMotionQuery.matches && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    }
  });

  reducedMotionQuery.addEventListener('change', () => {
    if (!reducedMotionQuery.matches && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    } else if (reducedMotionQuery.matches && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  function updateDustPositions(timeSeconds, dt = 0.016) {
    const p = Math.min(patterns.length - 1, Math.max(0, scrollMorph.currentProgress));
    const idxA = Math.floor(p);
    const idxB = Math.min(patterns.length - 1, idxA + 1);
    const frac = p - idxA;
    const blend = frac * frac * (3 - 2 * frac);
    const swirlAmp = Math.sin(frac * Math.PI) * 2.1;

    const patA = patterns[idxA];
    const patB = patterns[idxB];
    const posAttr = geometry.getAttribute('position');
    const arr = posAttr.array;

    // Position dust sculpture in the empty side of the active section
    const sideA = sectionSides[idxA] ?? 1;
    const sideB = sectionSides[idxB] ?? 1;
    const sideMix = sideA + (sideB - sideA) * blend;
    const emptyMag = getEmptySideMagnitude();
    const targetGroupX = sideMix * emptyMag;

    dustCloud.position.x += (targetGroupX - dustCloud.position.x) * 0.12;
    dustCloud.scale.setScalar(window.innerWidth <= 820 ? 0.72 : 0.94);

    // Waving hand motion on Hero (idxA === 0), energized by scrolling
    scrollWaveEnergy *= 0.94;
    wavePhase += dt * (2.6 + scrollWaveEnergy * 6.5);
    const waveWeight = idxA === 0 ? 1 - blend : 0;
    const waveAngle = Math.sin(wavePhase) * (0.28 + Math.min(0.32, scrollWaveEnergy * 0.25)) * waveWeight;
    const cosW = Math.cos(waveAngle);
    const sinW = Math.sin(waveAngle);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const seed = seeds[i];

      let ax = patA[i3];
      let ay = patA[i3 + 1];
      const az = patA[i3 + 2];

      // Pivot forearm & hand around right elbow when waving in Hero
      if (waveMask[i] > 0 && waveWeight > 0.01) {
        const dx = ax - ELBOW_X;
        const dy = ay - ELBOW_Y;
        ax = ELBOW_X + dx * cosW - dy * sinW;
        ay = ELBOW_Y + dx * sinW + dy * cosW;
      }

      const tx = ax + (patB[i3] - ax) * blend;
      const ty = ay + (patB[i3 + 1] - ay) * blend;
      const tz = az + (patB[i3 + 2] - az) * blend;

      const driftX = Math.sin(timeSeconds * 1.1 + seed) * (0.08 + swirlAmp * 0.45);
      const driftY = Math.cos(timeSeconds * 0.9 + seed * 1.3) * (0.08 + swirlAmp * 0.45);
      const driftZ = Math.sin(timeSeconds * 0.8 + seed * 0.7) * (0.08 + swirlAmp * 0.45);

      arr[i3] += (tx + driftX - arr[i3]) * 0.16;
      arr[i3 + 1] += (ty + driftY - arr[i3 + 1]) * 0.16;
      arr[i3 + 2] += (tz + driftZ - arr[i3 + 2]) * 0.16;
    }

    posAttr.needsUpdate = true;

    // Gentle facing angle on Human Bust so eyes & face point forward, smooth continuous spin on other patterns
    const heroWeight = Math.max(0, 1 - p);
    const spinAmount =
      Math.sin(timeSeconds * 0.45) * 0.16 * heroWeight +
      (1 - heroWeight) * (timeSeconds * 0.2);
    dustCloud.rotation.y = spinAmount + pointer.currentX * 0.22;
    dustCloud.rotation.x = pointer.currentY * 0.14;

    bgDust.rotation.y = -timeSeconds * 0.018 + pointer.currentX * 0.06;
    bgDust.rotation.x = pointer.currentY * 0.04;
  }

  function animate(now) {
    if (reducedMotionQuery.matches || document.hidden) {
      rafId = null;
      return;
    }

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;

    scrollMorph.currentProgress +=
      (scrollMorph.targetProgress - scrollMorph.currentProgress) * 0.09;
    pointer.currentX += (pointer.targetX - pointer.currentX) * 0.06;
    pointer.currentY += (pointer.targetY - pointer.currentY) * 0.06;

    updateDustPositions(elapsed, dt);
    renderer.render(scene, camera);

    rafId = requestAnimationFrame(animate);
  }

  scrollMorph.currentProgress = scrollMorph.targetProgress;
  const initIdx = Math.min(sectionSides.length - 1, Math.round(scrollMorph.currentProgress));
  dustCloud.position.x = getEmptySideMagnitude() * (sectionSides[initIdx] ?? 1);
  updateDustPositions(0, 0.016);
  renderer.render(scene, camera);

  if (!reducedMotionQuery.matches) {
    lastTime = performance.now();
    rafId = requestAnimationFrame(animate);
  }
}
