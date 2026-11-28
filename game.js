
"use strict";

/* =========================================
   SHADOW RUN — THE LAST DIMENSION
   Moteur de jeu 2D
========================================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const $ = id => document.getElementById(id);

let W = 0;
let H = 0;
let DPR = 1;

let state = "menu";
let lastTime = 0;
let elapsed = 0;
let cameraX = 0;
let shake = 0;

let score = 0;
let collected = 0;
let currentLevel = 0;
let soundEnabled = true;
let volume = 0.35;
let audioContext = null;
let notificationTimer = 0;

const keys = {};
const touch = {
  left: false,
  right: false,
  slide: false
};

let jumpQueued = false;
let player;
let platforms = [];
let crystals = [];
let enemies = [];
let particles = [];
let stars = [];

const LEVELS = [
  {
    name: "NEON CITY",
    sky1: "#080817",
    sky2: "#24205b",
    accent: "#00eaff",
    length: 2700,
    speed: 330,
    description: "LA VILLE NÉON"
  },
  {
    name: "LOST FOREST",
    sky1: "#061a1a",
    sky2: "#123d42",
    accent: "#58ffb0",
    length: 3000,
    speed: 350,
    description: "LA FORÊT PERDUE"
  },
  {
    name: "THE ABYSS",
    sky1: "#09051d",
    sky2: "#33114c",
    accent: "#d16aff",
    length: 3300,
    speed: 370,
    description: "LES ABYSSES"
  },
  {
    name: "FINAL DIMENSION",
    sky1: "#20051c",
    sky2: "#56133f",
    accent: "#ff55b8",
    length: 3500,
    speed: 390,
    description: "DIMENSION FINALE"
  }
];

const GRAVITY = 1800;
const GROUND_Y_RATIO = 0.82;

/* =========================================
   INITIALISATION
========================================= */

function resize() {
  const rect = canvas.getBoundingClientRect();

  W = rect.width;
  H = rect.height;
  DPR = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

window.addEventListener("resize", resize);
resize();

function groundY() {
  return H * GROUND_Y_RATIO;
}

function makePlayer() {
  return {
    x: 90,
    y: groundY() - 70,
    w: 38,
    h: 62,
    vx: 0,
    vy: 0,
    speed: 330,
    jumpPower: 650,
    jumps: 0,
    maxJumps: 2,
    onGround: false,
    sliding: false,
    invulnerable: 0,
    anim: 0,
    facing: 1
  };
}

/* =========================================
   NIVEAUX
========================================= */

function buildLevel(index) {
  currentLevel = index;
  const level = LEVELS[index];

  platforms = [];
  crystals = [];
  enemies = [];
  particles = [];

  const base = groundY();

  // Sol principal
  platforms.push({
    x: 0,
    y: base,
    w: level.length,
    h: H - base + 200,
    ground: true
  });

  // Plateformes générées
  const pattern = [
    [340, -115, 145],
    [610, -180, 125],
    [880, -100, 160],
    [1160, -190, 130],
    [1460, -125, 150],
    [1750, -210, 135],
    [2050, -120, 160],
    [2350, -180, 145]
  ];

  pattern.forEach((p, i) => {
    const x = p[0];
    const y = base + p[1];

    platforms.push({
      x,
      y,
      w: p[2],
      h: 18,
      moving: i === 3 || i === 6,
      originalY: y,
      phase: i * 1.7
    });

    for (let j = 0; j < 3; j++) {
      crystals.push({
        x: x + 25 + j * 35,
        y: y - 45 - Math.sin(j) * 10,
        collected: false,
        rotation: 0
      });
    }
  });

  // Cristaux au sol
  for (let x = 200; x < level.length - 250; x += 310) {
    crystals.push({
      x,
      y: base - 65,
      collected: false,
      rotation: 0
    });
  }

  // Ennemis
  for (let x = 500; x < level.length - 300; x += 690) {
    enemies.push({
      x,
      startX: x,
      y: base - 42,
      w: 35,
      h: 42,
      direction: 1,
      range: 75,
      speed: 65,
      alive: true,
      anim: Math.random() * 5
    });
  }

  player = makePlayer();
  cameraX = 0;

  stars = Array.from({ length: 100 }, () => ({
    x: Math.random() * 4000,
    y: Math.random() * H * 0.75,
    size: Math.random() * 2 + 0.4,
    phase: Math.random() * 6
  }));

  updateHUD();
}

/* =========================================
   AUDIO
========================================= */

function playSound(frequency = 440, duration = 0.1, type = "sine") {
  if (!soundEnabled || volume <= 0) return;

  try {
    if (!audioContext) {
      audioContext = new (
        window.AudioContext || window.webkitAudioContext
      )();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
      frequency,
      audioContext.currentTime
    );

    gain.gain.setValueAtTime(
      volume * 0.15,
      audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    console.warn("Audio indisponible :", error);
  }
}

function collectSound() {
  playSound(880, 0.12, "sine");
  setTimeout(() => playSound(1200, 0.08), 50);
}

/* =========================================
   INTERFACE
========================================= */

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.add("hidden");
  });

  if (id) $(id).classList.remove("hidden");
}

