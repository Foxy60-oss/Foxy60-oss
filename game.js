
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const WORLD_WIDTH = 3400;
const WORLD_HEIGHT = 650;

let width = 0;
let height = 0;
let scale = 1;
let cameraX = 0;
let lastTime = 0;
let time = 0;

let state = "menu";
let coins = Number(localStorage.getItem("shadowCoins") || 0);
let swordBought = localStorage.getItem("shadowSword") === "true";
let extraLifeBought = localStorage.getItem("shadowLife") === "true";
let speedBought = localStorage.getItem("shadowSpeed") === "true";

const keys = {};
const touch = {
  left: false,
  right: false
};

const platforms = [];
const enemies = [];
const treasures = [];
const particles = [];
const decorations = [];

let checkpoint = 0;
let totalCollected = 0;
let levelFinished = false;

const player = {
  x: 100,
  y: 300,
  w: 34,
  h: 55,
  vx: 0,
  vy: 0,
  speed: 245,
  jumpPower: 570,
  grounded: false,
  jumps: 0,
  facing: 1,
  attacking: false,
  attackTimer: 0,
  attackCooldown: 0,
  health: 3,
  invincible: 0,
  animation: 0
};

// ------------------------------------------------
// DIMENSIONS
// ------------------------------------------------

function resize() {
  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = Math.floor(width * devicePixelRatio);
  canvas.height = Math.floor(height * devicePixelRatio);

  canvas.style.width = width + "px";
  canvas.style.height = height + "px";

  scale = Math.min(width / 960, height / 540);

  if (width < 650) {
    scale = Math.min(width / 800, height / 450);
  }

  scale = Math.max(scale, 0.45);
}

window.addEventListener("resize", resize);
resize();

// ------------------------------------------------
// CONSTRUCTION DU NIVEAU
// ------------------------------------------------

function platform(x, y, w, h = 30) {
  platforms.push({ x, y, w, h });
}

function enemy(x, y, minX, maxX, type = "slime") {
  enemies.push({
    x, y,
    startX: x,
    w: type === "guard" ? 36 : 35,
    h: type === "guard" ? 49 : 29,
    minX, maxX,
    vx: 55,
    direction: 1,
    health: type === "guard" ? 3 : 1,
    type,
    alive: true,
    animation: Math.random() * 5,
    hitFlash: 0
  });
}

function treasure(x, y) {
  treasures.push({
    x, y,
    collected: false,
    animation: Math.random() * 5
  });
}

function buildLevel() {
  platforms.length = 0;
  enemies.length = 0;
  treasures.length = 0;
  decorations.length = 0;

  // Sol principal
  platform(0, 480, 600, 170);
  platform(680, 480, 450, 170);
  platform(1210, 480, 480, 170);
  platform(1780, 480, 500, 170);
  platform(2370, 480, 500, 170);
  platform(2960, 480, 440, 170);

  // Plateformes en hauteur
  platform(220, 370, 130, 24);
  platform(460, 310, 130, 24);
  platform(770, 375, 145, 24);
  platform(1030, 320, 130, 24);
  platform(1350, 365, 150, 24);
  platform(1600, 300, 130, 24);
  platform(1900, 370, 150, 24);
  platform(2160, 310, 130, 24);
  platform(2470, 365, 160, 24);
  platform(2700, 300, 130, 24);
  platform(3040, 370, 160, 24);

  // Ennemis
  enemy(330, 451, 270, 520, "slime");
  enemy(820, 451, 720, 1050, "slime");
  enemy(1120, 451, 1090, 1190, "guard");
  enemy(1460, 451, 1280, 1600, "slime");
  enemy(1980, 451, 1840, 2200, "guard");
  enemy(2520, 451, 2400, 2800, "slime");
  enemy(3120, 451, 2990, 3330, "guard");

  // Trésors
  [
    [270, 330], [510, 270], [820, 335],
    [1080, 280], [1400, 325], [1650, 260],
    [1950, 330], [2210, 270], [2520, 325],
    [2750, 260], [3100, 330],
    [650, 435], [1170, 435], [1750, 435],
    [2330, 435], [2900, 435]
  ].forEach(([x, y]) => treasure(x, y));

  // Décor forestier
  for (let x = 0; x < WORLD_WIDTH; x += 125) {
    decorations.push({
      x: x + Math.random() * 50,
      y: 480,
      height: 100 + Math.random() * 150,
      type: Math.random() > 0.5 ? "tree" : "bush"
    });
  }

  checkpoint = 0;
}

