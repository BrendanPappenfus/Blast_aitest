const canvas = document.querySelector("#game-canvas");
const ctx = canvas.getContext("2d");
// Keep every sprite draw on nearest-neighbor sampling for crisp pixel edges.
ctx.imageSmoothingEnabled = false;
const gameShell = document.querySelector(".game-shell");
let largeDisplayMode = false;

const VERSION = "0.3.64";
const SPRITE_SCALE = 3;
const player = {
  x: 99,
  y: 321,
};

// The barrel's circular pivot collar is centered 42 px from its left edge
// and 11 px down from its top (85 x 22 source sprite).
const BARREL_PIVOT_X = 42 / 85;
const BARREL_PIVOT_Y = 11 / 22;

// Matching center of the gray pivot cap on the 52 x 36 stand sprite.
const STAND_PIVOT_X = 44;
const STAND_PIVOT_Y = 6;

const MAX_CHARGE_MS = 1800;
const MIN_PROJECTILE_SPEED = 260;
const MAX_PROJECTILE_SPEED = 1050;
const GRAVITY = 1050;
const ROUND_DURATION_SECONDS = 120;
const POINTS_PER_UPGRADE = 200;
const TARGET_SPAWN_MIN_MS = 1500;
const TARGET_SPAWN_MAX_MS = 2600;
const MAX_TARGETS = 8;
const TARGET_LIFETIME_MIN_MS = 9000;
const TARGET_LIFETIME_MAX_MS = 15000;
const TARGETS = [
  { type: "red", points: 10, weight: 55, path: "public/assets/sprites/targets/red_target01.png" },
  { type: "blue", points: 25, weight: 27, path: "public/assets/sprites/targets/blue_target01.png" },
  { type: "green", points: 50, weight: 13, path: "public/assets/sprites/targets/green_target01.png" },
  { type: "gold", points: 100, weight: 5, path: "public/assets/sprites/targets/gold_target01.png" },
];

let score = 0;
let timeRemaining = ROUND_DURATION_SECONDS;
let scoreTowardUpgrade = 0;
let currentUpgradeRequirement = POINTS_PER_UPGRADE;
let gamePaused = false;
let gameOver = false;
let gameStarted = false;
let endlessMode = false;
let pauseMenuOpen = false;
let devMenuOpen = false;
let devMenuScroll = 0;
let devMenuReturnPauseMenu = false;
let devMenuReturnGamePaused = false;
let upgradeScroll = 0;
let upgradeChoices = [];
let selectedUpgradeIndex = null;
let upgradeMenuAnimationStart = 0;
let upgradeMapSprite = null;
let upgradeCoinSheet = null;
let upgradeMapOffsetX = 0, upgradeMapOffsetY = 0;
let upgradeMapVelocityX = 0, upgradeMapVelocityY = 0;
let upgradeCoins = [];
let pendingUpgradePicks = 0;
let chargeUpgradeLevel = 0;
let targetSpawnUpgradeLevel = 0;
let rareTargetUpgradeLevel = 0;
let splitShotLevel = 0;
let bounceShotLevel = 0;
let bombShotLevel = 0;
let laserSightOwned = false;
let laserSightSprite = null;
let skyScrollSprite = null;
let sunSprite = null;
let wavesSprite = null;
let backBottomWavesSprite = null;
let frontBottomWavesSprite = null;
let shipWaveDragSprite = null;
let shipWaveDragTime = 0;
let smallSplashSprite = null, mediumSplashSprite = null, largeSplashSprite = null;
let endlessTimerTextSprite = null, seafoamSprite = null;
const waterSplashEffects = [];
const seafoamParticles = [];
let bottomWavesScrollOffset = 0;
let bottomWavesBobTimer = 4 + Math.random() * 4;
let bottomWavesBobPhase = "idle";
let bottomWavesBobElapsed = 0;
let bottomWavesBobDuration = 0;
let bottomWavesBobHoldDuration = 0;
let bottomWavesBobOffset = 0;
let backBottomWavesScrollOffset = 0;
let backBottomWavesBobDelay = -1;
let backBottomWavesBobPhase = "idle";
let backBottomWavesBobElapsed = 0;
let backBottomWavesBobDuration = 0;
let backBottomWavesBobHoldDuration = 0;
let backBottomWavesBobOffset = 0;
let shipGroupBobDelay = -1;
let shipGroupBobPhase = "idle";
let shipGroupBobHoldDuration = 0;
let shipGroupBobElapsed = 0;
let shipGroupBobDuration = 0;
let shipGroupBobAmplitude = 0;
let shipGroupBobActive = false;
let shipGroupBobOffset = 0;
let horizonObjectsSheet = null;
let horizonObjects = [];
let horizonGroupOffset = 0;
let horizonSpawnTimer = 15 + Math.random() * 10;
let birdsSheets = [];
let birds = [];
let birdsSpawnTimer = 8;
let sailSwayTime = 0;
let sunX = 327;
let cloudsScrollSprites = [];
let cloudsCycleStartIndex = 0;
let oceanScrollSprite = null;
let shipBackSprite = null;
let shipRailingSprite = null;
let sailbarSprite = null;
let sailSprite = null;
let comboFontSprite = null;
let timeScoreFontSprite = null;
let expBarSprite = null, nextChargeWindowSprite = null, chargeBarBackSprite = null, chargeBarOrangeSprite = null, chargeBarRedSprite = null, scoreWindowSprite = null, timePauseSprite = null;
let upgradePanelsSheet = null, upgradeTextArtSheet = null, upgradeIconsSheet = null, upgradeDoodleSheet = null, upgradeSelectTextSheet = null, upgradeSmalltypeIconsSheet = null, upgradeSignConfirmSheet = null;
let cannonballTier = 0;
let cannonballSprites = [];
let splitballSprites = [];
let bouncyballSprites = [];
let nextProjectile = { special: "normal", image: null };
let targets = [];
let scorePopups = [];
let nextTargetSpawn = 0;

let aimAngle = 0;
let chargingSince = null;
let activePointerId = null;
let charge = 0;
let lastFrameTime = 0;
let skyScrollOffset = 0;
let cloudsScrollOffset = 0;
let wavesScrollOffset = 0;
let wavesScrollRenderOffset = 0;
let oceanScrollOffset = 0;
// Rendered offsets ease toward the time-based targets to absorb frame-time jitter.
let skyScrollRenderOffset = 0;
let cloudsScrollRenderOffset = 0;
let oceanScrollRenderOffset = 0;
const SCROLL_SMOOTHING = 28;
const SKY_SCROLL_SPEED = 0.65;
const CLOUDS_SCROLL_SPEED = 18;
const WAVES_SCROLL_SPEED = 12;
const HORIZON_OBJECT_SCROLL_SPEED = 6;
const BIRD_SCROLL_SPEED = 20;
const OCEAN_SCROLL_SPEED = 6;
const BOTTOM_OCEAN_SCROLL_SPEED = 6;
let screenShakeTime = 0;
let screenShakeDuration = 0;
let screenShakeStrength = 0;
const projectiles = [];
const shotRecords = new Map();
let nextShotId = 1;
let latestShotId = null;
let currentComboHits = 0;
let comboBonusPopups = [];
const shrapnelPieces = [];
const smokeParticles = [];
const explosionEffects = [];
const emberParticles = [];
const smokeStreaks = [];
const shrapnelTrailPixels = [];
let bombSprites = [];
let fuseSprite = null;
let emberSheet = null;
let shrapnelSheet = null;
let smokeSheet = null;
let explosionSheets = [];

function loadSprite(path) {
  return new Promise((resolve, reject) => {
    const sprite = new Image();
    sprite.onload = () => resolve(sprite);
    sprite.onerror = () => reject(new Error(`Could not load sprite: ${path}`));
    sprite.src = path;
  });
}

const barrelPath = "public/assets/sprites/cannon/cannon_barrel01.png";
const basePath = "public/assets/sprites/cannon/cannon_stand01.png";
const skyScrollPath = "public/assets/sprites/backgrounds/sky_scrollbg01.png";
const sunPath = "public/assets/sprites/backgrounds/sun01.png";
const wavesPath = "public/assets/sprites/backgrounds/waves_scroll01.png";
const backBottomWavesPath = "public/assets/sprites/backgrounds/ocean_bottomwaves01.png";
const frontBottomWavesPath = "public/assets/sprites/backgrounds/ocean_bottomwaves02.png";
const shipWaveDragPath = "public/assets/sprites/effects/ship_wavedrag-Sheet.png";
const smallSplashPath = "public/assets/sprites/effects/small_splash-Sheet.png";
const mediumSplashPath = "public/assets/sprites/effects/med_splash-Sheet.png";
const largeSplashPath = "public/assets/sprites/effects/large_splash-Sheet.png";
const seafoamPath = "public/assets/sprites/projectiles/seafoam_proj01.png";
const endlessTimerTextPath = "public/assets/sprites/UI/endless_timertext.png";
const horizonObjectsPath = "public/assets/sprites/backgrounds/bg_horizon_obj.png";
const birdsPaths = ["public/assets/sprites/backgrounds/birds_sheet01.png","public/assets/sprites/backgrounds/birds_sheet02.png","public/assets/sprites/backgrounds/birds_sheet03.png"];
const cloudsScrollPaths = [1, 2, 3].map((n) => `public/assets/sprites/backgrounds/clouds_scrollbg0${n}.png`);
const oceanScrollPath = "public/assets/sprites/backgrounds/ocean_scrollbg01.png";
const shipBackPath = "public/assets/sprites/backgrounds/ships/Ship_back01.png";
const shipRailingPath = "public/assets/sprites/backgrounds/ships/ship_railing01.png";
const sailbarPath = "public/assets/sprites/backgrounds/ships/sailbar01.png";
const sailPath = "public/assets/sprites/backgrounds/ships/sail01.png";
const laserSightPath = "public/assets/sprites/cannon/upgrades/laser-sight_scope01.png";
const comboFontPath = "public/assets/sprites/UI/Combo_txtfont.png";
const timeScoreFontPath = "public/assets/sprites/UI/timescore_txtfont.png";
const expBarPath = "public/assets/sprites/UI/exp_bar.png";
const nextChargeWindowPath = "public/assets/sprites/UI/next_chargewindow.png";
const chargeBarBackPath = "public/assets/sprites/UI/chargebar_back.png";
const chargeBarOrangePath = "public/assets/sprites/UI/chargebar_orange.png";
const chargeBarRedPath = "public/assets/sprites/UI/chargebar_red.png";
const scoreWindowPath = "public/assets/sprites/UI/score_window.png";
const timePausePath = "public/assets/sprites/UI/timepause_drpdown.png";
const upgradePanelsPath = "public/assets/sprites/UI/upg_menu/upg_panels01.png";
const upgradeTextArtPath = "public/assets/sprites/UI/upg_menu/upgrade-textart01.png";
const upgradeIconsPath = "public/assets/sprites/UI/upg_menu/upgrade-icons01-Sheet.png";
const upgradeDoodlePath = "public/assets/sprites/UI/upg_menu/upgrade_doodle_desc01.png";
const upgradeSelectTextPath = "public/assets/sprites/UI/upg_menu/selected_text.png";
const upgradeSmalltypeIconsPath = "public/assets/sprites/UI/upg_menu/upgrade-smalltype-icons01.png";
const upgradeSignConfirmPath = "public/assets/sprites/UI/upg_menu/upgrade-sign_confirm01.png";
const upgradeMapPath = "public/assets/sprites/backgrounds/mapBG01.png";
const upgradeCoinPath = "public/assets/sprites/projectiles/coin-projectiles01.png";
const cannonballPaths = [
  "public/assets/sprites/projectiles/cannonball_small01.png",
  "public/assets/sprites/projectiles/cannonball_medium01.png",
  "public/assets/sprites/projectiles/cannonball_large01.png",
];
const splitballPaths = [
  "public/assets/sprites/projectiles/splitball_medium01.png",
  "public/assets/sprites/projectiles/splitball_large01.png",
];
const bombballPaths = [
  "public/assets/sprites/projectiles/bombball_small01.png",
  "public/assets/sprites/projectiles/bombball_medium01.png",
  "public/assets/sprites/projectiles/bombball_large01.png",
];
const fusePath = "public/assets/sprites/projectiles/fuse_segment01.png";
const emberPath = "public/assets/sprites/projectiles/embers_01.png";
const shrapnelPath = "public/assets/sprites/projectiles/shrapnel_01.png";
const smokePath = "public/assets/sprites/effects/smoke_FX01.png";
const explosionPaths = [
  "public/assets/sprites/effects/explosion01-Sheet.png",
  "public/assets/sprites/effects/explosion02-Sheet.png",
];
const bouncyballPaths = [
  ["public/assets/sprites/projectiles/bouncyball_small01.png", "public/assets/sprites/projectiles/bouncyball_small02.png", "public/assets/sprites/projectiles/bouncyball_small03.png"],
  ["public/assets/sprites/projectiles/bouncyball_medium01.png", "public/assets/sprites/projectiles/bouncyball_medium02.png", "public/assets/sprites/projectiles/bouncyball_medium03.png"],
  ["public/assets/sprites/projectiles/bouncyball_large01.png", "public/assets/sprites/projectiles/bouncyball_large02.png", "public/assets/sprites/projectiles/bouncyball_large03.png"],
];

