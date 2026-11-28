
"use strict";

/* ==========================================
   SHADOW RUN — THE LAST DIMENSION
   VERSION 2.0
   ========================================== */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const $ = (id) => document.getElementById(id);

const screens = {
  main: $("mainMenu"),
  settings: $("settingsMenu"),
  pause: $("pauseMenu"),
  gameover: $("gameOverMenu"),
  victory: $("victoryMenu")
};

const hud = $("gameHUD");
const mobileControls = $("mobileControls");
const notification = $("notification");

let W = innerWidth;
let H = innerHeight;
let dpr = Math.min(devicePixelRatio || 1, 2);

let state = "menu";
let lastTime = 0;
let elapsed = 0;
let cameraX = 0;
let currentLevel = 0;
let score = 0;
let totalCrystals = 0;
let collected = 0;
let notificationTimer = 0;
let soundEnabled = true;
let audioContext = null;
let quality = "high";

const keys = {};
const particles = [];
const stars = [];

const input = {
  left: false,
  right: false,
  jump: false,
  dash: false
};

/* ==========================================
   DIMENSIONS
   ========================================== */

const LEVELS = [
  {
    name: "NEON CITY",
    subtitle: "LA VILLE OUBLIÉE",
    sky1: "#09091f",
    sky2: "#30105a",
    accent: "#b65cff",
    accent2: "#38e8ff",
    length: 3300,
    startY: 0,
    platforms: [
      [0, 570, 600, 80],
      [700, 510, 220, 22],
      [1020, 445, 200, 22],
      [1300, 510, 240, 22],
      [1620, 445, 200, 22],
      [1920, 520, 250, 22],
      [2240, 455, 200, 22],
      [2540, 510, 220, 22],
      [2820, 570, 480, 80]
    ],
    crystals: [
      [300, 490], [760, 430], [1090, 365],
      [1380, 430], [1690, 365], [2010, 440],
      [2320, 375], [2610, 430], [2980, 490]
    ],
    enemies: [
      [820, 478, 45, 28],
      [1450, 478, 45, 28],
      [2050, 488, 45, 28],
      [2670, 478, 45, 28]
    ]
  },
  {
    name: "SKY KINGDOM",
    subtitle: "LE ROYAUME CÉLESTE",
    sky1: "#071b37",
    sky2: "#155e91",
    accent: "#42d9ff",
    accent2: "#b5f7ff",
    length: 3500,
    startY: 0,
    platforms: [
      [0, 570, 450, 80],
      [530, 490, 190, 22],
      [800, 415, 180, 22],
      [1060, 350, 190, 22],
      [1340, 440, 220, 22],
      [1660, 500, 180, 22],
      [1920, 420, 190, 22],
      [2200, 350, 220, 22],
      [2510, 440, 190, 22],
      [2780, 500, 190, 22],
      [3070, 570, 430, 80]
    ],
    crystals: [
      [590, 420], [860, 345], [1120, 280],
      [1410, 370], [1710, 430], [1980, 350],
      [2270, 280], [2570, 370], [2840, 430],
      [3200, 490]
    ],
    enemies: [
      [610, 458, 40, 25],
      [1390, 408, 40, 25],
      [1970, 388, 40, 25],
      [2840, 468, 40, 25]
    ]
  },
  {
    name: "LOST DIMENSION",
    subtitle: "LA DIMENSION PERDUE",
    sky1: "#18091c",
    sky2: "#641a42",
    accent: "#ff55b9",
    accent2: "#ffad75",
    length: 3700,
    startY: 0,
    platforms: [
      [0, 570, 400, 80],
      [480, 500, 170, 22],
      [730, 430, 170, 22],
      [980, 360, 170, 22],
      [1230, 450, 180, 22],
      [1500, 510, 180, 22],
      [1780, 430, 180, 22],
      [2050, 350, 180, 22],
      [2320, 440, 180, 22],
      [2600, 500, 180, 22],
      [2880, 410, 200, 22],
      [3180, 570, 520, 80]
    ],
    crystals: [
      [530, 430], [780, 360], [1030, 290],
      [1290, 380], [1560, 440], [1840, 360],
      [2110, 280], [2380, 370], [2660, 430],
      [2940, 340], [3300, 490]
    ],
    enemies: [
      [540, 468, 40, 25],
      [1290, 418, 40, 25],
      [1840, 398, 40, 25],
      [2660, 468, 40, 25],
      [3250, 538, 40, 25]
    ]
  },
  {
    name: "FINAL FRONTIER",
    subtitle: "LA DERNIÈRE DIMENSION",
    sky1: "#080e20",
    sky2: "#243c75",
    accent: "#f7d76b",
    accent2: "#8df5ff",
    length: 4000,
    startY: 0,
    platforms: [
      [0, 570, 360, 80],
      [440, 490, 160, 22],
      [680, 410, 160, 22],
      [920, 330, 160, 22],
      [1160, 430, 170, 22],
      [1410, 500, 170, 22],
      [1670, 420, 160, 22],
      [1910, 330, 180, 22],
      [2170, 410, 180, 22],
      [2440, 490, 170, 22],
      [2700, 400, 180, 22],
      [2980, 320, 190, 22],
      [3260, 430, 180, 22],
      [3540, 570, 460, 80]
    ],
    crystals: [
      [480, 420], [720, 340], [960, 260],
      [1200, 360], [1450, 430], [1710, 350],
      [1960, 260], [2220, 340], [2490, 420],
      [2750, 330], [3030, 240], [3310, 360],
      [3620, 490]
    ],
    enemies: [
      [500, 458, 40, 25],
      [1200, 398, 40, 25],
      [1720, 388, 40, 25],
      [2480, 458, 40, 25],
      [3300, 398, 40, 25]
    ]
  }
];