// ------------------------------------------------
// SAUVEGARDE
// ------------------------------------------------

function saveCoins() {
  localStorage.setItem("shadowCoins", String(coins));
}

function updateHUD() {
  document.getElementById("health").textContent = player.health;
  document.getElementById("coins").textContent = coins;
  document.getElementById("shopCoins").textContent = coins;
}

// ------------------------------------------------
// OUTILS DE DESSIN
// ------------------------------------------------

function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function circle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function roundedRect(x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function polygon(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);

  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }

  ctx.closePath();
  ctx.fill();
}

// ------------------------------------------------
// ARRIÈRE-PLAN FORESTIER
// ------------------------------------------------

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, 540);
  gradient.addColorStop(0, "#172d31");
  gradient.addColorStop(0.55, "#315b43");
  gradient.addColorStop(1, "#78935a");

  rect(0, 0, 960, 540, gradient);

  // Soleil
  circle(760 - cameraX * 0.04, 100, 48, "#d6c58b55");
  circle(760 - cameraX * 0.04, 100, 31, "#e5d7a766");

  // Montagnes lointaines
  for (let i = 0; i < 7; i++) {
    const x = i * 190 - (cameraX * 0.12 % 190);

    polygon([
      [x - 70, 330],
      [x + 80, 120 + (i % 3) * 35],
      [x + 230, 330]
    ], "#263e3a");
  }

  // Forêt lointaine
  for (let i = 0; i < 17; i++) {
    const x = i * 110 - (cameraX * 0.25 % 110);

    rect(x + 25, 180, 17, 200, "#203c2e");

    polygon([
      [x - 25, 240],
      [x + 33, 75],
      [x + 95, 240]
    ], "#294e38");

    polygon([
      [x - 20, 300],
      [x + 33, 155],
      [x + 90, 300]
    ], "#345b3e");
  }

  // Brume
  const mist = ctx.createLinearGradient(0, 280, 0, 480);
  mist.addColorStop(0, "#ffffff00");
  mist.addColorStop(1, "#c8e5ad20");
  rect(0, 280, 960, 200, mist);

  // Particules lumineuses
  for (let i = 0; i < 22; i++) {
    const x = (i * 97 - cameraX * 0.5 + time * 8) % 1000;
    const y = 110 + Math.sin(time + i * 3) * 65;

    circle(x, y, 2, "#e7f2b477");
  }
}

// ------------------------------------------------
// DÉCOR DU NIVEAU
// ------------------------------------------------

function drawDecorations() {
  decorations.forEach(item => {
    const x = item.x - cameraX;

    if (x < -180 || x > 1100) return;

    if (item.type === "tree") {
      rect(x - 9, item.y - item.height, 18, item.height, "#493d2d");

      circle(x, item.y - item.height, 39, "#244d35");
      circle(x - 25, item.y - item.height + 24, 30, "#326444");
      circle(x + 25, item.y - item.height + 23, 31, "#3b7246");

      circle(x - 8, item.y - item.height - 7, 5, "#a9c77b");
    } else {
      circle(x, item.y - 20, 30, "#365d3a");
      circle(x - 20, item.y - 10, 23, "#426c40");
      circle(x + 18, item.y - 9, 22, "#507b45");
    }
  });
}

