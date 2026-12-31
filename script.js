/* =========================================
   PERSONALIZA AQUÍ TUS TEXTOS Y FRASES
   ========================================= */
const CONFIG = {
  headerTitle: "FELIZ AÑO NUEVO 2027",
  heroPhrases: [
    "Contigo todo brilla",
    "Siempre juntos en 2027",
    "Eres mi mejor capítulo",
    "Feliz Año Nuevo ✨"
  ],
  cards: {
    gracias: {
      date: "1 de Enero de 2027",
      title: "Gracias por este año",
      body: "Gracias por cada risa, cada conversación y por hacer que los días difíciles se sintieran más ligeros. Entrar al 2027 contigo hace que todo valga la pena.",
      action: "Lanzar fuegos 💖"
    },
    promesas: {
      date: "Metas 2027",
      title: "Promesas para 2027",
      body: "Prometo seguir escuchándote, apoyando tus sueños, celebrando tus logros y creando recuerdos inolvidables bajo las mismas estrellas.",
      action: "Celebrar con luces 🌟"
    },
    deseo: {
      date: "Pide un deseo",
      title: "Nuestro 2027",
      body: "Cierra los ojos por un segundo y pide tu deseo para este nuevo año. Que el universo nos regale salud, calma y muchos motivos para sonreír.",
      action: "¡Lanzar lluvia de deseos! 🎆"
    }
  }
};

/* =========================================
   REFERENCIAS DOM
   ========================================= */
const canvas3d = document.getElementById("scene3d");
const fwCanvas = document.getElementById("fireworks");
const fwCtx = fwCanvas.getContext("2d");

const introScreen = document.getElementById("intro-screen");
const startBtn = document.getElementById("start-btn");
const shockwave = document.getElementById("shockwave");

const hudHeader = document.getElementById("hud-header");
const centerCaption = document.getElementById("center-caption");
const hudDock = document.getElementById("hud-dock");
const heroPhraseEl = document.getElementById("hero-phrase");
const audioBtn = document.getElementById("audio-btn");
const audioIcon = document.getElementById("audio-icon");

const modalOverlay = document.getElementById("modal-overlay");
const modalClose = document.getElementById("modal-close");
const modalDate = document.getElementById("modal-date");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const modalAction = document.getElementById("modal-action");

document.getElementById("header-title").textContent = CONFIG.headerTitle;

/* =========================================
   AUDIO AMBIENTAL (Web Audio API sin archivos)
   ========================================= */
let audioCtx = null;
let musicMuted = false;
let musicTimer = null;

function startAmbientMusic() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();

  const notes = [261.63, 329.63, 392.00, 493.88, 523.25, 392.00, 329.63, 293.66];
  let idx = 0;

  if (musicTimer) clearInterval(musicTimer);
  musicTimer = setInterval(() => {
    if (musicMuted || !audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = notes[idx % notes.length];
    idx++;

    const now = audioCtx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.04, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.85);
  }, 950);
}

audioBtn.addEventListener("click", () => {
  musicMuted = !musicMuted;
  audioIcon.textContent = musicMuted ? "🔇" : "🔊";
});

/* =========================================
   ESCENA 3D (THREE.JS): GALAXIA Y CORAZÓN
   ========================================= */
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x04030c, 0.008);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 120); // Inicia lejos para el efecto warp-in

const renderer = new THREE.WebGLRenderer({ canvas: canvas3d, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Campo de estrellas
const starCount = 2600;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 260;
  starPos[i * 3 + 1] = (Math.random() - 0.5) * 220;
  starPos[i * 3 + 2] = (Math.random() - 0.5) * 260;
}
starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.65, transparent: true, opacity: 0.85 });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// Partículas del Corazón (inician dispersas y convergen)
const heartCount = 2400;
const heartTargets = new Float32Array(heartCount * 3);
const heartCurrent = new Float32Array(heartCount * 3);
const heartColors = new Float32Array(heartCount * 3);

const palette = [
  new THREE.Color("#ff3b7f"),
  new THREE.Color("#ff7b9c"),
  new THREE.Color("#ffd166"),
  new THREE.Color("#c77dff")
];

