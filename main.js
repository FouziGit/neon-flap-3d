import './style.css';
import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, GlitchEffect, ChromaticAberrationEffect } from 'postprocessing';
import gsap from 'gsap';

// --- CONFIG ---
const CONFIG = {
  GRAVITY: -0.35,
  JUMP_FORCE: 0.1,
  PIPE_SPEED: 0.1,
  PIPE_SPAWN_RATE: 120,
  PIPE_GAP: 3.5,
  PIPE_DISTANCE: 10,
  MAX_FALL_SPEED: -0.6,
  BIRD_SIZE: 0.5,
  // Gamification
  XP_PER_POINT: 10,
  COMBO_WINDOW: 90, // Frames to maintain combo
  SCREEN_SHAKE_INTENSITY: 0.15,
  PARTICLE_COUNT: 15
};

// --- LEVEL THRESHOLDS ---
const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5200];
const SKIN_UNLOCKS = {
  1: 'sphere',
  3: 'box',
  5: 'octahedron',
  8: 'torus'
};

// --- LEVEL THEMES (Background styles per level) ---
const LEVEL_THEMES = {
  1: {
    name: 'Cyberpunk Night',
    fogColor: 0x000000,
    fogDensity: 0.03,
    birdColor: 0xff00cc,
    birdEmissive: 0xff00cc,
    pipeColor: 0x00ffff,
    pipeEmissive: 0x003333,
    gridColor1: 0xff00ff,
    gridColor2: 0x222222,
    pointLightColor: 0xff00ff,
    keyLightColor: 0x00ffff,
    starsColor: 0xffffff,
    bloomStrength: 1.2
  },
  2: {
    name: 'Neon Sunset',
    fogColor: 0x1a0a2e,
    fogDensity: 0.025,
    birdColor: 0xff6600,
    birdEmissive: 0xff3300,
    pipeColor: 0xff0066,
    pipeEmissive: 0x660033,
    gridColor1: 0xff6600,
    gridColor2: 0x330022,
    pointLightColor: 0xff4400,
    keyLightColor: 0xff0088,
    starsColor: 0xffcc88,
    bloomStrength: 1.5
  },
  3: {
    name: 'Deep Space',
    fogColor: 0x000022,
    fogDensity: 0.02,
    birdColor: 0x0088ff,
    birdEmissive: 0x0044ff,
    pipeColor: 0x00ccff,
    pipeEmissive: 0x002244,
    gridColor1: 0x0066ff,
    gridColor2: 0x111133,
    pointLightColor: 0x0088ff,
    keyLightColor: 0x00ffff,
    starsColor: 0x88ccff,
    bloomStrength: 1.3
  },
  4: {
    name: 'Matrix',
    fogColor: 0x001100,
    fogDensity: 0.035,
    birdColor: 0x00ff00,
    birdEmissive: 0x00ff00,
    pipeColor: 0x00ff66,
    pipeEmissive: 0x003311,
    gridColor1: 0x00ff00,
    gridColor2: 0x002200,
    pointLightColor: 0x00ff44,
    keyLightColor: 0x44ff00,
    starsColor: 0x00ff00,
    bloomStrength: 1.6
  },
  5: {
    name: 'Aurora Borealis',
    fogColor: 0x0a0a1a,
    fogDensity: 0.02,
    birdColor: 0x00ffaa,
    birdEmissive: 0x00ff88,
    pipeColor: 0x88ff00,
    pipeEmissive: 0x226600,
    gridColor1: 0x00ffcc,
    gridColor2: 0x112244,
    pointLightColor: 0x00ff88,
    keyLightColor: 0x88ffcc,
    starsColor: 0xaaffee,
    bloomStrength: 1.4
  },
  6: {
    name: 'Fire Storm',
    fogColor: 0x1a0500,
    fogDensity: 0.03,
    birdColor: 0xff2200,
    birdEmissive: 0xff4400,
    pipeColor: 0xff8800,
    pipeEmissive: 0x442200,
    gridColor1: 0xff4400,
    gridColor2: 0x220000,
    pointLightColor: 0xff6600,
    keyLightColor: 0xffaa00,
    starsColor: 0xffaa66,
    bloomStrength: 1.8
  },
  7: {
    name: 'Cosmic Ocean',
    fogColor: 0x050520,
    fogDensity: 0.025,
    birdColor: 0x00aaff,
    birdEmissive: 0x0066ff,
    pipeColor: 0x0066cc,
    pipeEmissive: 0x001144,
    gridColor1: 0x0088ff,
    gridColor2: 0x000033,
    pointLightColor: 0x0066ff,
    keyLightColor: 0x00aaff,
    starsColor: 0x66aaff,
    bloomStrength: 1.3
  },
  8: {
    name: 'Electric Dreams',
    fogColor: 0x110022,
    fogDensity: 0.028,
    birdColor: 0xffff00,
    birdEmissive: 0xffcc00,
    pipeColor: 0xff00ff,
    pipeEmissive: 0x440044,
    gridColor1: 0xffff00,
    gridColor2: 0x220044,
    pointLightColor: 0xffff00,
    keyLightColor: 0xff00ff,
    starsColor: 0xffffaa,
    bloomStrength: 2.0
  },
  9: {
    name: 'Void Dimension',
    fogColor: 0x050505,
    fogDensity: 0.04,
    birdColor: 0x8800ff,
    birdEmissive: 0x6600cc,
    pipeColor: 0xaa00ff,
    pipeEmissive: 0x220044,
    gridColor1: 0x8800ff,
    gridColor2: 0x110011,
    pointLightColor: 0x8800ff,
    keyLightColor: 0xcc00ff,
    starsColor: 0xcc88ff,
    bloomStrength: 1.7
  },
  10: {
    name: 'Ultimate Rainbow',
    fogColor: 0x0a0a0a,
    fogDensity: 0.02,
    birdColor: 0xffffff,
    birdEmissive: 0xffffff,
    pipeColor: 0xffffff,
    pipeEmissive: 0x333333,
    gridColor1: 0xff00ff,
    gridColor2: 0x00ffff,
    pointLightColor: 0xff0088,
    keyLightColor: 0x00ff88,
    starsColor: 0xffffff,
    bloomStrength: 2.5,
    rainbow: true
  }
};