async function startGame() {
  try {
    const [barrel, base, laserSight, skyScroll, sun, cloudScroll1, cloudScroll2, cloudScroll3, oceanScroll, waves, backBottomWaves, frontBottomWaves, horizonSheet, birdSheet1, birdSheet2, birdSheet3, shipBack, shipRailing, sailbar, sail, shipWaveDrag, smallSplash, mediumSplash, largeSplash, seafoam, fuse, ember, shrapnel, smoke, explosion1, explosion2, comboFont, timeScoreFont, expBar, nextChargeWindow, chargeBarBack, chargeBarOrange, chargeBarRed, scoreWindow, timePause, endlessTimerText, upgradePanels, upgradeTextArt, upgradeIcons, upgradeDoodle, upgradeSelectText, upgradeSmalltypeIcons, upgradeSignConfirm, upgradeMap, upgradeCoinsSheet, ...loadedSprites] = await Promise.all([
      loadSprite(barrelPath),
      loadSprite(basePath),
      loadSprite(laserSightPath),
      loadSprite(skyScrollPath), loadSprite(sunPath), loadSprite(cloudsScrollPath),
      ...cloudsScrollPaths.map(loadSprite),
      loadSprite(oceanScrollPath),
      loadSprite(wavesPath), loadSprite(backBottomWavesPath), loadSprite(frontBottomWavesPath), loadSprite(horizonObjectsPath), ...birdsPaths.map(loadSprite),
      loadSprite(shipBackPath), loadSprite(shipRailingPath),
      loadSprite(sailbarPath), loadSprite(sailPath),
      loadSprite(shipWaveDragPath), loadSprite(smallSplashPath), loadSprite(mediumSplashPath), loadSprite(largeSplashPath),
      loadSprite(seafoamPath),
      loadSprite(fusePath), loadSprite(emberPath), loadSprite(shrapnelPath),
      loadSprite(smokePath), ...explosionPaths.map(loadSprite),
      loadSprite(comboFontPath),
      loadSprite(timeScoreFontPath),
      loadSprite(expBarPath), loadSprite(nextChargeWindowPath),
      loadSprite(chargeBarBackPath), loadSprite(chargeBarOrangePath), loadSprite(chargeBarRedPath),
      loadSprite(scoreWindowPath), loadSprite(timePausePath), loadSprite(endlessTimerTextPath),
      loadSprite(upgradePanelsPath), loadSprite(upgradeTextArtPath), loadSprite(upgradeIconsPath), loadSprite(upgradeDoodlePath), loadSprite(upgradeSelectTextPath), loadSprite(upgradeSmalltypeIconsPath), loadSprite(upgradeSignConfirmPath), loadSprite(upgradeMapPath), loadSprite(upgradeCoinPath),
      ...bombballPaths.map(loadSprite),
      ...cannonballPaths.map(loadSprite),
      ...splitballPaths.map(loadSprite),
      ...bouncyballPaths.flat().map(loadSprite),
      ...TARGETS.map((target) => loadSprite(target.path)),
    ]);
    laserSightSprite = laserSight;
    skyScrollSprite = skyScroll;
    sunSprite = sun;
    cloudsScrollSprites = [cloudScroll1, cloudScroll2, cloudScroll3];
    oceanScrollSprite = oceanScroll;
    wavesSprite = waves;
    backBottomWavesSprite = backBottomWaves;
    frontBottomWavesSprite = frontBottomWaves;
    shipWaveDragSprite = shipWaveDrag;
    smallSplashSprite = smallSplash;
    mediumSplashSprite = mediumSplash;
    largeSplashSprite = largeSplash;
    seafoamSprite = seafoam;
    horizonObjectsSheet = horizonSheet;
    birdsSheets = [birdSheet1, birdSheet2, birdSheet3];
    shipBackSprite = shipBack;
    shipRailingSprite = shipRailing;
    sailbarSprite = sailbar;
    sailSprite = sail;
    comboFontSprite = comboFont;
    timeScoreFontSprite = timeScoreFont;
    expBarSprite = expBar; nextChargeWindowSprite = nextChargeWindow;
    chargeBarBackSprite = chargeBarBack;
    chargeBarOrangeSprite = chargeBarOrange; chargeBarRedSprite = chargeBarRed;
    scoreWindowSprite = scoreWindow; timePauseSprite = timePause; endlessTimerTextSprite = endlessTimerText;
    upgradePanelsSheet = upgradePanels;
    upgradeTextArtSheet = upgradeTextArt;
    upgradeIconsSheet = upgradeIcons;
    upgradeDoodleSheet = upgradeDoodle;
    upgradeSelectTextSheet = upgradeSelectText;
    upgradeSmalltypeIconsSheet = upgradeSmalltypeIcons;
    upgradeSignConfirmSheet = upgradeSignConfirm;
    upgradeMapSprite = upgradeMap;
    upgradeCoinSheet = upgradeCoinsSheet;
    fuseSprite = fuse; emberSheet = ember; shrapnelSheet = shrapnel;
    smokeSheet = smoke; explosionSheets = [explosion1, explosion2];
    let spriteIndex = 0;
    bombSprites = loadedSprites.slice(spriteIndex, spriteIndex += bombballPaths.length);
    cannonballSprites = loadedSprites.slice(spriteIndex, spriteIndex += cannonballPaths.length);
    splitballSprites = loadedSprites.slice(spriteIndex, spriteIndex += splitballPaths.length);
    bouncyballSprites = bouncyballPaths.map((paths) =>
      loadedSprites.slice(spriteIndex, spriteIndex += paths.length)
    );
    const targetImages = loadedSprites.slice(spriteIndex);
    const targetSprites = Object.fromEntries(
      TARGETS.map((target, index) => [target.type, targetImages[index]])
    );

    canvas.addEventListener("pointermove", (event) => {
      if (!gameStarted || gamePaused || pauseMenuOpen || devMenuOpen || gameOver) return;
      const pointer = getCanvasPoint(event);
      const pivot = getCannonPivot(base);
      aimAngle = Math.atan2(pointer.y - pivot.y, pointer.x - pivot.x);
    });

    // Pointer events cover mouse, pen, and touch with one input path.
    canvas.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const point = getCanvasPoint(event);

      if (devMenuOpen) {
        event.preventDefault();
        handleDevMenuClick(point);
        return;
      }

      if ((!gameStarted && !gameOver) || pauseMenuOpen) {
        if (isDisplaySizeButton(point)) {
          event.preventDefault();
          toggleDisplaySize();
          return;
        }
      }

      if (gameStarted && !gameOver && !gamePaused && !pauseMenuOpen &&
          point.x >= canvas.width - 45 && point.y >= 66 && point.y <= 110) {
        event.preventDefault();
        openPauseMenu();
        return;
      }
      if (!gameStarted && !gameOver) {
        event.preventDefault();
        if (point.y >= 320 && point.y <= 385) {
          if (point.x >= 245 && point.x <= 465) beginRun(false);
          else if (point.x >= 495 && point.x <= 715) beginRun(true);
        }
        return;
      }
      if (pauseMenuOpen) {
        event.preventDefault();
        handlePauseMenuClick(point);
        return;
      }
      if (gamePaused && !gameOver) {
        event.preventDefault();
        handleUpgradeChoice(point);
        return;
      }
      if (gameOver) {
        event.preventDefault();
        restartRun();
        return;
      }
      if (chargingSince !== null || gamePaused) return;

      event.preventDefault();
      activePointerId = event.pointerId;
      chargingSince = performance.now();
      charge = 0;
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // The window-level release fallback still handles the gesture.
      }
    });

    function finishCharge(event) {
      if (chargingSince === null) return;
      if (event && activePointerId !== null &&
          event.pointerId !== activePointerId) return;
      event?.preventDefault();
      // Fire before clearing the start time; fireProjectile uses it to calculate power.
      fireProjectile(barrel, base, cannonballSprites[cannonballTier]);
      chargingSince = null;
      activePointerId = null;
      charge = 0;
    }

    function cancelCharge(event) {
      if (chargingSince === null) return;
      if (event && activePointerId !== null &&
          event.pointerId !== activePointerId) return;
      chargingSince = null;
      activePointerId = null;
      charge = 0;
    }

    canvas.addEventListener("wheel", (event) => {
      if (devMenuOpen) {
        event.preventDefault();
        devMenuScroll = Math.max(0, Math.min(
          Math.max(0, UPGRADE_DEFINITIONS.length * 42 - 286),
          devMenuScroll + Math.sign(event.deltaY) * 55
        ));
        return;
      }
      if (!pauseMenuOpen) return;
      event.preventDefault();
      upgradeScroll = Math.max(0, Math.min(
        Math.max(0, getOwnedUpgrades().length * 43 - 320),
        upgradeScroll + Math.sign(event.deltaY) * 55
      ));
    }, { passive: false });

    window.addEventListener("keydown", (event) => {
      if (event.shiftKey && event.key.toLowerCase() === "l" && gameStarted && !gameOver && !event.repeat) {
        event.preventDefault();
        if (devMenuOpen) closeDevMenu();
        else openDevMenu();
        return;
      }
      if (event.key === "Escape" && gameStarted && !gameOver && !devMenuOpen) {
        event.preventDefault();
        if (pauseMenuOpen) pauseMenuOpen = false;
        else openPauseMenu();
      }
    });

    canvas.addEventListener("pointerup", finishCharge);
    window.addEventListener("pointerup", finishCharge);
    canvas.addEventListener("pointercancel", cancelCharge);
    canvas.addEventListener("lostpointercapture", cancelCharge);
    window.addEventListener("blur", cancelCharge);

    requestAnimationFrame((time) => gameLoop(time, barrel, base, targetSprites));
  } catch (error) {
    console.error(error);
  }
}


function toggleDisplaySize() {
  largeDisplayMode = !largeDisplayMode;
  gameShell.classList.toggle("display-large", largeDisplayMode);
}

function isDisplaySizeButton(point) {
  return point.x >= canvas.width - 54 && point.x <= canvas.width - 10 &&
    point.y >= 10 && point.y <= 48;
}

function drawDisplaySizeButton() {
  const x = canvas.width - 54, y = 10, w = 44, h = 38;
  ctx.save();
  ctx.fillStyle = "rgba(30, 24, 28, 0.88)";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#f6d58a";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = "#fff4c5";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 17px sans-serif";
  ctx.fillText(largeDisplayMode ? "1X" : "2X", x + w / 2, y + h / 2);
  ctx.restore();
}

function getCanvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * (canvas.width / bounds.width),
    y: (event.clientY - bounds.top) * (canvas.height / bounds.height),
  };
}

function getCannonPivot(base) {
  const baseWidth = base.naturalWidth * SPRITE_SCALE;
  return {
    x: Math.round(player.x - baseWidth / 2 + STAND_PIVOT_X * SPRITE_SCALE),
    y: Math.round(player.y + STAND_PIVOT_Y * SPRITE_SCALE + shipGroupBobOffset),
  };
}

function fireProjectile(barrel, base, cannonball) {
  const effectiveChargeMs = MAX_CHARGE_MS / (1 + chargeUpgradeLevel * 0.35);
  const heldFor = Math.min(performance.now() - chargingSince, effectiveChargeMs);
  const power = Math.max(0, heldFor / effectiveChargeMs);
  const speed = MIN_PROJECTILE_SPEED +
    (MAX_PROJECTILE_SPEED - MIN_PROJECTILE_SPEED) * power;

  const specialType = nextProjectile.special;
  const projectileImage = nextProjectile.image;
  // Consume the queued shot, then immediately prepare and store the next one.
  nextProjectile = rollNextProjectile();
  const pivot = getCannonPivot(base);
  // Distance from the barrel pivot collar to the muzzle at the sprite's right edge.
  const muzzleDistance = barrel.naturalWidth * (1 - BARREL_PIVOT_X) * SPRITE_SCALE;
  const muzzleX = pivot.x + Math.cos(aimAngle) * muzzleDistance;
  const muzzleY = pivot.y + Math.sin(aimAngle) * muzzleDistance;

  if (smokeSheet) {
    const smokeCount = 1 + Math.round(power * 2);
    const smokeKick = 0.65 + power * 1.4;
    for (let i = 0; i < smokeCount; i++) {
      // Exhaust follows the freshly fired shot's direction, with the same
      // power-scaled speed range as before and slight speed variation per puff.
      const smokeSpeed = (35 + Math.random() * 45) * smokeKick;
      spawnSmoke(muzzleX, muzzleY,
        Math.cos(aimAngle) * smokeSpeed,
        Math.sin(aimAngle) * smokeSpeed, "barrel");
    }
  }
  const shotId = nextShotId++;
  shotRecords.set(shotId, { hits: 0 });
  latestShotId = shotId;
  currentComboHits = 0;
  projectiles.push({
    shotId,
    x: muzzleX,
    y: muzzleY,
    vx: Math.cos(aimAngle) * speed,
    vy: Math.sin(aimAngle) * speed,
    image: projectileImage,
    tier: cannonballTier,
    special: specialType,
    age: 0,
    bouncesUsed: 0,
    canHitTargets: true,
  });
}

function chooseProjectileSpecial(tier) {
  const eligibleSpecials = [];
  if (tier > 0 && Math.random() < Math.min(1, splitShotLevel * 0.10)) eligibleSpecials.push("split");
  if (Math.random() < Math.min(1, bounceShotLevel * 0.10)) eligibleSpecials.push("bounce");
  if (Math.random() < Math.min(1, bombShotLevel * 0.05)) eligibleSpecials.push("bomb");
  if (!eligibleSpecials.length) return "normal";
  return eligibleSpecials[Math.floor(Math.random() * eligibleSpecials.length)];
}

function chooseProjectileSprite(tier, special) {
  if (special === "split" && tier > 0) return splitballSprites[tier - 1];
  if (special === "bounce") {
    const variants = bouncyballSprites[tier];
    return variants[Math.floor(Math.random() * variants.length)];
  }
  if (special === "bomb") return bombSprites[tier];
  return cannonballSprites[tier];
}

function rollNextProjectile(tier = cannonballTier) {
  const special = chooseProjectileSpecial(tier);
  return { special, image: chooseProjectileSprite(tier, special) };
}

function gameLoop(time, barrel, base, targetSprites) {
  const deltaSeconds = lastFrameTime ? Math.min((time - lastFrameTime) / 1000, 0.04) : 0;
  lastFrameTime = time;
  screenShakeTime = Math.max(0, screenShakeTime - deltaSeconds);

  if (gamePaused && upgradeChoices.length) updateUpgradeMenuAmbience(deltaSeconds);
  else if (!upgradeChoices.length) upgradeCoins = [];

  if (gameStarted && !gamePaused && !pauseMenuOpen && !devMenuOpen && !gameOver) {
    updateScrollingBackground(deltaSeconds);
    sailSwayTime += deltaSeconds;
    shipWaveDragTime += deltaSeconds;
    if (!endlessMode) timeRemaining = Math.max(0, timeRemaining - deltaSeconds);
    if (!endlessMode && timeRemaining <= 0) {
      gameOver = true;
      chargingSince = null;
      activePointerId = null;
      charge = 0;
    }

    if (chargingSince !== null) {
      const effectiveChargeMs = MAX_CHARGE_MS / (1 + chargeUpgradeLevel * 0.35);
      charge = Math.min((time - chargingSince) / effectiveChargeMs, 1);
    }

    if (!gameOver) {
      updateProjectiles(deltaSeconds);
      updateTargets(time, deltaSeconds, targetSprites);
    }
  }

  drawScene(barrel, base);
  requestAnimationFrame((nextTime) => gameLoop(nextTime, barrel, base, targetSprites));
}

function updateProjectiles(deltaSeconds) {
  updateWaterEffects(deltaSeconds);
  updateSmokeParticles(deltaSeconds);
  updateEmberParticles(deltaSeconds);
  updateSmokeStreaks(deltaSeconds);
  updateExplosionEffects(deltaSeconds);
  updateShrapnel(deltaSeconds);
  // Iterate backwards so a bomb is removed before its blast can award points
  // or create effects; avoid mutating an active for-of iteration.
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const projectile = projectiles[i];
    projectile.age = (projectile.age || 0) + deltaSeconds;
    const previousX = projectile.x;
    const previousY = projectile.y;
    projectile.x += projectile.vx * deltaSeconds;
    projectile.y += projectile.vy * deltaSeconds +
      0.5 * GRAVITY * deltaSeconds * deltaSeconds;
    projectile.vy += GRAVITY * deltaSeconds;

    let hitTarget = null;
    for (let j = targets.length - 1; j >= 0; j--) {
      const target = targets[j];
      if (segmentHitsCircle(
        previousX, previousY, projectile.x, projectile.y,
        target.x, target.y, target.radius + 12
      )) {
        hitTarget = target;
        if (projectile.special !== "bomb") {
          registerShotHit(projectile.shotId);
          awardPoints(target.points);
          scorePopups.push({
            x: target.x, y: target.y, text: `+${target.points}`,
            age: 0, lifetime: 1100,
          });
          targets.splice(j, 1);
          handleProjectileHit(projectile, target);
          if (projectile.special === "split") projectile.removeOnHit = true;
        }
        break;
      }
    }

    if (hitTarget && projectile.special === "bomb") {
      // The bomb itself never damages its impact target. Remove it first,
      // then apply the explosion's one-time area hitbox.
      const blast = { x: projectile.x, y: projectile.y, tier: projectile.tier, shotId: projectile.shotId };
      projectiles.splice(i, 1);
      detonateBomb(blast);
      continue;
    }
    if (!projectile.removeOnHit && previousY <= canvas.height && projectile.y > canvas.height) {
      spawnWaterSplash(projectile.x, projectile.tier >= 2 ? "large" : "medium");
    }
    if (projectile.removeOnHit || projectile.x < -50 ||
        projectile.x > canvas.width + 50 || projectile.y > canvas.height + 50) {
      projectiles.splice(i, 1);
    }
  }
  settleCompletedShots();
}