/* ==========================================
   PLAYER
   ========================================== */

function makePlayer() {
  return {
    x: 90,
    y: 430,
    w: 30,
    h: 48,
    vx: 0,
    vy: 0,
    speed: 5.2,
    jumpPower: 12.5,
    grounded: false,
    jumps: 0,
    facing: 1,
    dashTimer: 0,
    dashCooldown: 0,
    invincible: 0,
    checkpointX: 90,
    checkpointY: 430,
    animation: 0
  };
}

let player = makePlayer();
let platforms = [];
let crystals = [];
let enemies = [];
let portal = null;
let checkpoint = null;

/* ==========================================
   RESIZE
   ========================================== */

function resizeCanvas() {
  W = innerWidth;
  H = innerHeight;
  dpr = Math.min(devicePixelRatio || 1, 2);

  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  canvas.style.width = W + "px";
  canvas.style.height = H + "px";

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  stars.length = 0;
  for (let i = 0; i < 100; i++) {
    stars.push({
      x: Math.random() * W,
      y: Math.random() * H,
      size: Math.random() * 2 + 0.3,
      alpha: Math.random() * 0.7 + 0.2
    });
  }
}

addEventListener("resize", resizeCanvas);
resizeCanvas();

/* ==========================================
   LEVEL CREATION
   ========================================== */

function buildLevel(index) {
  currentLevel = index;
  const level = LEVELS[index];

  platforms = level.platforms.map((p, i) => ({
    x: p[0],
    y: p[1],
    w: p[2],
    h: p[3],
    originalY: p[1],
    moving: i > 0 && i % 4 === 2,
    phase: i * 1.7
  }));

  crystals = level.crystals.map((c, i) => ({
    x: c[0],
    y: c[1],
    r: 10,
    collected: false,
    phase: i * 1.3
  }));

  enemies = level.enemies.map((e, i) => ({
    x: e[0],
    y: e[1],
    startX: e[0],
    w: e[2],
    h: e[3],
    range: 65,
    speed: 1.1 + (i % 2) * 0.35,
    direction: i % 2 ? -1 : 1,
    phase: i * 2
  }));

  portal = {
    x: level.length - 150,
    y: 445,
    w: 55,
    h: 125,
    phase: 0
  };

  checkpoint = {
    x: Math.floor(level.length * 0.53),
    y: 400,
    activated: false
  };

  player = makePlayer();
  cameraX = 0;
  particles.length = 0;
  totalCrystals = level.crystals.length;

  updateHUD();
}