// --- STATE ---
const state = {
  current: 'START',
  score: 0,
  bestScore: parseInt(localStorage.getItem('flappyBest') || '0'),
  frame: 0,
  // Gamification
  xp: parseInt(localStorage.getItem('flappyXP') || '0'),
  level: parseInt(localStorage.getItem('flappyLevel') || '1'),
  combo: 1,
  comboTimer: 0,
  maxCombo: 1,
  streak: 0,
  skin: localStorage.getItem('flappySkin') || 'sphere',
  unlockedSkins: (() => {
    try {
      return JSON.parse(localStorage.getItem('flappyUnlockedSkins') || '["sphere"]');
    } catch (e) {
      console.error('Failed to parse unlocked skins, resetting:', e);
      return ['sphere'];
    }
  })()
};

// --- SCENE SETUP ---
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x000000, 0.03);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 15);
const cameraBasePosition = camera.position.clone();

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#bg'),
  antialias: false
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ReinhardToneMapping;

// --- POST PROCESSING ---
// --- POST PROCESSING ---
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloomEffect = new BloomEffect({
  intensity: 1.5,
  luminanceThreshold: 0.4,
  luminanceSmoothing: 0.85,
  mipmapBlur: true
});

const glitchEffect = new GlitchEffect({
  delay: new THREE.Vector2(0.5, 1),
  duration: new THREE.Vector2(0.1, 0.3),
  strength: new THREE.Vector2(0.1, 0.2),
  mode: 0 // Disabled initially
});
glitchEffect.mode = 0; // Ensure disabled