for (let i = 0; i < heartCount; i++) {
  const t = Math.random() * Math.PI * 2;
  const r = 0.72 + Math.random() * 0.28;
  // Ecuación paramétrica del corazón 3D
  const x = 16 * Math.pow(Math.sin(t), 3) * r * 0.45;
  const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * r * 0.45;
  const z = (Math.random() - 0.5) * 3.8 * (1 - Math.abs(y) / 14);

  heartTargets[i * 3] = x;
  heartTargets[i * 3 + 1] = y + 1.2;
  heartTargets[i * 3 + 2] = z;

  // Posición inicial dispersa en el espacio
  heartCurrent[i * 3] = (Math.random() - 0.5) * 90;
  heartCurrent[i * 3 + 1] = (Math.random() - 0.5) * 90;
  heartCurrent[i * 3 + 2] = (Math.random() - 0.5) * 90;

  const col = palette[i % palette.length];
  heartColors[i * 3] = col.r;
  heartColors[i * 3 + 1] = col.g;
  heartColors[i * 3 + 2] = col.b;
}

const heartGeo = new THREE.BufferGeometry();
heartGeo.setAttribute("position", new THREE.BufferAttribute(heartCurrent, 3));
heartGeo.setAttribute("color", new THREE.BufferAttribute(heartColors, 3));

const heartMat = new THREE.PointsMaterial({
  size: 0.36,
  vertexColors: true,
  transparent: true,
  opacity: 0.95,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const heartPoints = new THREE.Points(heartGeo, heartMat);
scene.add(heartPoints);

// Control táctil / mouse para rotar la galaxia
let isDragging = false;
let prevX = 0, prevY = 0;
let targetRotY = 0, targetRotX = 0;

function onPointerDown(e) {
  isDragging = true;
  prevX = e.clientX;
  prevY = e.clientY;
}

function onPointerMove(e) {
  if (!isDragging) return;
  const dx = e.clientX - prevX;
  const dy = e.clientY - prevY;
  targetRotY += dx * 0.005;
  targetRotX = Math.max(-0.6, Math.min(0.6, targetRotX + dy * 0.004));
  prevX = e.clientX;
  prevY = e.clientY;
}

function onPointerUp(e) {
  isDragging = false;
  if (hasEntered && e.target === canvas3d) {
    spawnFirework(e.clientX, e.clientY);
  }
}

window.addEventListener("pointerdown", onPointerDown);
window.addEventListener("pointermove", onPointerMove);
window.addEventListener("pointerup", onPointerUp);
window.addEventListener("wheel", (e) => {
  if (!hasEntered) return;
  targetZoom = Math.max(15, Math.min(40, targetZoom + e.deltaY * 0.015));
});

/* =========================================
   FUEGOS ARTIFICIALES (CANVAS 2D)
   ========================================= */
let fwParticles = [];

function resizeCanvases() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  fwCanvas.width = window.innerWidth;
  fwCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvases);
resizeCanvases();

function spawnFirework(x, y) {
  const colors = ["#ff3b7f", "#ffd166", "#72efdd", "#c77dff", "#ffffff", "#ff7b54"];
  const baseColor = colors[Math.floor(Math.random() * colors.length)];
  const count = 48 + Math.floor(Math.random() * 28);

  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = 1.6 + Math.random() * 4.2;
    fwParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: 0.012 + Math.random() * 0.014,
      color: baseColor,
      size: 1.8 + Math.random() * 2.2
    });
  }
}

function launchVolley(times = 5) {
  for (let i = 0; i < times; i++) {
    setTimeout(() => {
      spawnFirework(
        window.innerWidth * (0.18 + Math.random() * 0.64),
        window.innerHeight * (0.18 + Math.random() * 0.42)
      );
    }, i * 320);
  }
}

