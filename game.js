
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

// --------------------------------------------------
// SHADOW RUN — THE LAST DIMENSION
// --------------------------------------------------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080d20);
scene.fog = new THREE.FogExp2(0x080d20, 0.014);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  250
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

// --------------------------------------------------
// LUMIÈRES
// --------------------------------------------------

scene.add(new THREE.HemisphereLight(0x9abaff, 0x101020, 2));

const moonLight = new THREE.DirectionalLight(0xc5d8ff, 3);
moonLight.position.set(-12, 25, 12);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(2048, 2048);
moonLight.shadow.camera.left = -35;
moonLight.shadow.camera.right = 35;
moonLight.shadow.camera.top = 35;
moonLight.shadow.camera.bottom = -35;
scene.add(moonLight);

const cyanLight = new THREE.PointLight(0x00dfff, 35, 35);
cyanLight.position.set(0, 7, -8);
scene.add(cyanLight);

const purpleLight = new THREE.PointLight(0x9b35ff, 30, 30);
purpleLight.position.set(8, 5, -20);
scene.add(purpleLight);

// --------------------------------------------------
// MATÉRIAUX
// --------------------------------------------------

const materials = {
  ground: new THREE.MeshStandardMaterial({
    color: 0x182338,
    roughness: 0.85,
    metalness: 0.25
  }),
  platform: new THREE.MeshStandardMaterial({
    color: 0x263957,
    roughness: 0.45,
    metalness: 0.65
  }),
  dark: new THREE.MeshStandardMaterial({
    color: 0x10182c,
    metalness: 0.7,
    roughness: 0.35
  }),
  cyan: new THREE.MeshStandardMaterial({
    color: 0x00dfff,
    emissive: 0x00bde8,
    emissiveIntensity: 2
  }),
  purple: new THREE.MeshStandardMaterial({
    color: 0x922dff,
    emissive: 0x6715dd,
    emissiveIntensity: 2
  }),
  red: new THREE.MeshStandardMaterial({
    color: 0xff244e,
    emissive: 0xff003c,
    emissiveIntensity: 1.7
  })
};

// --------------------------------------------------
// OBJETS DU MONDE
// --------------------------------------------------

const platforms = [];
const crystals = [];
const enemies = [];
const decorations = [];

function addBox(x, y, z, sx, sy, sz, material, target = scene) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  target.add(mesh);

  return mesh;
}

function addPlatform(x, y, z, sx, sz) {
  const platform = addBox(
    x, y - 0.35, z,
    sx, 0.7, sz,
    materials.platform
  );

  const top = addBox(
    x, y + 0.025, z,
    sx, 0.08, sz,
    materials.cyan
  );

  platforms.push({
    x, y, z, sx, sz,
    mesh: platform,
    topMesh: top
  });
}

// Sol de départ et parcours
addPlatform(0, 0, 3, 14, 14);
addPlatform(0, 1.2, -6, 6, 5);
addPlatform(-4, 2.2, -12, 4, 4);
addPlatform(2, 3.2, -18, 4, 4);
addPlatform(5, 2.1, -24, 4, 4);
addPlatform(0, 0, -31, 10, 7);

// --------------------------------------------------
// VILLE FUTURISTE
// --------------------------------------------------

const buildingMaterials = [
  new THREE.MeshStandardMaterial({
    color: 0x101a35,
    metalness: 0.7,
    roughness: 0.4
  }),
  new THREE.MeshStandardMaterial({
    color: 0x202440,
    metalness: 0.6,
    roughness: 0.5
  }),
  new THREE.MeshStandardMaterial({
    color: 0x151d2b,
    metalness: 0.8,
    roughness: 0.3
  })
];

function createCity() {
  for (let i = 0; i < 38; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 12 - Math.floor(i / 2) * 5;
    const x = side * (13 + Math.random() * 9);
    const height = 8 + Math.random() * 23;
    const width = 4 + Math.random() * 5;

    const building = addBox(
      x, height / 2 - 1, z,
      width, height, 4 + Math.random() * 4,
      buildingMaterials[i % buildingMaterials.length]
    );

    building.castShadow = true;

    // Bandes lumineuses sur les façades
    const lightMaterial = i % 2 === 0
      ? materials.cyan
      : materials.purple;

    for (let row = 0; row < 4; row++) {
      const strip = addBox(
        x,
        2 + row * (height / 5),
        z - 2.05,
        width * 0.65,
        0.07,
        0.06,
        lightMaterial
      );

      decorations.push(strip);
    }
  }

  // Piliers et lumières le long du parcours
  for (let i = 0; i < 12; i++) {
    const z = 8 - i * 4;

    addBox(-8, 2, z, 0.35, 4, 0.35, materials.dark);
    addBox(8, 2, z, 0.35, 4, 0.35, materials.dark);

    const lamp = addBox(
      -8, 4.1, z,
      0.7, 0.12, 0.7,
      materials.cyan
    );

    const lamp2 = addBox(
      8, 4.1, z,
      0.7, 0.12, 0.7,
      materials.purple
    );

    decorations.push(lamp, lamp2);
  }
}