const chromaticAberrationEffect = new ChromaticAberrationEffect({
  offset: new THREE.Vector2(0.002, 0.002)
});

const effectPass = new EffectPass(camera, bloomEffect, glitchEffect, chromaticAberrationEffect);
composer.addPass(effectPass);

// --- LIGHTING ---
const ambientLight = new THREE.AmbientLight(0x404040, 2);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xff00ff, 1, 50);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

const keyLight = new THREE.DirectionalLight(0x00ffff, 1.5);
keyLight.position.set(-5, 10, 5);
scene.add(keyLight);

// --- OBJECTS ---

// Bird
const skinGeometries = {
  sphere: new THREE.SphereGeometry(CONFIG.BIRD_SIZE, 32, 32),
  box: new THREE.BoxGeometry(CONFIG.BIRD_SIZE * 1.5, CONFIG.BIRD_SIZE * 1.5, CONFIG.BIRD_SIZE * 1.5),
  octahedron: new THREE.OctahedronGeometry(CONFIG.BIRD_SIZE),
  torus: new THREE.TorusGeometry(CONFIG.BIRD_SIZE * 0.8, CONFIG.BIRD_SIZE * 0.3, 16, 50)
};

const birdMaterial = new THREE.MeshStandardMaterial({
  color: 0xff00cc,
  emissive: 0xff00cc,
  emissiveIntensity: 0.5,
  roughness: 0.1,
  metalness: 0.5
});
const bird = new THREE.Mesh(skinGeometries[state.skin] || skinGeometries.sphere, birdMaterial);
scene.add(bird);

function setSkin(type) {
  if (!skinGeometries[type]) return;
  if (!state.unlockedSkins.includes(type)) return; // Can't use locked skins
  state.skin = type;
  bird.geometry = skinGeometries[type];
  localStorage.setItem('flappySkin', type);
  updateSkinUI();
}

// Pipes
const pipes = [];
const pipeGeometry = new THREE.CylinderGeometry(1, 1, 20, 16);
const pipeMaterial = new THREE.MeshStandardMaterial({
  color: 0x00ffff,
  emissive: 0x003333,
  roughness: 0.2,
  metalness: 0.8
});

// Floor (Grid)
let gridHelper = new THREE.GridHelper(200, 50, 0xff00ff, 0x222222);
gridHelper.position.y = -10;
scene.add(gridHelper);

// Stars
const starsGeometry = new THREE.BufferGeometry();
const starCount = 500;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount * 3; i++) {
  starPos[i] = (Math.random() - 0.5) * 100;
}
starsGeometry.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.1 });
const stars = new THREE.Points(starsGeometry, starsMaterial);
scene.add(stars);

// --- LEVEL THEME SYSTEM ---
let currentThemeLevel = state.level;
let rainbowMode = false;

function applyLevelTheme(level, instant = false) {
  const themeKey = Math.min(level, 10);
  const theme = LEVEL_THEMES[themeKey];
  if (!theme) return;

  currentThemeLevel = level;
  rainbowMode = theme.rainbow || false;

  // Update fog
  scene.fog.color.setHex(theme.fogColor);
  scene.fog.density = theme.fogDensity;

  // Update bird
  birdMaterial.color.setHex(theme.birdColor);
  birdMaterial.emissive.setHex(theme.birdEmissive);

  // Update pipes
  pipeMaterial.color.setHex(theme.pipeColor);
  pipeMaterial.emissive.setHex(theme.pipeEmissive);

  // Update grid - need to recreate
  if (gridHelper) {
    scene.remove(gridHelper);
    if (gridHelper.geometry) gridHelper.geometry.dispose();
  }

  gridHelper = new THREE.GridHelper(200, 50, theme.gridColor1, theme.gridColor2);
  gridHelper.position.y = -10;
  scene.add(gridHelper);

  // Update lights
  pointLight.color.setHex(theme.pointLightColor);
  keyLight.color.setHex(theme.keyLightColor);

  // Update stars
  starsMaterial.color.setHex(theme.starsColor);

  // Update bloom
  gsap.to(bloomEffect, { intensity: theme.bloomStrength, duration: 1 });

  // Flash effect for theme change
  if (!instant) {
    triggerShake(0.2, 10);
  }

  console.log(`🎨 Theme changed to: ${theme.name}`);
}