function startGame() {
  score = 0;
  collected = 0;

  buildLevel(0);

  state = "playing";

  showScreen(null);
  $("hud").classList.remove("hidden");

  if (isTouchDevice()) {
    $("mobile-controls").classList.remove("hidden");
  }

  showNotification("BIENVENUE DANS LA DIMENSION");
  playSound(550, 0.3);
}

function pauseGame() {
  if (state !== "playing") return;

  state = "paused";
  showScreen("pause-screen");
}

function resumeGame() {
  if (state !== "paused") return;

  state = "playing";
  showScreen(null);
}

function restartGame() {
  score = 0;
  collected = 0;
  buildLevel(currentLevel);

  state = "playing";
  showScreen(null);
  $("hud").classList.remove("hidden");

  if (isTouchDevice()) {
    $("mobile-controls").classList.remove("hidden");
  }

  updateHUD();
}

function goToMenu() {
  state = "menu";

  showScreen("main-menu");
  $("hud").classList.add("hidden");
  $("mobile-controls").classList.add("hidden");

  cameraX = 0;
}

function gameOver() {
  if (state !== "playing") return;

  state = "gameover";

  $("hud").classList.add("hidden");
  $("mobile-controls").classList.add("hidden");

  $("finalScore").textContent = score;
  showScreen("gameover-screen");

  playSound(150, 0.5, "sawtooth");
}

function victory() {
  state = "victory";

  $("hud").classList.add("hidden");
  $("mobile-controls").classList.add("hidden");

  const best = Math.max(
    score,
    Number(localStorage.getItem("shadowBest") || 0)
  );

  localStorage.setItem("shadowBest", best);

  $("victoryScore").textContent = score;
  showScreen("victory-screen");

  playSound(800, 0.4);
}

function showNotification(message) {
  const el = $("notification");

  el.textContent = message;
  el.classList.remove("hidden");

  notificationTimer = 2.2;
}

function updateHUD() {
  $("score").textContent = String(score).padStart(6, "0");
  $("coins").textContent = collected;
  $("levelName").textContent = LEVELS[currentLevel].name;

  const progress = Math.min(
    100,
    (player.x / LEVELS[currentLevel].length) * 100
  );

  $("progressBar").style.width = progress + "%";
}

/* =========================================
   PARTICULES
========================================= */

function addParticles(x, y, color, count = 10) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 230;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.4 + Math.random() * 0.7,
      maxLife: 1.1,
      size: 2 + Math.random() * 5,
      color
    });
  }
}

function updateParticles(dt) {
  particles.forEach(p => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 250 * dt;
    p.life -= dt;
  });

  particles = particles.filter(p => p.life > 0);
}

/* =========================================
   COLLISIONS
========================================= */

function overlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function collidePlatforms() {
  const wasFalling = player.vy >= 0;

  player.onGround = false;

  if (!wasFalling) return;

  for (const p of platforms) {
    if (
      player.x + player.w > p.x &&
      player.x < p.x + p.w &&
      player.y + player.h >= p.y &&
      player.y + player.h <= p.y + p.h + 20
    ) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.jumps = 0;
    }
  }
}

/* =========================================
   SAUT ET MOUVEMENT
========================================= */

function jump() {
  if (state !== "playing") return;

  if (player.jumps < player.maxJumps) {
    player.vy = -player.jumpPower;
    player.jumps++;
    player.onGround = false;

    addParticles(
      player.x + player.w / 2,
      player.y + player.h,
      LEVELS[currentLevel].accent,
      8
    );

    playSound(player.jumps === 1 ? 550 : 780, 0.12);
  }
}

function updatePlayer(dt) {
  const speed = LEVELS[currentLevel].speed;

  const left = keys["ArrowLeft"] || keys["q"] || touch.left;
  const right = keys["ArrowRight"] || keys["d"] || touch.right;

  player.sliding = (
    keys["Shift"] || touch.slide
  ) && player.onGround;

  player.h = player.sliding ? 35 : 62;

  let direction = 0;

  if (left) direction -= 1;
  if (right) direction += 1;

  if (direction !== 0) {
    player.vx = direction * speed;
    player.facing = direction;
  } else {
    player.vx *= Math.pow(0.001, dt);
  }

  player.x += player.vx * dt;

  player.x = Math.max(0, Math.min(
    player.x,
    LEVELS[currentLevel].length - player.w
  ));

  player.vy += GRAVITY * dt;
  player.y += player.vy * dt;

  collidePlatforms();

  player.anim += dt * (
    Math.abs(player.vx) > 20 ? 12 : 3
  );

  if (player.invulnerable > 0) {
    player.invulnerable -= dt;
  }

  if (player.y > H + 150) {
    gameOver();
  }
}

/* =========================================
   ENNEMIS ET CRISTAUX
========================================= */

function updateCrystals(dt) {
  crystals.forEach(c => {
    if (c.collected) return;

    c.rotation += dt * 2;

    const box = {
      x: c.x - 12,
      y: c.y - 12,
      w: 24,
      h: 24
    };

    if (overlap(player, box)) {
      c.collected = true;
      score += 100;
      collected++;

      addParticles(
        c.x,
        c.y,
        LEVELS[currentLevel].accent,
        12
      );

      collectSound();
      updateHUD();
    }
  });
}

function updateEnemies(dt) {
  enemies.forEach(enemy => {
    if (!enemy.alive) return;

    enemy.x += enemy.direction * enemy.speed * dt;
    enemy.anim += dt * 5;

    if (enemy.x > enemy.startX + enemy.range) {
      enemy.direction = -1;
    }

    if (enemy.x < enemy.startX - enemy.range) {
      enemy.direction = 1;
    }

    if (overlap(player, enemy)) {
      if (
        player.vy > 100 &&
        player.y + player.h < enemy.y + 25
      ) {
        enemy.alive = false;
        player.vy = -380;
        score += 250;

        addParticles(
          enemy.x + enemy.w / 2,
          enemy.y + enemy.h / 2,
          "#ff38c7",
          18
        );

        playSound(250, 0.2, "square");
        updateHUD();
      } else if (player.invulnerable <= 0) {
        player.invulnerable = 1.2;
        player.vy = -400;
        player.x -= player.facing * 65;

        shake = 12;

        addParticles(
          player.x,
          player.y,
          "#ff38c7",
          15
        );

        playSound(120, 0.25, "sawtooth");
      }
    }
  });
}

/* =========================================
   PASSAGE ENTRE LES DIMENSIONS
========================================= */