/* ==========================================
   GAME STATE
   ========================================== */

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));

  if (screens[name]) {
    screens[name].classList.add("active");
  }
}

function startGame() {
  score = 0;
  collected = 0;
  elapsed = 0;

  buildLevel(0);
  state = "playing";

  showScreen(null);
  hud.classList.remove("hidden");
  mobileControls.classList.remove("hidden");

  notify("DIMENSION 01 : " + LEVELS[0].name);
  playSound(520, 0.12);
}

function restartGame() {
  collected = 0;
  score = 0;
  buildLevel(currentLevel);

  state = "playing";
  showScreen(null);
  hud.classList.remove("hidden");
  mobileControls.classList.remove("hidden");

  notify("MISSION RELANCÉE");
}

function pauseGame() {
  if (state !== "playing") return;

  state = "paused";
  showScreen("pause");
  mobileControls.classList.add("hidden");
}

function resumeGame() {
  if (state !== "paused") return;

  state = "playing";
  showScreen(null);
  mobileControls.classList.remove("hidden");
}

function goToMenu() {
  state = "menu";
  showScreen("main");
  hud.classList.add("hidden");
  mobileControls.classList.add("hidden");
}

function gameOver() {
  state = "gameover";
  showScreen("gameover");
  hud.classList.add("hidden");
  mobileControls.classList.add("hidden");
  playSound(130, 0.35);
}

function victory() {
  state = "victory";
  showScreen("victory");
  hud.classList.add("hidden");
  mobileControls.classList.add("hidden");

  $("finalScore").textContent = score.toLocaleString("fr-FR");
  playSound(850, 0.25);
  setTimeout(() => playSound(1100, 0.3), 180);

  const best = Number(localStorage.getItem("shadowRunBest") || 0);
  if (score > best) {
    localStorage.setItem("shadowRunBest", score);
    notify("NOUVEAU RECORD !");
  }
}

/* ==========================================
   SOUND
   ========================================== */