// Rainbow animation for level 10
function updateRainbowEffect(time) {
  if (!rainbowMode) return;

  const hue = (time * 0.0005) % 1;
  const color = new THREE.Color().setHSL(hue, 1, 0.5);
  const color2 = new THREE.Color().setHSL((hue + 0.33) % 1, 1, 0.5);
  const color3 = new THREE.Color().setHSL((hue + 0.66) % 1, 1, 0.5);

  birdMaterial.color.copy(color);
  birdMaterial.emissive.copy(color);
  pipeMaterial.color.copy(color2);
  pipeMaterial.emissive.copy(color2).multiplyScalar(0.3);
  pointLight.color.copy(color);
  keyLight.color.copy(color3);
  starsMaterial.color.copy(color);
}

// Initialize theme on load
applyLevelTheme(state.level, true);

// --- PARTICLES SYSTEM ---
const particles = [];
const particleGeometry = new THREE.SphereGeometry(0.08, 8, 8);
const particleMaterials = {
  cyan: new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true }),
  magenta: new THREE.MeshBasicMaterial({ color: 0xff00ff, transparent: true }),
  yellow: new THREE.MeshBasicMaterial({ color: 0xffff00, transparent: true }),
  green: new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true })
};

function spawnParticles(position, count, colorKey = 'cyan') {
  const material = particleMaterials[colorKey] || particleMaterials.cyan;
  for (let i = 0; i < count; i++) {
    const particle = new THREE.Mesh(particleGeometry, material.clone());
    particle.position.copy(position);
    particle.userData = {
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.3,
        (Math.random() - 0.3) * 0.3,
        (Math.random() - 0.5) * 0.2
      ),
      life: 1.0,
      decay: 0.02 + Math.random() * 0.02
    };
    scene.add(particle);
    particles.push(particle);
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.position.add(p.userData.velocity);
    p.userData.velocity.y -= 0.01; // gravity
    p.userData.life -= p.userData.decay;
    p.material.opacity = p.userData.life;
    p.scale.setScalar(p.userData.life);

    if (p.userData.life <= 0) {
      scene.remove(p);
      if (p.material) p.material.dispose(); // MEMORY LEAK FIX
      particles.splice(i, 1);
    }
  }
}

// --- SCREEN SHAKE ---
let shakeIntensity = 0;
let shakeDuration = 0;

function triggerShake(intensity, duration = 10) {
  shakeIntensity = intensity;
  shakeDuration = duration;
}

function updateShake() {
  if (shakeDuration > 0) {
    camera.position.x = cameraBasePosition.x + (Math.random() - 0.5) * shakeIntensity;
    camera.position.y = cameraBasePosition.y + (Math.random() - 0.5) * shakeIntensity;
    shakeDuration--;
    if (shakeDuration <= 0) {
      camera.position.copy(cameraBasePosition);
      shakeIntensity = 0;
    }
  }
}

// --- SCORE POPUPS ---
const scorePopups = [];

function showScorePopup(value, worldPos) {
  // Create DOM popup
  const popup = document.createElement('div');
  popup.className = 'score-popup';
  popup.textContent = `+${value}`;

  // Add combo styling
  if (state.combo > 1) {
    popup.classList.add('combo');
    popup.textContent = `+${value} x${state.combo}`;
  }
  if (state.combo >= 5) popup.classList.add('mega');

  // Position in center-ish area
  popup.style.left = '50%';
  popup.style.top = '35%';

  document.getElementById('score-popups').appendChild(popup);

  // GSAP Animation
  gsap.fromTo(popup,
    { scale: 0, opacity: 0, y: 0 },
    {
      scale: 1, opacity: 1, y: -50, duration: 0.5, ease: 'back.out(1.7)', onComplete: () => {
        gsap.to(popup, { opacity: 0, y: -100, duration: 0.3, onComplete: () => popup.remove() });
      }
    }
  );
}

