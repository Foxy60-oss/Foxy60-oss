
// ======================================================
// SHADOW RUN — THE FORBIDDEN FOREST
// Jeu de plateforme 2D — PC, téléphone et tablette
// ======================================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const W = 960;
const H = 540;

ctx.imageSmoothingEnabled = false;

// ------------------------------------------------------
// INTERFACE
// ------------------------------------------------------

const $ = id => document.getElementById(id);

const ui = {
  main: $('mainMenu'),
  pause: $('pauseMenu'),
  end: $('endMenu'),
  hud: $('hud'),
  mobile: $('mobileControls'),
  health: $('health'),
  coins: $('coins'),
  toast: $('toast')
};

let gameState = 'menu';
let lastTime = 0;
let time = 0;
let cameraX = 0;
let toastTimer = 0;

function showToast(text) {
  ui.toast.textContent = text;
  ui.toast.classList.add('visible');
  toastTimer = 1.8;
}

function updateHUD() {
  ui.health.textContent = player.health;
  ui.coins.textContent = player.coins;
}

function showMenu() {
  gameState = 'menu';
  ui.main.classList.remove('hidden');
  ui.pause.classList.add('hidden');
  ui.end.classList.add('hidden');
  ui.hud.classList.add('hidden');
  ui.mobile.classList.add('hidden');
}

function showEnd(victory) {
  gameState = 'end';
  ui.hud.classList.add('hidden');
  ui.mobile.classList.add('hidden');
  ui.end.classList.remove('hidden');

  $('endEyebrow').textContent = victory
    ? 'LA FORÊT EST LIBÉRÉE'
    : 'LA FORÊT A EU RAISON DE TOI';

  $('endTitle').textContent = victory ? 'VICTOIRE' : 'GAME OVER';

  $('endDescription').textContent = victory
    ? `Tu as récupéré ${player.coins} pièces. Bravo, ninja !`
    : `Tu as récupéré ${player.coins} pièces. Retente ta chance !`;
}

function startGame() {
  resetGame();
  gameState = 'playing';
  ui.main.classList.add('hidden');
  ui.pause.classList.add('hidden');
  ui.end.classList.add('hidden');
  ui.hud.classList.remove('hidden');

  if (window.matchMedia('(pointer: coarse)').matches) {
    ui.mobile.classList.remove('hidden');
  }
}

// ------------------------------------------------------
// COMMANDES
// ------------------------------------------------------

const keys = Object.create(null);
const touch = {
  left: false,
  right: false
};

window.addEventListener('keydown', e => {
  keys[e.code] = true;

  if ([
    'Space', 'ArrowUp', 'ArrowDown',
    'ArrowLeft', 'ArrowRight'
  ].includes(e.code)) {
    e.preventDefault();
  }

  if (e.repeat) return;

  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'KeyZ') {
    jump();
  }

  if (e.code === 'KeyJ') attack();
  if (e.code === 'KeyK' || e.code === 'ShiftLeft') dash();

  if (e.code === 'Escape') {
    if (gameState === 'playing') pauseGame();
    else if (gameState === 'paused') resumeGame();
  }
});

window.addEventListener('keyup', e => {
  keys[e.code] = false;
});

window.addEventListener('blur', () => {
  for (const key in keys) keys[key] = false;
  touch.left = false;
  touch.right = false;
  if (gameState === 'playing') pauseGame();
});

document.querySelectorAll('[data-control]').forEach(button => {
  const action = button.dataset.control;

  button.addEventListener('pointerdown', e => {
    e.preventDefault();

    if (action === 'left' || action === 'right') {
      touch[action] = true;
    } else if (action === 'jump') {
      jump();
    } else if (action === 'attack') {
      attack();
    } else if (action === 'dash') {
      dash();
    }
  });

  const release = e => {
    e.preventDefault();
    if (action === 'left' || action === 'right') {
      touch[action] = false;
    }
  };

  button.addEventListener('pointerup', release);
  button.addEventListener('pointerleave', release);
  button.addEventListener('pointercancel', release);
});

$('playButton').addEventListener('click', startGame);
$('againButton').addEventListener('click', startGame);
$('restartButton').addEventListener('click', startGame);