function playSound(frequency = 440, duration = 0.12) {
  if (!soundEnabled) return;

  try {
    audioContext = audioContext || new (
      window.AudioContext || window.webkitAudioContext
    )();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(
      frequency,
      audioContext.currentTime
    );

    gain.gain.setValueAtTime(0.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    // Le jeu continue même si le son n'est pas disponible.
  }
}

/* ==========================================
   NOTIFICATIONS
   ========================================== */

function notify(message) {
  notification.textContent = message;
  notification.classList.add("show");
  notificationTimer = 2;
}

/* ==========================================
   INPUTS
   ========================================== */

addEventListener("keydown", (e) => {
  keys[e.code] = true;

  if ([
    "ArrowLeft", "ArrowRight", "ArrowUp",
    "Space", "ShiftLeft", "ShiftRight"
  ].includes(e.code)) {
    e.preventDefault();
  }

  if (e.code === "Escape") {
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
  }

  if (
    ["Space", "ArrowUp", "KeyW"].includes(e.code) &&
    !e.repeat
  ) {
    jump();
  }

  if (
    ["ShiftLeft", "ShiftRight", "KeyX"].includes(e.code) &&
    !e.repeat
  ) {
    dash();
  }
});

addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

function bindHold(id, property) {
  const button = $(id);
  if (!button) return;

  const start = (e) => {
    e.preventDefault();
    input[property] = true;
  };

  const end = (e) => {
    e.preventDefault();
    input[property] = false;
  };

  button.addEventListener("pointerdown", start);
  button.addEventListener("pointerup", end);
  button.addEventListener("pointerleave", end);
  button.addEventListener("pointercancel", end);
  button.addEventListener("contextmenu", e => e.preventDefault());
}

bindHold("leftButton", "left");
bindHold("rightButton", "right");

const jumpButton = $("jumpButton");
jumpButton.addEventListener("pointerdown", e => {
  e.preventDefault();
  jump();
});

const dashButton = $("dashButton");
dashButton.addEventListener("pointerdown", e => {
  e.preventDefault();
  dash();
});

/* ==========================================
   PLAYER ACTIONS
   ========================================== */

function jump() {
  if (state !== "playing") return;

  if (player.jumps < 2) {
    player.vy = player.jumps === 0
      ? -player.jumpPower
      : -player.jumpPower * 0.88;

    player.grounded = false;
    player.jumps++;

    createBurst(
      player.x + player.w / 2,
      player.y + player.h,
      10,
      LEVELS[currentLevel].accent2
    );

    playSound(player.jumps === 1 ? 440 : 650, 0.1);
  }
}

function dash() {
  if (state !== "playing") return;
  if (player.dashCooldown > 0) return;

  player.dashTimer = 0.16;
  player.dashCooldown = 0.85;
  player.vx = player.facing * 17;
  player.vy *= 0.25;

  createBurst(
    player.x + player.w / 2,
    player.y + player.h / 2,
    16,
    LEVELS[currentLevel].accent2
  );

  playSound(720, 0.13);
}

/* ==========================================
   PHYSICS
   ========================================== */

function updatePlayer(dt) {
  const level = LEVELS[currentLevel];

  const left = keys.ArrowLeft || keys.KeyA || input.left;
  const right = keys.ArrowRight || keys.KeyD || input.right;

  if (left) {
    player.vx = -player.speed;
    player.facing = -1;
  } else if (right) {
    player.vx = player.speed;
    player.facing = 1;
  } else if (player.dashTimer <= 0) {
    player.vx *= 0.78;
    if (Math.abs(player.vx) < 0.15) player.vx = 0;
  }

  if (player.dashTimer > 0) {
    player.dashTimer -= dt;
  }

  if (player.dashCooldown > 0) {
    player.dashCooldown -= dt;
  }

  if (player.invincible > 0) {
    player.invincible -= dt;
  }

  player.animation += dt * (Math.abs(player.vx) > 0.5 ? 13 : 3);

  player.vy += 0.62;
  player.vy = Math.min(player.vy, 17);

  const previousBottom = player.y + player.h;

  player.x += player.vx;
  player.x = Math.max(0, Math.min(player.x, level.length - player.w));

  player.y += player.vy;
  player.grounded = false;

  if (player.vy >= 0) {
    for (const p of platforms) {
      const currentBottom = player.y + player.h;

      if (
        player.x + player.w > p.x + 3 &&
        player.x < p.x + p.w - 3 &&
        previousBottom <= p.y + 10 &&
        currentBottom >= p.y &&
        player.y < p.y
      ) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.grounded = true;
        player.jumps = 0;
      }
    }
  }

  if (player.y > H + 250) {
    gameOver();
    return;
  }

  const targetCamera = player.x - W * 0.35;
  cameraX += (targetCamera - cameraX) * 0.09;
  cameraX = Math.max(0, Math.min(cameraX, level.length - W));

  if (cameraX < 0) cameraX = 0;
}

/* ==========================================
   WORLD UPDATE
   ========================================== */