function checkPortal() {
  const end = LEVELS[currentLevel].length;

  if (player.x > end - 190) {
    if (currentLevel < LEVELS.length - 1) {
      const next = currentLevel + 1;

      showNotification(
        "TRANSITION : " + LEVELS[next].name
      );

      score += 500;

      buildLevel(next);
      player.x = 80;

      playSound(700, 0.3);
      updateHUD();
    } else {
      score += 1000;
      victory();
    }
  }
}

/* =========================================
   MISE À JOUR DU JEU
========================================= */

function update(dt) {
  elapsed += dt;

  if (state !== "playing") {
    updateParticles(dt);
    return;
  }

  updatePlayer(dt);

  if (state !== "playing") return;

  updateCrystals(dt);
  updateEnemies(dt);

  // Plateformes mobiles
  platforms.forEach(p => {
    if (p.moving) {
      p.y = p.originalY + Math.sin(
        elapsed * 1.5 + p.phase
      ) * 35;
    }
  });

  updateParticles(dt);

  // Caméra
  cameraX += (
    player.x - W * 0.32 - cameraX
  ) * Math.min(1, dt * 5);

  cameraX = Math.max(
    0,
    Math.min(
      cameraX,
      LEVELS[currentLevel].length - W
    )
  );

  if (shake > 0) {
    shake *= Math.pow(0.03, dt);
    if (shake < 0.2) shake = 0;
  }

  checkPortal();
  updateHUD();

  if (notificationTimer > 0) {
    notificationTimer -= dt;

    if (notificationTimer <= 0) {
      $("notification").classList.add("hidden");
    }
  }
}

/* =========================================
   DESSIN DU CIEL
========================================= */

function drawBackground() {
  const level = LEVELS[currentLevel] || LEVELS[0];

  const gradient = ctx.createLinearGradient(0, 0, 0, H);

  gradient.addColorStop(0, level.sky1);
  gradient.addColorStop(1, level.sky2);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Étoiles
  stars.forEach(s => {
    const x = (
      s.x - cameraX * 0.12 + 5000
    ) % (W + 100);

    const alpha = 0.3 + (
      Math.sin(elapsed * 2 + s.phase) + 1
    ) * 0.25;

    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillRect(x, s.y, s.size, s.size);
  });

  // Lueur atmosphérique
  const glow = ctx.createRadialGradient(
    W * 0.7, H * 0.35, 10,
    W * 0.7, H * 0.35, W * 0.6
  );

  glow.addColorStop(0, level.accent + "22");
  glow.addColorStop(1, "transparent");

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Bâtiments en arrière-plan
  const buildingWidth = 100;
  const count = Math.ceil(W / buildingWidth) + 3;

  for (let i = 0; i < count; i++) {
    const worldX = i * buildingWidth;
    const x = worldX - (cameraX * 0.3) % (count * buildingWidth);
    const height = 100 + (
      Math.sin(i * 12.9) * 0.5 + 0.5
    ) * H * 0.38;

    ctx.fillStyle = "rgba(12, 13, 45, 0.85)";
    ctx.fillRect(
      x,
      groundY() - height,
      buildingWidth - 8,
      height
    );

    ctx.fillStyle = level.accent + "66";

    for (let wy = groundY() - height + 20; wy < groundY() - 10; wy += 28) {
      for (let wx = x + 12; wx < x + buildingWidth - 15; wx += 24) {
        if (Math.sin(wx * wy) > 0) {
          ctx.fillRect(wx, wy, 4, 8);
        }
      }
    }
  }

  // Horizon lumineux
  ctx.fillStyle = level.accent;
  ctx.globalAlpha = 0.15;
  ctx.fillRect(0, groundY(), W, 2);
  ctx.globalAlpha = 1;
}

/* =========================================
   DESSIN DES PLATEFORMES
========================================= */