$('pauseButton').addEventListener('click', pauseGame);
$('resumeButton').addEventListener('click', resumeGame);

$('quitButton').addEventListener('click', showMenu);
$('endMenuButton').addEventListener('click', showMenu);

function pauseGame() {
  if (gameState !== 'playing') return;
  gameState = 'paused';
  ui.pause.classList.remove('hidden');
}

function resumeGame() {
  if (gameState !== 'paused') return;
  gameState = 'playing';
  ui.pause.classList.add('hidden');
}

// ------------------------------------------------------
// MONDE ET PLATEFORMES
// ------------------------------------------------------

const worldWidth = 2900;

const platforms = [
  { x: 0, y: 450, w: 570, h: 90 },
  { x: 650, y: 450, w: 450, h: 90 },
  { x: 1170, y: 450, w: 480, h: 90 },
  { x: 1720, y: 450, w: 430, h: 90 },
  { x: 2220, y: 450, w: 680, h: 90 },

  { x: 260, y: 350, w: 145, h: 20 },
  { x: 470, y: 300, w: 130, h: 20 },
  { x: 730, y: 355, w: 145, h: 20 },
  { x: 950, y: 305, w: 125, h: 20 },
  { x: 1220, y: 350, w: 145, h: 20 },
  { x: 1450, y: 295, w: 130, h: 20 },
  { x: 1760, y: 350, w: 150, h: 20 },
  { x: 1980, y: 300, w: 130, h: 20 },
  { x: 2320, y: 350, w: 150, h: 20 },
  { x: 2540, y: 295, w: 150, h: 20 }
];

const coins = [];
const enemies = [];
const particles = [];
const checkpoints = [
  { x: 1120, y: 450, active: false },
  { x: 2180, y: 450, active: false }
];

const decorations = [];

function addCoin(x, y) {
  coins.push({
    x, y,
    collected: false,
    phase: Math.random() * Math.PI * 2
  });
}

// Pièces placées sur le parcours
[
  [310, 315], [360, 315], [520, 265],
  [770, 320], [820, 320], [990, 270],
  [1250, 315], [1300, 315], [1490, 260],
  [1790, 315], [1840, 315], [2020, 265],
  [2350, 315], [2410, 315], [2590, 260],
  [2700, 400], [2780, 400]
].forEach(([x, y]) => addCoin(x, y));

// ------------------------------------------------------
// ENNEMIS
// ------------------------------------------------------

function addEnemy(x, y, type = 'slime') {
  enemies.push({
    x, y,
    startX: x,
    w: type === 'slime' ? 34 : 40,
    h: type === 'slime' ? 28 : 42,
    vx: 0,
    speed: type === 'slime' ? 55 : 38,
    direction: -1,
    type,
    alive: true,
    phase: Math.random() * 5,
    hitTimer: 0
  });
}

addEnemy(390, 422, 'slime');
addEnemy(810, 422, 'slime');
addEnemy(1010, 422, 'mushroom');
addEnemy(1370, 422, 'slime');
addEnemy(1850, 422, 'mushroom');
addEnemy(2420, 422, 'slime');
addEnemy(2650, 422, 'mushroom');

// ------------------------------------------------------
// JOUEUR NINJA
// ------------------------------------------------------

const player = {
  x: 70,
  y: 370,
  w: 34,
  h: 70,
  vx: 0,
  vy: 0,
  speed: 245,
  jumpPower: 570,
  grounded: false,
  facing: 1,
  health: 3,
  coins: 0,
  invincible: 0,
  attackTimer: 0,
  attackCooldown: 0,
  dashTimer: 0,
  dashCooldown: 0,
  animation: 0,
  coyote: 0,
  checkpointX: 70,
  checkpointY: 370
};

const gravity = 1450;

function jump() {
  if (gameState !== 'playing') return;

  if (player.grounded || player.coyote > 0) {
    player.vy = -player.jumpPower;
    player.grounded = false;
    player.coyote = 0;
    spawnParticles(player.x + 16, player.y + 65, '#b4c9a1', 5);
  }
}