// ------------------------------------------------
// PLATEFORMES
// ------------------------------------------------

function drawPlatforms() {
  platforms.forEach(p => {
    const x = p.x - cameraX;

    if (x + p.w < -50 || x > 1050) return;

    rect(x, p.y, p.w, p.h, "#514534");
    rect(x, p.y, p.w, 9, "#789354");

    // Herbe
    for (let i = 0; i < p.w; i += 22) {
      rect(x + i, p.y - 4, 12, 5, "#a1b76a");
    }

    // Terre
    for (let i = 0; i < p.w; i += 40) {
      circle(x + i + 12, p.y + 35, 3, "#81684a");
      circle(x + i + 25, p.y + 80, 4, "#6e563c");
    }

    // Pierres
    rect(x, p.y + p.h - 7, p.w, 7, "#392f29");
  });
}

// ------------------------------------------------
// PERSONNAGE NINJA
// ------------------------------------------------

function drawPlayer() {
  const x = player.x - cameraX;
  const y = player.y;

  if (player.invincible > 0 && Math.floor(time * 15) % 2 === 0) {
    return;
  }

  const moving = Math.abs(player.vx) > 15 && player.grounded;
  const run = moving ? Math.sin(player.animation * 13) : 0;
  const jump = !player.grounded;

  ctx.save();
  ctx.translate(x + player.w / 2, y + player.h / 2);
  ctx.scale(player.facing, 1);

  // Ombre au sol
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(0, 29, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Jambes
  const legSwing = jump ? 9 : run * 9;

  ctx.strokeStyle = "#161d24";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(-7, 13);
  ctx.lineTo(-9 + legSwing, 25);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(7, 13);
  ctx.lineTo(9 - legSwing, 25);
  ctx.stroke();

  // Pieds
  roundedRect(-19 + legSwing, 21, 17, 7, 3, "#101820");
  roundedRect(3 - legSwing, 21, 17, 7, 3, "#101820");

  // Corps
  roundedRect(-14, -9, 28, 29, 7, "#1c2830");
  roundedRect(-11, -7, 22, 23, 5, "#344b4c");

  // Ceinture
  rect(-14, 9, 28, 5, "#c1a05b");

  // Bras arrière
  ctx.strokeStyle = "#1a252c";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-11, -3);
  ctx.lineTo(-17 - run * 5, 9);
  ctx.stroke();

  // Bras avant
  ctx.beginPath();
  ctx.moveTo(11, -3);
  ctx.lineTo(17 + run * 5, 7);
  ctx.stroke();

  // Tête
  circle(0, -20, 13, "#27393a");

  // Bandeau
  roundedRect(-14, -27, 28, 8, 3, "#263e48");
  rect(-11, -24, 22, 3, "#d8d0b1");

  // Yeux
  rect(2, -20, 7, 3, "#f1d8a0");

  // Foulard
  polygon([
    [-9, -25],
    [-24, -31 + Math.sin(time * 7) * 3],
    [-19, -20],
    [-10, -18]
  ], "#b54c42");

  // Katana
  if (player.attacking) {
    ctx.save();
    ctx.rotate(-0.75);

    ctx.strokeStyle = "#b8c5c6";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(13, -2);
    ctx.lineTo(42, -26);
    ctx.stroke();

    ctx.strokeStyle = "#d3b26e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, 3);
    ctx.lineTo(18, -6);
    ctx.stroke();

    ctx.restore();
  } else {
    ctx.strokeStyle = "#b9c9d0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(15, 4);
    ctx.lineTo(26, -8);
    ctx.stroke();
  }

  ctx.restore();
}

// ------------------------------------------------
// ENNEMIS
// ------------------------------------------------