function updateFireworks() {
  fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
  for (let i = fwParticles.length - 1; i >= 0; i--) {
    const p = fwParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.045; // gravedad suave
    p.vx *= 0.985;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      fwParticles.splice(i, 1);
      continue;
    }

    fwCtx.save();
    fwCtx.globalAlpha = p.alpha;
    fwCtx.fillStyle = p.color;
    fwCtx.shadowBlur = 10;
    fwCtx.shadowColor = p.color;
    fwCtx.beginPath();
    fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    fwCtx.fill();
    fwCtx.restore();
  }
}

/* =========================================
   ANIMACIÓN DE ENTRADA (WARP-IN)
   ========================================= */
let hasEntered = false;
let introStartTime = 0;
let targetZoom = 24;
let phraseIndex = 0;

function easeOutExpo(x) {
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

startBtn.addEventListener("click", () => {
  if (hasEntered) return;
  hasEntered = true;
  introStartTime = performance.now();

  // Onda de luz y desvanecimiento de portada
  shockwave.classList.add("active");
  introScreen.classList.add("fade-out");
  startAmbientMusic();
  launchVolley(6);

  // Entrada escalonada del HUD
  setTimeout(() => hudHeader.classList.remove("hud-hidden"), 1500);
  setTimeout(() => centerCaption.classList.remove("hud-hidden"), 1850);
  setTimeout(() => hudDock.classList.remove("hud-hidden"), 2150);

  // Rotación automática de frases
  setInterval(() => {
    phraseIndex = (phraseIndex + 1) % CONFIG.heroPhrases.length;
    heroPhraseEl.style.opacity = "0";
    setTimeout(() => {
      heroPhraseEl.textContent = CONFIG.heroPhrases[phraseIndex];
      heroPhraseEl.style.opacity = "1";
    }, 300);
  }, 4200);

  // Fuegos aleatorios continuos
  setInterval(() => {
    if (Math.random() > 0.35) {
      spawnFirework(
        window.innerWidth * (0.12 + Math.random() * 0.76),
        window.innerHeight * (0.15 + Math.random() * 0.45)
      );
    }
  }, 2400);
});

/* =========================================
   MODALES INTERACTIVOS
   ========================================= */
document.querySelectorAll(".dock-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.card;
    const data = CONFIG.cards[key];
    if (!data) return;
    modalDate.textContent = data.date;
    modalTitle.textContent = data.title;
    modalBody.textContent = data.body;
    modalAction.textContent = data.action;
    modalOverlay.classList.add("open");
    modalOverlay.setAttribute("aria-hidden", "false");
  });
});

function closeModal() {
  modalOverlay.classList.remove("open");
  modalOverlay.setAttribute("aria-hidden", "true");
}

modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});
modalAction.addEventListener("click", () => {
  closeModal();
  launchVolley(7);
});

/* =========================================
   BUCLE PRINCIPAL DE ANIMACIÓN
   ========================================= */
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  // Viaje de cámara (warp-in) y zoom suave
  if (hasEntered) {
    const prog = Math.min(1, (performance.now() - introStartTime) / 2200);
    const eased = easeOutExpo(prog);
    if (prog < 1) {
      camera.position.z = 120 - (120 - targetZoom) * eased;
    } else {
      camera.position.z += (targetZoom - camera.position.z) * 0.08;
    }

    // Convergencia de partículas del corazón
    const pos = heartGeo.attributes.position.array;
    for (let i = 0; i < heartCount * 3; i++) {
      pos[i] += (heartTargets[i] - pos[i]) * 0.045;
    }
    heartGeo.attributes.position.needsUpdate = true;
  }

  // Palpitación y rotación del corazón
  const pulse = 1 + Math.sin(elapsed * 2.6) * 0.045;
  heartPoints.scale.set(pulse, pulse, pulse);
  heartPoints.rotation.y += (targetRotY - heartPoints.rotation.y) * 0.08 + 0.0025;
  heartPoints.rotation.x += (targetRotX - heartPoints.rotation.x) * 0.08;

  // Movimiento sutil del fondo estrellado
  stars.rotation.y += 0.0004;
  stars.rotation.x += 0.00015;

  renderer.render(scene, camera);
  updateFireworks();
}

animate();