function drawPlatforms() {
  const accent = LEVELS[currentLevel].accent;

  platforms.forEach(p => {
    const x = p.x - cameraX;

    if (x + p.w < -50 || x > W + 50) return;

    if (p.ground) {
      const grad = ctx.createLinearGradient(
        0, p.y, 0, H
      );

      grad.addColorStop(0, "#211e4c");
      grad.addColorStop(1, "#080817");

      ctx.fillStyle = grad;
      ctx.fillRect(x, p.y, p.w, p.h);

      ctx.shadowBlur = 18;
      ctx.shadowColor = accent;
      ctx.fillStyle = accent;
      ctx.fillRect(x, p.y, p.w, 3);
      ctx.shadowBlur = 0;

      for (let i = 0; i < p.w; i += 60) {
        ctx.fillStyle = accent + "33";
        ctx.fillRect(x + i, p.y + 25, 2, 45);
      }
    } else {
      ctx.fillStyle = "#25234c";
      ctx.fillRect(x, p.y, p.w, p.h);

      ctx.shadowBlur = 15;
      ctx.shadowColor = accent;
      ctx.fillStyle = accent;
      ctx.fillRect(x, p.y, p.w, 3);
      ctx.shadowBlur = 0;

      ctx.fillStyle = "#ffffff33";
      ctx.fillRect(x + 10, p.y + 5, p.w - 20, 2);
    }
  });
}

/* =========================================
   DESSIN DU PERSONNAGE
========================================= */

function drawPlayer() {
  if (!player) return;

  const x = player.x - cameraX;
  const y = player.y;

  if (
    player.invulnerable > 0 &&
    Math.floor(elapsed * 15) % 2 === 0
  ) return;

  const accent = LEVELS[currentLevel].accent;

  ctx.save();
  ctx.translate(x + player.w / 2, y + player.h / 2);
  ctx.scale(player.facing, 1);

  // Aura
  const aura = ctx.createRadialGradient(
    0, 0, 5, 0, 0, 48
  );

  aura.addColorStop(0, accent + "55");
  aura.addColorStop(1, "transparent");

  ctx.fillStyle = aura;
  ctx.fillRect(-50, -50, 100, 100);

  // Animation des jambes
  const running = Math.abs(player.vx) > 20;
  const legMove = running
    ? Math.sin(player.anim) * 9
    : 0;

  // Cape lumineuse
  ctx.fillStyle = "#8b35e8";
  ctx.beginPath();
  ctx.moveTo(-8, -8);
  ctx.lineTo(-24 - Math.sin(elapsed * 5) * 5, 25);
  ctx.lineTo(-7, 17);
  ctx.closePath();
  ctx.fill();

  // Corps
  const bodyGradient = ctx.createLinearGradient(-15, 0, 15, 0);
  bodyGradient.addColorStop(0, "#6023c6");
  bodyGradient.addColorStop(1, "#bc4aff");

  ctx.fillStyle = bodyGradient;

  ctx.beginPath();
  ctx.roundRect(-13, -12, 26, 34, 8);
  ctx.fill();

  // Tête
  ctx.fillStyle = "#17152f";
  ctx.beginPath();
  ctx.arc(0, -25, 13, 0, Math.PI * 2);
  ctx.fill();

  // Visière
  ctx.shadowBlur = 15;
  ctx.shadowColor = accent;
  ctx.fillStyle = accent;
  ctx.fillRect(1, -28, 11, 5);
  ctx.shadowBlur = 0;

  // Jambes
  ctx.strokeStyle = "#b77cff";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(-7, 18);
  ctx.lineTo(-9 + legMove, 29);
  ctx.moveTo(7, 18);
  ctx.lineTo(9 - legMove, 29);
  ctx.stroke();

  // Bras
  ctx.strokeStyle = "#d3a6ff";
  ctx.lineWidth = 6;

  ctx.beginPath();
  ctx.moveTo(-12, -5);
  ctx.lineTo(-18, 8 + Math.sin(player.anim) * 3);
  ctx.moveTo(12, -5);
  ctx.lineTo(18, 8 - Math.sin(player.anim) * 3);
  ctx.stroke();

  // Ligne lumineuse
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, 3);
  ctx.lineTo(8, 3);
  ctx.stroke();

  ctx.restore();
}

/* =========================================
   DESSIN DES CRISTAUX
========================================= */