function drawEnemies() {
  enemies.forEach(e => {
    if (!e.alive) return;

    const x = e.x - cameraX;
    const y = e.y;

    if (x < -70 || x > 1030) return;

    if (e.type === "slime") {
      const bounce = Math.abs(Math.sin(e.animation * 5)) * 5;

      circle(x + 17, y + 15 - bounce, 16, e.hitFlash > 0 ? "#fff" : "#7fbd62");
      circle(x + 11, y + 11 - bounce, 4, "#183a27");
      circle(x + 23, y + 11 - bounce, 4, "#183a27");
      circle(x + 12, y + 10 - bounce, 1.5, "white");
      circle(x + 24, y + 10 - bounce, 1.5, "white");
    } else {
      // Garde forestier
      roundedRect(x + 3, y + 17, 30, 30, 6, e.hitFlash > 0 ? "#fff" : "#655747");
      circle(x + 18, y + 11, 14, "#4b4138");
      rect(x + 6, y + 9, 24, 5, "#a64b3e");
      rect(x + 11, y + 11, 5, 3, "#ffd889");
      rect(x + 22, y + 11, 5, 3, "#ffd889");

      rect(x + 2, y + 45, 10, 5, "#292a29");
      rect(x + 24, y + 45, 10, 5, "#292a29");
    }
  });
}

// ------------------------------------------------
// PIÈCES
// ------------------------------------------------

function drawTreasures() {
  treasures.forEach(t => {
    if (t.collected) return;

    const x = t.x - cameraX;
    const y = t.y + Math.sin(time * 4 + t.animation) * 5;

    if (x < -30 || x > 990) return;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 3 + t.animation) * 0.15);

    circle(0, 0, 10, "#e6b84e");
    circle(0, 0, 7, "#f9df84");
    rect(-2, -5, 4, 10, "#b98330");

    ctx.restore();
  });
}

// ------------------------------------------------
// EFFETS
// ------------------------------------------------

function addParticles(x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 160,
      vy: (Math.random() - 0.5) * 180,
      life: 0.5 + Math.random() * 0.4,
      maxLife: 0.9,
      color,
      size: 2 + Math.random() * 4
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 300 * dt;
    p.life -= dt;

    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  }
}

function drawParticles() {
  particles.forEach(p => {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    circle(p.x - cameraX, p.y, p.size, p.color);
  });

  ctx.globalAlpha = 1;
}

// ------------------------------------------------
// COLLISIONS
// ------------------------------------------------

function overlaps(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function collidePlatforms(oldY) {
  player.grounded = false;

  for (const p of platforms) {
    const horizontal =
      player.x + player.w > p.x &&
      player.x < p.x + p.w;

    const crossedTop =
      player.vy >= 0 &&
      oldY + player.h <= p.y + 5 &&
      player.y + player.h >= p.y;

    if (horizontal && crossedTop) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.grounded = true;
      player.jumps = 0;
    }
  }
}

// ------------------------------------------------
// DÉPLACEMENT
// ------------------------------------------------

function updatePlayer(dt) {
  const left = keys.KeyA || keys.ArrowLeft || keys.KeyQ || touch.left;
  const right = keys.KeyD || keys.ArrowRight || touch.right;

  const speed = player.speed + (speedBought ? 65 : 0);

  if (left) {
    player.vx = -speed;
    player.facing = -1;
  } else if (right) {
    player.vx = speed;
    player.facing = 1;
  } else {
    player.vx *= Math.pow(0.001, dt);
  }

  const oldY = player.y;

  player.x += player.vx * dt;

  player.vy += 1450 * dt;
  player.y += player.vy * dt;

  collidePlatforms(oldY);

  player.x = Math.max(0, Math.min(WORLD_WIDTH - player.w, player.x));

  if (player.y > WORLD_HEIGHT) {
    loseHealth();
  }

  player.animation += dt * Math.min(1, Math.abs(player.vx) / 100);

  if (player.invincible > 0) player.invincible -= dt;

  if (player.attackTimer > 0) {
    player.attackTimer -= dt;
    player.attacking = true;
  } else {
    player.attacking = false;
  }

  if (player.attackCooldown > 0) {
    player.attackCooldown -= dt;
  }
}