function updateWorld(dt) {
  elapsed += dt;

  for (const p of platforms) {
    if (p.moving) {
      p.y = p.originalY + Math.sin(elapsed * 1.8 + p.phase) * 28;
    }
  }

  for (const enemy of enemies) {
    enemy.x += enemy.direction * enemy.speed;

    if (
      enemy.x > enemy.startX + enemy.range ||
      enemy.x < enemy.startX - enemy.range
    ) {
      enemy.direction *= -1;
    }
  }

  for (const c of crystals) {
    c.phase += dt * 3;

    if (c.collected) continue;

    const dx = player.x + player.w / 2 - c.x;
    const dy = player.y + player.h / 2 - c.y;

    if (Math.hypot(dx, dy) < 27) {
      c.collected = true;
      collected++;
      score += 100;

      createBurst(c.x, c.y, 15, LEVELS[currentLevel].accent2);
      playSound(950, 0.12);
      notify("+100 CRISTAUX");

      updateHUD();
    }
  }

  portal.phase += dt * 2;

  if (
    !checkpoint.activated &&
    player.x > checkpoint.x
  ) {
    checkpoint.activated = true;
    player.checkpointX = checkpoint.x;
    player.checkpointY = 350;
    score += 200;

    notify("CHECKPOINT ACTIVÉ");
    playSound(600, 0.2);
  }

  for (const enemy of enemies) {
    if (
      player.invincible <= 0 &&
      player.x + player.w > enemy.x &&
      player.x < enemy.x + enemy.w &&
      player.y + player.h > enemy.y &&
      player.y < enemy.y + enemy.h
    ) {
      player.invincible = 1.2;
      player.vy = -8;
      player.vx = -player.facing * 5;

      createBurst(
        player.x + player.w / 2,
        player.y + player.h / 2,
        18,
        "#ff4f83"
      );

      playSound(180, 0.18);
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05;
    p.life -= dt;

    if (p.life <= 0) particles.splice(i, 1);
  }

  if (
    player.x + player.w > portal.x &&
    player.x < portal.x + portal.w &&
    player.y + player.h > portal.y &&
    player.y < portal.y + portal.h
  ) {
    nextLevel();
  }

  if (notificationTimer > 0) {
    notificationTimer -= dt;

    if (notificationTimer <= 0) {
      notification.classList.remove("show");
    }
  }

  updateHUD();
}

function nextLevel() {
  score += 500;

  if (currentLevel < LEVELS.length - 1) {
    const next = currentLevel + 1;
    buildLevel(next);

    notify("DIMENSION " + String(next + 1).padStart(2, "0"));
    playSound(750, 0.3);
  } else {
    victory();
  }
}

function updateHUD() {
  $("levelDisplay").textContent =
    String(currentLevel + 1).padStart(2, "0");

  $("crystalDisplay").textContent = collected;
  $("scoreDisplay").textContent = score.toLocaleString("fr-FR");

  const progress = Math.min(
    100,
    (player.x / LEVELS[currentLevel].length) * 100
  );

  $("progressBar").style.width = progress + "%";
}

/* ==========================================
   PARTICLES
   ========================================== */

function createBurst(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 4 + 1;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: Math.random() * 0.7 + 0.25,
      maxLife: 1,
      size: Math.random() * 4 + 2,
      color
    });
  }
}

/* ==========================================
   BACKGROUND
   ========================================== */