createCity();

// Sol visuel sous le parcours
addBox(0, -1.5, -12, 150, 0.5, 150, materials.dark);

// Grille lumineuse au sol
const grid = new THREE.GridHelper(120, 60, 0x087d9f, 0x23304c);
grid.position.y = -1.22;
grid.position.z = -10;
scene.add(grid);

// --------------------------------------------------
// PERSONNAGE 3D
// --------------------------------------------------

const player = {
  x: 0,
  y: 0,
  z: 7,
  vx: 0,
  vy: 0,
  vz: 0,
  grounded: false,
  jumping: false,
  dashTimer: 0,
  invincible: 0,
  lives: 3,
  crystals: 0,
  score: 0
};

const character = new THREE.Group();
scene.add(character);

const suitMaterial = new THREE.MeshStandardMaterial({
  color: 0x171d36,
  metalness: 0.8,
  roughness: 0.25
});

const armorMaterial = new THREE.MeshStandardMaterial({
  color: 0x333d5d,
  metalness: 0.85,
  roughness: 0.2
});

const glowMaterial = new THREE.MeshStandardMaterial({
  color: 0x00eaff,
  emissive: 0x00cfff,
  emissiveIntensity: 2.5
});

const skinMaterial = new THREE.MeshStandardMaterial({
  color: 0xb9c7d9,
  metalness: 0.2,
  roughness: 0.6
});

function makePart(parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Torse
makePart(
  character,
  new THREE.BoxGeometry(0.75, 0.9, 0.42),
  suitMaterial,
  0, 1.25, 0
);

// Armure du torse
makePart(
  character,
  new THREE.BoxGeometry(0.48, 0.55, 0.1),
  armorMaterial,
  0, 1.28, -0.24
);

// Tête
const head = makePart(
  character,
  new THREE.SphereGeometry(0.29, 24, 24),
  armorMaterial,
  0, 1.95, 0
);

// Visière
makePart(
  character,
  new THREE.BoxGeometry(0.42, 0.09, 0.1),
  glowMaterial,
  0, 2, -0.24
);

// Épaules
for (const side of [-1, 1]) {
  makePart(
    character,
    new THREE.SphereGeometry(0.23, 16, 16),
    armorMaterial,
    side * 0.48, 1.55, 0
  );
}

// Membres articulés
const leftArm = new THREE.Group();
const rightArm = new THREE.Group();
const leftLeg = new THREE.Group();
const rightLeg = new THREE.Group();

character.add(leftArm, rightArm, leftLeg, rightLeg);

leftArm.position.set(-0.49, 1.52, 0);
rightArm.position.set(0.49, 1.52, 0);
leftLeg.position.set(-0.2, 0.83, 0);
rightLeg.position.set(0.2, 0.83, 0);

for (const arm of [leftArm, rightArm]) {
  makePart(
    arm,
    new THREE.CapsuleGeometry(0.12, 0.48, 5, 10),
    suitMaterial,
    0, -0.34, 0
  );

  makePart(
    arm,
    new THREE.SphereGeometry(0.13, 12, 12),
    glowMaterial,
    0, -0.65, 0
  );
}

for (const leg of [leftLeg, rightLeg]) {
  makePart(
    leg,
    new THREE.CapsuleGeometry(0.14, 0.53, 5, 10),
    suitMaterial,
    0, -0.37, 0
  );

  makePart(
    leg,
    new THREE.BoxGeometry(0.27, 0.16, 0.42),
    armorMaterial,
    0, -0.7, -0.09
  );
}

// Lumière autour du personnage
const playerLight = new THREE.PointLight(0x00dfff, 2, 5);
playerLight.position.set(0, 1.5, 0);
character.add(playerLight);

// --------------------------------------------------
// CRISTAUX À COLLECTER
// --------------------------------------------------

function createCrystal(x, y, z) {
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({
      color: 0x00eaff,
      emissive: 0x00bde8,
      emissiveIntensity: 2.5,
      metalness: 0.5,
      roughness: 0.15
    })
  );

  crystal.position.set(x, y, z);
  crystal.castShadow = true;
  scene.add(crystal);

  crystals.push({
    mesh: crystal,
    x, y, z,
    collected: false
  });
}