// --- LOGIC ---
let velocity = 0;

function calculateLevel(xp) {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) return i + 1;
  }
  return 1;
}

function xpForNextLevel(level) {
  if (level >= LEVEL_THRESHOLDS.length) return Infinity;
  return LEVEL_THRESHOLDS[level];
}

function xpProgress() {
  const currentLevelXP = LEVEL_THRESHOLDS[state.level - 1] || 0;
  const nextLevelXP = LEVEL_THRESHOLDS[state.level] || currentLevelXP;
  const progress = (state.xp - currentLevelXP) / (nextLevelXP - currentLevelXP);
  return Math.min(1, Math.max(0, progress));
}

function addXP(amount) {
  const oldLevel = state.level;
  state.xp += amount;
  state.level = calculateLevel(state.xp);

  localStorage.setItem('flappyXP', state.xp);
  localStorage.setItem('flappyLevel', state.level);

  updateXPBar();

  if (state.level > oldLevel) {
    levelUp(state.level);
  }
}

function levelUp(newLevel) {
  playSound('levelUp');
  triggerShake(0.3, 20);

  // Spawn celebration particles
  for (let i = 0; i < 30; i++) {
    const colors = ['cyan', 'magenta', 'yellow', 'green'];
    const pos = new THREE.Vector3(
      (Math.random() - 0.5) * 6,
      (Math.random() - 0.5) * 4,
      0
    );
    spawnParticles(pos, 2, colors[Math.floor(Math.random() * colors.length)]);
  }

  // Apply new theme for this level!
  applyLevelTheme(newLevel);

  // Check for skin unlock
  if (SKIN_UNLOCKS[newLevel] && !state.unlockedSkins.includes(SKIN_UNLOCKS[newLevel])) {
    state.unlockedSkins.push(SKIN_UNLOCKS[newLevel]);
    localStorage.setItem('flappyUnlockedSkins', JSON.stringify(state.unlockedSkins));
    showLevelUpOverlay(newLevel, SKIN_UNLOCKS[newLevel]);
    playSound('unlock');
  } else {
    showLevelUpOverlay(newLevel);
  }

  updateSkinUI();
}

function showLevelUpOverlay(level, unlockedSkin = null) {
  const overlay = document.getElementById('level-up-overlay');
  document.getElementById('new-level').textContent = level;

  const theme = LEVEL_THEMES[Math.min(level, 10)];
  const themeNameEl = document.getElementById('theme-name');
  if (themeNameEl) {
    themeNameEl.textContent = theme.name;
    themeNameEl.style.display = 'block';
  }

  const unlockMsg = document.getElementById('unlock-message');
  if (unlockedSkin) {
    const skinNames = { sphere: '●', box: '■', octahedron: '♦', torus: '◎' };
    unlockMsg.textContent = `New shape unlocked: ${skinNames[unlockedSkin]}`;
    unlockMsg.style.display = 'block';
  } else {
    unlockMsg.style.display = 'none';
  }

  overlay.classList.add('show');
  setTimeout(() => overlay.classList.remove('show'), 2000);
}

function scorePoint() {
  // Reset combo timer
  state.comboTimer = CONFIG.COMBO_WINDOW;

  // Calculate points with combo
  const points = 1;
  const totalPoints = points * state.combo;

  state.score += totalPoints;

  // Update best score
  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    localStorage.setItem('flappyBest', state.bestScore);
  }

  // Add XP
  addXP(CONFIG.XP_PER_POINT * state.combo);

  // Increase combo
  state.combo = Math.min(state.combo + 1, 10);
  state.maxCombo = Math.max(state.maxCombo, state.combo);

  // Visual feedback
  spawnParticles(bird.position.clone(), CONFIG.PARTICLE_COUNT, state.combo >= 5 ? 'yellow' : 'cyan');
  triggerShake(CONFIG.SCREEN_SHAKE_INTENSITY * (state.combo / 5), 5);
  showScorePopup(totalPoints, bird.position);

  // Sound with dynamic pitch
  playSound('score', state.combo);

  updateUI();
}