function handleProjectileHit(projectile, hitTarget) {
  if (projectile.special === "split" && projectile.tier > 0) {
    const childTier = projectile.tier - 1;
    const speed = Math.hypot(projectile.vx, projectile.vy) * 0.82;
    const angle = Math.atan2(projectile.vy, projectile.vx);
    for (const direction of [-1, 1]) {
      const childAngle = angle + direction * 0.24;
      const special = chooseProjectileSpecial(childTier);
      projectiles.push({
        shotId: projectile.shotId,
        x: projectile.x, y: projectile.y,
        vx: Math.cos(childAngle) * speed,
        vy: Math.sin(childAngle) * speed,
        image: chooseProjectileSprite(childTier, special),
        tier: childTier,
        special,
      });
    }
  } else if (projectile.special === "bounce") {
    projectile.bouncesUsed = (projectile.bouncesUsed || 0) + 1;
    const nextTarget = projectile.bouncesUsed <= 3 ? targets
      .filter((target) => target !== hitTarget)
      .sort((a, b) =>
        Math.hypot(a.x - projectile.x, a.y - projectile.y) -
        Math.hypot(b.x - projectile.x, b.y - projectile.y)
      )[0] : null;
    if (nextTarget) {
      const speed = Math.hypot(projectile.vx, projectile.vy);
      const angle = Math.atan2(nextTarget.y - projectile.y, nextTarget.x - projectile.x);
      projectile.vx = Math.cos(angle) * speed;
      projectile.vy = Math.sin(angle) * speed;
    }
    // Once the bounce limit is reached (or no target remains), preserve
    // momentum but continue allowing ordinary collisions with later targets.
  }
}

function detonateBomb(projectile) {
  const tier = projectile.tier;
  const frameCount = tier >= 2 ? 10 : 9;
  const explosionImage = explosionSheets[tier >= 2 ? 1 : 0];
  const frameWidth = explosionImage.naturalWidth;
  const frameHeight = explosionImage.naturalHeight / frameCount;
  const explosionScale = SPRITE_SCALE * (tier === 0 ? 1.1 : tier === 1 ? 1.45 : 1.9);
  const hitRadius = Math.max(frameWidth, frameHeight) * explosionScale * 0.5;
  // The animated blast has an area hitbox: every target inside its visible
  // footprint is destroyed once when the explosion begins.
  for (let i = targets.length - 1; i >= 0; i--) {
    const target = targets[i];
    if (Math.hypot(target.x - projectile.x, target.y - projectile.y) <= hitRadius + target.radius * 0.35) {
      registerShotHit(projectile.shotId);
      awardPoints(target.points);
      scorePopups.push({x:target.x,y:target.y,text:`+${target.points}`,age:0,lifetime:1100});
      targets.splice(i, 1);
    }
  }
  explosionEffects.push({x: projectile.x, y: projectile.y, tier, age: 0, frameCount, frameDuration: 0.042, image: explosionImage, hitRadius});
  screenShakeDuration = 0.24 + tier * 0.07;
  screenShakeTime = screenShakeDuration;
  screenShakeStrength = 2.5 + tier * 2.5;
  const ranges = tier === 0 ? [2,3] : tier === 1 ? [3,4] : [4,6];
  const count = ranges[0] + Math.floor(Math.random() * (ranges[1] - ranges[0] + 1));
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 240 + Math.random() * 260;
    shrapnelPieces.push({shotId:projectile.shotId,x:projectile.x,y:projectile.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-40,imageIndex:Math.floor(Math.random()*4),age:0,lifetime:1.25,rotation:Math.random()*Math.PI*2,spin:(Math.random()-0.5)*12});
  }
  const smokeCount = 3 + Math.floor(Math.random() * 4);
  for (let i = 0; i < smokeCount; i++) {
    const angle = Math.random() * Math.PI * 2, speed = 12 + Math.random() * 48;
    spawnSmoke(projectile.x, projectile.y, Math.cos(angle)*speed, Math.sin(angle)*speed-20, "explosion");
  }
}

function spawnSmoke(x,y,vx,vy,kind="trail") {
  smokeParticles.push({x,y,vx,vy,age:0,lifetime:kind==="barrel"?0.7:kind==="explosion"?0.85:0.48,frame:Math.floor(Math.random()*10),size:kind==="explosion"?0.8+Math.random()*0.9:0.55+Math.random()*0.55,kind});
}

function updateEmberParticles(dt) {
  for(let i=emberParticles.length-1;i>=0;i--){const p=emberParticles[i];p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=18*dt;if(p.age>=p.lifetime)emberParticles.splice(i,1);}
}
function updateSmokeStreaks(dt) {
  for(let i=smokeStreaks.length-1;i>=0;i--){const p=smokeStreaks[i];p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.age>=p.lifetime)smokeStreaks.splice(i,1);}
}
function updateSmokeParticles(dt) {
  for(let i=smokeParticles.length-1;i>=0;i--){const p=smokeParticles[i];p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(0.28,dt);p.vy*=Math.pow(0.32,dt);if(p.age>=p.lifetime)smokeParticles.splice(i,1);}
}

function updateExplosionEffects(dt) {
  for(let i=explosionEffects.length-1;i>=0;i--){const e=explosionEffects[i];e.age+=dt;if(e.age>=e.frameCount*e.frameDuration)explosionEffects.splice(i,1);}
}

function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function spawnSeafoamGroup(x, sourceX, sourceSize, count) {
  for (let i = 0; i < count; i++) {
    seafoamParticles.push({
      x: x + (Math.random() - 0.5) * 22,
      y: canvas.height + bottomWavesBobOffset - 3 - Math.random() * 8,
      vx: (Math.random() - 0.5) * 110,
      vy: -(85 + Math.random() * 155),
      sourceX, sourceSize, age: 0, lifetime: 0.5 + Math.random(),
    });
  }
}

function spawnWaterSplash(x, size) {
  const definitions = {
    small: { image: smallSplashSprite, frames: 6 },
    medium: { image: mediumSplashSprite, frames: 7 },
    large: { image: largeSplashSprite, frames: 6 },
  };
  const d = definitions[size];
  if (!d.image) return;
  waterSplashEffects.push({
    x: Math.round(x), bottom: Math.round(canvas.height + bottomWavesBobOffset),
    image: d.image, frameCount: d.frames, age: 0, frameDuration: 0.1,
  });
  if (size === "small") spawnSeafoamGroup(x, 9, 1, randomInt(3, 5));
  else if (size === "medium") {
    spawnSeafoamGroup(x, 5, 3, randomInt(1, 2));
    spawnSeafoamGroup(x, 9, 1, randomInt(3, 5));
  } else {
    spawnSeafoamGroup(x, 0, 4, randomInt(1, 2));
    spawnSeafoamGroup(x, 5, 3, randomInt(3, 5));
    spawnSeafoamGroup(x, 9, 1, randomInt(3, 5));
  }
}

function updateWaterEffects(dt) {
  for (let i = waterSplashEffects.length - 1; i >= 0; i--) {
    const e = waterSplashEffects[i];
    e.age += dt;
    if (e.age >= e.frameCount * e.frameDuration) waterSplashEffects.splice(i, 1);
  }
  for (let i = seafoamParticles.length - 1; i >= 0; i--) {
    const p = seafoamParticles[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt + 0.5 * GRAVITY * 0.55 * dt * dt;
    p.vy += GRAVITY * 0.55 * dt;
    if (p.age >= p.lifetime) seafoamParticles.splice(i, 1);
  }
}

function drawWaterEffects() {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (const p of seafoamParticles) {
    const fade = Math.max(0, 1 - p.age / p.lifetime);
    const size = p.sourceSize * SPRITE_SCALE;
    ctx.globalAlpha = fade;
    ctx.drawImage(seafoamSprite, p.sourceX, 0, p.sourceSize, p.sourceSize,
      Math.round(p.x - size / 2), Math.round(p.y - size / 2), size, size);
  }
  for (const e of waterSplashEffects) {
    const frameHeight = e.image.naturalHeight / e.frameCount;
    const frame = Math.min(e.frameCount - 1, Math.floor(e.age / e.frameDuration));
    const width = e.image.naturalWidth * SPRITE_SCALE;
    const height = frameHeight * SPRITE_SCALE;
    ctx.globalAlpha = 1;
    ctx.drawImage(e.image, 0, frame * frameHeight, e.image.naturalWidth, frameHeight,
      Math.round(e.x - width / 2), Math.round(e.bottom - height), width, height);
  }
  ctx.restore();
}

function updateShrapnel(dt) {
  for (let i = shrapnelPieces.length - 1; i >= 0; i--) {
    const p = shrapnelPieces[i], px = p.x, py = p.y;
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt + 0.5 * GRAVITY * 0.32 * dt * dt;
    p.vy += GRAVITY * 0.32 * dt;
    p.rotation += p.spin * dt;
    p.trailSpawnTimer = (p.trailSpawnTimer || 0) + dt;
    while (p.trailSpawnTimer >= 0.035) {
      p.trailSpawnTimer -= 0.035;
      const speed = Math.hypot(p.vx, p.vy) || 1;
      const spread = 14;
      shrapnelTrailPixels.push({
        x: p.x + (Math.random() - 0.5) * 3,
        y: p.y + (Math.random() - 0.5) * 3,
        vx: -p.vx / speed * (18 + Math.random() * 24) + (Math.random() - 0.5) * spread,
        vy: -p.vy / speed * (18 + Math.random() * 24) + (Math.random() - 0.5) * spread,
        age: 0,
        lifetime: 0.55 + Math.random() * 0.30,
        size: 2 + Math.floor(Math.random() * 2),
        color: Math.random() < 0.18 ? "#b85b2a" : Math.random() < 0.5 ? "#272321" : "#51463e",
      });
    }
    let hit = false;
    for (let j = targets.length - 1; j >= 0; j--) {
      const t = targets[j];
      if (segmentHitsCircle(px, py, p.x, p.y, t.x, t.y, t.radius + 5)) {
        registerShotHit(p.shotId);
        awardPoints(t.points);
        scorePopups.push({x:t.x,y:t.y,text:`+${t.points}`,age:0,lifetime:1100});
        targets.splice(j, 1);
        hit = true;
        break;
      }
    }
    if (!hit && py <= canvas.height && p.y > canvas.height) spawnWaterSplash(p.x, "small");
    if (hit || p.age >= p.lifetime || p.x < -40 || p.x > canvas.width + 40 || p.y > canvas.height + 40) {
      shrapnelPieces.splice(i, 1);
    }
  }
  for (let i = shrapnelTrailPixels.length - 1; i >= 0; i--) {
    const pixel = shrapnelTrailPixels[i];
    pixel.age += dt;
    pixel.x += pixel.vx * dt;
    pixel.y += pixel.vy * dt;
    pixel.vx *= Math.pow(0.12, dt);
    pixel.vy = pixel.vy * Math.pow(0.12, dt) + 32 * dt;
    if (pixel.age >= pixel.lifetime) shrapnelTrailPixels.splice(i, 1);
  }
}

function segmentHitsCircle(x1, y1, x2, y2, cx, cy, radius) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1,
    ((cx - x1) * dx + (cy - y1) * dy) / lengthSquared
  ));
  const nearestX = x1 + t * dx;
  const nearestY = y1 + t * dy;
  return (cx - nearestX) ** 2 + (cy - nearestY) ** 2 <= radius ** 2;
}

function updateTargets(time, deltaSeconds, targetSprites) {
  if (!nextTargetSpawn) {
    nextTargetSpawn = time + 700;
  } else if (time >= nextTargetSpawn) {
    if (targets.length < MAX_TARGETS) spawnTarget(time, targetSprites);
    const spawnSpeed = Math.pow(0.82, targetSpawnUpgradeLevel);
    nextTargetSpawn = time + (TARGET_SPAWN_MIN_MS +
      Math.random() * (TARGET_SPAWN_MAX_MS - TARGET_SPAWN_MIN_MS)) * spawnSpeed;
  }

  for (let i = targets.length - 1; i >= 0; i--) {
    const target = targets[i];
    target.age += deltaSeconds * 1000;
    if (target.age >= target.lifetime) targets.splice(i, 1);
  }

  for (let i = scorePopups.length - 1; i >= 0; i--) {
    scorePopups[i].age += deltaSeconds * 1000;
    if (scorePopups[i].age >= scorePopups[i].lifetime) scorePopups.splice(i, 1);
  }
  for (let i = comboBonusPopups.length - 1; i >= 0; i--) {
    comboBonusPopups[i].age += deltaSeconds * 1000;
    if (comboBonusPopups[i].age >= comboBonusPopups[i].lifetime) comboBonusPopups.splice(i, 1);
  }
}

function spawnTarget(time, targetSprites) {
  const weightedTargets = TARGETS.map((target) => ({
    ...target,
    adjustedWeight: target.weight * (
      target.type === "red" ? 1 :
      target.type === "blue" ? 1 + rareTargetUpgradeLevel * 0.25 :
      target.type === "green" ? 1 + rareTargetUpgradeLevel * 0.6 :
      1 + rareTargetUpgradeLevel
    ),
  }));
  const totalWeight = weightedTargets.reduce((sum, target) => sum + target.adjustedWeight, 0);
  let roll = Math.random() * totalWeight;
  let selected = weightedTargets[0];
  for (const target of weightedTargets) {
    roll -= target.adjustedWeight;
    if (roll < 0) {
      selected = target;
      break;
    }
  }

  const lifetime = TARGET_LIFETIME_MIN_MS +
    Math.random() * (TARGET_LIFETIME_MAX_MS - TARGET_LIFETIME_MIN_MS);
  const targetRadius = Math.max(
    targetSprites[selected.type].naturalWidth,
    targetSprites[selected.type].naturalHeight
  ) * SPRITE_SCALE / 2;
  // The ship-back sprite extends from x=-48 to its scaled right edge.
  // Keep each target's left edge to the right of that boundary.
  const shipBackRight = -48 + (shipBackSprite ? shipBackSprite.naturalWidth * SPRITE_SCALE : 0);
  const minTargetX = shipBackRight + targetRadius;
  const maxTargetX = canvas.width - targetRadius;
  const targetX = minTargetX + Math.random() * Math.max(0, maxTargetX - minTargetX);
  targets.push({
    ...selected,
    image: targetSprites[selected.type],
    x: targetX,
    y: 65 + Math.random() * 390,
    radius: targetRadius,
    age: 0,
    lifetime,
    bornAt: time,
  });
}

const HORIZON_OBJECT_COUNT = 25;
const HORIZON_OBJECT_DEFINITIONS = Array.from({ length: HORIZON_OBJECT_COUNT }, (_, index) => ({
  number: index + 1,
}));

function drawCyclingCloudLayers() {
  if (!cloudsScrollSprites.length) return;
  const reference = cloudsScrollSprites[0];
  const tileWidth = reference.naturalWidth * SPRITE_SCALE;
  const tileHeight = reference.naturalHeight * SPRITE_SCALE;
  if (!tileWidth || !tileHeight) return;
  const offset = cloudsScrollOffset;
  const firstTile = Math.floor(-offset / tileWidth) - 1;
  const lastTile = Math.ceil((canvas.width - offset) / tileWidth) + 1;
  for (let tile = firstTile; tile <= lastTile; tile++) {
    const spriteIndex = ((cloudsCycleStartIndex + tile) % cloudsScrollSprites.length + cloudsScrollSprites.length) % cloudsScrollSprites.length;
    const sprite = cloudsScrollSprites[spriteIndex];
    ctx.drawImage(sprite, Math.round(tile * tileWidth + offset),
      canvas.height - 189 - tileHeight, tileWidth, tileHeight);
  }
}