createCrystal(0, 1.1, 3);
createCrystal(1.5, 2.2, -6);
createCrystal(-4, 3.2, -12);
createCrystal(2, 4.2, -18);
createCrystal(5, 3.1, -24);
createCrystal(0, 1.2, -31);

// --------------------------------------------------
// ENNEMIS 3D
// --------------------------------------------------

function createEnemy(x, z, type = 'robot') {
  const enemy = new THREE.Group();

  const bodyMaterial = type === 'shadow'
    ? new THREE.MeshStandardMaterial({
        color: 0x21143b,
        emissive: 0x420c80,
        emissiveIntensity: 0.8
      })
    : new THREE.MeshStandardMaterial({
        color: 0x343d50,
        metalness: 0.9,
        roughness: 0.25
      });

  makePart(
    enemy,
    new THREE.BoxGeometry(0.8, 1.1, 0.65),
    bodyMaterial,
    0, 0.75, 0
  );

  makePart(
    enemy,
    new THREE.SphereGeometry(0.35, 20, 20),
    bodyMaterial,
    0, 1.55, 0
  );

  const eyes = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.1, 0.08),
    materials.red
  );

  eyes.position.set(0, 1.6, -0.32);
  enemy.add(eyes);

  const armLeft = makePart(
    enemy,
    new THREE.BoxGeometry(0.18, 0.7, 0.2),
    materials.dark,
    -0.53, 0.7, 0
  );

  const armRight = makePart(
    enemy,
    new THREE.BoxGeometry(0.18, 0.7, 0.2),
    materials.dark,
    0.53, 0.7, 0
  );

  enemy.position.set(x, 0, z);
  scene.add(enemy);

  enemies.push({
    mesh: enemy,
    x,
    z,
    startX: x,
    direction: 1,
    speed: type === 'shadow' ? 2.2 : 1.3,
    type,
    armLeft,
    armRight,
    phase: Math.random() * 5,
    active: true
  });
}

createEnemy(-1.5, -5, 'robot');
createEnemy(-4, -11, 'shadow');
createEnemy(2, -17, 'robot');
createEnemy(5, -23, 'shadow');

// --------------------------------------------------
// PORTAIL FINAL
// --------------------------------------------------

const portal = new THREE.Group();
portal.position.set(0, 1.7, -31);

const portalRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.45, 0.14, 16, 80),
  materials.purple
);

portal.add(portalRing);

const portalCenter = new THREE.Mesh(
  new THREE.CircleGeometry(1.25, 48),
  new THREE.MeshBasicMaterial({
    color: 0x3d0b72,
    transparent: true,
    opacity: 0.5,
    side: THREE.DoubleSide
  })
);

portal.add(portalCenter);
scene.add(portal);

const portalLight = new THREE.PointLight(0x9b35ff, 30, 12);
portal.add(portalLight);

// --------------------------------------------------
// COMMANDES
// --------------------------------------------------

const keys = {};

window.addEventListener('keydown', (event) => {
  keys[event.code] = true;

  if (event.code === 'Space') {
    event.preventDefault();
    jump();
  }

  if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
    dash();
  }

  if (event.code === 'Escape') {
    togglePause();
  }
});

window.addEventListener('keyup', (event) => {
  keys[event.code] = false;
});

document.querySelectorAll('[data-key]').forEach(button => {
  const code = button.dataset.key;

  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    keys[code] = true;

    if (code === 'Space') jump();
    if (code === 'ShiftLeft') dash();
  });

  ['pointerup', 'pointerleave', 'pointercancel'].forEach(name => {
    button.addEventListener(name, () => {
      keys[code] = false;
    });
  });
});

function jump() {
  if (!running || paused || !player.grounded) return;

  player.vy = 9.5;
  player.grounded = false;
  player.jumping = true;
}

function dash() {
  if (!running || paused || player.dashTimer > 0) return;

  let dx = 0;
  let dz = 0;

  if (keys.KeyA || keys.ArrowLeft || keys.KeyQ) dx -= 1;
  if (keys.KeyD || keys.ArrowRight) dx += 1;
  if (keys.KeyW || keys.ArrowUp || keys.KeyZ) dz -= 1;
  if (keys.KeyS || keys.ArrowDown) dz += 1;

  if (dx === 0 && dz === 0) dz = -1;

  const length = Math.hypot(dx, dz) || 1;

  player.vx = (dx / length) * 15;
  player.vz = (dz / length) * 15;
  player.dashTimer = 0.2;
}