function resetGame() {
  state.current = 'START';
  state.score = 0;
  state.frame = 0;
  state.combo = 1;
  state.comboTimer = 0;
  state.maxCombo = 1;
  velocity = 0;

  bird.position.set(0, 0, 0);
  bird.rotation.set(0, 0, 0);

  // Clear pipes
  pipes.forEach(p => scene.remove(p.mesh));
  pipes.length = 0;

  // Clear particles
  particles.forEach(p => scene.remove(p));
  particles.length = 0;

  updateUI();
  updateXPBar();
  updateSkinUI();

  // Reset effects
  glitchEffect.mode = 0; // Disabled
  gsap.to(chromaticAberrationEffect.offset, { x: 0.002, y: 0.002, duration: 0.5 });

  // Reset camera
  gsap.to(camera.position, { x: cameraBasePosition.x, y: cameraBasePosition.y, z: cameraBasePosition.z, duration: 1 });
}

function spawnPipe() {
  const gapCenter = (Math.random() - 0.5) * 8;
  const pipeX = 15;

  const topPipe = new THREE.Mesh(pipeGeometry, pipeMaterial);
  topPipe.position.set(pipeX, gapCenter + CONFIG.PIPE_GAP / 2 + 10, 0);
  scene.add(topPipe);

  const bottomPipe = new THREE.Mesh(pipeGeometry, pipeMaterial);
  bottomPipe.position.set(pipeX, gapCenter - CONFIG.PIPE_GAP / 2 - 10, 0);
  scene.add(bottomPipe);

  pipes.push({ mesh: topPipe, passed: false });
  pipes.push({ mesh: bottomPipe, passed: false });
}

function jump() {
  if (state.current === 'GAMEOVER') return;

  if (state.current === 'START') {
    state.current = 'PLAYING';
    updateUI();
  }

  velocity = CONFIG.JUMP_FORCE;
  playSound('jump');

  // Small particle burst on jump
  spawnParticles(bird.position.clone(), 5, 'magenta');
}

function gameOver() {
  state.current = 'GAMEOVER';
  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    localStorage.setItem('flappyBest', state.bestScore);
  }
  playSound('hit');
  triggerShake(0.5, 15);

  // Death particles
  spawnParticles(bird.position.clone(), 25, 'magenta');

  updateUI();

  // Glitch effect on death
  if (typeof glitchEffect !== 'undefined') {
    glitchEffect.mode = 1; // Sporadic
    const originalMode = glitchEffect.mode;
    setTimeout(() => glitchEffect.mode = 0, 1000);
  }

  if (typeof chromaticAberrationEffect !== 'undefined') {
    gsap.to(chromaticAberrationEffect.offset, { x: 0.01, y: 0.01, duration: 0.2, yoyo: true, repeat: 3 });
  }
}

function checkCollision() {
  if (bird.position.y < -9 || bird.position.y > 9) {
    return true;
  }

  const birdBox = new THREE.Box3().setFromObject(bird);
  birdBox.min.addScalar(0.2);
  birdBox.max.subScalar(0.2);

  for (const pipe of pipes) {
    const pipeBox = new THREE.Box3().setFromObject(pipe.mesh);
    if (birdBox.intersectsBox(pipeBox)) {
      return true;
    }
  }
  return false;
}