function attack() {
  if (gameState !== 'playing' || player.attackCooldown > 0) return;

  player.attackTimer = 0.22;
  player.attackCooldown = 0.38;

  const range = 66;

  enemies.forEach(enemy => {
    if (!enemy.alive) return;

    const dx = enemy.x + enemy.w / 2 - (player.x + player.w / 2);
    const dy = enemy.y + enemy.h / 2 - (player.y + player.h / 2);

    if (
      Math.abs(dx) < range &&
      Math.abs(dy) < 55 &&
      Math.sign(dx || player.facing) === player.facing
    ) {
      enemy.alive = false;
      spawnParticles(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, '#c8e28d', 12);
      showToast('ENNEMI ÉLIMINÉ');
    }
  });
}

function dash() {
  if (gameState !== 'playing' || player.dashCooldown > 0) return;

  player.dashTimer = 0.16;
  player.dashCooldown = 0.9;
  player.vx = player.facing * 620;
  player.vy *= 0.25;

  spawnParticles(player.x + 16, player.y + 35, '#a7e6cb', 9);
}

// ------------------------------------------------------
// PARTICULES
// ------------------------------------------------------

function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 35 + Math.random() * 160;

    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.35 + Math.random() * 0.5,
      maxLife: 0.85,
      size: 2 + Math.random() * 4,
      color
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];

    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;

    if (p.life <= 0) particles.splice(i, 1);
  }
}

// ------------------------------------------------------
// COLLISIONS
// ------------------------------------------------------

function overlaps(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function movePlayer(dt) {
  const left = keys.KeyA || keys.ArrowLeft || keys.KeyQ || touch.left;
  const right = keys.KeyD || keys.ArrowRight || touch.right;

  if (player.dashTimer > 0) {
    player.dashTimer -= dt;
  } else {
    let direction = 0;

    if (left) direction--;
    if (right) direction++;

    if (direction !== 0) {
      player.vx = direction * player.speed;
      player.facing = direction;
    } else {
      player.vx *= Math.pow(0.001, dt);
      if (Math.abs(player.vx) < 5) player.vx = 0;
    }
  }

  player.x += player.vx * dt;
  player.x = Math.max(0, Math.min(worldWidth - player.w, player.x));

  const previousBottom = player.y + player.h;

  player.vy += gravity * dt;
  player.vy = Math.min(player.vy, 900);
  player.y += player.vy * dt;

  player.grounded = false;

  if (player.vy >= 0) {
    for (const platform of platforms) {
      const horizontal =
        player.x + player.w > platform.x &&
        player.x < platform.x + platform.w;

      const crossedTop =
        previousBottom <= platform.y + 8 &&
        player.y + player.h >= platform.y;

      if (horizontal && crossedTop) {
        player.y = platform.y - player.h;
        player.vy = 0;
        player.grounded = true;
      }
    }
  }

  if (player.grounded) {
    player.coyote = 0.11;
  } else {
    player.coyote = Math.max(0, player.coyote - dt);
  }

  player.invincible = Math.max(0, player.invincible - dt);
  player.attackTimer = Math.max(0, player.attackTimer - dt);
  player.attackCooldown = Math.max(0, player.attackCooldown - dt);
  player.dashCooldown = Math.max(0, player.dashCooldown - dt);

  if (Math.abs(player.vx) > 20) {
    player.animation += dt * (player.dashTimer > 0 ? 20 : 13);
  }

  if (player.y > H + 150) {
    hurtPlayer();
  }
}

// ------------------------------------------------------
// ENNEMIS ET DÉGÂTS
// ------------------------------------------------------

function updateEnemies(dt) {
  for (const enemy of enemies) {
    if (!enemy.alive) continue;

    enemy.phase += dt * 7;

    enemy.x += enemy.direction * enemy.speed * dt;

    if (Math.abs(enemy.x - enemy.startX) > 95) {
      enemy.direction *= -1;
    }

    if (enemy.type === 'mushroom') {
      enemy.x += Math.sin(enemy.phase * 0.4) * 0.15;
    }

    const playerBox = {
      x: player.x + 4,
      y: player.y + 8,
      w: player.w - 8,
      h: player.h - 10
    };

    const enemyBox = {
      x: enemy.x + 3,
      y: enemy.y + 4,
      w: enemy.w - 6,
      h: enemy.h - 4
    };

    if (overlaps(playerBox, enemyBox) && player.invincible <= 0) {
      const fallingOnEnemy =
        player.vy > 100 &&
        player.y + player.h < enemy.y + enemy.h * 0.65;

      if (fallingOnEnemy) {
        enemy.alive = false;
        player.vy = -390;
        spawnParticles(enemy.x + 16, enemy.y + 12, '#c8e28d', 12);
        showToast('BIEN JOUÉ !');
      } else {
        hurtPlayer();
        player.vx = player.x < enemy.x ? -240 : 240;
        player.vy = -260;
      }
    }
  }
}

function hurtPlayer() {
  if (player.invincible > 0 || gameState !== 'playing') return;

  player.health--;
  player.invincible = 1.5;
  updateHUD();
  showToast('ATTENTION !');

  if (player.health <= 0) {
    showEnd(false);
    return;
  }

  player.x = player.checkpointX;
  player.y = player.checkpointY;
  player.vx = 0;
  player.vy = -200;
  player.invincible = 1.5;
}

// ------------------------------------------------------
// PIÈCES ET CHECKPOINTS
// ------------------------------------------------------

function updateCoins() {
  const playerBox = {
    x: player.x,
    y: player.y,
    w: player.w,
    h: player.h
  };

  for (const coin of coins) {
    if (coin.collected) continue;

    const coinBox = {
      x: coin.x - 12,
      y: coin.y - 12,
      w: 24,
      h: 24
    };

    if (overlaps(playerBox, coinBox)) {
      coin.collected = true;
      player.coins++;
      updateHUD();
      spawnParticles(coin.x, coin.y, '#f4d276', 8);
    }
  }

  for (const checkpoint of checkpoints) {
    if (!checkpoint.active && player.x > checkpoint.x) {
      checkpoint.active = true;
      player.checkpointX = checkpoint.x;
      player.checkpointY = checkpoint.y - player.h;
      showToast('POINT DE CONTRÔLE ACTIVÉ');
    }
  }
}

// ------------------------------------------------------
// FIN DU NIVEAU
// ------------------------------------------------------

const exit = {
  x: 2790,
  y: 355,
  w: 55,
  h: 95
};

function checkExit() {
  if (
    player.x + player.w > exit.x &&
    player.x < exit.x + exit.w &&
    player.y + player.h > exit.y
  ) {
    showEnd(true);
  }
}

// ------------------------------------------------------
// MISE À JOUR DU JEU
// ------------------------------------------------------

function update(dt) {
  if (gameState !== 'playing') return;

  time += dt;

  movePlayer(dt);
  updateEnemies(dt);
  updateCoins();
  updateParticles(dt);
  checkExit();

  const targetCamera = player.x - W * 0.38;
  cameraX += (targetCamera - cameraX) * Math.min(1, dt * 5);
  cameraX = Math.max(0, Math.min(worldWidth - W, cameraX));

  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) ui.toast.classList.remove('visible');
  }
}