// --------------------------------------------------
// ÉTAT DU JEU
// --------------------------------------------------

let running = false;
let paused = false;
let gameEnded = false;
let elapsed = 0;
let messageUntil = 0;
let lastTime = 0;
let animationTime = 0;

const menu = document.getElementById('menu');
const gameOverScreen = document.getElementById('gameOver');
const pauseScreen = document.getElementById('pauseScreen');
const hud = document.getElementById('hud');
const mobileControls = document.getElementById('mobileControls');
const message = document.getElementById('message');

function showMessage(text) {
  message.textContent = text;
  messageUntil = elapsed + 2;
}

function updateHUD() {
  document.getElementById('crystals').textContent = player.crystals;
  document.getElementById('lives').textContent = player.lives;
}

// --------------------------------------------------
// RÉINITIALISATION
// --------------------------------------------------

function resetGame() {
  player.x = 0;
  player.y = 0;
  player.z = 7;
  player.vx = 0;
  player.vy = 0;
  player.vz = 0;
  player.grounded = false;
  player.jumping = false;
  player.dashTimer = 0;
  player.invincible = 0;
  player.lives = 3;
  player.crystals = 0;
  player.score = 0;

  character.position.set(0, 0, 7);
  character.rotation.set(0, 0, 0);

  crystals.forEach(crystal => {
    crystal.collected = false;
    crystal.mesh.visible = true;
  });

  enemies.forEach(enemy => {
    enemy.active = true;
    enemy.mesh.visible = true;
    enemy.mesh.position.set(enemy.startX, 0, enemy.z);
  });

  elapsed = 0;
  gameEnded = false;
  updateHUD();
}

// --------------------------------------------------
// DÉMARRAGE ET MENUS
// --------------------------------------------------

function startGame() {
  resetGame();

  running = true;
  paused = false;

  menu.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  hud.classList.remove('hidden');

  if ('ontouchstart' in window) {
    mobileControls.classList.remove('hidden');
  }

  showMessage('BIENVENUE DANS LA DERNIÈRE DIMENSION');
}

function togglePause() {
  if (!running || gameEnded) return;

  paused = !paused;
  pauseScreen.classList.toggle('hidden', !paused);
}

function endGame() {
  running = false;
  gameEnded = true;

  hud.classList.add('hidden');
  mobileControls.classList.add('hidden');
  gameOverScreen.classList.remove('hidden');

  document.getElementById('endScore').textContent =
    'Cristaux récupérés : ' + player.crystals;
}

document.getElementById('play').addEventListener('click', startGame);
document.getElementById('retry').addEventListener('click', startGame);
document.getElementById('restart').addEventListener('click', startGame);

document.getElementById('pause').addEventListener('click', togglePause);

document.getElementById('resume').addEventListener('click', togglePause);

document.getElementById('backMenu').addEventListener('click', () => {
  running = false;
  paused = false;
  gameOverScreen.classList.add('hidden');
  menu.classList.remove('hidden');
});

document.getElementById('backMenu')?.addEventListener('click', () => {
  hud.classList.add('hidden');
  mobileControls.classList.add('hidden');
});

document.getElementById('pauseScreen').addEventListener('click', event => {
  if (event.target === pauseScreen) togglePause();
});

// --------------------------------------------------
// PHYSIQUE DU PERSONNAGE
// --------------------------------------------------

const clock = new THREE.Clock();