function update(dt) {
  // Visuals that always run
  gridHelper.position.z = (Date.now() * 0.005) % 2;
  stars.rotation.x += 0.0005;

  updateParticles(dt);
  updateShake();
  updateRainbowEffect(Date.now());

  if (state.current !== 'PLAYING') {
    bird.position.y = Math.sin(Date.now() * 0.005) * 0.5;
    bird.rotation.z = 0;
    // Gentle rotation for bird
    bird.rotation.y += 0.01;
    return;
  }

  // Combo timer decay
  if (state.comboTimer > 0) {
    state.comboTimer--;
    if (state.comboTimer <= 0 && state.combo > 1) {
      state.combo = 1;
      updateUI();
    }
  }

  // Physics
  velocity += CONFIG.GRAVITY * dt;
  if (velocity < CONFIG.MAX_FALL_SPEED) velocity = CONFIG.MAX_FALL_SPEED;

  bird.position.y += velocity;
  bird.rotation.z = Math.min(Math.PI / 4, Math.max(-Math.PI / 4, (velocity * 5)));

  // Pipes
  state.frame++;
  if (state.frame % CONFIG.PIPE_SPAWN_RATE === 0) {
    spawnPipe();
  }

  for (let i = pipes.length - 1; i >= 0; i--) {
    const pipe = pipes[i];
    pipe.mesh.position.x -= CONFIG.PIPE_SPEED * 60 * dt;

    if (!pipe.passed && pipe.mesh.position.y > 0 && pipe.mesh.position.x < bird.position.x) {
      pipe.passed = true;
      scorePoint();
    }

    if (pipe.mesh.position.x < -15) {
      scene.remove(pipe.mesh);
      pipes.splice(i, 1);
    }
  }

  if (checkCollision()) {
    gameOver();
  }
}

// --- UI ---
const domStart = document.getElementById('start-screen');
const domGameOver = document.getElementById('game-over-screen');
const domScore = document.getElementById('score-hud');
const domFinalScore = document.getElementById('final-score');
const domBestScore = document.getElementById('best-score');
const domStartBest = document.getElementById('start-best');
const domComboHud = document.getElementById('combo-hud');
const domComboValue = document.getElementById('combo-value');

function updateUI() {
  domScore.innerText = state.score;

  // Combo display
  if (state.combo > 1 && state.current === 'PLAYING') {
    domComboHud.style.opacity = '1';
    domComboValue.textContent = state.combo;
    domComboHud.classList.toggle('mega', state.combo >= 5);
  } else {
    domComboHud.style.opacity = '0';
  }

  if (state.current === 'START') {
    domStart.style.opacity = 1;
    domStart.style.pointerEvents = 'auto';
    domGameOver.style.opacity = 0;
    domGameOver.style.pointerEvents = 'none';
    domScore.style.display = 'none';
    domStartBest.innerText = state.bestScore;
    domComboHud.style.opacity = '0';
  } else if (state.current === 'PLAYING') {
    domStart.style.opacity = 0;
    domStart.style.pointerEvents = 'none';
    domScore.style.display = 'block';
  } else if (state.current === 'GAMEOVER') {
    domScore.style.display = 'none';
    domGameOver.style.opacity = 1;
    domGameOver.style.pointerEvents = 'auto';
    domFinalScore.innerText = state.score;
    domBestScore.innerText = state.bestScore;
    domComboHud.style.opacity = '0';

    // Show max combo if > 1
    const maxComboEl = document.getElementById('max-combo');
    if (maxComboEl) {
      maxComboEl.textContent = state.maxCombo > 1 ? `Max Combo: x${state.maxCombo}` : '';
    }
  }
}

function updateXPBar() {
  const fill = document.getElementById('xp-fill');
  const levelBadge = document.getElementById('level-value');

  if (fill) fill.style.width = `${xpProgress() * 100}%`;
  if (levelBadge) levelBadge.textContent = state.level;
}

function updateSkinUI() {
  document.querySelectorAll('.skin-btn').forEach(btn => {
    const skinType = btn.dataset.skin;
    const isUnlocked = state.unlockedSkins.includes(skinType);
    const isActive = skinType === state.skin;

    btn.classList.toggle('active', isActive);
    btn.classList.toggle('locked', !isUnlocked);
    btn.disabled = !isUnlocked;
  });
}