// ------------------------------------------------
// SAUT ET ATTAQUE
// ------------------------------------------------

function jump() {
  if (state !== "playing" || player.jumps >= 2) return;

  player.vy = player.jumps === 0 ? -player.jumpPower : -player.jumpPower * 0.83;
  player.grounded = false;
  player.jumps++;

  addParticles(player.x + 17, player.y + 50, "#c3d89b", 5);
}

function attack() {
  if (state !== "playing" || player.attackCooldown > 0) return;

  player.attacking = true;
  player.attackTimer = 0.2;
  player.attackCooldown = 0.38;

  const range = {
    x: player.facing === 1 ? player.x + 12 : player.x - 42,
    y: player.y + 5,
    w: 50,
    h: 43
  };

  let hit = false;

  enemies.forEach(e => {
    if (!e.alive || !overlaps(range, e)) return;

    e.health--;
    e.hitFlash = 0.12;
    e.x += player.facing * 17;
    addParticles(e.x + 17, e.y + 15, "#e7d08c", 7);
    hit = true;

    if (e.health <= 0) {
      e.alive = false;
      addParticles(e.x + 17, e.y + 15, "#8bcf78", 14);
    }
  });

  if (hit) showToast("ENNEMI TOUCHÉ !");
}

// ------------------------------------------------
// ENNEMIS ET COMBATS
// ------------------------------------------------

function updateEnemies(dt) {
  enemies.forEach(e => {
    if (!e.alive) return;

    e.animation += dt;
    e.x += e.vx * e.direction * dt;

    if (e.x < e.minX || e.x + e.w > e.maxX) {
      e.direction *= -1;
    }

    if (e.hitFlash > 0) e.hitFlash -= dt;

    if (overlaps(player, e) && player.invincible <= 0) {
      loseHealth();

      player.vx = player.x < e.x ? -180 : 180;
      player.vy = -260;
    }
  });
}

// ------------------------------------------------
// COLLECTION DES TRÉSORS
// ------------------------------------------------

function updateTreasures() {
  treasures.forEach(t => {
    if (t.collected) return;

    const box = {
      x: t.x - 10,
      y: t.y - 10,
      w: 20,
      h: 20
    };

    if (overlaps(player, box)) {
      t.collected = true;
      coins++;
      totalCollected++;
      saveCoins();
      updateHUD();

      addParticles(t.x, t.y, "#f6d36e", 12);
      showToast("+1 PIÈCE");
    }
  });
}

// ------------------------------------------------
// POINT DE CONTRÔLE
// ------------------------------------------------

function updateCheckpoint() {
  const newCheckpoint = Math.floor(player.x / 850);

  if (newCheckpoint > checkpoint) {
    checkpoint = newCheckpoint;
    showToast("POINT DE CONTRÔLE ACTIVÉ !");
  }
}

// ------------------------------------------------
// VIES
// ------------------------------------------------

function loseHealth() {
  if (player.invincible > 0 || state !== "playing") return;

  player.health--;
  player.invincible = 1.4;

  updateHUD();
  addParticles(player.x + 17, player.y + 20, "#d95d58", 10);

  if (player.health <= 0) {
    endGame();
  }
}

function respawn() {
  player.x = checkpoint * 850;
  player.y = 350;
  player.vx = 0;
  player.vy = 0;
  player.invincible = 1.5;
}

// ------------------------------------------------
// PORTAIL DE FIN
// ------------------------------------------------

function drawPortal() {
  const x = 3290 - cameraX;
  const y = 390;

  circle(x, y, 35 + Math.sin(time * 3) * 4, "#8b64ba");
  circle(x, y, 25, "#202b32");
  circle(x, y, 18 + Math.sin(time * 5) * 3, "#a2c5a1");

  rect(x - 35, y + 34, 70, 8, "#b9a26c");
}