function updatePlayer(dt) {
  const forward = keys.KeyW || keys.ArrowUp || keys.KeyZ;
  const backward = keys.KeyS || keys.ArrowDown;
  const left = keys.KeyA || keys.ArrowLeft || keys.KeyQ;
  const right = keys.KeyD || keys.ArrowRight;

  let dx = 0;
  let dz = 0;

  if (left) dx -= 1;
  if (right) dx += 1;
  if (forward) dz -= 1;
  if (backward) dz += 1;

  const moving = dx !== 0 || dz !== 0;
  const length = Math.hypot(dx, dz) || 1;

  dx /= length;
  dz /= length;

  if (player.dashTimer <= 0) {
    const acceleration = 24;
    const maxSpeed = 6.5;

    player.vx += dx * acceleration * dt;
    player.vz += dz * acceleration * dt;

    if (!moving) {
      player.vx *= Math.pow(0.04, dt);
      player.vz *= Math.pow(0.04, dt);
    }

    const speed = Math.hypot(player.vx, player.vz);

    if (speed > maxSpeed) {
      player.vx = (player.vx / speed) * maxSpeed;
      player.vz = (player.vz / speed) * maxSpeed;
    }
  } else {
    player.dashTimer -= dt;
  }

  player.x += player.vx * dt;
  player.z += player.vz * dt;

  player.vy -= 23 * dt;
  const previousY = player.y;
  player.y += player.vy * dt;

  player.grounded = false;

  // Collision avec les plateformes
  for (const p of platforms) {
    const insideX = Math.abs(player.x - p.x) < p.sx / 2 - 0.25;
    const insideZ = Math.abs(player.z - p.z) < p.sz / 2 - 0.25;

    if (
      insideX &&
      insideZ &&
      player.vy <= 0 &&
      previousY >= p.y - 0.08 &&
      player.y <= p.y
    ) {
      player.y = p.y;
      player.vy = 0;
      player.grounded = true;
      player.jumping = false;
    }
  }

  // Limites du parcours
  player.x = THREE.MathUtils.clamp(player.x, -6.5, 6.5);

  if (player.invincible > 0) {
    player.invincible -= dt;
  }

  character.position.set(player.x, player.y, player.z);

  // Orientation du personnage
  if (Math.hypot(player.vx, player.vz) > 0.3) {
    character.rotation.y = Math.atan2(player.vx, -player.vz);
  }

  // Animation des membres
  const speed = Math.hypot(player.vx, player.vz);
  const walking = player.grounded && speed > 0.5;

  if (player.dashTimer > 0) {
    character.rotation.x = -0.25;
    leftArm.rotation.x = -1.2;
    rightArm.rotation.x = -1.2;
    leftLeg.rotation.x = 0.5;
    rightLeg.rotation.x = -0.5;
  } else if (!player.grounded) {
    character.rotation.x = 0.1;
    leftArm.rotation.x = -1.4;
    rightArm.rotation.x = -1.4;
    leftLeg.rotation.x = 0.65;
    rightLeg.rotation.x = 0.65;
  } else if (walking) {
    const swing = Math.sin(elapsed * 11) * 0.65;
    leftLeg.rotation.x = swing;
    rightLeg.rotation.x = -swing;
    leftArm.rotation.x = -swing * 0.8;
    rightArm.rotation.x = swing * 0.8;
    character.rotation.x = 0;
  } else {
    const breathe = Math.sin(elapsed * 2.5) * 0.035;
    character.rotation.x = 0;
    character.position.y += breathe;
    leftArm.rotation.x *= 0.8;
    rightArm.rotation.x *= 0.8;
    leftLeg.rotation.x *= 0.8;
    rightLeg.rotation.x *= 0.8;
  }

  // Chute
  if (player.y < -8) {
    loseLife();
  }
}

// --------------------------------------------------
// ENNEMIS : PATROUILLE ET POURSUITE
// --------------------------------------------------

function updateEnemies(dt) {
  for (const enemy of enemies) {
    if (!enemy.active) continue;

    const mesh = enemy.mesh;
    const distance = Math.hypot(
      player.x - mesh.position.x,
      player.z - mesh.position.z
    );

    // Poursuite quand le joueur est proche
    if (distance < 7) {
      const dx = player.x - mesh.position.x;
      const dz = player.z - mesh.position.z;
      const length = Math.hypot(dx, dz) || 1;

      mesh.position.x += (dx / length) * enemy.speed * dt;
      mesh.position.z += (dz / length) * enemy.speed * dt;

      mesh.rotation.y = Math.atan2(dx, -dz);
    } else {
      mesh.position.x += enemy.direction * enemy.speed * 0.55 * dt;

      if (Math.abs(mesh.position.x - enemy.startX) > 2.2) {
        enemy.direction *= -1;
      }
    }

    enemy.phase += dt * 7;

    enemy.armLeft.rotation.x = Math.sin(enemy.phase) * 0.4;
    enemy.armRight.rotation.x = -Math.sin(enemy.phase) * 0.4;
    mesh.position.y = Math.abs(Math.sin(enemy.phase)) * 0.08;

    // Contact avec le joueur
    if (
      distance < 1.05 &&
      Math.abs(player.y - mesh.position.y) < 1.5 &&
      player.invincible <= 0
    ) {
      loseLife();

      player.vx = (player.x - mesh.position.x) * 4;
      player.vz = (player.z - mesh.position.z) * 4;
      player.vy = 5;
    }
  }
}