function drawTiledBackgroundLayer(sprite, offset, y) {
  if (!sprite) return;
  const width = sprite.naturalWidth * SPRITE_SCALE;
  const height = sprite.naturalHeight * SPRITE_SCALE;
  if (!width || !height) return;
  const normalizedOffset = ((offset % width) + width) % width;
  // Draw enough adjacent copies to cover the canvas with no gap at the loop point.
  for (let x = -normalizedOffset; x < canvas.width; x += width) {
    ctx.drawImage(sprite, x, y, width, height);
  }
}

function updateScrollingBackground(deltaSeconds) {
  // The two wave layers travel in opposite directions.
  backBottomWavesScrollOffset += 48 * deltaSeconds;
  bottomWavesScrollOffset -= 48 * deltaSeconds;

  // The foreground wave starts the shared bob sequence.
  if (bottomWavesBobPhase === "idle") {
    bottomWavesBobTimer -= deltaSeconds;
    if (bottomWavesBobTimer <= 0) {
      if (Math.random() < 0.6) {
        bottomWavesBobPhase = "rising";
        bottomWavesBobElapsed = 0;
        bottomWavesBobDuration = 1.5;
        bottomWavesBobHoldDuration = 2 + Math.random() * 2;
        backBottomWavesBobDelay = 1.0;
        shipGroupBobDelay = 0.5;
        shipGroupBobAmplitude = 3 + Math.random() * 6;
        shipGroupBobHoldDuration = bottomWavesBobHoldDuration;
        shipGroupBobPhase = "delayed";
        shipGroupBobElapsed = 0;
      } else {
        bottomWavesBobTimer = 4 + Math.random() * 4;
      }
    }
  } else if (bottomWavesBobPhase === "rising") {
    bottomWavesBobElapsed += deltaSeconds;
    const p = Math.min(1, bottomWavesBobElapsed / bottomWavesBobDuration);
    const eased = 1 - Math.pow(1 - p, 3);
    bottomWavesBobOffset = -12 * eased;
    if (p >= 1) {
      bottomWavesBobOffset = -12;
      bottomWavesBobPhase = "holding";
      bottomWavesBobElapsed = 0;
    }
  } else if (bottomWavesBobPhase === "holding") {
    bottomWavesBobElapsed += deltaSeconds;
    if (bottomWavesBobElapsed >= bottomWavesBobHoldDuration) {
      bottomWavesBobPhase = "falling";
      bottomWavesBobElapsed = 0;
      bottomWavesBobDuration = 1.5;
    }
  } else if (bottomWavesBobPhase === "falling") {
    bottomWavesBobElapsed += deltaSeconds;
    const p = Math.min(1, bottomWavesBobElapsed / bottomWavesBobDuration);
    const eased = p * p * (3 - 2 * p);
    bottomWavesBobOffset = -12 * (1 - eased);
    if (p >= 1) {
      bottomWavesBobOffset = 0;
      bottomWavesBobPhase = "idle";
      bottomWavesBobTimer = 4 + Math.random() * 4;
    }
  }

  // Rear waves follow the foreground after a one-second delay.
  if (backBottomWavesBobDelay >= 0) {
    backBottomWavesBobDelay -= deltaSeconds;
    if (backBottomWavesBobDelay <= 0) {
      backBottomWavesBobDelay = -1;
      backBottomWavesBobPhase = "rising";
      backBottomWavesBobElapsed = 0;
      backBottomWavesBobDuration = 1.5;
      backBottomWavesBobHoldDuration = bottomWavesBobHoldDuration;
    }
  }
  if (backBottomWavesBobPhase === "rising") {
    backBottomWavesBobElapsed += deltaSeconds;
    const p = Math.min(1, backBottomWavesBobElapsed / backBottomWavesBobDuration);
    backBottomWavesBobOffset = -12 * (1 - Math.pow(1 - p, 3));
    if (p >= 1) {
      backBottomWavesBobOffset = -12;
      backBottomWavesBobPhase = "holding";
      backBottomWavesBobElapsed = 0;
    }
  } else if (backBottomWavesBobPhase === "holding") {
    backBottomWavesBobElapsed += deltaSeconds;
    if (backBottomWavesBobElapsed >= backBottomWavesBobHoldDuration) {
      backBottomWavesBobPhase = "falling";
      backBottomWavesBobElapsed = 0;
      backBottomWavesBobDuration = 1.5;
    }
  } else if (backBottomWavesBobPhase === "falling") {
    backBottomWavesBobElapsed += deltaSeconds;
    const p = Math.min(1, backBottomWavesBobElapsed / backBottomWavesBobDuration);
    backBottomWavesBobOffset = -12 * (1 - p * p * (3 - 2 * p));
    if (p >= 1) {
      backBottomWavesBobOffset = 0;
      backBottomWavesBobPhase = "idle";
    }
  }

  // The ship follows between the wave layers, rising only and settling to baseline.
  if (shipGroupBobDelay >= 0) {
    shipGroupBobDelay -= deltaSeconds;
    if (shipGroupBobDelay <= 0) {
      shipGroupBobDelay = -1;
      shipGroupBobPhase = "rising";
      shipGroupBobElapsed = 0;
      shipGroupBobDuration = 1.5;
    }
  }
  if (shipGroupBobPhase === "rising") {
    shipGroupBobElapsed += deltaSeconds;
    const p = Math.min(1, shipGroupBobElapsed / shipGroupBobDuration);
    shipGroupBobOffset = -shipGroupBobAmplitude * (1 - Math.pow(1 - p, 3));
    if (p >= 1) {
      shipGroupBobOffset = -shipGroupBobAmplitude;
      shipGroupBobPhase = "holding";
      shipGroupBobElapsed = 0;
    }
  } else if (shipGroupBobPhase === "holding") {
    shipGroupBobElapsed += deltaSeconds;
    if (shipGroupBobElapsed >= shipGroupBobHoldDuration) {
      shipGroupBobPhase = "falling";
      shipGroupBobElapsed = 0;
      shipGroupBobDuration = 1.5;
    }
  } else if (shipGroupBobPhase === "falling") {
    shipGroupBobElapsed += deltaSeconds;
    const p = Math.min(1, shipGroupBobElapsed / shipGroupBobDuration);
    shipGroupBobOffset = -shipGroupBobAmplitude * (1 - p * p * (3 - 2 * p));
    if (p >= 1) {
      shipGroupBobOffset = 0;
      shipGroupBobPhase = "idle";
    }
  }

  if (skyScrollSprite) skyScrollOffset -= SKY_SCROLL_SPEED * deltaSeconds;
  if (cloudsScrollSprite) cloudsScrollOffset -= CLOUDS_SCROLL_SPEED * deltaSeconds;
  if (oceanScrollSprite) oceanScrollOffset -= OCEAN_SCROLL_SPEED * deltaSeconds;
  if (wavesSprite) wavesScrollOffset -= WAVES_SCROLL_SPEED * deltaSeconds;
  if (sunSprite) {
    sunX += SKY_SCROLL_SPEED * deltaSeconds;
    if (sunX > canvas.width) sunX = -sunSprite.naturalWidth * SPRITE_SCALE - Math.random() * 450;
  }

  // Frame-rate-independent easing smooths small timing variations without changing
  // each layer's long-term speed or introducing a visible jump at the loop seam.
  const blend = 1 - Math.exp(-SCROLL_SMOOTHING * deltaSeconds);
  skyScrollRenderOffset += (skyScrollOffset - skyScrollRenderOffset) * blend;
  cloudsScrollRenderOffset += (cloudsScrollOffset - cloudsScrollRenderOffset) * blend;
  oceanScrollRenderOffset += (oceanScrollOffset - oceanScrollRenderOffset) * blend;
  wavesScrollRenderOffset += (wavesScrollOffset - wavesScrollRenderOffset) * blend;

  updateHorizonObjects(deltaSeconds);
  updateBirds(deltaSeconds);
}

function createHorizonObject(number, x) {
  const definition = HORIZON_OBJECT_DEFINITIONS[number - 1];
  return {
    number,
    x,
    width: horizonObjectsSheet.naturalWidth * SPRITE_SCALE,
    height: (horizonObjectsSheet.naturalHeight / HORIZON_OBJECT_COUNT) * SPRITE_SCALE,
  };
}

function initializeHorizonObjects() {
  horizonSpawnTimer = 15 + Math.random() * 10;
  horizonObjects = [];
  horizonGroupOffset = 0;
  const count = 2 + Math.floor(Math.random() * 4);
  const slotWidth = canvas.width / count;
  for (let i = 0; i < count; i++) {
    const number = 1 + Math.floor(Math.random() * HORIZON_OBJECT_COUNT);
    const object = createHorizonObject(number, 0);
    const slotLeft = i * slotWidth + 6;
    const slotRight = (i + 1) * slotWidth - object.width - 6;
    object.x = Math.round(slotRight >= slotLeft
      ? slotLeft + Math.random() * (slotRight - slotLeft)
      : i * slotWidth);
    horizonObjects.push(object);
  }
  horizonObjects.sort((a, b) => a.x - b.x);
  horizonSpawnTimer = 15 + Math.random() * 10;
}

function updateHorizonObjects(deltaSeconds) {
  // A shared group offset keeps every horizon sprite on the exact same pixel cadence.
  horizonGroupOffset -= HORIZON_OBJECT_SCROLL_SPEED * deltaSeconds;
  horizonObjects = horizonObjects.filter((object) =>
    object.x - horizonGroupOffset < canvas.width
  );

  horizonSpawnTimer -= deltaSeconds;
  if (horizonSpawnTimer <= 0) {
    const roll = 1 + Math.floor(Math.random() * 35);
    if (roll <= 25 && horizonObjectsSheet) {
      const object = createHorizonObject(roll, 0);
      object.x = Math.round(-object.width + horizonGroupOffset);
      horizonObjects.push(object);
    }
    horizonSpawnTimer = 13 + Math.random() * 4;
  }
}

function drawHorizonObjects(oceanTopY) {
  if (!horizonObjectsSheet) return;
  const spriteHeight = horizonObjectsSheet.naturalHeight / HORIZON_OBJECT_COUNT;
  for (const object of horizonObjects) {
    const definition = HORIZON_OBJECT_DEFINITIONS[object.number - 1];
    ctx.drawImage(
      horizonObjectsSheet,
      0, (object.number - 1) * spriteHeight, horizonObjectsSheet.naturalWidth, spriteHeight,
      Math.round(object.x - horizonGroupOffset), oceanTopY - object.height,
      object.width, object.height
    );
  }
}

const BIRD_ANIMATIONS = [{ frameCount: 4 }, { frameCount: 2 }, { frameCount: 4 }];

function createBird(animation, x, y) {
  const d = BIRD_ANIMATIONS[animation - 1];
  const sheet = birdsSheets[animation - 1];
  const frameWidth = sheet.naturalWidth / d.frameCount;
  return { animation, x, y, frame: Math.floor(Math.random() * d.frameCount),
    frameTimer: Math.random() * 0.45, frameDuration: 0.25 + Math.random() * 0.20,
    scrollSpeed: 20 + Math.random() * 10, width: frameWidth * SPRITE_SCALE,
    height: sheet.naturalHeight * SPRITE_SCALE };
}
function initializeBirds() {
  birds = [];
  const count = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i++) {
    const animation = 1 + Math.floor(Math.random() * 3);
    birds.push(createBird(animation, Math.random() * canvas.width,
      45 + Math.random() * 165));
  }
  birdsSpawnTimer = 7 + Math.random() * 3;
}
function updateBirds(dt) {
  for (const bird of birds) {
    bird.x += bird.scrollSpeed * dt;
    bird.frameTimer += dt;
    while (bird.frameTimer >= bird.frameDuration) {
      bird.frameTimer -= bird.frameDuration;
      bird.frame = (bird.frame + 1) % BIRD_ANIMATIONS[bird.animation - 1].frameCount;
    }
  }
  birds = birds.filter(bird => bird.x < canvas.width);
  birdsSpawnTimer -= dt;
  if (birdsSpawnTimer <= 0) {
    const roll = 1 + Math.floor(Math.random() * 4);
    if (roll <= 3 && birdsSheets[roll - 1]) birds.push(createBird(roll, -birdsSheets[roll - 1].naturalWidth / BIRD_ANIMATIONS[roll - 1].frameCount * SPRITE_SCALE - 1,
      45 + Math.random() * 165));
    birdsSpawnTimer = 7 + Math.random() * 3;
  }
}
function drawBirds() {
  for (const bird of birds) {
    const sheet = birdsSheets[bird.animation - 1];
    if (!sheet) continue;
    const frameWidth = sheet.naturalWidth / BIRD_ANIMATIONS[bird.animation - 1].frameCount;
    ctx.drawImage(sheet, bird.frame * frameWidth, 0, frameWidth,
      sheet.naturalHeight, bird.x, bird.y,
      bird.width, bird.height);
  }
}