function updatePortal() {
  const portal = {
    x: 3260,
    y: 355,
    w: 60,
    h: 90
  };

  if (overlaps(player, portal)) {
    finishLevel();
  }
}

function finishLevel() {
  if (levelFinished) return;

  levelFinished = true;
  state = "victory";

  document.getElementById("finalCoins").textContent = totalCollected;
  document.getElementById("victoryMenu").classList.remove("hidden");
  document.getElementById("hud").classList.add("hidden");
  document.getElementById("mobileControls").classList.add("hidden");
}

// ------------------------------------------------
// CAMÉRA
// ------------------------------------------------

function updateCamera() {
  const target = player.x - width / scale * 0.35;

  cameraX += (target - cameraX) * 0.09;

  cameraX = Math.max(
    0,
    Math.min(WORLD_WIDTH - width / scale, cameraX)
  );
}

// ------------------------------------------------
// AFFICHAGE
// ------------------------------------------------

function draw() {
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.scale(scale, scale);

  const viewWidth = width / scale;
  const viewHeight = height / scale;

  ctx.save();
  ctx.translate(0, (viewHeight - 540) / 2);

  drawBackground();
  drawDecorations();
  drawPlatforms();
  drawTreasures();
  drawEnemies();
  drawPortal();
  drawPlayer();
  drawParticles();

  ctx.restore();
  ctx.restore();
}

// ------------------------------------------------
// NOTIFICATIONS
// ------------------------------------------------

let toastTimeout;

function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("visible");

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("visible");
  }, 1400);
}

// ------------------------------------------------
// BOUCLE DU JEU
// ------------------------------------------------

function update(dt) {
  if (state !== "playing") return;

  updatePlayer(dt);
  updateEnemies(dt);
  updateTreasures();
  updateCheckpoint();
  updatePortal();
  updateParticles(dt);
  updateCamera();

  if (player.y > WORLD_HEIGHT && state === "playing") {
    respawn();
  }
}

function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000 || 0, 0.033);
  lastTime = timestamp;
  time += dt;

  update(dt);
  draw();

  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);

// ------------------------------------------------
// MENUS
// ------------------------------------------------

const mainMenu = document.getElementById("mainMenu");
const shopMenu = document.getElementById("shopMenu");
const pauseMenu = document.getElementById("pauseMenu");
const gameOverMenu = document.getElementById("gameOver");
const victoryMenu = document.getElementById("victoryMenu");
const hud = document.getElementById("hud");
const mobileControls = document.getElementById("mobileControls");

function showOnly(element) {
  [
    mainMenu,
    shopMenu,
    pauseMenu,
    gameOverMenu,
    victoryMenu
  ].forEach(menu => menu.classList.add("hidden"));

  if (element) element.classList.remove("hidden");
}

function startGame() {
  buildLevel();

  player.x = 100;
  player.y = 350;
  player.vx = 0;
  player.vy = 0;
  player.health = extraLifeBought ? 4 : 3;
  player.jumps = 0;
  player.invincible = 0;
  player.attacking = false;

  checkpoint = 0;
  totalCollected = 0;
  levelFinished = false;
  particles.length = 0;
  cameraX = 0;

  state = "playing";

  showOnly(null);
  hud.classList.remove("hidden");

  if (window.matchMedia("(pointer: coarse)").matches) {
    mobileControls.classList.remove("hidden");
  }

  updateHUD();
}

function openShop() {
  document.getElementById("shopCoins").textContent = coins;
  showOnly(shopMenu);
  updateShopButtons();
}

function updateShopButtons() {
  document.getElementById("buySword").textContent =
    swordBought ? "ACHETÉ" : "ACHETER · 50 ◆";

  document.getElementById("buyLife").textContent =
    extraLifeBought ? "ACHETÉ" : "ACHETER · 75 ◆";

  document.getElementById("buySpeed").textContent =
    speedBought ? "ACHETÉ" : "ACHETER · 100 ◆";
}