function drawCrystals() {
  const accent = LEVELS[currentLevel].accent;

  crystals.forEach(c => {
    if (c.collected) return;

    const x = c.x - cameraX;
    const y = c.y + Math.sin(elapsed * 3 + c.x) * 5;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(c.rotation);

    ctx.shadowBlur = 18;
    ctx.shadowColor = accent;

    ctx.fillStyle = accent;

    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(10, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(3, 0);
    ctx.lineTo(0, 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  });
}

/* =========================================
   DESSIN DES ENNEMIS
========================================= */

function drawEnemies() {
  enemies.forEach(e => {
    if (!e.alive) return;

    const x = e.x - cameraX;
    const y = e.y + Math.sin(e.anim) * 4;

    ctx.save();
    ctx.translate(x + e.w / 2, y + e.h / 2);

    ctx.shadowBlur = 20;
    ctx.shadowColor = "#ff38c7";

    ctx.fillStyle = "#7625a9";
    ctx.beginPath();
    ctx.roundRect(-17, -19, 34, 38, 9);
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.fillStyle = "#ff55d5";
    ctx.fillRect(-10, -6, 7, 5);
    ctx.fillRect(4, -6, 7, 5);

    ctx.strokeStyle = "#ff9be7";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(-10, 12);
    ctx.lineTo(10, 12);
    ctx.stroke();

    ctx.restore();
  });
}

/* =========================================
   PORTAIL FINAL
========================================= */

function drawPortal() {
  const end = LEVELS[currentLevel].length;
  const x = end - cameraX - 70;
  const y = groundY() - 100;

  if (x < -150 || x > W + 150) return;

  const accent = LEVELS[currentLevel].accent;

  ctx.save();
  ctx.translate(x, y);

  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4 - i;
    ctx.shadowBlur = 25;
    ctx.shadowColor = accent;

    ctx.beginPath();
    ctx.ellipse(
      0, 0,
      28 + i * 10,
      65 + i * 8,
      elapsed * (i % 2 ? 0.5 : -0.5),
      0,
      Math.PI * 2
    );

    ctx.stroke();
  }

  const portalGlow = ctx.createRadialGradient(
    0, 0, 0, 0, 0, 70
  );

  portalGlow.addColorStop(0, accent + "99");
  portalGlow.addColorStop(1, "transparent");

  ctx.fillStyle = portalGlow;
  ctx.fillRect(-80, -100, 160, 200);

  ctx.restore();
}

/* =========================================
   DESSIN DES PARTICULES
========================================= */

function drawParticles() {
  particles.forEach(p => {
    ctx.globalAlpha = Math.max(
      0,
      p.life / p.maxLife
    );

    ctx.fillStyle = p.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = p.color;

    ctx.beginPath();
    ctx.arc(
      p.x - cameraX,
      p.y,
      p.size,
      0,
      Math.PI * 2
    );

    ctx.fill();
  });

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

/* =========================================
   DESSIN GLOBAL
========================================= */

function draw() {
  ctx.clearRect(0, 0, W, H);

  if (state === "menu") {
    drawBackground();

    // Ambiance animée du menu
    for (let i = 0; i < 8; i++) {
      const x = (
        i * 170 + Math.sin(elapsed + i) * 35
      ) % (W + 100);

      const y = H * 0.65 + Math.sin(
        elapsed * 1.4 + i
      ) * 35;

      ctx.fillStyle = "#00eaff";
      ctx.globalAlpha = 0.25;

      ctx.beginPath();
      ctx.arc(x, y, 2 + Math.sin(elapsed * 2 + i), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    return;
  }

  drawBackground();

  ctx.save();

  const offsetX = shake
    ? (Math.random() - 0.5) * shake
    : 0;

  ctx.translate(offsetX, 0);

  drawPlatforms();
  drawPortal();
  drawCrystals();
  drawEnemies();
  drawPlayer();
  drawParticles();

  ctx.restore();
}

/* =========================================
   BOUCLE PRINCIPALE
========================================= */

function gameLoop(timestamp) {
  const dt = Math.min(
    (timestamp - lastTime) / 1000 || 0,
    0.033
  );

  lastTime = timestamp;

  elapsed += 0;

  if (state === "playing") {
    if (jumpQueued) {
      jump();
      jumpQueued = false;
    }

    update(dt);
  } else {
    elapsed += dt;
    updateParticles(dt);

    if (notificationTimer > 0) {
      notificationTimer -= dt;

      if (notificationTimer <= 0) {
        $("notification").classList.add("hidden");
      }
    }
  }

  draw();

  requestAnimationFrame(gameLoop);
}

/* =========================================
   CLAVIER
========================================= */

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();

  if (
    ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
      .includes(key)
  ) {
    event.preventDefault();
  }

  keys[key] = true;

  if (
    (key === " " || key === "arrowup" || key === "z" || key === "w") &&
    !event.repeat
  ) {
    jumpQueued = true;
  }

  if (key === "escape") {
    if (state === "playing") pauseGame();
    else if (state === "paused") resumeGame();
  }
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
  Object.keys(keys).forEach(key => keys[key] = false);

  touch.left = false;
  touch.right = false;
  touch.slide = false;

  if (state === "playing") pauseGame();
});

/* =========================================
   COMMANDES TACTILES
========================================= */

function isTouchDevice() {
  return (
    navigator.maxTouchPoints > 0 ||
    window.matchMedia("(pointer: coarse)").matches
  );
}

function bindTouchButton(id, action) {
  const button = $(id);

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    action(true);
  });

  const release = event => {
    event.preventDefault();
    action(false);
  };

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", () => {
    action(false);
  });
}