function drawBackground() {
  const level = LEVELS[currentLevel];
  const gradient = ctx.createLinearGradient(0, 0, 0, H);

  gradient.addColorStop(0, level.sky1);
  gradient.addColorStop(1, level.sky2);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(
    W * 0.5, H * 0.45, 10,
    W * 0.5, H * 0.45, H * 0.8
  );

  glow.addColorStop(0, level.accent + "30");
  glow.addColorStop(1, "transparent");

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Étoiles
  for (const star of stars) {
    ctx.globalAlpha = star.alpha * (0.7 + Math.sin(elapsed * 2 + star.x) * 0.3);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(
      (star.x - cameraX * 0.12 + W * 5) % W,
      star.y,
      star.size,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Silhouettes de bâtiments
  drawCity();
}

function drawCity() {
  const level = LEVELS[currentLevel];
  const offset = cameraX * 0.25;

  for (let i = 0; i < 18; i++) {
    const bw = 45 + (i * 17 % 65);
    const bh = 100 + (i * 43 % 210);
    const x = ((i * 135 - offset) % (W + 200) + W + 200) % (W + 200) - 100;

    ctx.fillStyle = "rgba(8,7,26,.42)";
    ctx.fillRect(x, H - bh, bw, bh);

    ctx.fillStyle = level.accent + "55";

    for (let wy = H - bh + 15; wy < H - 12; wy += 25) {
      for (let wx = x + 10; wx < x + bw - 8; wx += 18) {
        if ((Math.floor(wx + wy) % 3) !== 0) {
          ctx.fillRect(wx, wy, 4, 7);
        }
      }
    }
  }
}

/* ==========================================
   DRAW PLATFORMS
   ========================================== */

function drawPlatforms() {
  const level = LEVELS[currentLevel];

  for (const p of platforms) {
    const x = p.x - cameraX;

    if (x + p.w < -50 || x > W + 50) continue;

    const gradient = ctx.createLinearGradient(
      x, p.y, x, p.y + p.h
    );

    gradient.addColorStop(0, level.accent);
    gradient.addColorStop(0.12, "#241747");
    gradient.addColorStop(1, "#080817");

    ctx.save();

    ctx.shadowColor = level.accent;
    ctx.shadowBlur = 17;

    ctx.fillStyle = gradient;
    ctx.fillRect(x, p.y, p.w, p.h);

    ctx.shadowBlur = 0;
    ctx.fillStyle = level.accent2;
    ctx.fillRect(x, p.y, p.w, 3);

    ctx.fillStyle = "rgba(255,255,255,.08)";
    ctx.fillRect(x + 5, p.y + 8, p.w - 10, 2);

    ctx.restore();
  }
}

/* ==========================================
   DRAW CRYSTALS
   ========================================== */

function drawCrystals() {
  for (const c of crystals) {
    if (c.collected) continue;

    const x = c.x - cameraX;
    const y = c.y + Math.sin(c.phase) * 5;

    if (x < -40 || x > W + 40) continue;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(c.phase) * 0.15);

    ctx.shadowColor = LEVELS[currentLevel].accent2;
    ctx.shadowBlur = 22;

    ctx.fillStyle = LEVELS[currentLevel].accent2;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(9, -3);
    ctx.lineTo(0, 13);
    ctx.lineTo(-9, -3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(3, -2);
    ctx.lineTo(0, 5);
    ctx.lineTo(-3, -2);
    ctx.fill();

    ctx.restore();
  }
}

/* ==========================================
   DRAW ENEMIES
   ========================================== */

function drawEnemies() {
  for (const e of enemies) {
    const x = e.x - cameraX;

    if (x < -60 || x > W + 60) continue;

    ctx.save();
    ctx.shadowColor = "#ff397c";
    ctx.shadowBlur = 18;

    ctx.fillStyle = "#32102e";
    ctx.beginPath();
    ctx.roundRect(x, e.y, e.w, e.h, 8);
    ctx.fill();

    ctx.fillStyle = "#ff397c";
    ctx.fillRect(x + 7, e.y + 8, e.w - 14, 5);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + 11, e.y + 9, 4, 3);
    ctx.fillRect(x + e.w - 15, e.y + 9, 4, 3);

    ctx.restore();
  }
}

/* ==========================================
   DRAW CHECKPOINT
   ========================================== */

function drawCheckpoint() {
  const x = checkpoint.x - cameraX;

  if (x < -50 || x > W + 50) return;

  ctx.save();

  ctx.strokeStyle = checkpoint.activated
    ? "#45f5ff"
    : "#9b78c9";

  ctx.lineWidth = 3;
  ctx.shadowColor = ctx.strokeStyle;
  ctx.shadowBlur = 16;

  ctx.beginPath();
  ctx.moveTo(x, 570);
  ctx.lineTo(x, 485);
  ctx.stroke();

  ctx.fillStyle = checkpoint.activated ? "#45f5ff" : "#9b78c9";
  ctx.beginPath();
  ctx.moveTo(x, 485);
  ctx.lineTo(x + 27, 496);
  ctx.lineTo(x, 507);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/* ==========================================
   DRAW PORTAL
   ========================================== */

function drawPortal() {
  const x = portal.x - cameraX;
  const y = portal.y + Math.sin(portal.phase) * 5;
  const color = LEVELS[currentLevel].accent2;

  if (x < -100 || x > W + 100) return;

  ctx.save();
  ctx.translate(x + portal.w / 2, y + portal.h / 2);

  ctx.shadowColor = color;
  ctx.shadowBlur = 35;

  ctx.strokeStyle = color;
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.ellipse(
    0, 0,
    25 + Math.sin(portal.phase * 2) * 3,
    58,
    0, 0, Math.PI * 2
  );
  ctx.stroke();

  ctx.globalAlpha = 0.55;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 50, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 1;
  ctx.restore();
}

/* ==========================================
   DRAW PLAYER
   ========================================== */

function drawPlayer() {
  const x = player.x - cameraX;
  const y = player.y;

  if (player.invincible > 0 && Math.floor(elapsed * 15) % 2 === 0) {
    return;
  }

  ctx.save();

  if (player.dashTimer > 0) {
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = LEVELS[currentLevel].accent2;

    for (let i = 1; i <= 3; i++) {
      ctx.fillRect(
        x - player.facing * i * 13,
        y + 5,
        player.w,
        player.h - 10
      );
    }

    ctx.globalAlpha = 1;
  }

  ctx.shadowColor = LEVELS[currentLevel].accent;
  ctx.shadowBlur = 20;

  const bodyGradient = ctx.createLinearGradient(
    x, y, x + player.w, y + player.h
  );

  bodyGradient.addColorStop(0, "#e5d7ff");
  bodyGradient.addColorStop(0.35, "#9a62f4");
  bodyGradient.addColorStop(1, "#39216e");

  ctx.fillStyle = bodyGradient;

  ctx.beginPath();
  ctx.roundRect(x + 3, y + 12, player.w - 6, 34, 7);
  ctx.fill();

  // Tête
  ctx.fillStyle = "#d6c6ff";
  ctx.beginPath();
  ctx.arc(x + 15, y + 9, 9, 0, Math.PI * 2);
  ctx.fill();

  // Visière
  ctx.fillStyle = LEVELS[currentLevel].accent2;
  ctx.shadowColor = LEVELS[currentLevel].accent2;
  ctx.shadowBlur = 12;
  ctx.fillRect(
    player.facing === 1 ? x + 14 : x + 3,
    y + 6,
    11,
    4
  );

  // Jambes animées
  const legSwing = Math.sin(player.animation) * (
    Math.abs(player.vx) > 0.5 ? 5 : 1
  );

  ctx.shadowBlur = 8;
  ctx.fillStyle = "#24134c";

  ctx.fillRect(x + 6, y + 40, 7, 9 + legSwing);
  ctx.fillRect(x + 17, y + 40, 7, 9 - legSwing);

  // Lumière sur le torse
  ctx.fillStyle = "#ffffff";
  ctx.globalAlpha = 0.8;
  ctx.fillRect(x + 9, y + 18, 3, 12);

  ctx.restore();
}

/* ==========================================
   DRAW PARTICLES
   ========================================== */

function drawParticles() {
  for (const p of particles) {
    ctx.save();

    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.arc(
      p.x - cameraX,
      p.y,
      p.size,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
  }
}

/* ==========================================
   LEVEL TITLE
   ========================================== */

function drawLevelTitle() {
  if (state !== "playing" || elapsed > 4) return;

  const alpha = Math.min(1, (4 - elapsed) / 1.5);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = "center";

  ctx.font = "bold 12px Orbitron, sans-serif";
  ctx.fillStyle = LEVELS[currentLevel].accent2;
  ctx.fillText(
    "DIMENSION " + String(currentLevel + 1).padStart(2, "0"),
    W / 2,
    H * 0.28
  );

  ctx.font = "bold 30px Orbitron, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = LEVELS[currentLevel].accent;
  ctx.shadowBlur = 20;
  ctx.fillText(LEVELS[currentLevel].name, W / 2, H * 0.34);

  ctx.restore();
}

/* ==========================================
   RENDER
   ========================================== */

function render() {
  ctx.clearRect(0, 0, W, H);

  drawBackground();

  if (state === "playing" || state === "paused") {
    drawPlatforms();
    drawCheckpoint();
    drawCrystals();
    drawEnemies();
    drawPortal();
    drawParticles();
    drawPlayer();
    drawLevelTitle();
  } else {
    // Aperçu animé dans le menu
    drawMenuScene();
  }
}

function drawMenuScene() {
  const time = performance.now() * 0.001;

  ctx.save();

  // Plateformes décoratives
  for (let i = 0; i < 7; i++) {
    const x = W * 0.12 + i * W * 0.15;
    const y = H * 0.76 + Math.sin(time + i) * 15;

    ctx.shadowColor = "#a855f7";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "rgba(100,50,180,.5)";

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 75, y - 10);
    ctx.lineTo(x + 100, y + 5);
    ctx.lineTo(x + 20, y + 18);
    ctx.closePath();
    ctx.fill();
  }

  // Portail décoratif
  ctx.translate(W * 0.5, H * 0.69);
  ctx.strokeStyle = "#b65cff";
  ctx.shadowColor = "#b65cff";
  ctx.shadowBlur = 30;
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.ellipse(
    0, 0,
    36 + Math.sin(time * 2) * 5,
    75,
    0, 0, Math.PI * 2
  );
  ctx.stroke();

  ctx.restore();
}

/* ==========================================
   MAIN LOOP
   ========================================== */

function update(dt) {
  if (notificationTimer > 0 && state !== "playing") {
    notificationTimer -= dt;

    if (notificationTimer <= 0) {
      notification.classList.remove("show");
    }
  }

  if (state !== "playing") return;

  updatePlayer(dt);
  if (state !== "playing") return;

  updateWorld(dt);
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000 || 0, 0.035);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

/* ==========================================
   BUTTONS
   ========================================== */

$("playButton").addEventListener("click", startGame);

$("settingsButton").addEventListener("click", () => {
  showScreen("settings");
});

$("backButton").addEventListener("click", () => {
  showScreen("main");
});

$("pauseButton").addEventListener("click", pauseGame);
$("resumeButton").addEventListener("click", resumeGame);
$("restartButton").addEventListener("click", restartGame);
$("menuButton").addEventListener("click", goToMenu);

$("retryButton").addEventListener("click", restartGame);
$("gameOverMenuButton").addEventListener("click", goToMenu);
$("victoryMenuButton").addEventListener("click", goToMenu);

/* ==========================================
   SETTINGS
   ========================================== */

$("volumeSlider").addEventListener("input", (e) => {
  soundEnabled = Number(e.target.value) > 0;
});

$("qualitySelect").addEventListener("change", (e) => {
  quality = e.target.value;
  notify("QUALITÉ : " + quality.toUpperCase());
});

const savedVolume = localStorage.getItem("shadowRunVolume");

if (savedVolume !== null) {
  $("volumeSlider").value = savedVolume;
  soundEnabled = Number(savedVolume) > 0;
}

$("volumeSlider").addEventListener("change", (e) => {
  localStorage.setItem("shadowRunVolume", e.target.value);
});

/* ==========================================
   TOUCH SAFETY
   ========================================== */

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "playing") {
    pauseGame();
  }
});

addEventListener("blur", () => {
  input.left = false;
  input.right = false;
  keys.ArrowLeft = false;
  keys.ArrowRight = false;
});

/* ==========================================
   INITIALIZATION
   ========================================== */

showScreen("main");
hud.classList.add("hidden");
mobileControls.classList.add("hidden");

console.log("SHADOW RUN 2.0 — GAME ENGINE INITIALIZED");