// ------------------------------------------------------
// DESSIN : ARRIÈRE-PLAN
// ------------------------------------------------------

function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function circle(x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#182c2c');
  sky.addColorStop(0.55, '#263c31');
  sky.addColorStop(1, '#17261f');

  rect(0, 0, W, H, '#182c2c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Lueur dans le ciel
  const glow = ctx.createRadialGradient(660, 150, 5, 660, 150, 300);
  glow.addColorStop(0, '#a7b87944');
  glow.addColorStop(1, '#a7b87900');
  ctx.fillStyle = glow;
  ctx.fillRect(300, 0, 660, 430);

  // Lune
  circle(720, 105, 38, '#d6d3a7');
  circle(735, 91, 36, '#263c31');

  // Montagnes lointaines
  for (let i = 0; i < 9; i++) {
    const x = i * 145 - (cameraX * 0.12) % 145;

    ctx.fillStyle = i % 2 ? '#263c35' : '#30483b';
    ctx.beginPath();
    ctx.moveTo(x - 70, 355);
    ctx.lineTo(x + 25, 205 + (i % 3) * 30);
    ctx.lineTo(x + 140, 355);
    ctx.fill();
  }

  // Brume horizontale
  for (let i = 0; i < 5; i++) {
    const x = (i * 250 - cameraX * 0.2 + time * 8) % 1200 - 100;

    ctx.fillStyle = '#b7c8a00b';
    ctx.fillRect(x, 280 + i * 30, 190, 22);
  }

  // Forêt lointaine
  for (let i = 0; i < 28; i++) {
    const x = i * 95 - (cameraX * 0.35) % 95;
    drawTree(x, 355, 0.65, '#1d352c', '#294a37');
  }

  // Arbres proches
  for (let i = 0; i < 23; i++) {
    const x = i * 150 - (cameraX * 0.65) % 150;
    drawTree(x, 420, 1.1, '#12291f', '#1d3b2b');
  }

  // Lucioles
  for (let i = 0; i < 25; i++) {
    const x = (i * 117 + time * (8 + i % 4) + cameraX * 0.2) % W;
    const y = 130 + Math.sin(time * 1.7 + i) * 65 + (i % 5) * 35;

    circle(x, y, 2, '#d9e8a9');
    ctx.fillStyle = '#d9e8a922';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTree(x, base, scale, trunk, leaves) {
  ctx.save();
  ctx.translate(x, base);
  ctx.scale(scale, scale);

  rect(-7, -105, 14, 110, trunk);

  ctx.fillStyle = leaves;

  ctx.beginPath();
  ctx.moveTo(-62, -60);
  ctx.lineTo(0, -180);
  ctx.lineTo(62, -60);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-52, -100);
  ctx.lineTo(0, -205);
  ctx.lineTo(52, -100);
  ctx.closePath();
  ctx.fill();

  rect(-45, -82, 90, 8, trunk);
  ctx.restore();
}

// ------------------------------------------------------
// DESSIN : SOL ET PLATEFORMES
// ------------------------------------------------------

function drawPlatform(p) {
  const x = p.x - cameraX;

  rect(x, p.y, p.w, p.h, '#4b4935');
  rect(x, p.y, p.w, 12, '#536d42');
  rect(x, p.y + 12, p.w, 5, '#354b30');

  // Herbe
  for (let i = 0; i < p.w; i += 22) {
    const offset = (i * 7) % 9;
    rect(x + i, p.y - 3 - offset * 0.2, 12, 4, '#6d8d4e');
  }

  // Pierres
  for (let i = 8; i < p.w - 8; i += 55) {
    rect(x + i, p.y + 35, 18, 8, '#5c5844');
    rect(x + i + 5, p.y + 32, 7, 3, '#79715a');
  }

  // Racines
  ctx.strokeStyle = '#263d2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 15, p.y + 12);
  ctx.lineTo(x + 28, p.y + 28);
  ctx.lineTo(x + 40, p.y + 30);
  ctx.stroke();
}

function drawPlatforms() {
  for (const platform of platforms) {
    drawPlatform(platform);
  }
}

// ------------------------------------------------------
// DESSIN : NINJA ANIMÉ
// ------------------------------------------------------

function drawNinja() {
  const x = player.x - cameraX;
  const y = player.y;
  const running = player.grounded && Math.abs(player.vx) > 30;
  const jumping = !player.grounded;
  const dashActive = player.dashTimer > 0;
  const swing = running ? Math.sin(player.animation) : 0;

  ctx.save();

  // Clignotement après les dégâts
  if (player.invincible > 0 && Math.floor(time * 15) % 2 === 0) {
    ctx.globalAlpha = 0.35;
  }

  // Traînée du dash
  if (dashActive) {
    ctx.globalAlpha = 0.35;
    rect(x - player.facing * 32, y + 22, 38, 34, '#7bc6a5');
    ctx.globalAlpha = 1;
  }

  // Ombre au sol
  ctx.fillStyle = '#07120c88';
  ctx.beginPath();
  ctx.ellipse(x + 17, y + 69, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Écharpe qui flotte
  ctx.fillStyle = '#a93c35';
  ctx.beginPath();
  ctx.moveTo(x + 15, y + 16);
  ctx.lineTo(x - 12 - Math.sin(time * 10) * 7, y + 28);
  ctx.lineTo(x - 4, y + 35);
  ctx.lineTo(x + 23, y + 25);
  ctx.fill();

  // Jambes animées
  const legSwing = running ? swing * 8 : jumping ? -5 : 0;

  rect(x + 7, y + 43 + legSwing, 9, 19, '#202a29');
  rect(x + 19, y + 43 - legSwing, 9, 19, '#202a29');

  // Bottes
  rect(x + 3, y + 59 + legSwing, 15, 8, '#111817');
  rect(x + 17, y + 59 - legSwing, 15, 8, '#111817');

  // Corps
  rect(x + 6, y + 20, 24, 27, '#273c35');
  rect(x + 8, y + 24, 20, 18, '#344c40');

  // Ceinture
  rect(x + 6, y + 42, 24, 5, '#b08a4d');

  // Bras animés
  const armSwing = running ? swing * 7 : jumping ? -8 : 0;

  rect(x + 1, y + 24 + armSwing, 8, 21, '#273c35');
  rect(x + 27, y + 24 - armSwing, 8, 21, '#273c35');

  // Mains
  rect(x, y + 41 + armSwing, 9, 7, '#c2a17b');
  rect(x + 27, y + 41 - armSwing, 9, 7, '#c2a17b');

  // Tête
  rect(x + 7, y + 2, 22, 22, '#c6a27a');
  rect(x + 5, y + 4, 26, 13, '#202b27');

  // Bandeau rouge
  rect(x + 5, y + 4, 26, 5, '#a93c35');

  // Yeux
  rect(x + 21, y + 12, 5, 3, '#e8e4c9');

  // Cheveux / capuche
  rect(x + 7, y, 23, 6, '#171f1d');
  rect(x + 5, y + 3, 5, 10, '#171f1d');

  // Épée pendant l'attaque
  if (player.attackTimer > 0) {
    const progress = 1 - player.attackTimer / 0.22;
    const angle = -1.3 + progress * 2.5;

    ctx.save();
    ctx.translate(x + 19, y + 32);
    ctx.scale(player.facing, 1);
    ctx.rotate(angle);

    rect(0, -4, 34, 5, '#dce4d1');
    rect(-3, -7, 7, 12, '#a77b42');
    rect(25, -5, 10, 7, '#fff1c4');

    ctx.restore();

    ctx.strokeStyle = '#e9e9c2aa';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(
      x + 19,
      y + 32,
      34,
      -1.2,
      1.1
    );
    ctx.stroke();
  }

  ctx.restore();
}

// ------------------------------------------------------
// DESSIN : ENNEMIS
// ------------------------------------------------------

function drawEnemies() {
  for (const enemy of enemies) {
    if (!enemy.alive) continue;

    const x = enemy.x - cameraX;
    const y = enemy.y;

    if (enemy.type === 'slime') {
      const bounce = Math.abs(Math.sin(enemy.phase)) * 5;

      // Ombre
      ctx.fillStyle = '#07120b77';
      ctx.beginPath();
      ctx.ellipse(x + 17, y + 27, 19, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Corps
      ctx.fillStyle = '#83a65c';
      ctx.beginPath();
      ctx.ellipse(x + 17, y + 17 - bounce, 17, 12 + bounce * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();

      rect(x + 7, y + 15 - bounce, 20, 7, '#9bbf70');

      // Yeux
      rect(x + 8, y + 13 - bounce, 4, 5, '#1d2b20');
      rect(x + 22, y + 13 - bounce, 4, 5, '#1d2b20');
      rect(x + 9, y + 14 - bounce, 2, 2, '#f5e8bd');
      rect(x + 23, y + 14 - bounce, 2, 2, '#f5e8bd');
    } else {
      const bounce = Math.abs(Math.sin(enemy.phase)) * 3;

      // Corps champignon
      rect(x + 9, y + 16 - bounce, 22, 25, '#d5c29b');
      rect(x + 4, y + 9 - bounce, 32, 14, '#a94b3f');
      rect(x + 8, y + 4 - bounce, 24, 8, '#c66a4f');

      circle(x + 13, y + 11 - bounce, 3, '#f1d9a8');
      circle(x + 27, y + 11 - bounce, 3, '#f1d9a8');

      rect(x + 13, y + 22 - bounce, 4, 4, '#25251e');
      rect(x + 25, y + 22 - bounce, 4, 4, '#25251e');
      rect(x + 7, y + 39, 10, 4, '#514632');
      rect(x + 24, y + 39, 10, 4, '#514632');
    }
  }
}

// ------------------------------------------------------
// DESSIN : PIÈCES ET CHECKPOINTS
// ------------------------------------------------------

function drawCoins() {
  for (const coin of coins) {
    if (coin.collected) continue;

    const x = coin.x - cameraX;
    const y = coin.y + Math.sin(time * 4 + coin.phase) * 4;

    circle(x, y, 11, '#9a6d2d');
    circle(x, y, 8, '#f0c86c');
    rect(x - 2, y - 6, 4, 12, '#fff0b0');
  }
}

function drawCheckpoints() {
  for (const checkpoint of checkpoints) {
    const x = checkpoint.x - cameraX;

    rect(x, 375, 5, 75, '#584936');

    ctx.fillStyle = checkpoint.active ? '#d9c879' : '#8d5446';
    ctx.beginPath();
    ctx.moveTo(x + 5, 377);
    ctx.lineTo(x + 42, 388);
    ctx.lineTo(x + 5, 405);
    ctx.fill();

    if (checkpoint.active) {
      circle(x + 9, 375, 6, '#e6d98b');
    }
  }
}

// ------------------------------------------------------
// DESSIN : PORTAIL
// ------------------------------------------------------

function drawExit() {
  const x = exit.x - cameraX;
  const y = exit.y;

  // Halo
  const glow = ctx.createRadialGradient(
    x + 27, y + 48, 4,
    x + 27, y + 48, 85
  );

  glow.addColorStop(0, '#9bcb7d66');
  glow.addColorStop(1, '#9bcb7d00');

  ctx.fillStyle = glow;
  ctx.fillRect(x - 60, y - 25, 175, 180);

  // Porte ancienne
  rect(x, y + 10, 55, 85, '#4b4432');
  rect(x + 7, y + 16, 41, 79, '#172d23');

  ctx.strokeStyle = '#c4b57a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + 27, y + 16, 23, Math.PI, 0);
  ctx.stroke();

  // Lumière
  circle(x + 27, y + 55, 12 + Math.sin(time * 3) * 3, '#a4d68c');
  circle(x + 27, y + 55, 6, '#e4f0b6');
}

// ------------------------------------------------------
// DESSIN : PARTICULES
// ------------------------------------------------------

function drawParticles() {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    rect(p.x - cameraX, p.y, p.size, p.size, p.color);
  }

  ctx.globalAlpha = 1;
}

// ------------------------------------------------------
// DESSIN COMPLET
// ------------------------------------------------------

function render() {
  ctx.clearRect(0, 0, W, H);

  drawBackground();

  ctx.save();

  drawPlatforms();
  drawCheckpoints();
  drawCoins();
  drawEnemies();
  drawExit();
  drawNinja();
  drawParticles();

  ctx.restore();

  // Vignette légère
  const vignette = ctx.createRadialGradient(
    W / 2, H / 2, 120,
    W / 2, H / 2, 620
  );

  vignette.addColorStop(0, '#00000000');
  vignette.addColorStop(1, '#020b0870');

  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);
}

// ------------------------------------------------------
// INITIALISATION
// ------------------------------------------------------

function resetGame() {
  player.x = 70;
  player.y = 370;
  player.vx = 0;
  player.vy = 0;
  player.health = 3;
  player.coins = 0;
  player.facing = 1;
  player.grounded = false;
  player.invincible = 0;
  player.attackTimer = 0;
  player.attackCooldown = 0;
  player.dashTimer = 0;
  player.dashCooldown = 0;
  player.animation = 0;
  player.coyote = 0;
  player.checkpointX = 70;
  player.checkpointY = 370;

  cameraX = 0;
  time = 0;
  particles.length = 0;

  coins.forEach(coin => coin.collected = false);

  enemies.forEach(enemy => {
    enemy.alive = true;
    enemy.x = enemy.startX;
    enemy.direction = -1;
  });

  checkpoints.forEach(checkpoint => checkpoint.active = false);

  updateHUD();
}

// ------------------------------------------------------
// BOUCLE DE JEU
// ------------------------------------------------------

function loop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000 || 0, 0.033);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(loop);
}

resetGame();
showMenu();
requestAnimationFrame(loop);