bindTouchButton("leftBtn", value => {
  touch.left = value;
});

bindTouchButton("rightBtn", value => {
  touch.right = value;
});

bindTouchButton("slideBtn", value => {
  touch.slide = value;
});

bindTouchButton("jumpBtn", value => {
  if (value) jumpQueued = true;
});

/* =========================================
   BOUTONS DE L'INTERFACE
========================================= */

$("playBtn").addEventListener("click", startGame);

$("settingsBtn").addEventListener("click", () => {
  showScreen("settings-screen");
});

$("creditsBtn").addEventListener("click", () => {
  showScreen("credits-screen");
});

$("settingsBackBtn").addEventListener("click", () => {
  showScreen("main-menu");
});

$("creditsBackBtn").addEventListener("click", () => {
  showScreen("main-menu");
});

$("pauseBtn").addEventListener("click", pauseGame);

$("resumeBtn").addEventListener("click", resumeGame);

$("restartBtn").addEventListener("click", restartGame);

$("menuBtn").addEventListener("click", goToMenu);

$("retryBtn").addEventListener("click", restartGame);

$("gameoverMenuBtn").addEventListener("click", goToMenu);

$("victoryMenuBtn").addEventListener("click", goToMenu);

/* =========================================
   PARAMÈTRES AUDIO
========================================= */

$("volumeSlider").addEventListener("input", event => {
  volume = Number(event.target.value);

  localStorage.setItem("shadowVolume", volume);
});

const savedVolume = localStorage.getItem("shadowVolume");

if (savedVolume !== null) {
  volume = Number(savedVolume);
  $("volumeSlider").value = volume;
}

$("soundBtn").addEventListener("click", () => {
  soundEnabled = !soundEnabled;

  $("soundBtn").textContent = soundEnabled
    ? "SON : ACTIVÉ"
    : "SON : DÉSACTIVÉ";

  if (soundEnabled) playSound(600, 0.1);
});

/* =========================================
   SAUVEGARDE DU MEILLEUR SCORE
========================================= */

const previousBest = Number(
  localStorage.getItem("shadowBest") || 0
);

console.log("SHADOW RUN prêt.");
console.log("Meilleur score :", previousBest);

/* =========================================
   DÉMARRAGE
========================================= */

requestAnimationFrame(gameLoop);