function buyItem(price, alreadyBought, saveKey, callback) {
  const message = document.getElementById("shopMessage");

  if (alreadyBought()) {
    message.textContent = "TU POSSÈDES DÉJÀ CET OBJET.";
    return;
  }

  if (coins < price) {
    message.textContent = "PAS ASSEZ DE PIÈCES !";
    return;
  }

  coins -= price;
  localStorage.setItem(saveKey, "true");
  saveCoins();
  callback();

  updateHUD();
  document.getElementById("shopCoins").textContent = coins;
  updateShopButtons();

  message.textContent = "ACHAT RÉUSSI !";
}

document.getElementById("playBtn").onclick = startGame;
document.getElementById("shopBtn").onclick = openShop;

document.getElementById("closeShop").onclick = () => {
  document.getElementById("shopMessage").textContent = "";
  showOnly(mainMenu);
};

document.getElementById("buySword").onclick = () => {
  buyItem(
    50,
    () => swordBought,
    "shadowSword",
    () => swordBought = true
  );
};

document.getElementById("buyLife").onclick = () => {
  buyItem(
    75,
    () => extraLifeBought,
    "shadowLife",
    () => extraLifeBought = true
  );
};

document.getElementById("buySpeed").onclick = () => {
  buyItem(
    100,
    () => speedBought,
    "shadowSpeed",
    () => speedBought = true
  );
};

document.getElementById("pauseBtn").onclick = () => {
  if (state !== "playing") return;
  state = "paused";
  showOnly(pauseMenu);
};

document.getElementById("resumeBtn").onclick = () => {
  state = "playing";
  showOnly(null);
};

document.getElementById("restartBtn").onclick = startGame;

document.getElementById("quitBtn").onclick = () => {
  state = "menu";
  hud.classList.add("hidden");
  mobileControls.classList.add("hidden");
  showOnly(mainMenu);
};

function endGame() {
  state = "gameover";
  hud.classList.add("hidden");
  mobileControls.classList.add("hidden");
  showOnly(gameOverMenu);
}

document.getElementById("retryBtn").onclick = startGame;

document.getElementById("gameOverMenuBtn").onclick = () => {
  state = "menu";
  showOnly(mainMenu);
};

document.getElementById("victoryMenuBtn").onclick = () => {
  state = "menu";
  hud.classList.add("hidden");
  showOnly(mainMenu);
};

// ------------------------------------------------
// CLAVIER
// ------------------------------------------------

window.addEventListener("keydown", event => {
  keys[event.code] = true;

  if (
    ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]
      .includes(event.code)
  ) {
    event.preventDefault();
  }

  if (event.repeat) return;

  if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW" || event.code === "KeyZ") {
    jump();
  }

  if (event.code === "KeyJ" || event.code === "KeyK") {
    attack();
  }

  if (event.code === "Escape" && state === "playing") {
    state = "paused";
    showOnly(pauseMenu);
  } else if (event.code === "Escape" && state === "paused") {
    state = "playing";
    showOnly(null);
  }
});

window.addEventListener("keyup", event => {
  keys[event.code] = false;
});

window.addEventListener("blur", () => {
  Object.keys(keys).forEach(key => keys[key] = false);
  touch.left = false;
  touch.right = false;
});

// ------------------------------------------------
// COMMANDES TACTILES
// ------------------------------------------------

document.querySelectorAll("[data-control]").forEach(button => {
  const control = button.dataset.control;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);

    if (control === "left") touch.left = true;
    if (control === "right") touch.right = true;
    if (control === "jump") jump();
    if (control === "attack") attack();
  });

  const release = () => {
    if (control === "left") touch.left = false;
    if (control === "right") touch.right = false;
  };

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

// ------------------------------------------------
// INITIALISATION
// ------------------------------------------------

buildLevel();
updateHUD();
updateShopButtons();