document.getElementById('restart-btn').addEventListener('click', () => {
  resetGame();
});

// Start Button with Countdown
const startBtn = document.getElementById('start-btn');
const countdownEl = document.getElementById('countdown');

function startCountdown() {
  startBtn.disabled = true;
  let count = 2;

  function showNumber(num) {
    countdownEl.textContent = num;
    countdownEl.classList.remove('active');
    // Force reflow to restart animation
    void countdownEl.offsetWidth;
    countdownEl.classList.add('active');

    // Play countdown sound
    playSound('score', num);
  }

  showNumber(count);

  const interval = setInterval(() => {
    count--;
    if (count > 0) {
      showNumber(count);
    } else {
      clearInterval(interval);
      countdownEl.textContent = 'GO!';
      countdownEl.classList.remove('active');
      void countdownEl.offsetWidth;
      countdownEl.classList.add('active');

      // Start the game!
      playSound('levelUp');
      state.current = 'PLAYING';
      velocity = 0;
      updateUI();

      startBtn.disabled = false;

      // Camera zoom in effect
      gsap.to(camera.position, { z: 10, duration: 1.5, ease: 'power2.inOut' });
    }
  }, 1000);
}

startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (state.current === 'START') {
    startCountdown();
  }
});

// Skin selector
document.querySelectorAll('.skin-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setSkin(btn.dataset.skin);
  });
});

// --- INPUT ---
function handleInput(e) {
  console.log('Input detected:', e.type, e.code || 'N/A', 'State:', state.current);
  if ((e.type === 'keydown' && e.code === 'Space') || e.type === 'touchstart' || e.type === 'mousedown') {
    console.log('Jumping!');
    jump();
    if (state.current === 'PLAYING') e.preventDefault();
  }
}

window.addEventListener('keydown', handleInput);
window.addEventListener('mousedown', (e) => {
  if (e.target.id !== 'restart-btn' && e.target.id !== 'start-btn' && !e.target.classList.contains('skin-btn')) handleInput(e);
});
window.addEventListener('touchstart', (e) => {
  if (e.target.id !== 'restart-btn' && e.target.id !== 'start-btn' && !e.target.classList.contains('skin-btn')) handleInput(e);
}, { passive: false });

// --- AUDIO (Synth) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type, comboLevel = 1) {
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === 'jump') {
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'score') {
    // Dynamic pitch based on combo
    const baseFreq = 800 + (comboLevel * 100);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.08);
    gainNode.gain.setValueAtTime(0.35, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.15);

    // Extra sparkle for high combo
    if (comboLevel >= 5) {
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(baseFreq * 2, now);
      gain2.gain.setValueAtTime(0.2, now);
      gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc2.start(now);
      osc2.stop(now + 0.1);
    }
  } else if (type === 'hit') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(50, now + 0.3);
    gainNode.gain.setValueAtTime(0.5, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'levelUp') {
    // Arpeggio ascendant
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g);
      g.connect(audioCtx.destination);
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, now + i * 0.1);
      g.gain.setValueAtTime(0.3, now + i * 0.1);
      g.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.3);
      o.start(now + i * 0.1);
      o.stop(now + i * 0.1 + 0.3);
    });
  } else if (type === 'unlock') {
    // Reward sound - major chord
    const freqs = [523, 659, 784];
    freqs.forEach((freq, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g);
      g.connect(audioCtx.destination);
      o.type = 'triangle';
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.25, now);
      g.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      o.start(now);
      o.stop(now + 0.5);
    });
  }
}

// --- LOOP ---
const clock = new THREE.Clock();

function onWindowResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  composer.setSize(width, height);
}

window.addEventListener('resize', onWindowResize, false);

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.1);
  update(dt);

  composer.render();
}

// Start
resetGame();
animate();