function drawScrollingBackground() {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (skyScrollSprite) {
    const height = skyScrollSprite.naturalHeight * SPRITE_SCALE;
    drawTiledBackgroundLayer(skyScrollSprite, skyScrollRenderOffset, 0);
  }
  if (sunSprite) {
    ctx.save();
    ctx.shadowColor = "rgba(255, 218, 112, 0.9)";
    ctx.shadowBlur = 28;
    ctx.drawImage(sunSprite, sunX, 27,
      sunSprite.naturalWidth * SPRITE_SCALE,
      sunSprite.naturalHeight * SPRITE_SCALE);
    ctx.restore();
  }
  drawBirds();
  drawCyclingCloudLayers();
  // Preserve crisp pixel edges on all water and horizon artwork.
  ctx.imageSmoothingEnabled = false;
  if (oceanScrollSprite) {
    const height = oceanScrollSprite.naturalHeight * SPRITE_SCALE;
    drawTiledBackgroundLayer(oceanScrollSprite, Math.round(oceanScrollRenderOffset), canvas.height - height);
  }
  if (wavesSprite) {
    const width = wavesSprite.naturalWidth * SPRITE_SCALE;
    const height = wavesSprite.naturalHeight * SPRITE_SCALE;
    const offset = ((wavesScrollRenderOffset % width) + width) % width;
    const firstX = 378 - Math.round(offset);
    const y = canvas.height - 96 - height;
    // Keep the initial left edge at x=378; the following copy makes the loop seamless.
    for (let x = firstX; x < canvas.width; x += width) {
      ctx.drawImage(wavesSprite, x, y, width, height);
    }
  }
  if (oceanScrollSprite) {
    const oceanTopY = canvas.height - oceanScrollSprite.naturalHeight * SPRITE_SCALE;
    // Horizon objects move at the same crisp whole-pixel cadence as the water.
    ctx.save();
    for (const object of horizonObjects) {
      const definition = HORIZON_OBJECT_DEFINITIONS[object.number - 1];
      ctx.drawImage(horizonObjectsSheet, definition.sourceX, 0, definition.width,
        horizonObjectsSheet.naturalHeight, Math.round(object.x - horizonGroupOffset), oceanTopY - object.height,
        object.width, object.height);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawBottomWavesBackground() {
  if (!backBottomWavesSprite) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1;
  const w = backBottomWavesSprite.naturalWidth * SPRITE_SCALE;
  const h = backBottomWavesSprite.naturalHeight * SPRITE_SCALE;
  const offset = ((backBottomWavesScrollOffset % w) + w) % w;
  const firstX = -Math.round(offset);
  const y = canvas.height - 27 - h + 78 - 21 + backBottomWavesBobOffset;
  for (let x = firstX; x < canvas.width; x += w) {
    ctx.drawImage(backBottomWavesSprite, x, y, w, h);
  }
  ctx.restore();
}

function drawBottomWavesForeground() {
  if (!frontBottomWavesSprite) return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1;
  const w = frontBottomWavesSprite.naturalWidth * SPRITE_SCALE;
  const h = frontBottomWavesSprite.naturalHeight * SPRITE_SCALE;
  const offset = ((bottomWavesScrollOffset % w) + w) % w;
  const firstX = -Math.round(offset);
  // Three screen pixels higher than the previous foreground placement.
  const y = canvas.height - 27 - h + 78 - 9 + bottomWavesBobOffset;
  for (let x = firstX; x < canvas.width; x += w) {
    ctx.drawImage(frontBottomWavesSprite, x, y, w, h);
  }
  ctx.restore();
}

function drawShipWaveDrag() {
  if (!shipWaveDragSprite || !gameStarted || gameOver) return;
  const frameCount = 5;
  const frameHeight = shipWaveDragSprite.naturalHeight / frameCount;
  const frame = Math.floor(shipWaveDragTime / 0.1) % frameCount;
  const width = shipWaveDragSprite.naturalWidth * SPRITE_SCALE;
  const height = frameHeight * SPRITE_SCALE;
  const shipRight = -48 + (shipBackSprite ? shipBackSprite.naturalWidth * SPRITE_SCALE : 0);
  const x = Math.round(shipRight - 42);
  const y = Math.round(canvas.height - height + bottomWavesBobOffset);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(shipWaveDragSprite, 0, frame * frameHeight,
    shipWaveDragSprite.naturalWidth, frameHeight, x, y, width, height);
  ctx.restore();
}

function drawShipBackground() {
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  // Draw the railing first so the ship-back sprite sits visibly in front of it.
  // Extend ship-side artwork beyond the viewport so screen shake never exposes its edges.
  const sceneryLeft = -48;
  const sceneryBottom = canvas.height + 48;
  ctx.translate(0, shipGroupBobOffset);
  if (shipRailingSprite) {
    const w = shipRailingSprite.naturalWidth * SPRITE_SCALE;
    const h = shipRailingSprite.naturalHeight * SPRITE_SCALE;
    ctx.drawImage(shipRailingSprite, sceneryLeft, canvas.height - 111 - h, w, h);
  }
  if (shipBackSprite) {
    const w = shipBackSprite.naturalWidth * SPRITE_SCALE;
    const h = shipBackSprite.naturalHeight * SPRITE_SCALE;
    ctx.drawImage(shipBackSprite, sceneryLeft, sceneryBottom - h, w, h);
  }
  if (sailbarSprite) {
    ctx.drawImage(sailbarSprite, sceneryLeft, 0,
      sailbarSprite.naturalWidth * SPRITE_SCALE,
      sailbarSprite.naturalHeight * SPRITE_SCALE);
  }
  if (sailSprite) {
    const sailWidth = sailSprite.naturalWidth * SPRITE_SCALE;
    const sailHeight = sailSprite.naturalHeight * SPRITE_SCALE;
    const swayAngle = Math.sin(sailSwayTime * 1.15) * 0.012;
    ctx.save();
    // Keep the sail's bottom-right corner anchored; the bottom-left edge sways in the wind.
    ctx.translate(sceneryLeft + sailWidth, sailHeight);
    ctx.rotate(swayAngle);
    ctx.drawImage(sailSprite, -sailWidth, -sailHeight, sailWidth, sailHeight);
    ctx.restore();
  }
  ctx.restore();
}

function drawScene(barrel, base) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;

  // Shake the complete world as one layer; keep all HUD elements screen-stable.
  const shaking = screenShakeTime > 0;
  if (shaking) {
    const amplitude = screenShakeStrength * (screenShakeTime / screenShakeDuration);
    ctx.save();
    ctx.translate((Math.random() - 0.5) * amplitude * 2,
      (Math.random() - 0.5) * amplitude * 2);
  }

  drawScrollingBackground();
  drawBottomWavesBackground();
  drawShipWaveDrag();
  drawShipBackground();
  drawTrajectoryGuides(barrel, base);
  drawSmokeParticles();
  drawShrapnel();
  for (const target of targets) drawTarget(target);

  for (const projectile of projectiles) {
    const drawWidth = projectile.image.naturalWidth * SPRITE_SCALE;
    const drawHeight = projectile.image.naturalHeight * SPRITE_SCALE;
    ctx.save();
    ctx.translate(projectile.x, projectile.y);
    const angle = Math.atan2(projectile.vy, projectile.vx);
    ctx.rotate(angle);
    if (projectile.special === "bomb") {
      const glowProgress = Math.min(1, (projectile.age || 0) / 1.1);
      const swell = 1 + glowProgress * 0.22;
      ctx.scale(swell, swell);
      ctx.shadowColor = "rgba(255, 42, 18, " + (0.18 + glowProgress * 0.62) + ")";
      ctx.shadowBlur = 3 + glowProgress * 13;
    }
    ctx.drawImage(projectile.image, -drawWidth / 2, -drawHeight / 2,
      drawWidth, drawHeight);
    if (projectile.special === "bomb" && fuseSprite) {
      const fw = fuseSprite.naturalWidth * SPRITE_SCALE;
      const fh = fuseSprite.naturalHeight * SPRITE_SCALE;
      ctx.filter = "none";
      ctx.drawImage(fuseSprite, -drawWidth * 0.38, drawHeight * 0.12, fw, fh);
      const ex = -drawWidth * 0.38 + fw * 0.9;
      const ey = drawHeight * 0.12 - fh * 0.15;
      if (emberSheet) {
        ctx.save();
        ctx.shadowColor = "#ff8a18";
        ctx.shadowBlur = 18;
        ctx.drawImage(emberSheet, 0, 0, 3, 4, ex - 4, ey - 4, 12, 16);
        ctx.restore();
      }
      if (Math.random() < 0.9) emberParticles.push({
        x: projectile.x + Math.cos(angle) * ex - Math.sin(angle) * ey,
        y: projectile.y + Math.sin(angle) * ex + Math.cos(angle) * ey,
        vx: (Math.random() - 0.5) * 22 - Math.cos(angle) * 18,
        vy: (Math.random() - 0.5) * 22 - Math.sin(angle) * 18,
        age: 0, lifetime: 0.2 + Math.random() * 0.15,
      });
      ctx.fillStyle = "#ffb52e";
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(ex, ey, 2 + Math.random() * 1.5, 0, Math.PI * 2);
      ctx.fill();
      if (Math.random() < 0.8) spawnSmoke(
        projectile.x + Math.cos(angle) * ex - Math.sin(angle) * ey,
        projectile.y + Math.sin(angle) * ex + Math.cos(angle) * ey,
        (Math.random() - 0.5) * 18, -12 - Math.random() * 16, "trail");
    }
    ctx.restore();
  }

  drawExplosions();
  drawPlayer(barrel, base);
  drawScorePopups();
  drawWaterEffects();
  // Foreground waves cover gameplay objects but remain behind the screen-space HUD.
  drawBottomWavesForeground();
  if (shaking) ctx.restore();

  // Screen-space UI is intentionally excluded from the bomb shake.
  drawChargeMeter(base);
  drawTopProgressBar();
  drawScore();
  drawComboCounter();
  if (gameStarted && !gameOver) drawPauseButton();
  if (!gameStarted && !gameOver) drawStartScreen();
  if (gamePaused && !gameOver) drawUpgradeScreen();
  if (pauseMenuOpen) drawPauseMenu();
  if (gameOver) drawGameOverScreen();
  if (devMenuOpen) drawDevMenu();
}

function drawSmokeParticles() {
  if(!smokeSheet)return;
  for(const p of smokeParticles){const fw=16,fh=16,col=p.frame%5,row=Math.floor(p.frame/5),progress=p.age/p.lifetime,size=fw*SPRITE_SCALE*p.size*(0.8+progress*0.4);ctx.save();ctx.globalAlpha=(1-progress)*0.55;ctx.drawImage(smokeSheet,col*fw,row*fh,fw,fh,p.x-size/2,p.y-size/2,size,size);ctx.restore();}
  for(const p of smokeStreaks){const fade=1-p.age/p.lifetime,speed=Math.hypot(p.vx,p.vy)||1,ux=p.vx/speed,uy=p.vy/speed;ctx.save();ctx.globalAlpha=fade*0.72;ctx.strokeStyle="#171717";ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-ux*p.length,p.y-uy*p.length);ctx.stroke();ctx.restore();}
  if(emberSheet)for(const p of emberParticles){const fade=1-p.age/p.lifetime;ctx.save();ctx.globalAlpha=fade;ctx.drawImage(emberSheet,0,7,3,3,p.x-3,p.y-3,6,6);ctx.restore();}
}
function drawShrapnel() {
  for (const pixel of shrapnelTrailPixels) {
    const fade = 1 - pixel.age / pixel.lifetime;
    ctx.save();
    ctx.globalAlpha = fade * 0.85;
    ctx.fillStyle = pixel.color;
    ctx.fillRect(Math.round(pixel.x), Math.round(pixel.y), pixel.size, pixel.size);
    ctx.restore();
  }
  if (!shrapnelSheet) return;
  for (const p of shrapnelPieces) {
    const fw = 5, fh = 6, x = p.imageIndex * 5, w = fw * SPRITE_SCALE, h = fh * SPRITE_SCALE;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.globalAlpha = 1 - p.age / p.lifetime;
    ctx.drawImage(shrapnelSheet, x, 0, fw, fh, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
}
function drawExplosions() {
  for (const e of explosionEffects) {
    const image = e.image;
    const frame = Math.min(e.frameCount - 1, Math.floor(e.age / e.frameDuration));
    const fw = image.naturalWidth;
    const fh = Math.floor(image.naturalHeight / e.frameCount);
    const scale = SPRITE_SCALE * (e.tier === 0 ? 1.1 : e.tier === 1 ? 1.45 : 1.9);
    const dw = Math.round(fw * scale), dh = Math.round(fh * scale);
    const dx = Math.round(e.x - dw / 2), dy = Math.round(e.y - dh / 2);
    ctx.save();
    ctx.globalAlpha = Math.min(1, (e.frameCount * e.frameDuration - e.age) / 0.06);
    ctx.shadowColor = "rgba(255, 112, 24, 0.9)";
    ctx.shadowBlur = 16 + e.tier * 7;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, 0, frame * fh, fw, fh, dx, dy, dw, dh);
    ctx.restore();
  }
}

function drawTarget(target) {
  const fade = target.age > target.lifetime - 1800
    ? Math.max(0, (target.lifetime - target.age) / 1800)
    : 1;
  const pulse = 1 + Math.sin(target.age / 180) * 0.025;
  const drawWidth = target.image.naturalWidth * SPRITE_SCALE;
  const drawHeight = target.image.naturalHeight * SPRITE_SCALE;

  ctx.save();
  ctx.globalAlpha = fade;
  if (target.type === "gold") {
    ctx.shadowColor = "rgba(255, 190, 35, 0.95)";
    ctx.shadowBlur = 13;
  }
  ctx.translate(target.x, target.y);
  ctx.scale(pulse, pulse);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    target.image,
    -drawWidth / 2,
    -drawHeight / 2,
    drawWidth,
    drawHeight
  );
  ctx.restore();
}

const COMBO_GLYPH_ORDER = "x0123456789";
const TIMESCORE_GLYPH_ORDER = ":.0123456789";
const glyphMapCache = new WeakMap();

function getPixelGlyphMap(image, glyphOrder) {
  if (!image) return {};
  let cached = glyphMapCache.get(image);
  if (!cached) {
    const scanCanvas = document.createElement("canvas");
    scanCanvas.width = image.naturalWidth;
    scanCanvas.height = image.naturalHeight;
    const scanContext = scanCanvas.getContext("2d", { willReadFrequently: true });
    scanContext.drawImage(image, 0, 0);
    const pixels = scanContext.getImageData(0, 0, scanCanvas.width, scanCanvas.height).data;
    const occupiedColumns = [];
    for (let x = 0; x < scanCanvas.width; x++) {
      let occupied = false;
      for (let y = 0; y < scanCanvas.height; y++) {
        if (pixels[(y * scanCanvas.width + x) * 4 + 3] > 0) {
          occupied = true;
          break;
        }
      }
      occupiedColumns.push(occupied);
    }
    const runs = [];
    let runStart = -1;
    for (let x = 0; x <= occupiedColumns.length; x++) {
      if (x < occupiedColumns.length && occupiedColumns[x]) {
        if (runStart < 0) runStart = x;
      } else if (runStart >= 0) {
        runs.push([runStart, x - runStart]);
        runStart = -1;
      }
    }
    cached = { runs, height: image.naturalHeight };
    glyphMapCache.set(image, cached);
  }
  const map = {};
  [...glyphOrder].forEach((character, index) => {
    const glyph = cached.runs[index];
    if (glyph) map[character] = glyph;
  });
  return map;
}

function drawBitmapText(image, glyphOrder, value, anchorX, baselineY, align = "left") {
  if (!image) return;
  const text = String(value);
  const scale = SPRITE_SCALE;
  const glyphMap = getPixelGlyphMap(image, glyphOrder);
  const glyphs = [...text].map((character) => glyphMap[character]).filter(Boolean);
  if (!glyphs.length) return;
  const spacingAfter = (index) => glyphOrder === COMBO_GLYPH_ORDER
    ? (index === 0 ? 3 : -3)
    : 3;
  const totalWidth = glyphs.reduce((sum, glyph) => sum + glyph[1] * scale, 0) +
    glyphs.slice(0, -1).reduce((sum, glyph, index) => sum + spacingAfter(index), 0);
  let x = align === "right" ? anchorX - totalWidth :
    align === "center" ? anchorX - totalWidth / 2 : anchorX;
  const y = baselineY - image.naturalHeight * scale;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let glyphIndex = 0; glyphIndex < glyphs.length; glyphIndex++) {
    const [sourceX, sourceWidth] = glyphs[glyphIndex];
    ctx.drawImage(image, sourceX, 0, sourceWidth, image.naturalHeight,
      Math.round(x), Math.round(y), sourceWidth * scale, image.naturalHeight * scale);
    x += sourceWidth * scale + (glyphIndex < glyphs.length - 1 ? spacingAfter(glyphIndex) : 0);
  }
  ctx.restore();
}
function drawTimeScoreText(value, centerX, centerY) {
  if (!timeScoreFontSprite) return;
  const scale = SPRITE_SCALE;
  const glyphMap = getPixelGlyphMap(timeScoreFontSprite, TIMESCORE_GLYPH_ORDER);
  const glyphs = [...String(value)].map(character => glyphMap[character]).filter(Boolean);
  if (!glyphs.length) return;
  const glyphHeight = timeScoreFontSprite.naturalHeight;
  const width = glyphs.reduce((sum, glyph) => sum + glyph[1] * scale, 0) +
    Math.max(0, glyphs.length - 1) * 3;
  let x = Math.round(centerX - width / 2);
  const y = Math.round(centerY - glyphHeight * scale / 2);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let glyphIndex = 0; glyphIndex < glyphs.length; glyphIndex++) {
    const [sourceX, sourceWidth] = glyphs[glyphIndex];
    ctx.drawImage(timeScoreFontSprite, sourceX, 0, sourceWidth, glyphHeight,
      x, y, sourceWidth * scale, glyphHeight * scale);
    x += sourceWidth * scale + (glyphIndex < glyphs.length - 1 ? 3 : 0);
  }
  ctx.restore();
}
function drawScore() {
  const pw = scoreWindowSprite ? scoreWindowSprite.naturalWidth * SPRITE_SCALE : 243;
  const ph = scoreWindowSprite ? scoreWindowSprite.naturalHeight * SPRITE_SCALE : 42;
  const px = Math.round((canvas.width - pw) / 2);
  const panelY = 3; // one original-art pixel below the top experience strip
  if (scoreWindowSprite) ctx.drawImage(scoreWindowSprite, px, panelY, pw, ph);
  drawTimeScoreText(score, px + pw / 2, panelY + ph / 2);
  if (timePauseSprite) {
    const w = timePauseSprite.naturalWidth * SPRITE_SCALE;
    const h = timePauseSprite.naturalHeight * SPRITE_SCALE;
    const panelY = 12; // restore plaque; text remains at its adjusted position
    ctx.drawImage(timePauseSprite, canvas.width-w-6, panelY, w, h);
  }
  if (!endlessMode) {
    const timerCenterX = canvas.width - 6 - (timePauseSprite ? timePauseSprite.naturalWidth * SPRITE_SCALE / 2 : 58);
    const timerCenterY = 33 + 18;
    drawTimeScoreText(formatTime(timeRemaining), timerCenterX, timerCenterY);
  } else if (endlessTimerTextSprite && timePauseSprite) {
    const windowRight = canvas.width - 6;
    const windowTop = 12;
    const width = endlessTimerTextSprite.naturalWidth * SPRITE_SCALE;
    const height = endlessTimerTextSprite.naturalHeight * SPRITE_SCALE;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(endlessTimerTextSprite, windowRight - 18 - width + 6, windowTop + 27, width, height);
  }
}