// --------------------------------------------------
// CRISTAUX ET PORTAIL
// --------------------------------------------------

function updateCollectibles(dt) {
  for (const crystal of crystals) {
    if (crystal.collected) continue;

    crystal.mesh.rotation.y += dt * 2;
    crystal.mesh.rotation.x += dt * 0.8;
    crystal.mesh.position.y =
      crystal.y + Math.sin(elapsed * 2 + crystal.z) * 0.12;

    const distance = Math.hypot(
      player.x - crystal.x,
      player.y + 1 - crystal.y,
      player.z - crystal.z
    );

    if (distance < 1.1) {
      crystal.collected = true;
      crystal.mesh.visible = false;

      player.crystals++;
      player.score += 100;
      updateHUD();
      showMessage('+100 CRISTAUX');
    }
  }

  portal.rotation.y = Math.sin(elapsed * 0.8) * 0.15;
  portalRing.rotation.z += dt * 0.5;

  const portalDistance = Math.hypot(
    player.x - portal.position.x,
    player.z - portal.position.z
  );

  if (portalDistance < 2 && player.z < -28) {
    showMessage('DIMENSION TERMINÉE !');
    running = false;
    gameEnded = true;
    hud.classList.add('hidden');
    mobileControls.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    menu.classList.remove('hidden');
    document.querySelector('#menu h1').innerHTML =
      'DIMENSION <span>TERMINÉE</span>';
    document.querySelector('#menu .subtitle').textContent =
      'CRISTAUX RÉCUPÉRÉS : ' + player.crystals;
    document.getElementById('play').textContent = 'REJOUER';
  }
}

// --------------------------------------------------
// PERTE DE VIE
// --------------------------------------------------

function loseLife() {
  if (player.invincible > 0 || gameEnded) return;

  player.lives--;
  player.invincible = 1.5;

  updateHUD();

  if (player.lives <= 0) {
    endGame();
    return;
  }

  showMessage('ATTENTION ! IL TE RESTE ' + player.lives + ' VIE(S)');
}

// --------------------------------------------------
// CAMÉRA À LA TROISIÈME PERSONNE
// --------------------------------------------------

const cameraOffset = new THREE.Vector3(0, 5.2, 9.5);
const cameraTarget = new THREE.Vector3();

function updateCamera(dt) {
  const desired = new THREE.Vector3(
    player.x + cameraOffset.x,
    player.y + cameraOffset.y,
    player.z + cameraOffset.z
  );

  camera.position.lerp(desired, 1 - Math.pow(0.001, dt));

  cameraTarget.set(player.x, player.y + 1.1, player.z - 2.5);
  camera.lookAt(cameraTarget);
}

// --------------------------------------------------
// PARTICULES ET AMBIANCE
// --------------------------------------------------

const starsGeometry = new THREE.BufferGeometry();
const starPositions = [];

for (let i = 0; i < 500; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 100,
    Math.random() * 45,
    -Math.random() * 90
  );
}

starsGeometry.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starsGeometry,
  new THREE.PointsMaterial({
    color: 0x9bdfff,
    size: 0.12,
    transparent: true,
    opacity: 0.8
  })
);

scene.add(stars);

// --------------------------------------------------
// BOUCLE PRINCIPALE
// --------------------------------------------------

function animate(time) {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  if (running && !paused && !gameEnded) {
    elapsed += dt;

    updatePlayer(dt);
    updateEnemies(dt);
    updateCollectibles(dt);
    updateCamera(dt);

    if (messageUntil < elapsed) {
      message.textContent = '';
    }

    // Clignotement après une collision
    character.visible =
      player.invincible <= 0 ||
      Math.floor(elapsed * 12) % 2 === 0;
  } else {
    // Caméra de présentation dans le menu
    if (!running && !gameEnded) {
      animationTime += dt;
      camera.position.x = Math.sin(animationTime * 0.15) * 2;
      camera.position.y = 7;
      camera.position.z = 15;
      camera.lookAt(0, 2, -10);
    }
  }

  // Animation permanente du décor
  cyanLight.intensity = 30 + Math.sin(time * 0.0015) * 8;
  purpleLight.intensity = 25 + Math.cos(time * 0.0012) * 8;

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

// --------------------------------------------------
// ADAPTATION AUX ÉCRANS
// --------------------------------------------------

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
});

// Fin du chargement
document.getElementById('loading').classList.add('hidden');
menu.classList.remove('hidden');