function formatTime(seconds) {
  const whole = Math.ceil(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function awardPoints(points) {
  score += points;
  scoreTowardUpgrade += points;
  while (scoreTowardUpgrade >= currentUpgradeRequirement) {
    scoreTowardUpgrade -= currentUpgradeRequirement;
    pendingUpgradePicks++;
    currentUpgradeRequirement = Math.ceil(currentUpgradeRequirement * 1.075);
  }
  if (!gamePaused && pendingUpgradePicks > 0) showUpgradeChoices();
}

const UPGRADE_DEFINITIONS = [
  { id: "split-shot", title: "Split Shot", description: "10% chance for each fired shot to become a splitting cannonball. Stacks; small shots cannot split.", available: () => cannonballTier >= 1, apply: () => splitShotLevel++ },
  { id: "bounce-shot", title: "Bounce Shot", description: "10% chance for each fired shot to become a bounce ball. Stacks.", available: () => true, apply: () => bounceShotLevel++ },
  { id: "bombs", title: "Bombs!", description: "5% chance for a shot to become a bomb, exploding with deadly shrapnel. Stacks.", available: () => true, apply: () => bombShotLevel++ },
  { id: "more-targets", title: "More Targets", description: "Targets spawn 18% faster. Stacks with every pick.", available: () => true, apply: () => targetSpawnUpgradeLevel++ },
  { id: "rarer-targets", title: "Rarer Targets", description: "Boost the odds of blue, green, and gold targets. Stacks.", available: () => true, apply: () => rareTargetUpgradeLevel++ },
  { id: "laser-sight", title: "Laser Sight", description: "Attach a laser sight that shows a long-range shot trajectory. One-time upgrade.", available: () => !laserSightOwned, apply: () => { laserSightOwned = true; } },
  { id: "bigger-cannonballs", title: "Bigger Cannonballs", description: "Upgrade your cannonball to the next size.", available: () => cannonballTier < cannonballSprites.length - 1, apply: () => cannonballTier++ },
  { id: "faster-charge", title: "Faster Charge", description: "Charge your cannon 35% faster. Stacks with every pick.", available: () => true, apply: () => chargeUpgradeLevel++ },
];

function showUpgradeChoices() {
  upgradeMenuAnimationStart = performance.now();
  gamePaused = true;
  chargingSince = null;
  activePointerId = null;
  charge = 0;
  const available = UPGRADE_DEFINITIONS.filter((upgrade) => upgrade.available());
  upgradeChoices = shuffleArray(available).slice(0, Math.min(3, available.length));
  selectedUpgradeIndex = null;
  startUpgradeMenuAmbience();
}

function shuffleArray(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Upgrade menu sprite order is shared by the text-art and icon sheets.
const UPGRADE_MENU_ORDER = [
  "split-shot", "bounce-shot", "bombs", "more-targets",
  "rarer-targets", "laser-sight", "bigger-cannonballs", "faster-charge",
];

// Sprite indices follow the smalltype sheet: five rarity stars, four types,
// then the chest-origin marker. Each source icon is 7 x 7 px with 1 px gaps.
const UPGRADE_SMALLTYPE_ICON_INDICES = {
  "split-shot": [0, 5, 9],
  "bounce-shot": [2, 5, 9],
  "bombs": [3, 5, 9],
  "more-targets": [1, 7, 6],
  "rarer-targets": [2, 7, 6],
  "laser-sight": [2, 8, 9],
  "bigger-cannonballs": [1, 5, 6],
  "faster-charge": [0, 6, 9],
};

function getUpgradePanelLayout() {
  const panelSourceWidth = upgradePanelsSheet ? upgradePanelsSheet.naturalWidth / 3 : 75;
  const panelSourceHeight = upgradePanelsSheet ? upgradePanelsSheet.naturalHeight : 106;
  const panelWidth = panelSourceWidth * SPRITE_SCALE;
  const panelHeight = panelSourceHeight * SPRITE_SCALE;
  const gap = 21;
  const totalWidth = panelWidth * upgradeChoices.length +
    gap * Math.max(0, upgradeChoices.length - 1);
  const startX = Math.floor((canvas.width - totalWidth) / 2);
  const panelY = 135;
  return { panelWidth, panelHeight, gap, startX, panelY, panelSourceWidth, panelSourceHeight };
}

function handleUpgradeChoice(point) {
  const confirmX = canvas.width / 2 - 115;
  const confirmY = 477;
  if (selectedUpgradeIndex !== null && point.x >= confirmX && point.x <= confirmX + 230 &&
      point.y >= confirmY && point.y <= confirmY + 48) {
    upgradeChoices[selectedUpgradeIndex].apply();
    pendingUpgradePicks = Math.max(0, pendingUpgradePicks - 1);
    if (pendingUpgradePicks > 0) {
      showUpgradeChoices();
    } else {
      upgradeChoices = [];
      selectedUpgradeIndex = null;
      gamePaused = false;
    }
    return;
  }

  const { panelWidth, panelHeight, gap, startX, panelY } = getUpgradePanelLayout();
  for (let i = 0; i < upgradeChoices.length; i++) {
    const x = startX + i * (panelWidth + gap);
    if (point.x >= x && point.x <= x + panelWidth &&
        point.y >= panelY && point.y <= panelY + panelHeight) {
      selectedUpgradeIndex = i;
      return;
    }
  }
}

function drawTopProgressBar() {
  const progress = Math.max(0, Math.min(1, scoreTowardUpgrade / POINTS_PER_UPGRADE));
  if (!expBarSprite) return;
  const width = canvas.width;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(expBarSprite, 0, 0, 320, 4, 0, 0, width, 12);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, width * progress, 9); ctx.clip();
  ctx.drawImage(expBarSprite, 0, 9, 320, 3, 0, 0, width, 9);
  ctx.restore();
}


function getUpgradeStatus(upgradeId) {
  const rareWeight = 27 * (1 + rareTargetUpgradeLevel * 0.25) +
    13 * (1 + rareTargetUpgradeLevel * 0.6) +
    5 * (1 + rareTargetUpgradeLevel);
  const totalTargetWeight = 55 + rareWeight;
  const statuses = {
    "faster-charge": chargeUpgradeLevel > 0 ? `OWNED x${chargeUpgradeLevel}\n${Math.round(chargeUpgradeLevel * 35)}% faster charge` : "",
    "more-targets": targetSpawnUpgradeLevel > 0 ? `OWNED x${targetSpawnUpgradeLevel}\n${(100 * (1 - Math.pow(0.82, targetSpawnUpgradeLevel))).toFixed(1)}% faster spawns` : "",
    "bigger-cannonballs": cannonballTier > 0 ? `OWNED\nTier ${cannonballTier + 1}` : "",
    "rarer-targets": rareTargetUpgradeLevel > 0 ? `OWNED x${rareTargetUpgradeLevel}\n${(100 * rareWeight / totalTargetWeight).toFixed(1)}% rare targets` : "",
    "split-shot": splitShotLevel > 0 ? `OWNED x${splitShotLevel}\n${Math.min(100, splitShotLevel * 10)}% chance` : "",
    "bounce-shot": bounceShotLevel > 0 ? `OWNED x${bounceShotLevel}\n${Math.min(100, bounceShotLevel * 10)}% chance` : "",
    "bombs": bombShotLevel > 0 ? `OWNED x${bombShotLevel}\n${Math.min(100, bombShotLevel * 5)}% chance` : "",
    "laser-sight": laserSightOwned ? "OWNED x1\nOne-time upgrade" : "",
  };
  return statuses[upgradeId] || "";
}


const UPGRADE_RARITY_SCORES = [1, 5, 15, 25, 50];
const UPGRADE_RARITY_GLOW_COLORS = { rare: "#73efe8", epic: "#d480bb", legendary: "#f8c53a" };
const UPGRADE_COIN_FRAMES = [
  { x: 0, width: 5, height: 5, tier: 0 },
  { x: 6, width: 3, height: 5, tier: 0 },
  { x: 10, width: 6, height: 6, tier: 1 },
  { x: 17, width: 3, height: 6, tier: 1 },
  { x: 21, width: 7, height: 7, tier: 2 },
  { x: 29, width: 3, height: 7, tier: 2 },
];

function getUpgradeRarityIndex(upgradeId) {
  return (UPGRADE_SMALLTYPE_ICON_INDICES[upgradeId] || [0])[0];
}

function startUpgradeMenuAmbience() {
  const angle = Math.random() * Math.PI * 2;
  const speed = 5 + Math.random() * 7;
  const mapWidth = upgradeMapSprite ? upgradeMapSprite.naturalWidth * SPRITE_SCALE : canvas.width * 2;
  const mapHeight = upgradeMapSprite ? upgradeMapSprite.naturalHeight * SPRITE_SCALE : canvas.height * 2;
  upgradeMapOffsetX = Math.random() * mapWidth;
  upgradeMapOffsetY = Math.random() * mapHeight;
  upgradeMapVelocityX = Math.cos(angle) * speed;
  upgradeMapVelocityY = Math.sin(angle) * speed;
  const rarityScore = upgradeChoices.reduce((sum, upgrade) =>
    sum + UPGRADE_RARITY_SCORES[getUpgradeRarityIndex(upgrade.id)], 0);
  const coinAmount = 10 + rarityScore;
  upgradeCoins = Array.from({ length: coinAmount }, () => {
    const tier = Math.floor(Math.random() * 3);
    const motionAngle = Math.random() * Math.PI;
    const coinSpeed = 55 + Math.random() * 125;
    return {
      x: Math.random() * canvas.width, y: -Math.random() * 120 - 8,
      vx: Math.cos(motionAngle) * coinSpeed, vy: Math.sin(motionAngle) * coinSpeed,
      age: Math.random() * 0.14, rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 2.8, frameIndex: tier * 2,
    };
  });
}

function updateUpgradeMenuAmbience(dt) {
  const mapWidth = upgradeMapSprite ? upgradeMapSprite.naturalWidth * SPRITE_SCALE : canvas.width * 2;
  const mapHeight = upgradeMapSprite ? upgradeMapSprite.naturalHeight * SPRITE_SCALE : canvas.height * 2;
  upgradeMapOffsetX = ((upgradeMapOffsetX + upgradeMapVelocityX * dt) % mapWidth + mapWidth) % mapWidth;
  upgradeMapOffsetY = ((upgradeMapOffsetY + upgradeMapVelocityY * dt) % mapHeight + mapHeight) % mapHeight;
  for (let i = upgradeCoins.length - 1; i >= 0; i--) {
    const coin = upgradeCoins[i];
    coin.age += dt;
    coin.x += coin.vx * dt;
    coin.y += coin.vy * dt + 0.5 * 430 * dt * dt;
    coin.vy += 430 * dt;
    coin.rotation += coin.spin * dt;
    if (coin.y > canvas.height + 30 || coin.x < -40 || coin.x > canvas.width + 40) upgradeCoins.splice(i, 1);
  }
}

function drawUpgradeMapBackground() {
  ctx.save();
  if (upgradeMapSprite) {
    const tileWidth = upgradeMapSprite.naturalWidth * SPRITE_SCALE;
    const tileHeight = upgradeMapSprite.naturalHeight * SPRITE_SCALE;
    const fade = Math.max(0, Math.min(1, (performance.now() - upgradeMenuAnimationStart) / 500));
    // Keep the live paused scene underneath; only the map artwork is translucent.
    ctx.globalAlpha = 0.8 * fade;
    const offsetX = ((upgradeMapOffsetX % tileWidth) + tileWidth) % tileWidth;
    const offsetY = ((upgradeMapOffsetY % tileHeight) + tileHeight) % tileHeight;
    for (let x = -offsetX; x < canvas.width; x += tileWidth) {
      for (let y = -offsetY; y < canvas.height; y += tileHeight) {
        ctx.drawImage(upgradeMapSprite, x, y, tileWidth, tileHeight);
      }
    }
  }
  ctx.restore();
}

function drawUpgradeCoins() {
  if (!upgradeCoinSheet) return;
  ctx.save();
  for (const coin of upgradeCoins) {
    const base = UPGRADE_COIN_FRAMES[coin.frameIndex];
    const frame = UPGRADE_COIN_FRAMES[base.tier * 2 + (Math.floor(coin.age / 0.14) % 2)];
    const w = frame.width * SPRITE_SCALE, h = frame.height * SPRITE_SCALE;
    ctx.save();
    ctx.translate(coin.x, coin.y);
    ctx.rotate(coin.rotation);
    ctx.drawImage(upgradeCoinSheet, frame.x, 0, frame.width, frame.height, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.restore();
}

function drawUpgradeRarityGlow(upgradeId, x, y, slot, sourceWidth, sourceHeight, width, height) {
  const rarity = getUpgradeRarityIndex(upgradeId);
  if (rarity < 2 || !upgradePanelsSheet) return;
  const color = rarity === 2 ? UPGRADE_RARITY_GLOW_COLORS.rare :
    rarity === 3 ? UPGRADE_RARITY_GLOW_COLORS.epic : UPGRADE_RARITY_GLOW_COLORS.legendary;
  const elapsed = Math.max(0, performance.now() - upgradeMenuAnimationStart);
  const flash = Math.exp(-elapsed / 620);
  const strength = rarity === 2 ? 0.85 : rarity === 3 ? 1.15 : 1.45;
  const persistentAlpha = rarity === 2 ? 0.48 : rarity === 3 ? 0.66 : 0.82;
  ctx.save();
  ctx.globalAlpha = Math.min(1, persistentAlpha + (1 - persistentAlpha) * flash);
  ctx.shadowColor = color;
  ctx.shadowBlur = (46 + 90 * flash) * strength;
  ctx.drawImage(upgradePanelsSheet, slot * sourceWidth, 0, sourceWidth, sourceHeight, x, y, width, height);
  ctx.restore();
}

function drawUpgradeScreen() {
  ctx.save();
  drawUpgradeMapBackground();
  drawUpgradeCoins();

  const {
    panelWidth, panelHeight, gap, startX, panelY,
    panelSourceWidth, panelSourceHeight,
  } = getUpgradePanelLayout();

  // Ease the title sign down 18 px over one second whenever this menu opens.
  const signProgress = Math.max(0, Math.min(1, (performance.now() - upgradeMenuAnimationStart) / 1000));
  const easedSignProgress = 1 - Math.pow(1 - signProgress, 3);
  if (upgradeSignConfirmSheet) {
    const signWidth = 96 * SPRITE_SCALE;
    const signHeight = 41 * SPRITE_SCALE;
    const middlePanelX = Math.round(startX + Math.floor((upgradeChoices.length - 1) / 2) * (panelWidth + gap));
    const signX = middlePanelX - 12;
    const signY = panelY - 18 - signHeight - (18 * (1 - easedSignProgress));
    ctx.drawImage(upgradeSignConfirmSheet, 0, 0, 96, 41, signX, signY, signWidth, signHeight);
  }

  upgradeChoices.forEach((upgrade, index) => {
    const x = Math.round(startX + index * (panelWidth + gap));
    const upgradeId = UPGRADE_MENU_ORDER.indexOf(upgrade.id);

    // The panel sheet is three equal horizontal frames: left, middle, right.
    // Select by displayed slot, not by the upgrade's ID.
    if (upgradePanelsSheet) {
      drawUpgradeRarityGlow(upgrade.id, x, panelY, index, panelSourceWidth, panelSourceHeight, panelWidth, panelHeight);
      if (selectedUpgradeIndex === index) {
        // Build an alpha-based outline so it follows the panel artwork's
        // actual transparent silhouette rather than a rectangular bounding box.
        const outlineCanvas = document.createElement("canvas");
        outlineCanvas.width = Math.ceil(panelWidth + 4);
        outlineCanvas.height = Math.ceil(panelHeight + 4);
        const outlineCtx = outlineCanvas.getContext("2d");
        if (outlineCtx) {
          outlineCtx.imageSmoothingEnabled = false;
          for (let offsetY = -2; offsetY <= 2; offsetY++) {
            for (let offsetX = -2; offsetX <= 2; offsetX++) {
              if (offsetX === 0 && offsetY === 0) continue;
              outlineCtx.drawImage(
                upgradePanelsSheet,
                index * panelSourceWidth, 0,
                panelSourceWidth, panelSourceHeight,
                2 + offsetX, 2 + offsetY, panelWidth, panelHeight,
              );
            }
          }
          outlineCtx.globalCompositeOperation = "source-in";
          outlineCtx.fillStyle = "#8fd032";
          outlineCtx.fillRect(0, 0, outlineCanvas.width, outlineCanvas.height);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(outlineCanvas, x - 2, panelY - 2);
          ctx.restore();
        }
      }
      ctx.drawImage(
        upgradePanelsSheet,
        index * panelSourceWidth, 0,
        panelSourceWidth, panelSourceHeight,
        x, panelY, panelWidth, panelHeight,
      );
    } else {
      ctx.fillStyle = "#f4f0d0";
      ctx.fillRect(x, panelY, panelWidth, panelHeight);
    }

    if (upgradeId >= 0 && upgradeTextArtSheet) {
      const frameWidth = upgradeTextArtSheet.naturalWidth;
      const frameHeight = upgradeTextArtSheet.naturalHeight / UPGRADE_MENU_ORDER.length;
      ctx.drawImage(
        upgradeTextArtSheet,
        0, upgradeId * frameHeight, frameWidth, frameHeight,
        x + 105, panelY + 39,
        frameWidth * SPRITE_SCALE, frameHeight * SPRITE_SCALE,
      );
    }

    if (upgradeId >= 0 && upgradeIconsSheet) {
      const frameWidth = upgradeIconsSheet.naturalWidth;
      const frameHeight = upgradeIconsSheet.naturalHeight / UPGRADE_MENU_ORDER.length;
      ctx.drawImage(
        upgradeIconsSheet,
        0, upgradeId * frameHeight, frameWidth, frameHeight,
        x + 30, panelY + 27,
        frameWidth * SPRITE_SCALE, frameHeight * SPRITE_SCALE,
      );
    }

    // Three smalltype icons communicate rarity, category, and origin at a glance.
    if (upgradeSmalltypeIconsSheet) {
      const smalltypeIndices = UPGRADE_SMALLTYPE_ICON_INDICES[upgrade.id] || [0, 0, 0];
      smalltypeIndices.forEach((iconIndex, iconSlot) => {
        // The first row has five icons, the second four, and the third one.
        const sourceX = iconIndex < 5 ? iconIndex * 8 :
          (iconIndex < 9 ? (iconIndex - 5) * 8 : 0);
        const sourceY = iconIndex < 5 ? 0 : (iconIndex < 9 ? 8 : 16);
        const iconX = x + 111 + iconSlot * 30;
        const iconY = panelY + 96;
        ctx.drawImage(
          upgradeSmalltypeIconsSheet,
          sourceX, sourceY, 7, 7,
          iconX, iconY, 7 * SPRITE_SCALE, 7 * SPRITE_SCALE,
        );
      });
    }

    if (upgradeId >= 0 && upgradeDoodleSheet) {
      const frameWidth = upgradeDoodleSheet.naturalWidth;
      const frameHeight = upgradeDoodleSheet.naturalHeight / UPGRADE_MENU_ORDER.length;
      const doodleWidth = frameWidth * SPRITE_SCALE;
      const doodleHeight = frameHeight * SPRITE_SCALE;
      ctx.drawImage(
        upgradeDoodleSheet,
        0, upgradeId * frameHeight, frameWidth, frameHeight,
        x + panelWidth - 15 - doodleWidth - (index === 1 ? 3 : 0),
        panelY + panelHeight - 87 - doodleHeight - (index === 1 ? 3 : 0),
        doodleWidth, doodleHeight,
      );
    }

    // Description and owned-count/status share a fixed 78 x 72 px text area.
    const textX = x + 27;
    const textY = panelY + 150;
    const textW = 78;
    const textH = 72;
    ctx.save();
    ctx.beginPath();
    ctx.rect(textX, textY, textW, textH);
    ctx.clip();
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#33291d";
    ctx.font = "9px sans-serif";

    const words = upgrade.description.split(/\s+/);
    let line = "";
    let lineY = textY;
    const lineHeight = 11;
    for (const word of words) {
      const candidate = line ? line + " " + word : word;
      if (ctx.measureText(candidate).width > textW && line) {
        ctx.fillText(line, textX, lineY);
        line = word;
        lineY += lineHeight;
      } else {
        line = candidate;
      }
      if (lineY + lineHeight > textY + textH - 23) {
        line = "";
        break;
      }
    }
    if (line && lineY + lineHeight <= textY + textH - 23) {
      ctx.fillText(line, textX, lineY);
    }

    const status = getUpgradeStatus(upgrade.id);
    if (status) {
      const statusLines = status.split("\n");
      ctx.fillStyle = "#8a4f18";
      ctx.font = "bold 8px sans-serif";
      ctx.fillText(statusLines[0] || "", textX, textY + textH - 18, textW);
      if (statusLines[1]) {
        ctx.fillText(statusLines[1], textX, textY + textH - 9, textW);
      }
    }
    ctx.restore();

    // The four-frame label sheet contains normal/slanted SELECT and
    // normal/slanted SELECTED variants, in that order.
    if (upgradeSelectTextSheet) {
      const labelFrameWidth = upgradeSelectTextSheet.naturalWidth;
      const labelFrameHeight = upgradeSelectTextSheet.naturalHeight / 4;
      const labelWidth = labelFrameWidth * SPRITE_SCALE;
      const labelHeight = labelFrameHeight * SPRITE_SCALE;
      const isSelected = selectedUpgradeIndex === index;
      const labelFrame = index === 1 ? (isSelected ? 3 : 1) : (isSelected ? 2 : 0);
      let labelX;
      let labelBottomY;
      if (index === 0) {
        labelX = x + 30;
        labelBottomY = panelY + panelHeight - 18;
      } else if (index === 1) {
        labelX = x + 72;
        labelBottomY = panelY + panelHeight - 18;
      } else {
        labelX = x + panelWidth - 30 - labelWidth;
        labelBottomY = panelY + panelHeight - 18;
      }
      const labelY = labelBottomY - labelHeight;
      ctx.drawImage(
        upgradeSelectTextSheet,
        0, labelFrame * labelFrameHeight, labelFrameWidth, labelFrameHeight,
        labelX, labelY, labelWidth, labelHeight,
      );
    }
  });

  const confirmX = canvas.width / 2 - 115;
  const confirmY = 477;
  if (upgradeSignConfirmSheet) {
    const buttonWidth = 43 * SPRITE_SCALE;
    const buttonHeight = 17 * SPRITE_SCALE;
    const buttonX = Math.round(confirmX + (230 - buttonWidth) / 2);
    const buttonY = Math.round(confirmY + (48 - buttonHeight) / 2);
    const buttonSourceX = selectedUpgradeIndex === null ? 44 : 0;
    ctx.drawImage(upgradeSignConfirmSheet, buttonSourceX, 42, 43, 17, buttonX, buttonY, buttonWidth, buttonHeight);
  }
  ctx.restore();
}

function wrapCanvasText(text, centerX, startY, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let y = startY;
  ctx.textAlign = "center";
  for (const word of words) {
    const testLine = line ? line + " " + word : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, centerX, y);
      line = word;
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, centerX, y);
}

function getOwnedUpgrades() {
  return [
    ["Faster Charge", chargeUpgradeLevel],
    ["More Targets", targetSpawnUpgradeLevel],
    ["Bigger Cannonballs", cannonballTier],
    ["Rarer Targets", rareTargetUpgradeLevel],
    ["Split Shot", splitShotLevel],
    ["Bounce Shot", bounceShotLevel],
    ["Bombs!", bombShotLevel],
    ["Laser Sight", laserSightOwned ? 1 : 0],
  ].filter((entry) => entry[1] > 0);
}

function openPauseMenu() {
  chargingSince = null;
  activePointerId = null;
  charge = 0;
  pauseMenuOpen = true;
  upgradeScroll = 0;
}

function beginRun(isEndless) {
  resetRunState();
  cloudsCycleStartIndex = Math.floor(Math.random() * 3);
  endlessMode = isEndless;
  gameStarted = true;
}

function handlePauseMenuClick(point) {
  if (point.x >= 560 && point.x <= 860) {
    if (point.y >= 150 && point.y <= 200) {
      pauseMenuOpen = false;
    } else if (point.y >= 210 && point.y <= 260) {
      pauseMenuOpen = false;
      beginRun(endlessMode);
    } else if (point.y >= 270 && point.y <= 320) {
      resetRunState();
      gameStarted = false;
      endlessMode = false;
    }
  }
}

function drawPauseButton() {
  // Pause icon is included in the combined time/pause dropdown sprite.
}

function drawPauseMenu() {
  ctx.save();
  ctx.fillStyle = "rgba(12, 18, 28, 0.88)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 34px sans-serif";
  ctx.fillText("PAUSED", canvas.width / 2, 66);
  drawDisplaySizeButton();

  const buttons = [
    { y: 150, label: "RESUME" },
    { y: 210, label: "QUICK RESTART" },
    { y: 270, label: "TITLE SCREEN" },
  ];
  for (const button of buttons) {
    ctx.fillStyle = "#f3f5f7";
    ctx.fillRect(560, button.y, 300, 50);
    ctx.strokeStyle = "#d9ad3c";
    ctx.lineWidth = 2;
    ctx.strokeRect(560, button.y, 300, 50);
    ctx.fillStyle = "#263238";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(button.label, 710, button.y + 26);
  }

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 21px sans-serif";
  ctx.fillText("YOUR UPGRADES", 285, 125);
  const owned = getOwnedUpgrades();
  ctx.fillStyle = "rgba(245, 247, 250, 0.98)";
  ctx.fillRect(65, 155, 440, 355);
  ctx.strokeStyle = "#d9ad3c";
  ctx.lineWidth = 3;
  ctx.strokeRect(65, 155, 440, 355);

  ctx.save();
  ctx.beginPath();
  ctx.rect(82, 172, 406, 320);
  ctx.clip();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#263238";
  ctx.font = "18px sans-serif";
  if (!owned.length) {
    ctx.fillText("No upgrades yet", 100, 202);
  } else {
    owned.forEach((upgrade, index) => {
      const y = 194 + index * 43 - upgradeScroll;
      ctx.fillText(upgrade[0], 100, y);
      ctx.textAlign = "right";
      ctx.font = "bold 17px sans-serif";
      ctx.fillText(`x${upgrade[1]}`, 465, y);
      ctx.textAlign = "left";
      ctx.font = "18px sans-serif";
    });
  }
  ctx.restore();

  if (owned.length > 7) {
    ctx.fillStyle = "#d8dee8";
    ctx.font = "12px sans-serif";
    ctx.fillText("Scroll to view all upgrades", 285, 530);
  }
  ctx.restore();
}

const DEV_UPGRADE_CONTROLS = [
  { id: "faster-charge", title: "Faster Charge", get: () => chargeUpgradeLevel, add: () => chargeUpgradeLevel++, remove: () => chargeUpgradeLevel = Math.max(0, chargeUpgradeLevel - 1) },
  { id: "more-targets", title: "More Targets", get: () => targetSpawnUpgradeLevel, add: () => targetSpawnUpgradeLevel++, remove: () => targetSpawnUpgradeLevel = Math.max(0, targetSpawnUpgradeLevel - 1) },
  { id: "bigger-cannonballs", title: "Bigger Cannonballs", get: () => cannonballTier, add: () => cannonballTier = Math.min(cannonballSprites.length - 1, cannonballTier + 1), remove: () => cannonballTier = Math.max(0, cannonballTier - 1) },
  { id: "rarer-targets", title: "Rarer Targets", get: () => rareTargetUpgradeLevel, add: () => rareTargetUpgradeLevel++, remove: () => rareTargetUpgradeLevel = Math.max(0, rareTargetUpgradeLevel - 1) },
  { id: "split-shot", title: "Split Shot", get: () => splitShotLevel, add: () => splitShotLevel++, remove: () => splitShotLevel = Math.max(0, splitShotLevel - 1) },
  { id: "bounce-shot", title: "Bounce Shot", get: () => bounceShotLevel, add: () => bounceShotLevel++, remove: () => bounceShotLevel = Math.max(0, bounceShotLevel - 1) },
  { id: "bombs", title: "Bombs!", get: () => bombShotLevel, add: () => bombShotLevel++, remove: () => bombShotLevel = Math.max(0, bombShotLevel - 1) },
  { id: "laser-sight", title: "Laser Sight", get: () => laserSightOwned ? 1 : 0, add: () => laserSightOwned = true, remove: () => laserSightOwned = false },
];

function openDevMenu() {
  if (!gameStarted || gameOver || devMenuOpen) return;
  devMenuReturnPauseMenu = pauseMenuOpen;
  devMenuReturnGamePaused = gamePaused;
  chargingSince = null;
  activePointerId = null;
  charge = 0;
  devMenuScroll = 0;
  devMenuOpen = true;
}

function closeDevMenu() {
  if (!devMenuOpen) return;
  devMenuOpen = false;
  pauseMenuOpen = devMenuReturnPauseMenu;
  gamePaused = devMenuReturnGamePaused;
}

function handleDevMenuClick(point) {
  const back = { x: canvas.width / 2 - 105, y: 475, w: 210, h: 46 };
  if (point.x >= back.x && point.x <= back.x + back.w &&
      point.y >= back.y && point.y <= back.y + back.h) {
    closeDevMenu();
    return;
  }

  const viewport = { x: 115, y: 135, w: 730, h: 300 };
  if (point.x < viewport.x || point.x > viewport.x + viewport.w ||
      point.y < viewport.y || point.y > viewport.y + viewport.h) return;

  const rowIndex = Math.floor((point.y - 145 + devMenuScroll) / 42);
  const upgrade = DEV_UPGRADE_CONTROLS[rowIndex];
  if (!upgrade) return;

  if (point.x >= 665 && point.x <= 740) upgrade.add();
  else if (point.x >= 755 && point.x <= 830) upgrade.remove();
  else return;

  // Refresh the queued preview so changes to size and special-shot odds
  // are reflected immediately without requiring a restart.
  nextProjectile = rollNextProjectile();
}

function drawDevMenu() {
  ctx.save();
  ctx.fillStyle = "rgba(10, 15, 24, 0.94)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("DEVELOPER MENU", canvas.width / 2, 48);
  ctx.font = "14px sans-serif";
  ctx.fillStyle = "#cbd3df";
  ctx.fillText("Add or remove one upgrade at a time · SHIFT + L to close", canvas.width / 2, 82);

  ctx.fillStyle = "#202a38";
  ctx.fillRect(90, 112, 780, 345);
  ctx.strokeStyle = "#d9ad3c";
  ctx.lineWidth = 2;
  ctx.strokeRect(90, 112, 780, 345);

  ctx.textAlign = "left";
  ctx.font = "bold 13px sans-serif";
  ctx.fillStyle = "#aeb9c8";
  ctx.fillText("UPGRADE", 130, 128);
  ctx.textAlign = "center";
  ctx.fillText("CURRENT", 620, 128);

  ctx.save();
  ctx.beginPath();
  ctx.rect(115, 135, 730, 300);
  ctx.clip();
  DEV_UPGRADE_CONTROLS.forEach((upgrade, index) => {
    const y = 145 + index * 42 - devMenuScroll;
    if (y < 115 || y > 455) return;
    ctx.fillStyle = index % 2 === 0 ? "#f0f2f5" : "#e2e7ed";
    ctx.fillRect(120, y, 720, 36);
    ctx.textAlign = "left";
    ctx.fillStyle = "#263238";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(upgrade.title, 138, y + 18);

    const amount = upgrade.get();
    ctx.textAlign = "center";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(upgrade.format ? upgrade.format(amount) : String(amount), 620, y + 18);

    ctx.fillStyle = "#238653";
    ctx.fillRect(665, y + 3, 75, 30);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("+ ADD", 702.5, y + 18);

    ctx.fillStyle = "#a94343";
    ctx.fillRect(755, y + 3, 75, 30);
    ctx.fillStyle = "#ffffff";
    ctx.fillText("- REMOVE", 792.5, y + 18);
  });
  ctx.restore();

  ctx.fillStyle = "#d8dee8";
  ctx.font = "12px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Scroll to see every upgrade", canvas.width / 2, 452);

  ctx.fillStyle = "#2876a8";
  ctx.fillRect(canvas.width / 2 - 105, 475, 210, 46);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.strokeRect(canvas.width / 2 - 105, 475, 210, 46);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 17px sans-serif";
  ctx.fillText("BACK", canvas.width / 2, 498);
  ctx.restore();
}

function drawStartScreen() {
  ctx.save();
  ctx.fillStyle = "rgba(15, 20, 30, 0.78)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 38px sans-serif";
  ctx.fillText("Blast!!", canvas.width / 2, 220);
  drawDisplaySizeButton();
  ctx.font = "18px sans-serif";
  ctx.fillText("Choose your game mode", canvas.width / 2, 270);
  ctx.fillStyle = "#238653";
  ctx.fillRect(245, 320, 220, 65);
  ctx.fillStyle = "#2876a8";
  ctx.fillRect(495, 320, 220, 65);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.strokeRect(245, 320, 220, 65);
  ctx.strokeRect(495, 320, 220, 65);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("NORMAL", 355, 345);
  ctx.font = "13px sans-serif";
  ctx.fillText("120-second round", 355, 368);
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("ENDLESS", 605, 345);
  ctx.font = "13px sans-serif";
  ctx.fillText("No time limit", 605, 368);

  // Small build label, shown only on the title screen.
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.font = "12px sans-serif";
  ctx.fillText(VERSION, canvas.width - 12, canvas.height - 10);
  ctx.restore();
}

function drawGameOverScreen() {
  ctx.save();
  ctx.fillStyle = "rgba(15, 20, 30, 0.84)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 42px sans-serif";
  ctx.fillText("ROUND OVER", canvas.width / 2, 190);
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(`FINAL SCORE: ${score}`, canvas.width / 2, 250);
  ctx.font = "18px sans-serif";
  ctx.fillText("Click anywhere to play again", canvas.width / 2, 310);
  ctx.restore();
}

function restartRun() {
  resetRunState();
  gameStarted = true;
}

function resetRunState() {
  score = 0;
  timeRemaining = ROUND_DURATION_SECONDS;
  scoreTowardUpgrade = 0;
  currentUpgradeRequirement = POINTS_PER_UPGRADE;
  gamePaused = false;
  pauseMenuOpen = false;
  gameOver = false;
  upgradeChoices = [];
  pendingUpgradePicks = 0;
  chargeUpgradeLevel = 0;
  targetSpawnUpgradeLevel = 0;
  rareTargetUpgradeLevel = 0;
  splitShotLevel = 0;
  bounceShotLevel = 0;
  bombShotLevel = 0;
  laserSightOwned = false;
  cannonballTier = 0;
  selectedUpgradeIndex = null;
  upgradeCoins = [];
  targets = [];
  projectiles.length = 0;
  shrapnelPieces.length = 0;
  smokeParticles.length = 0;
  explosionEffects.length = 0;
  emberParticles.length = 0;
  smokeStreaks.length = 0;
  shrapnelTrailPixels.length = 0;
  screenShakeTime = 0;
  screenShakeDuration = 0;
  screenShakeStrength = 0;
  scorePopups = [];
  shotRecords.clear();
  nextShotId = 1;
  latestShotId = null;
  currentComboHits = 0;
  comboBonusPopups = [];
  nextTargetSpawn = 0;
  chargingSince = null;
  activePointerId = null;
  charge = 0;
  nextProjectile = rollNextProjectile();
  initializeHorizonObjects();
  shipWaveDragTime = 0;
  waterSplashEffects.length = 0;
  seafoamParticles.length = 0;
  bottomWavesScrollOffset = 0;
  backBottomWavesScrollOffset = 0;
  backBottomWavesBobDelay = -1;
  backBottomWavesBobPhase = "idle";
  backBottomWavesBobElapsed = 0;
  backBottomWavesBobDuration = 0;
  backBottomWavesBobHoldDuration = 0;
  backBottomWavesBobOffset = 0;
  bottomWavesBobTimer = 4 + Math.random() * 4;
  bottomWavesBobPhase = "idle";
  bottomWavesBobElapsed = 0;
  bottomWavesBobDuration = 0;
  bottomWavesBobHoldDuration = 0;
  bottomWavesBobOffset = 0;
  shipGroupBobDelay = -1;
  shipGroupBobPhase = "idle";
  shipGroupBobElapsed = 0;
  shipGroupBobDuration = 0;
  shipGroupBobAmplitude = 0;
  shipGroupBobHoldDuration = 0;
  shipGroupBobActive = false;
  shipGroupBobOffset = 0;
  initializeBirds();
  sunX = 330 + Math.random() * 450;
}

function registerShotHit(shotId) {
  if (shotId == null) return;
  const shot = shotRecords.get(shotId);
  if (!shot) return;
  shot.hits++;
  if (shotId === latestShotId) currentComboHits = shot.hits;
}

function settleCompletedShots() {
  for (const [shotId, shot] of shotRecords) {
    const hasProjectiles = projectiles.some((projectile) => projectile.shotId === shotId);
    const hasShrapnel = shrapnelPieces.some((piece) => piece.shotId === shotId);
    if (hasProjectiles || hasShrapnel) continue;
    shotRecords.delete(shotId);
    if (shot.hits > 0) {
      const bonus = shot.hits * shot.hits;
      awardPoints(bonus);
      comboBonusPopups.push({text:`+${bonus}`,x:canvas.width-24,y:canvas.height-66,age:0,lifetime:1250});
    }
    if (shotId === latestShotId) currentComboHits = 0;
  }
}

function drawComboCounter() {
  // Bonus popups intentionally retain the existing text styling.
  for (const popup of comboBonusPopups) {
    const progress = popup.age / popup.lifetime;
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = "bold 23px sans-serif";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    const y = popup.y - progress * 38;
    ctx.strokeText(popup.text, popup.x, y);
    ctx.fillStyle = "#65caff";
    ctx.fillText(popup.text, popup.x, y);
    ctx.restore();
  }
  drawBitmapText(comboFontSprite, COMBO_GLYPH_ORDER, "x" + currentComboHits,
    canvas.width - 15, canvas.height - 15, "right");
}
function drawScorePopups() {
  for (const popup of scorePopups) {
    const progress = popup.age / popup.lifetime;
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.fillStyle = "#20252b";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    const y = popup.y - 18 - progress * 34;
    ctx.strokeText(popup.text, popup.x, y);
    ctx.fillText(popup.text, popup.x, y);
    ctx.restore();
  }
}

function getCurrentShotSpeed() {
  const power = chargingSince === null ? 0 : Math.max(0, Math.min(charge, 1));
  return MIN_PROJECTILE_SPEED + (MAX_PROJECTILE_SPEED - MIN_PROJECTILE_SPEED) * power;
}

function drawTrajectoryArc(startX, startY, angle, speed, duration, color, lineWidth, alpha) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";

  // Sample finely for a smooth fade. The projectile update uses the same
  // frame-independent constant-acceleration equation below.
  const segmentCount = Math.max(24, Math.ceil(duration * 60));
  let previous = null;
  for (let i = 0; i <= segmentCount; i++) {
    const t = duration * i / segmentCount;
    const point = {
      x: startX + Math.cos(angle) * speed * t,
      y: startY + Math.sin(angle) * speed * t +
        0.5 * GRAVITY * t * t,
    };
    if (previous) {
      const progress = i / segmentCount;
      ctx.globalAlpha = alpha * (1 - progress);
      ctx.beginPath();
      ctx.moveTo(previous.x, previous.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    }
    previous = point;
  }
  ctx.restore();
}
function drawTrajectoryGuides(barrel, base) {
  const pivot = getCannonPivot(base);
  const muzzleDistance = barrel.naturalWidth * (1 - BARREL_PIVOT_X) * SPRITE_SCALE;
  const muzzleX = pivot.x + Math.cos(aimAngle) * muzzleDistance;
  const muzzleY = pivot.y + Math.sin(aimAngle) * muzzleDistance;
  const speed = getCurrentShotSpeed();

  // Aiming guides are visible only while the player is charging.
  if (chargingSince === null) return;

  if (laserSightOwned) {
    // Laser Sight replaces the standard guide and shares its exact muzzle origin.
    // Its longer range is balanced by being shorter than the previous laser.
    const laserDuration = 1.05 * Math.max(0.08, Math.min(charge, 1));
    drawTrajectoryArc(muzzleX, muzzleY, aimAngle, speed, laserDuration, "#ff2525", 1.7, 0.98);
  } else {
    // Standard short guide, with a softer starting opacity.
    drawTrajectoryArc(muzzleX, muzzleY, aimAngle, speed, 0.08, "#263238", 2, 0.75);
  }
}

function drawPlayer(barrel, base) {
  const barrelWidth = barrel.naturalWidth * SPRITE_SCALE;
  const barrelHeight = barrel.naturalHeight * SPRITE_SCALE;
  const baseWidth = base.naturalWidth * SPRITE_SCALE;
  const baseHeight = base.naturalHeight * SPRITE_SCALE;
  const pivot = getCannonPivot(base);

  // Rotate only the barrel around its pivot collar.
  ctx.save();
  ctx.translate(pivot.x, pivot.y);
  ctx.rotate(aimAngle);
  const compression = 1 - charge * 0.10;
  ctx.scale(compression, 1);
  ctx.drawImage(
    barrel,
    -barrelWidth * BARREL_PIVOT_X,
    -barrelHeight * BARREL_PIVOT_Y,
    barrelWidth,
    barrelHeight,
  );
  if (laserSightOwned && laserSightSprite) {
    const scopeWidth = laserSightSprite.naturalWidth * SPRITE_SCALE;
    const scopeHeight = laserSightSprite.naturalHeight * SPRITE_SCALE;
    // Lower the scope slightly so it sits flush against the barrel.
    ctx.drawImage(laserSightSprite, -34, -56, scopeWidth, scopeHeight);
  }
  ctx.restore();

  // The fixed stand remains in front of the barrel.
  ctx.drawImage(
    base,
    Math.round(player.x - baseWidth / 2),
    Math.round(player.y + shipGroupBobOffset),
    baseWidth,
    baseHeight,
  );
}

function drawChargeMeter(base) {
  const windowX = 12;
  const windowHeight = nextChargeWindowSprite ? nextChargeWindowSprite.naturalHeight * SPRITE_SCALE : 84;
  const windowWidth = nextChargeWindowSprite ? nextChargeWindowSprite.naturalWidth * SPRITE_SCALE : 252;
  const windowY = Math.round(canvas.height - 12 - windowHeight + 3);
  const fill = Math.max(0, Math.min(1, charge));
  // Keep the bar anchored to the window at the same relative offset as before.
  const barX = Math.round(windowX + 22 * SPRITE_SCALE);
  const barY = Math.round(windowY + 7 * SPRITE_SCALE);
  const barW = chargeBarOrangeSprite ? chargeBarOrangeSprite.naturalWidth * SPRITE_SCALE : 61 * SPRITE_SCALE;
  const barH = chargeBarOrangeSprite ? chargeBarOrangeSprite.naturalHeight * SPRITE_SCALE : 9 * SPRITE_SCALE;
  const barSprite = fill >= 1 ? chargeBarRedSprite : chargeBarOrangeSprite;
  if (chargeBarBackSprite) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(chargeBarBackSprite, barX, barY, barW, barH);
  }
  if (barSprite) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(barX, barY, barW * fill, barH);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(barSprite, barX, barY, barW, barH);
    ctx.restore();
  }
  // The window is layered above the bar; both retain native 3x pixel sizing.
  if (nextChargeWindowSprite) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(nextChargeWindowSprite, windowX, windowY, windowWidth, windowHeight);
  }
  // Center the cannonball in the dedicated left-hand NEXT compartment.
  if (nextProjectile.image) {
    const previewCenterX = Math.round(windowX + 14 * SPRITE_SCALE);
    const previewCenterY = Math.round(windowY + 14 * SPRITE_SCALE);
    const previewSize = 72;
    const w = nextProjectile.image.naturalWidth * SPRITE_SCALE;
    const h = nextProjectile.image.naturalHeight * SPRITE_SCALE;
    const fit = Math.min(1, (previewSize - 8) / Math.max(w, h));
    ctx.drawImage(nextProjectile.image,
      Math.round(previewCenterX - w * fit / 2 - 9),
      Math.round(previewCenterY - h * fit / 2 - 9),
      Math.round(w * fit), Math.round(h * fit));
  }
}
startGame();
