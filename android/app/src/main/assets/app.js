const state = {
  character: "gecko",
  characterName: "GECKO",
  level: 1,
  xp: 0,
  xpNeeded: 100,
  playerHp: 100,
  playerMaxHp: 100,
  enemyHp: 80,
  enemyMaxHp: 80,
  enemyLevel: 1,
  attack: 18,
  defense: 4,
  critChance: 0.12,
  healBonus: 0,
  abilityCooldown: 0,
  busy: false,
  introActive: false,
  transitionActive: false,
  scientistPhaseTwo: false,
  blocking: false,
  gameOver: false,
  exploring: false,
  floor: 1,
  stopCount: 4,
  worldIndex: 0,
  worldEncounter: 0,
  campaignWon: false,
  mosasaurusPhaseTwo: false,
};

const enemyNames = [
  "ROBOT", "MAD SCIENTIST", "DEADLY COBRA", "SCORPION", "KING DEVIL",
  "CLOWN KING", "GIANT SQUID", "GREAT WHITE SHARK", "KRAKEN", "MOSASAURUS",
];
const enemyStyles = [
  "robot", "mad-scientist", "deadly-cobra", "scorpion", "king-devil",
  "clown-king", "giant-squid", "great-white-shark", "kraken", "mosasaurus",
];
const bossIntroCopy = [
  { title: "ROBOT GUARDIAN", subtitle: "" },
  { title: "MAD SCIENTIST", subtitle: "Master of Toxic Experiments" },
  { title: "DEADLY COBRA", subtitle: "Guardian of Mosswood" },
  { title: "SCORPION", subtitle: "The Desert Executioner" },
  { title: "KING DEVIL", subtitle: "Ruler of Mosswood · World 1 Final Boss" },
  { title: "CLOWN KING", subtitle: "Ruler of the Coral Realm" },
  { title: "GIANT SQUID", subtitle: "Terror of the Depths" },
  { title: "GREAT WHITE SHARK", subtitle: "Hunter of the Open Sea" },
  { title: "KRAKEN", subtitle: "Ancient Lord of Tentacles" },
  { title: "MOSASAURUS", subtitle: "King of the Abyss" },
];
const mapTheme = {
  name: "MOSSWOOD",
  ground: "#321715",
  path: "#b69a62",
  sky: "#70403a",
  hill: "#572720",
  accent: "#ff8243",
};
const mosswoodRegionThemes = [
  { ...mapTheme, sky: "#70403a", path: "#b69a62", hill: "#572720" },
  { ...mapTheme, sky: "#5c4635", path: "#a99b62", hill: "#454029" },
  { ...mapTheme, sky: "#5b4938", path: "#a89661", hill: "#44372a" },
  { ...mapTheme, sky: "#754136", path: "#b38b5d", hill: "#613025" },
  { ...mapTheme, sky: "#4b282c", path: "#98704f", hill: "#421b20" },
];
const aquaRegionThemes = [
  { ground: "#174f56", path: "#56b9a2", sky: "#6bd4d2", hill: "#32827e", accent: "#72ffe0" },
  { ground: "#0d3447", path: "#28627b", sky: "#28647a", hill: "#16475d", accent: "#b97dff" },
  { ground: "#09283d", path: "#16465f", sky: "#174762", hill: "#10374f", accent: "#7dd9ff" },
  { ground: "#071e34", path: "#123d59", sky: "#12354d", hill: "#0c2b43", accent: "#56dcff" },
  { ground: "#030d20", path: "#0a263e", sky: "#07172c", hill: "#06182a", accent: "#318dff" },
];
const aquaGatePalettes = [
  { frame: "#b95c32", accent: "#ff9e59" },
  { frame: "#47305f", accent: "#d18bff" },
  { frame: "#52616b", accent: "#c5e7ee" },
  { frame: "#274f67", accent: "#5fe7ff" },
];
const mapZoom = 2.3;
const mapCameraHeight = 4;
const stopPositions = [5.5, 9.5, 13.5, 17.5];
const aquaStopPositions = [5.5, 9.5, 13.5, 17.5];
const worldConfigs = [
  {
    id: "mosswood",
    name: "MOSSWOOD",
    regions: ["MOSSWOOD", "MOSSWOOD", "MOSSWOOD", "MOSSWOOD", "MOSSWOOD"],
    stopPositions,
    portalZ: 21.5,
    gateCount: 4,
  },
  {
    id: "aqua-land",
    name: "AQUA LAND",
    regions: ["CORAL KINGDOM", "INK DEPTHS", "SHARK WATERS", "KRAKEN TEMPLE", "ABYSS TRENCH"],
    stopPositions: aquaStopPositions,
    portalZ: 21.5,
    gateCount: 4,
  },
];

function currentWorld() {
  return worldConfigs[state.worldIndex];
}

function currentBossIndex() {
  return state.floor - 1;
}

function currentBossStyle() {
  return enemyStyles[currentBossIndex()];
}

function isGateEncounter() {
  return state.worldEncounter < currentWorld().gateCount;
}

function isWorldFinalBoss() {
  return state.worldEncounter === currentWorld().gateCount;
}

function isFinalCampaignBoss() {
  return state.worldIndex === worldConfigs.length - 1 && isWorldFinalBoss();
}

function currentRegionName() {
  return currentWorld().regions[state.worldEncounter];
}
const burntForestSilhouettes = [
  [0.025, 0.47, 0.13, 0.18],
  [0.13, 0.45, 0.12, 0.15],
  [0.26, 0.47, 0.12, 0.21],
  [0.39, 0.44, 0.13, 0.17],
  [0.61, 0.44, 0.13, 0.19],
  [0.74, 0.47, 0.12, 0.21],
  [0.87, 0.45, 0.12, 0.16],
  [0.975, 0.47, 0.13, 0.2],
];
const distantFireGlowPockets = [
  [0.15, 0.18, 0.66],
  [0.5, 0.18, 0.88],
  [0.85, 0.18, 0.68],
];
const bossGatePalettes = [
  { frame: "#35464a", accent: "#53e7ee" },
  { frame: "#45533b", accent: "#a3e34d" },
  { frame: "#514434", accent: "#91ed65" },
  { frame: "#4a332e", accent: "#d46c45" },
];
const mosswoodDecorations = [
  { type: "decoration", kind: "burnt-cart", x: -2.55, z: 2.8 },
  { type: "decoration", kind: "robot-scraps", x: 2.55, z: 4.2 },
  { type: "decoration", kind: "signal-post", x: -3.1, z: 4.7 },
  { type: "decoration", kind: "broken-cage", x: -2.55, z: 7.8 },
  { type: "decoration", kind: "toxic-barrels", x: 2.55, z: 8.9 },
  { type: "decoration", kind: "experiment-rack", x: -3.1, z: 9.1 },
  { type: "decoration", kind: "fallen-banner", x: 2.55, z: 11.1 },
  { type: "decoration", kind: "snake-statue", x: -2.55, z: 12.8 },
  { type: "decoration", kind: "shrine-stone", x: 3.05, z: 13.2 },
  { type: "decoration", kind: "bones", x: -2.55, z: 15.2 },
  { type: "decoration", kind: "scorpion-spikes", x: -2.55, z: 17.3 },
  { type: "decoration", kind: "bones", x: 3, z: 16.8 },
  { type: "decoration", kind: "rift-stone", x: -2.85, z: 19.8 },
  { type: "decoration", kind: "rift-stone", x: 2.85, z: 20.4 },
];
const aquaDecorations = [
  { kind: "coral", x: -2.55, z: 2.8, region: 0 },
  { kind: "seaweed", x: 2.55, z: 3.5, region: 0 },
  { kind: "anemone", x: 2.55, z: 5.2, region: 0 },
  { kind: "shells", x: -2.55, z: 6.4, region: 0 },
  { kind: "anchor", x: -2.55, z: 8.1, region: 1 },
  { kind: "treasure", x: 2.55, z: 8.8, region: 1 },
  { kind: "tentacle-ruin", x: -2.55, z: 10.1, region: 1 },
  { kind: "shipwreck", x: 2.55, z: 11.5, region: 2 },
  { kind: "skeleton", x: -2.55, z: 12.6, region: 2 },
  { kind: "broken-submarine", x: 2.55, z: 14.2, region: 2 },
  { kind: "coral-statue", x: -2.55, z: 15.5, region: 3 },
  { kind: "ancient-ruins", x: 2.55, z: 16.3, region: 3 },
  { kind: "giant-shell", x: -2.55, z: 17.7, region: 3 },
  { kind: "bones", x: 2.55, z: 18.7, region: 4 },
  { kind: "abyss-ruin", x: -2.55, z: 19.8, region: 4 },
];
const aquaMapDecorations = aquaDecorations.map((object) => ({ ...object, type: "decoration" }));

const els = {
  gameShell: document.querySelector(".game-shell"),
  mapView: document.querySelector("#mapView"),
  mapWorld: document.querySelector("#mapWorld"),
  mapCanvas: document.querySelector("#mapCanvas"),
  mapLocation: document.querySelector("#mapLocation"),
  regionName: document.querySelector("#regionName"),
  floorCount: document.querySelector("#floorCount"),
  mapHint: document.querySelector("#mapHint"),
  riftWarning: document.querySelector("#riftWarning"),
  joystick: document.querySelector("#joystick"),
  joystickThumb: document.querySelector("#joystickThumb"),
  fightJoystick: document.querySelector("#fightJoystick"),
  fightJoystickThumb: document.querySelector("#fightJoystickThumb"),
  arena: document.querySelector("#arena"),
  player: document.querySelector("#player"),
  playerArt: document.querySelector(".player-art"),
  enemy: document.querySelector("#enemy"),
  playerHealth: document.querySelector("#playerHealth"),
  enemyHealth: document.querySelector("#enemyHealth"),
  playerHpText: document.querySelector("#playerHpText"),
  enemyHpText: document.querySelector("#enemyHpText"),
  enemyName: document.querySelector("#enemyName"),
  enemyLevel: document.querySelector("#enemyLevel"),
  playerLevel: document.querySelector("#playerLevel"),
  playerName: document.querySelector("#playerName"),
  levelValue: document.querySelector("#levelValue"),
  exitFight: document.querySelector("#exitFightButton"),
  bossIntro: document.querySelector("#bossIntroBanner"),
  bossIntroTitle: document.querySelector("#bossIntroTitle"),
  bossIntroSubtitle: document.querySelector("#bossIntroSubtitle"),
  worldTransition: document.querySelector("#worldTransition"),
  worldTransitionKicker: document.querySelector("#worldTransitionKicker"),
  worldTransitionTitle: document.querySelector("#worldTransitionTitle"),
  worldTransitionSubtitle: document.querySelector("#worldTransitionSubtitle"),
  xpText: document.querySelector("#xpText"),
  xpFill: document.querySelector("#xpFill"),
  roundLabel: document.querySelector("#roundLabel"),
  floatingText: document.querySelector("#floatingText"),
  scientistPhaseAlert: document.querySelector("#scientistPhaseAlert"),
  bossPhaseAlert: document.querySelector("#bossPhaseAlert"),
  attack: document.querySelector("#attackButton"),
  block: document.querySelector("#blockButton"),
  ability: document.querySelector("#abilityButton"),
  cooldown: document.querySelector("#cooldownText"),
  skillModal: document.querySelector("#skillModal"),
  skillOptions: document.querySelector("#skillOptions"),
  gameOverModal: document.querySelector("#gameOverModal"),
  gameOverTitle: document.querySelector("#gameOverTitle"),
  gameOverText: document.querySelector("#gameOverText"),
  continueButton: document.querySelector("#continueButton"),
  burnModal: document.querySelector("#burnModal"),
  burnRestartButton: document.querySelector("#burnRestartButton"),
};

const mapInput = { x: 0, y: 0 };
const fightInput = { x: 0, y: 0 };
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const characterIdleSpeeds = { gecko: 2.8, giraffe: 1.15, tiger: 1.6, wolf: 2, bear: 0.9 };
const characterIdleSway = { giraffe: 0.025, tiger: 0.008, wolf: 0.014, bear: 0.005 };
const pressedKeys = new Set();
const mapPosition = { x: 0, z: 1.4 };
const mapFacing = { x: 0, z: -1 };
const battlePosition = {
  player: { x: 0.16, y: 0.56 },
  enemy: { x: 0.76, y: 0.5 },
};
let joystickPointer = null;
let fightJoystickPointer = null;
let lastMapFrame = 0;
let mapContext;
let mapWidth = 0;
let mapHeight = 0;
let mapScale = 1;
let walkTime = 0;
let combatSession = 0;
let pendingVictoryAction = "";
let aquaBurstId = 0;

function updateUI() {
  els.playerHealth.style.width = `${Math.max(0, state.playerHp / state.playerMaxHp * 100)}%`;
  els.enemyHealth.style.width = `${Math.max(0, state.enemyHp / state.enemyMaxHp * 100)}%`;
  els.playerHpText.textContent = `${Math.ceil(state.playerHp)} / ${state.playerMaxHp}`;
  els.enemyHpText.textContent = `${Math.ceil(state.enemyHp)} / ${state.enemyMaxHp}`;
  els.enemyName.textContent = enemyNames[currentBossIndex()];
  els.enemyLevel.textContent = `LV.${state.enemyLevel}`;
  const enemyStyle = currentBossStyle();
  els.enemy.dataset.boss = enemyStyle;
  for (const style of enemyStyles) {
    els.enemy.parentElement.classList.toggle(`${style}-boss`, enemyStyle === style);
  }
  els.exitFight.disabled = state.gameOver || state.enemyHp <= 0;
  els.enemy.setAttribute("aria-label", enemyNames[currentBossIndex()]);
  els.playerLevel.textContent = `LV.${state.level}`;
  els.playerName.textContent = state.characterName;
  if (els.player.dataset.character !== state.character || !els.playerArt.firstElementChild) {
    const template = document.getElementById(`hero-${state.character}`);
    els.playerArt.replaceChildren(template.content.cloneNode(true));
  }
  els.player.dataset.character = state.character;
  els.levelValue.textContent = state.level;
  els.roundLabel.textContent = isGateEncounter()
    ? `${enemyNames[currentBossIndex()]} ${state.worldEncounter + 1} / ${currentWorld().gateCount}`
    : enemyNames[currentBossIndex()];
  els.xpText.textContent = `${state.xp} / ${state.xpNeeded}`;
  els.xpFill.style.width = `${state.xp / state.xpNeeded * 100}%`;
  updateMapHud();
}

function enemyHealthForCurrentStop() {
  const enemyLevel = state.floor + state.level - 1;
  return isWorldFinalBoss()
    ? 180 + enemyLevel * 10
    : 58 + state.floor * 22;
}

function setExploring(exploring) {
  state.exploring = exploring;
  els.gameShell.classList.toggle("exploring", exploring);
  for (const style of enemyStyles) {
    els.arena.classList.toggle(
      `${style}-arena`,
      !exploring && enemyStyles[state.floor - 1] === style,
    );
  }
  if (exploring) els.gameShell.classList.remove("fighting");
  updateMapHud();
  if (exploring) {
    resizeMapCanvas();
  } else {
    mapInput.x = 0;
    mapInput.y = 0;
    els.joystickThumb.style.transform = "translate(0, 0)";
  }
  fightInput.x = 0;
  fightInput.y = 0;
  els.fightJoystickThumb.style.transform = "translate(0, 0)";
}

function updateMapHud() {
  const world = currentWorld();
  const bossName = enemyNames[currentBossIndex()];
  els.mapLocation.textContent = world.name;
  els.regionName.textContent = world.id === "aqua-land" ? currentRegionName() : "";
  els.floorCount.textContent = isGateEncounter()
    ? `${bossName} ${state.worldEncounter + 1} / ${world.gateCount}`
    : bossName;
  if (isGateEncounter()) {
    els.mapHint.innerHTML = state.worldEncounter === world.gateCount - 1
      ? `${world.id === "mosswood" ? "FINAL FIGHT" : "FINAL GATE"}: ${bossName} <span>·</span> WASD / ARROWS`
      : `${bossName} AHEAD <span>·</span> WASD / ARROWS`;
  } else {
    els.mapHint.innerHTML = world.id === "mosswood"
      ? 'FOUR GUARDIANS DEFEATED <span>·</span> FACE THE KING DEVIL'
      : 'FOUR REGIONS CLEARED <span>·</span> FACE THE MOSASAURUS';
  }
  els.mapView.setAttribute(
    "aria-label",
    world.id === "mosswood"
      ? "Four named fights and King Devil at the portal on the Mosswood trail"
      : `${world.name}: ${currentRegionName()} exploration`,
  );
  els.mapCanvas.setAttribute(
    "aria-label",
    world.id === "mosswood"
      ? "The Mosswood trail, four named enemies, and King Devil at the portal"
      : `${world.name} world path; current objective ${bossName}`,
  );
}

function resizeMapCanvas() {
  const bounds = els.mapCanvas.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const canvasWidth = Math.round(bounds.width * pixelRatio);
  const canvasHeight = Math.round(bounds.height * pixelRatio);
  if (els.mapCanvas.width !== canvasWidth || els.mapCanvas.height !== canvasHeight) {
    els.mapCanvas.width = canvasWidth;
    els.mapCanvas.height = canvasHeight;
  }
  mapContext = els.mapCanvas.getContext("2d");
  mapContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  mapWidth = bounds.width;
  mapHeight = bounds.height;
  mapScale = mapHeight * mapZoom;
}

function projectWorld(x, y, z) {
  const depth = z - mapPosition.z + 18.5;
  const scale = mapScale / depth;
  return {
    x: mapWidth / 2 + (x - mapPosition.x * 0.3) * scale,
    y: mapHeight * 0.08 + mapScale * mapCameraHeight / depth - y * scale,
    scale,
  };
}

function polygon(points, color, stroke) {
  mapContext.beginPath();
  points.forEach((point, index) => {
    if (index === 0) mapContext.moveTo(point.x, point.y);
    else mapContext.lineTo(point.x, point.y);
  });
  mapContext.closePath();
  mapContext.fillStyle = color;
  mapContext.fill();
  if (stroke) {
    mapContext.strokeStyle = stroke;
    mapContext.stroke();
  }
}

function drawGroundFire(nearZ, farZ) {
  const leftEdge = [
    projectWorld(-4, 0, nearZ),
    projectWorld(-1.72, 0, nearZ),
    projectWorld(-1.72, 0, farZ),
    projectWorld(-4, 0, farZ),
  ];
  const rightEdge = [
    projectWorld(1.72, 0, nearZ),
    projectWorld(4, 0, nearZ),
    projectWorld(4, 0, farZ),
    projectWorld(1.72, 0, farZ),
  ];

  mapContext.save();
  mapContext.beginPath();
  for (const edge of [leftEdge, rightEdge]) {
    edge.forEach((point, index) => {
      if (index === 0) mapContext.moveTo(point.x, point.y);
      else mapContext.lineTo(point.x, point.y);
    });
    mapContext.closePath();
  }
  mapContext.clip();

  const ground = mapContext.createLinearGradient(0, mapHeight * 0.3, 0, mapHeight);
  ground.addColorStop(0, "#301712");
  ground.addColorStop(0.55, "#54200f");
  ground.addColorStop(1, "#241012");
  mapContext.fillStyle = ground;
  mapContext.fillRect(0, 0, mapWidth, mapHeight);

  const time = performance.now() * 0.006;
  for (let z = Math.floor(nearZ); z < farZ; z += 1.1) {
    for (const side of [-1, 1]) {
      for (let lane = 0; lane < 3; lane += 1) {
        const x = side * (1.95 + lane * 0.68);
        const seed = z * 3.7 + lane * 2.4 + side * 5.1;
        const flicker = 0.5 + 0.5 * Math.sin(time + seed);
        const point = projectWorld(x, 0, z);
        const width = point.scale * (0.1 + flicker * 0.035);
        const height = point.scale * (0.2 + flicker * 0.22);
        const sway = Math.sin(time * 1.4 + seed) * width * 0.5;

        mapContext.beginPath();
        mapContext.ellipse(point.x, point.y, width * 1.5, height * 0.16, 0, 0, Math.PI * 2);
        mapContext.fillStyle = "rgba(255, 67, 10, .45)";
        mapContext.fill();

        mapContext.beginPath();
        mapContext.moveTo(point.x - width, point.y);
        mapContext.quadraticCurveTo(point.x - width * 0.85, point.y - height * 0.55, point.x + sway, point.y - height);
        mapContext.quadraticCurveTo(point.x + width * 0.85, point.y - height * 0.46, point.x + width, point.y);
        mapContext.closePath();
        const flame = mapContext.createLinearGradient(0, point.y - height, 0, point.y);
        flame.addColorStop(0, "#fff3a1");
        flame.addColorStop(0.28, "#ffb52e");
        flame.addColorStop(0.72, "#f34b12");
        flame.addColorStop(1, "#a51d10");
        mapContext.fillStyle = flame;
        mapContext.shadowColor = "#ff541a";
        mapContext.shadowBlur = point.scale * 0.12;
        mapContext.fill();
        mapContext.shadowBlur = 0;
      }
    }
  }
  mapContext.restore();
}

function drawGround(theme) {
  const nearZ = mapPosition.z - 8;
  const farZ = mapPosition.z + 30;
  const nearLeft = projectWorld(-4, 0, nearZ);
  const nearRight = projectWorld(4, 0, nearZ);
  const farRight = projectWorld(4, 0, farZ);
  const farLeft = projectWorld(-4, 0, farZ);
  polygon([nearLeft, nearRight, farRight, farLeft], theme.ground);
  drawGroundFire(nearZ, farZ);

  const road = (z, width, color) => polygon([
    projectWorld(-width, 0.015, z),
    projectWorld(width, 0.015, z),
    projectWorld(width, 0.015, z + 2.5),
    projectWorld(-width, 0.015, z + 2.5),
  ], color);
  for (let z = nearZ; z < mapPosition.z + 22; z += 2.5) {
    road(z, 1.55, Math.floor(z / 2.5) % 2 ? theme.path : `${theme.path}e8`);
  }

  for (let side = -1; side <= 1; side += 2) {
    for (let z = Math.max(0, mapPosition.z - 6); z < mapPosition.z + 29; z += 2.8) {
      const base = projectWorld(side * 3.5, 0, z);
      const top = projectWorld(side * 3.5, 0.62, z);
      const size = base.scale * 0.12;
      polygon([
        { x: base.x - size, y: base.y },
        { x: base.x + size, y: base.y },
        { x: top.x + size, y: top.y },
        { x: top.x - size, y: top.y },
      ], theme.hill);
    }
  }
}

function floorObjects() {
  if (currentWorld().id === "aqua-land") {
    return [
      ...currentWorld().stopPositions.map((z, index) => ({ type: "stop", x: 0, z, number: index + 1 })),
      { type: "rift", x: 0, z: currentWorld().portalZ },
    ];
  }
  return [
    { type: "tree", x: -2.35, z: 5.2 },
    { type: "tree", x: 2.6, z: 7.5 },
    { type: "tree", x: -2.8, z: 12.1 },
    { type: "tree", x: 2.2, z: 16 },
    { type: "tree", x: -2, z: 19.5 },
    { type: "rock", x: 1.35, z: 4.5 },
    { type: "rock", x: -1.4, z: 9.5 },
    { type: "rock", x: 1.25, z: 13.6 },
    { type: "crate", x: -1.6, z: 16.4 },
    ...currentWorld().stopPositions.map((z, index) => ({ type: "stop", x: 0, z, number: index + 1 })),
    { type: "rift", x: 0, z: currentWorld().portalZ },
  ];
}

function drawTree(object, theme) {
  const { x, z } = object;
  const left = projectWorld(x - 0.22, 0, z);
  const right = projectWorld(x + 0.22, 0, z);
  const topLeft = projectWorld(x - 0.16, 0.9, z);
  const topRight = projectWorld(x + 0.16, 0.9, z);
  const canopy = projectWorld(x, 1.35, z);
  const radius = canopy.scale * 0.55;
  const flameTime = performance.now() * 0.004;

  mapContext.beginPath();
  mapContext.ellipse(canopy.x, left.y, radius * 0.8, radius * 0.2, 0, 0, Math.PI * 2);
  mapContext.fillStyle = "rgba(19, 34, 30, .25)";
  mapContext.fill();
  polygon([left, right, topRight, topLeft], "#704b34");
  polygon([topLeft, canopy, topRight], "#8d6040");

  const gradient = mapContext.createRadialGradient(
    canopy.x - radius * 0.25, canopy.y - radius * 0.3, radius * 0.08,
    canopy.x, canopy.y, radius,
  );
  gradient.addColorStop(0, "#c95a24");
  gradient.addColorStop(0.48, "#74351f");
  gradient.addColorStop(1, "#2a2a20");
  mapContext.beginPath();
  mapContext.ellipse(canopy.x, canopy.y, radius * 0.92, radius * 0.78, 0, 0, Math.PI * 2);
  mapContext.fillStyle = gradient;
  mapContext.fill();
  mapContext.strokeStyle = "rgba(24, 58, 47, .28)";
  mapContext.stroke();

  mapContext.save();
  mapContext.beginPath();
  mapContext.ellipse(canopy.x, canopy.y, radius * 0.92, radius * 0.78, 0, 0, Math.PI * 2);
  mapContext.clip();

  mapContext.fillStyle = "rgba(255, 120, 24, .7)";
  for (let ember = 0; ember < 7; ember += 1) {
    const emberX = canopy.x + Math.sin(flameTime * 1.3 + ember * 2.1) * radius * 0.58;
    const emberY = canopy.y + Math.cos(flameTime * 0.9 + ember * 1.7) * radius * 0.48;
    mapContext.beginPath();
    mapContext.arc(emberX, emberY, Math.max(1.5, radius * 0.035), 0, Math.PI * 2);
    mapContext.fill();
  }

  mapContext.shadowColor = "#ff7619";
  mapContext.shadowBlur = Math.max(5, radius * 0.22);

  for (let flame = 0; flame < 9; flame += 1) {
    const offset = (flame / 8 - 0.5) * radius * 1.55;
    const baseX = canopy.x + offset;
    const baseY = canopy.y + radius * (0.42 + 0.07 * Math.sin(flame * 1.8));
    const height = radius * (0.48 + 0.22 * (0.5 + 0.5 * Math.sin(flameTime + flame * 1.31)));
    const sway = Math.sin(flameTime * 1.7 + flame * 2.37) * radius * 0.16;

    mapContext.beginPath();
    mapContext.moveTo(baseX - radius * 0.16, baseY);
    mapContext.bezierCurveTo(
      baseX - radius * 0.23, baseY - height * 0.42,
      baseX + sway - radius * 0.12, baseY - height * 0.78,
      baseX + sway, baseY - height,
    );
    mapContext.bezierCurveTo(
      baseX + sway + radius * 0.18, baseY - height * 0.72,
      baseX + radius * 0.21, baseY - height * 0.34,
      baseX + radius * 0.16, baseY,
    );
    mapContext.closePath();
    mapContext.fillStyle = flame % 2 ? "#ff4d00" : "#ff7a18";
    mapContext.fill();

    mapContext.shadowBlur = 0;
    mapContext.beginPath();
    mapContext.moveTo(baseX - radius * 0.08, baseY);
    mapContext.quadraticCurveTo(
      baseX - radius * 0.09,
      baseY - height * 0.48,
      baseX + sway * 0.45,
      baseY - height * 0.68,
    );
    mapContext.quadraticCurveTo(
      baseX + radius * 0.09,
      baseY - height * 0.28,
      baseX + radius * 0.07,
      baseY,
    );
    mapContext.closePath();
    mapContext.fillStyle = "#ffc928";
    mapContext.fill();
  }

  mapContext.restore();
}

function drawRock(object, theme) {
  const { x, z } = object;
  const p1 = projectWorld(x - 0.38, 0, z);
  const p2 = projectWorld(x + 0.34, 0, z);
  const p3 = projectWorld(x + 0.24, 0.52, z);
  const p4 = projectWorld(x - 0.22, 0.42, z);
  polygon([p1, p2, p3, p4], theme.hill, "rgba(29, 47, 49, .28)");
  polygon([
    projectWorld(x - 0.22, 0.42, z),
    projectWorld(x + 0.24, 0.52, z),
    projectWorld(x + 0.05, 0.75, z),
    projectWorld(x - 0.05, 0.68, z),
  ], theme.accent);
}

function drawCrate(object) {
  const { x, z } = object;
  const frontLeft = projectWorld(x - 0.35, 0, z);
  const frontRight = projectWorld(x + 0.35, 0, z);
  const backRight = projectWorld(x + 0.35, 0, z + 0.4);
  const backLeft = projectWorld(x - 0.35, 0, z + 0.4);
  const height = 0.7;
  polygon([
    frontLeft, frontRight,
    projectWorld(x + 0.35, height, z),
    projectWorld(x - 0.35, height, z),
  ], "#a87845", "#64472f");
  polygon([
    frontRight, backRight,
    projectWorld(x + 0.35, height, z + 0.4),
    projectWorld(x + 0.35, height, z),
  ], "#795236", "#64472f");
  polygon([
    projectWorld(x - 0.35, height, z),
    projectWorld(x + 0.35, height, z),
    projectWorld(x + 0.35, height, z + 0.4),
    projectWorld(x - 0.35, height, z + 0.4),
  ], "#c8965c", "#64472f");
  void backLeft;
}

function drawAquaAtmosphere(theme) {
  const time = performance.now() * 0.00022;
  const depth = state.worldEncounter / 4;
  const rays = [
    [mapWidth * 0.16, mapWidth * 0.04, 0.3],
    [mapWidth * 0.48, mapWidth * 0.055, 0.22],
    [mapWidth * 0.79, mapWidth * 0.035, 0.25],
  ];

  mapContext.save();
  rays.forEach(([x, width, opacity], index) => {
    const drift = Math.sin(time + index * 1.7) * mapWidth * 0.025;
    const ray = mapContext.createLinearGradient(0, 0, 0, mapHeight * 0.68);
    ray.addColorStop(0, `rgba(150,245,255,${opacity * (1 - depth * 0.72)})`);
    ray.addColorStop(1, "rgba(89,210,239,0)");
    polygon([
      { x: x - width * 0.35 + drift, y: 0 },
      { x: x + width * 0.35 + drift, y: 0 },
      { x: x + width + drift * 1.6, y: mapHeight * 0.68 },
      { x: x - width + drift * 1.6, y: mapHeight * 0.68 },
    ], ray);
  });

  for (let fish = 0; fish < 4; fish += 1) {
    const direction = fish % 2 ? -1 : 1;
    const phase = time * 1.5 + fish * 2.2;
    const x = ((phase * 28 + fish * mapWidth * 0.29) % (mapWidth + 80)) - 40;
    const y = mapHeight * (0.25 + (fish % 3) * 0.065);
    const size = Math.max(3, mapWidth * (0.009 + (fish % 2) * 0.003));
    mapContext.save();
    mapContext.translate(x, y + Math.sin(phase) * 2);
    mapContext.scale(direction, 1);
    mapContext.globalAlpha = 0.16 - depth * 0.06;
    mapContext.fillStyle = "#b8eff4";
    mapContext.beginPath();
    mapContext.ellipse(0, 0, size * 1.4, size * 0.62, 0, 0, Math.PI * 2);
    mapContext.fill();
    mapContext.beginPath();
    mapContext.moveTo(-size, 0);
    mapContext.lineTo(-size * 1.8, -size * 0.7);
    mapContext.lineTo(-size * 1.8, size * 0.7);
    mapContext.closePath();
    mapContext.fill();
    mapContext.restore();
  }

  for (let bubble = 0; bubble < 9; bubble += 1) {
    const phase = time * 1.7 + bubble * 1.31;
    const x = ((bubble * 83 + Math.sin(phase) * 18) % mapWidth);
    const y = mapHeight - ((phase * 38 + bubble * 57) % (mapHeight + 20));
    const radius = 1.5 + (bubble % 3) * 0.8;
    mapContext.beginPath();
    mapContext.arc(x, y, radius, 0, Math.PI * 2);
    mapContext.strokeStyle = `rgba(191,245,255,${0.18 + (bubble % 3) * 0.06})`;
    mapContext.lineWidth = 1;
    mapContext.stroke();
  }
  mapContext.restore();
}

function drawAquaGround(theme) {
  const nearZ = mapPosition.z - 8;
  const farZ = mapPosition.z + 30;
  polygon([
    projectWorld(-4, 0, nearZ),
    projectWorld(4, 0, nearZ),
    projectWorld(4, 0, farZ),
    projectWorld(-4, 0, farZ),
  ], theme.ground);

  for (let z = nearZ; z < farZ; z += 2.5) {
    const color = Math.floor(z / 2.5) % 2 ? theme.path : `${theme.path}c8`;
    polygon([
      projectWorld(-1.55, 0.018, z),
      projectWorld(1.55, 0.018, z),
      projectWorld(1.55, 0.018, z + 2.5),
      projectWorld(-1.55, 0.018, z + 2.5),
    ], color);
  }

  mapContext.save();
  mapContext.globalAlpha = 0.16;
  mapContext.strokeStyle = theme.accent;
  for (let z = nearZ; z < farZ; z += 4) {
    const left = projectWorld(-2.2, 0.025, z);
    const right = projectWorld(2.2, 0.025, z + 1.5);
    mapContext.beginPath();
    mapContext.moveTo(left.x, left.y);
    mapContext.quadraticCurveTo(mapWidth / 2, (left.y + right.y) / 2 + 5, right.x, right.y);
    mapContext.stroke();
  }
  mapContext.restore();
}

function drawAquaDecoration(object, theme) {
  const p = projectWorld(object.x, 0, object.z);
  const s = p.scale;
  const stroke = (points, color, width = s * 0.045) => {
    mapContext.beginPath();
    mapContext.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(([x, y]) => mapContext.lineTo(x, y));
    mapContext.strokeStyle = color;
    mapContext.lineWidth = Math.max(1.2, width);
    mapContext.lineCap = "round";
    mapContext.lineJoin = "round";
    mapContext.stroke();
  };
  const bubble = (x, y, radius, color) => {
    mapContext.beginPath();
    mapContext.arc(x, y, Math.max(1.5, radius), 0, Math.PI * 2);
    mapContext.strokeStyle = color;
    mapContext.lineWidth = Math.max(1, s * 0.025);
    mapContext.stroke();
  };

  mapContext.save();
  const dim = object.region > state.worldEncounter ? 0.72 : 1;
  mapContext.globalAlpha = dim;
  switch (object.kind) {
    case "coral":
      stroke([[p.x, p.y], [p.x, p.y - s * 0.58], [p.x - s * 0.2, p.y - s * 0.85]], "#ff755e", s * 0.1);
      stroke([[p.x, p.y - s * 0.43], [p.x + s * 0.23, p.y - s * 0.68], [p.x + s * 0.27, p.y - s * 0.88]], "#ffb15e", s * 0.085);
      stroke([[p.x - s * 0.04, p.y - s * 0.57], [p.x - s * 0.29, p.y - s * 0.7], [p.x - s * 0.36, p.y - s * 0.88]], "#fa8caa", s * 0.07);
      break;
    case "seaweed": {
      const sway = Math.sin(performance.now() * 0.0015 + object.z) * s * 0.08;
      for (let blade = -1; blade <= 1; blade += 1) {
        mapContext.beginPath();
        mapContext.moveTo(p.x + blade * s * 0.08, p.y);
        mapContext.quadraticCurveTo(p.x + sway + blade * s * 0.18, p.y - s * 0.38, p.x + sway * 1.3 + blade * s * 0.12, p.y - s * (0.74 + (blade === 0 ? 0.12 : 0)));
        mapContext.strokeStyle = "#4ac6a0";
        mapContext.lineWidth = Math.max(2, s * 0.075);
        mapContext.stroke();
      }
      break;
    }
    case "anemone":
      for (let arm = 0; arm < 7; arm += 1) {
        const angle = -Math.PI * 0.85 + arm * Math.PI * 0.24;
        const endX = p.x + Math.cos(angle) * s * 0.34;
        const endY = p.y - s * 0.12 + Math.sin(angle) * s * 0.44;
        stroke([[p.x, p.y - s * 0.12], [endX, endY]], arm % 2 ? "#f783c6" : "#ffbc6b", s * 0.045);
        bubble(endX, endY, s * 0.04, "#ffe4c1");
      }
      break;
    case "shells":
    case "giant-shell":
      mapContext.beginPath();
      mapContext.ellipse(p.x, p.y - s * 0.2, s * 0.4, s * 0.22, 0, Math.PI, Math.PI * 2);
      mapContext.lineTo(p.x + s * 0.4, p.y - s * 0.2);
      mapContext.lineTo(p.x - s * 0.4, p.y - s * 0.2);
      mapContext.closePath();
      mapContext.fillStyle = object.kind === "giant-shell" ? "#8c68a9" : "#d8b38f";
      mapContext.fill();
      for (let ridge = -2; ridge <= 2; ridge += 1) {
        stroke([[p.x, p.y - s * 0.2], [p.x + ridge * s * 0.14, p.y - s * 0.48]], "#f0d7b6", s * 0.022);
      }
      break;
    case "anchor":
      stroke([[p.x, p.y - s * 0.7], [p.x, p.y - s * 0.12], [p.x - s * 0.3, p.y - s * 0.3], [p.x - s * 0.38, p.y - s * 0.12], [p.x, p.y + s * 0.03], [p.x + s * 0.38, p.y - s * 0.12], [p.x + s * 0.3, p.y - s * 0.3]], "#9ba9a4", s * 0.075);
      stroke([[p.x - s * 0.25, p.y - s * 0.65], [p.x + s * 0.25, p.y - s * 0.65]], "#9ba9a4", s * 0.07);
      break;
    case "treasure":
      polygon([
        { x: p.x - s * 0.4, y: p.y - s * 0.08 },
        { x: p.x + s * 0.4, y: p.y - s * 0.08 },
        { x: p.x + s * 0.34, y: p.y - s * 0.4 },
        { x: p.x - s * 0.34, y: p.y - s * 0.4 },
      ], "#98683e", "#d9b560");
      polygon([
        { x: p.x - s * 0.34, y: p.y - s * 0.4 },
        { x: p.x + s * 0.34, y: p.y - s * 0.4 },
        { x: p.x + s * 0.28, y: p.y - s * 0.58 },
        { x: p.x - s * 0.28, y: p.y - s * 0.58 },
      ], "#c69048", "#f0d16e");
      bubble(p.x, p.y - s * 0.3, s * 0.055, "#ffe982");
      break;
    case "tentacle-ruin":
      stroke([[p.x - s * 0.4, p.y], [p.x - s * 0.38, p.y - s * 0.48], [p.x + s * 0.38, p.y - s * 0.48], [p.x + s * 0.4, p.y]], "#74638a", s * 0.09);
      stroke([[p.x - s * 0.3, p.y - s * 0.1], [p.x - s * 0.23, p.y - s * 0.4], [p.x - s * 0.1, p.y - s * 0.55]], "#a75ad4", s * 0.07);
      stroke([[p.x + s * 0.3, p.y - s * 0.1], [p.x + s * 0.23, p.y - s * 0.4], [p.x + s * 0.1, p.y - s * 0.55]], "#a75ad4", s * 0.07);
      break;
    case "shipwreck":
      polygon([
        { x: p.x - s * 0.55, y: p.y - s * 0.2 },
        { x: p.x + s * 0.5, y: p.y - s * 0.2 },
        { x: p.x + s * 0.32, y: p.y - s * 0.02 },
        { x: p.x - s * 0.4, y: p.y - s * 0.02 },
      ], "#514b48", "#a58b6d");
      stroke([[p.x - s * 0.28, p.y - s * 0.22], [p.x - s * 0.1, p.y - s * 0.62], [p.x + s * 0.08, p.y - s * 0.22]], "#9a866e", s * 0.045);
      stroke([[p.x + s * 0.08, p.y - s * 0.22], [p.x + s * 0.42, p.y - s * 0.47]], "#9a866e", s * 0.045);
      break;
    case "skeleton":
      bubble(p.x, p.y - s * 0.57, s * 0.12, "#d5d4c2");
      stroke([[p.x - s * 0.32, p.y - s * 0.42], [p.x + s * 0.3, p.y - s * 0.18]], "#d5d4c2", s * 0.055);
      for (let rib = 0; rib < 3; rib += 1) {
        stroke([[p.x - s * 0.06, p.y - s * (0.4 - rib * 0.07)], [p.x - s * 0.2, p.y - s * (0.3 - rib * 0.04)]], "#d5d4c2", s * 0.035);
      }
      break;
    case "broken-submarine":
      mapContext.beginPath();
      mapContext.ellipse(p.x, p.y - s * 0.27, s * 0.5, s * 0.22, -0.08, 0, Math.PI * 2);
      mapContext.fillStyle = "#435a60";
      mapContext.fill();
      mapContext.strokeStyle = "#91a9a7";
      mapContext.lineWidth = Math.max(2, s * 0.04);
      mapContext.stroke();
      bubble(p.x + s * 0.12, p.y - s * 0.27, s * 0.1, "#b8f4ff");
      stroke([[p.x - s * 0.18, p.y - s * 0.43], [p.x - s * 0.18, p.y - s * 0.63], [p.x + s * 0.08, p.y - s * 0.63]], "#8ba6a2", s * 0.045);
      break;
    case "coral-statue":
      polygon([
        { x: p.x - s * 0.32, y: p.y },
        { x: p.x + s * 0.32, y: p.y },
        { x: p.x + s * 0.23, y: p.y - s * 0.62 },
        { x: p.x - s * 0.23, y: p.y - s * 0.62 },
      ], "#536a68", "#9d8b79");
      bubble(p.x, p.y - s * 0.48, s * 0.13, "#80dfe0");
      break;
    case "ancient-ruins":
    case "abyss-ruin":
      polygon([
        { x: p.x - s * 0.45, y: p.y },
        { x: p.x + s * 0.45, y: p.y },
        { x: p.x + s * 0.45, y: p.y - s * 0.62 },
        { x: p.x - s * 0.45, y: p.y - s * 0.62 },
      ], object.kind === "abyss-ruin" ? "#172b3b" : "#526775", "#91a6a6");
      for (let rune = -1; rune <= 1; rune += 1) {
        stroke([[p.x + rune * s * 0.2, p.y - s * 0.12], [p.x + rune * s * 0.2, p.y - s * 0.46]], theme.accent, s * 0.035);
        bubble(p.x + rune * s * 0.2, p.y - s * 0.46, s * 0.04, theme.accent);
      }
      break;
  }
  mapContext.restore();
}

function drawMosswoodDecoration(object) {
  const p = projectWorld(object.x, 0, object.z);
  const s = p.scale;
  const line = (points, color, width = s * 0.045) => {
    mapContext.beginPath();
    mapContext.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(([x, y]) => mapContext.lineTo(x, y));
    mapContext.strokeStyle = color;
    mapContext.lineWidth = Math.max(1, width);
    mapContext.lineCap = "round";
    mapContext.stroke();
  };
  const dot = (x, y, radius, color) => {
    mapContext.beginPath();
    mapContext.arc(x, y, Math.max(1.5, radius), 0, Math.PI * 2);
    mapContext.fillStyle = color;
    mapContext.fill();
  };

  mapContext.save();
  switch (object.kind) {
    case "burnt-cart":
      polygon([
        { x: p.x - s * 0.48, y: p.y - s * 0.18 },
        { x: p.x + s * 0.43, y: p.y - s * 0.18 },
        { x: p.x + s * 0.35, y: p.y - s * 0.48 },
        { x: p.x - s * 0.35, y: p.y - s * 0.48 },
      ], "#50332a", "#241b19");
      line([[p.x - s * 0.5, p.y - s * 0.2], [p.x + s * 0.5, p.y - s * 0.2]], "#241b19");
      dot(p.x - s * 0.3, p.y - s * 0.1, s * 0.12, "#201a18");
      dot(p.x + s * 0.3, p.y - s * 0.1, s * 0.12, "#201a18");
      break;
    case "robot-scraps":
      polygon([
        { x: p.x - s * 0.42, y: p.y - s * 0.12 },
        { x: p.x - s * 0.12, y: p.y - s * 0.52 },
        { x: p.x + s * 0.05, y: p.y - s * 0.2 },
      ], "#58696a", "#263638");
      polygon([
        { x: p.x + s * 0.02, y: p.y - s * 0.12 },
        { x: p.x + s * 0.22, y: p.y - s * 0.44 },
        { x: p.x + s * 0.48, y: p.y - s * 0.16 },
      ], "#394b50", "#263638");
      dot(p.x, p.y - s * 0.27, s * 0.07, "#53e7ee");
      break;
    case "signal-post":
      line([[p.x, p.y], [p.x, p.y - s * 0.78]], "#454d49", s * 0.1);
      line([[p.x - s * 0.28, p.y - s * 0.65], [p.x + s * 0.28, p.y - s * 0.65]], "#69736c", s * 0.09);
      dot(p.x, p.y - s * 0.71, s * 0.09, "#53e7ee");
      line([[p.x + s * 0.1, p.y - s * 0.55], [p.x + s * 0.34, p.y - s * 0.38]], "#251d1a");
      break;
    case "broken-cage":
      line([[p.x - s * 0.4, p.y - s * 0.08], [p.x - s * 0.4, p.y - s * 0.65], [p.x + s * 0.4, p.y - s * 0.65]], "#686256");
      line([[p.x + s * 0.4, p.y - s * 0.65], [p.x + s * 0.4, p.y - s * 0.08]], "#686256");
      line([[p.x - s * 0.4, p.y - s * 0.48], [p.x + s * 0.4, p.y - s * 0.48]], "#81745e");
      line([[p.x - s * 0.15, p.y - s * 0.62], [p.x - s * 0.15, p.y - s * 0.08]], "#81745e");
      line([[p.x + s * 0.12, p.y - s * 0.62], [p.x + s * 0.12, p.y - s * 0.08]], "#81745e");
      break;
    case "toxic-barrels":
      for (const offset of [-0.2, 0.2]) {
        polygon([
          { x: p.x + s * (offset - 0.13), y: p.y - s * 0.08 },
          { x: p.x + s * (offset + 0.13), y: p.y - s * 0.08 },
          { x: p.x + s * (offset + 0.11), y: p.y - s * 0.48 },
          { x: p.x + s * (offset - 0.11), y: p.y - s * 0.48 },
        ], "#53613a", "#293326");
        line([[p.x + s * (offset - 0.11), p.y - s * 0.3], [p.x + s * (offset + 0.11), p.y - s * 0.3]], "#a3e34d");
      }
      break;
    case "experiment-rack":
      line([[p.x - s * 0.38, p.y], [p.x - s * 0.38, p.y - s * 0.65], [p.x + s * 0.38, p.y - s * 0.65], [p.x + s * 0.38, p.y]], "#514b3d", s * 0.07);
      line([[p.x - s * 0.38, p.y - s * 0.3], [p.x + s * 0.38, p.y - s * 0.3]], "#81745e");
      for (const offset of [-0.2, 0, 0.2]) {
        dot(p.x + s * offset, p.y - s * 0.4, s * 0.07, "#a3e34d");
        line([[p.x + s * offset, p.y - s * 0.4], [p.x + s * offset, p.y - s * 0.54]], "#a3e34d");
      }
      break;
    case "fallen-banner":
      line([[p.x - s * 0.32, p.y - s * 0.08], [p.x + s * 0.34, p.y - s * 0.52]], "#47332a", s * 0.07);
      polygon([
        { x: p.x - s * 0.2, y: p.y - s * 0.31 },
        { x: p.x + s * 0.25, y: p.y - s * 0.55 },
        { x: p.x + s * 0.1, y: p.y - s * 0.18 },
      ], "#772f25", "#3b211e");
      break;
    case "snake-statue":
      mapContext.beginPath();
      mapContext.arc(p.x - s * 0.05, p.y - s * 0.2, s * 0.2, 0, Math.PI * 1.8);
      mapContext.strokeStyle = "#716047";
      mapContext.lineWidth = Math.max(2, s * 0.1);
      mapContext.stroke();
      dot(p.x + s * 0.17, p.y - s * 0.49, s * 0.12, "#716047");
      dot(p.x + s * 0.21, p.y - s * 0.51, s * 0.025, "#91ed65");
      break;
    case "shrine-stone":
    case "rift-stone":
      polygon([
        { x: p.x - s * 0.3, y: p.y },
        { x: p.x - s * 0.24, y: p.y - s * 0.64 },
        { x: p.x + s * 0.05, y: p.y - s * 0.82 },
        { x: p.x + s * 0.28, y: p.y - s * 0.56 },
        { x: p.x + s * 0.3, y: p.y },
      ], "#4c3931", "#271d1b");
      line([[p.x - s * 0.12, p.y - s * 0.36], [p.x, p.y - s * 0.56], [p.x + s * 0.12, p.y - s * 0.36], [p.x, p.y - s * 0.22], [p.x - s * 0.12, p.y - s * 0.36]], object.kind === "shrine-stone" ? "#91ed65" : "#ff7042", s * 0.035);
      break;
    case "bones":
      for (const direction of [-1, 1]) {
        const x1 = p.x - s * 0.28;
        const x2 = p.x + s * 0.28;
        const y1 = p.y - s * 0.18;
        const y2 = p.y - s * 0.42;
        line([[x1, direction < 0 ? y1 : y2], [x2, direction < 0 ? y2 : y1]], "#c2b69a", s * 0.055);
      }
      break;
    case "scorpion-spikes":
      for (const [offset, height] of [[-0.3, 0.38], [0, 0.62], [0.3, 0.42]]) {
        polygon([
          { x: p.x + s * (offset - 0.13), y: p.y - s * 0.06 },
          { x: p.x + s * offset, y: p.y - s * height },
          { x: p.x + s * (offset + 0.13), y: p.y - s * 0.06 },
        ], "#594036", "#a04b35");
      }
      break;
  }
  mapContext.restore();
}

function drawBossGateDetails(object, spread, postHeight, palette) {
  const { x, z, number } = object;
  const center = projectWorld(x, postHeight - 0.12, z);
  const scale = center.scale;
  const point = (offset, height) => projectWorld(x + offset, height, z);
  mapContext.save();
  mapContext.strokeStyle = palette.accent;
  mapContext.fillStyle = palette.accent;
  mapContext.lineWidth = Math.max(2, scale * 0.045);

  if (number === 1) {
    mapContext.shadowColor = palette.accent;
    mapContext.shadowBlur = Math.min(12, scale * 0.2);
    for (const side of [-1, 1]) {
      const light = projectWorld(x + side * spread * 0.72, postHeight * 0.62, z);
      mapContext.beginPath();
      mapContext.arc(light.x, light.y, Math.max(2, scale * 0.07), 0, Math.PI * 2);
      mapContext.fill();
    }
    mapContext.beginPath();
    mapContext.arc(center.x, center.y, Math.max(3, scale * 0.13), 0, Math.PI * 2);
    mapContext.fill();
    mapContext.shadowBlur = 0;
  } else if (number === 2) {
    for (const offset of [-0.24, 0, 0.24]) {
      const top = projectWorld(x + offset, postHeight - 0.08, z);
      const bottom = projectWorld(x + offset, 0.48, z);
      mapContext.beginPath();
      mapContext.moveTo(top.x, top.y);
      mapContext.lineTo(bottom.x, bottom.y);
      mapContext.stroke();
      mapContext.beginPath();
      mapContext.arc(bottom.x, bottom.y, Math.max(2, scale * 0.045), 0, Math.PI * 2);
      mapContext.fill();
    }
  } else if (number === 3) {
    const left = projectWorld(x - spread, postHeight - 0.02, z);
    const right = projectWorld(x + spread, postHeight - 0.02, z);
    const crest = projectWorld(x, postHeight + 0.38, z);
    mapContext.beginPath();
    mapContext.moveTo(left.x, left.y);
    mapContext.quadraticCurveTo(crest.x - scale * 0.25, crest.y, crest.x, crest.y - scale * 0.08);
    mapContext.quadraticCurveTo(crest.x + scale * 0.25, crest.y, right.x, right.y);
    mapContext.stroke();
    mapContext.shadowColor = palette.accent;
    mapContext.shadowBlur = Math.min(12, scale * 0.2);
    for (const side of [-1, 1]) {
      const eye = projectWorld(x + side * 0.16, postHeight + 0.12, z);
      mapContext.beginPath();
      mapContext.arc(eye.x, eye.y, Math.max(2, scale * 0.045), 0, Math.PI * 2);
      mapContext.fill();
    }
    mapContext.shadowBlur = 0;
  } else if (number === 4) {
    for (const [offset, height] of [[-0.38, 0.3], [0, 0.48], [0.38, 0.3]]) {
      polygon([
        projectWorld(x + offset - 0.13, postHeight - 0.03, z),
        projectWorld(x + offset, postHeight + height, z),
        projectWorld(x + offset + 0.13, postHeight - 0.03, z),
      ], palette.accent, "#39251f");
    }
  }
  mapContext.lineCap = "round";
  if (number === 1) {
    for (const side of [-1, 1]) {
      polygon([point(side * 0.75, 0.35), point(side * 0.88, 0.5), point(side * 0.88, 1.05), point(side * 0.75, 0.95)], "#536366", "#253235");
      const light = point(side * 0.81, 0.76);
      mapContext.beginPath();
      mapContext.arc(light.x, light.y, Math.max(2, scale * 0.055), 0, Math.PI * 2);
      mapContext.fillStyle = palette.accent;
      mapContext.fill();
    }
    polygon([point(-0.2, postHeight + 0.04), point(-0.12, postHeight + 0.28), point(0.12, postHeight + 0.28), point(0.2, postHeight + 0.04)], "#536366", palette.accent);
  } else if (number === 2) {
    for (const side of [-1, 1]) {
      polygon([point(side * 0.8, 0.38), point(side * 0.62, 0.38), point(side * 0.66, 0.72), point(side * 0.76, 0.72)], "#344229", palette.accent);
      const liquid = point(side * 0.71, 0.49);
      mapContext.beginPath();
      mapContext.arc(liquid.x, liquid.y, Math.max(2, scale * 0.055), 0, Math.PI * 2);
      mapContext.fillStyle = palette.accent;
      mapContext.fill();
    }
    polygon([point(-0.17, postHeight + 0.04), point(-0.09, postHeight + 0.3), point(0.09, postHeight + 0.3), point(0.17, postHeight + 0.04)], "#354329", palette.accent);
  } else if (number === 3) {
    for (const side of [-1, 1]) {
      const outer = point(side * 0.8, 0.4);
      const crest = point(side * 0.72, postHeight + 0.4);
      const inner = point(side * 0.12, postHeight + 0.2);
      mapContext.beginPath();
      mapContext.moveTo(outer.x, outer.y);
      mapContext.quadraticCurveTo(crest.x, crest.y, inner.x, inner.y);
      mapContext.strokeStyle = "#89754b";
      mapContext.lineWidth = Math.max(3, scale * 0.09);
      mapContext.stroke();
      polygon([point(side * 0.36, postHeight), point(side * 0.23, postHeight), point(side * 0.3, postHeight - 0.22)], "#e2d5a5");
    }
  } else if (number === 4) {
    for (const side of [-1, 1]) {
      const base = point(side * 0.62, 0.55);
      const tip = point(side * 0.96, 1.05);
      const claw = point(side * 0.63, 1.28);
      mapContext.beginPath();
      mapContext.moveTo(base.x, base.y);
      mapContext.quadraticCurveTo(tip.x, tip.y, claw.x, claw.y);
      mapContext.strokeStyle = "#9c5637";
      mapContext.lineWidth = Math.max(4, scale * 0.12);
      mapContext.stroke();
      polygon([point(side * 0.63, 1.28), point(side * 0.48, 1.4), point(side * 0.55, 1.12)], palette.accent);
    }
  }
  mapContext.restore();
}

function drawAquaGateDetails(object, postHeight, palette) {
  const { x, z, number } = object;
  const scale = projectWorld(x, postHeight, z).scale;
  const point = (offset, height) => projectWorld(x + offset, height, z);
  mapContext.save();
  mapContext.strokeStyle = palette.accent;
  mapContext.fillStyle = palette.accent;
  mapContext.lineWidth = Math.max(2, scale * 0.045);
  mapContext.shadowColor = palette.accent;
  mapContext.shadowBlur = Math.min(15, scale * 0.2);

  if (number === 1) {
    for (const side of [-1, 1]) {
      const start = point(side * 0.58, 0.28);
      const middle = point(side * 0.38, 0.88);
      const tip = point(side * 0.06, 1.24);
      mapContext.beginPath();
      mapContext.moveTo(start.x, start.y);
      mapContext.quadraticCurveTo(middle.x, middle.y, tip.x, tip.y);
      mapContext.strokeStyle = side < 0 ? "#ff8a50" : "#ffd0a1";
      mapContext.lineWidth = Math.max(3, scale * 0.11);
      mapContext.stroke();
    }
    for (const offset of [-0.28, 0, 0.28]) {
      polygon([
        point(offset - 0.12, postHeight + 0.02),
        point(offset, postHeight + 0.34),
        point(offset + 0.12, postHeight + 0.02),
      ], offset === 0 ? "#ffd46a" : "#ff8b56");
    }
    for (const side of [-1, 1]) {
      const anemone = point(side * 0.54, 0.48);
      mapContext.beginPath();
      mapContext.arc(anemone.x, anemone.y, Math.max(3, scale * 0.09), 0, Math.PI * 2);
      mapContext.fillStyle = side < 0 ? "#ff8dbd" : "#ffbe67";
      mapContext.fill();
    }
  } else if (number === 2) {
    for (const side of [-1, 1]) {
      const lower = point(side * 0.58, 0.2);
      const top = point(side * 0.28, postHeight + 0.42);
      const crest = point(0, postHeight + 0.58);
      mapContext.beginPath();
      mapContext.moveTo(lower.x, lower.y);
      mapContext.bezierCurveTo(
        point(side * 0.65, 0.95).x, point(side * 0.65, 0.95).y,
        point(side * 0.08, postHeight + 0.85).x, point(side * 0.08, postHeight + 0.85).y,
        crest.x, crest.y,
      );
      mapContext.strokeStyle = side < 0 ? "#8f57c7" : "#d176ff";
      mapContext.lineWidth = Math.max(4, scale * 0.095);
      mapContext.stroke();
      mapContext.beginPath();
      mapContext.arc(top.x, top.y, Math.max(2, scale * 0.05), 0, Math.PI * 2);
      mapContext.fillStyle = "#e8a4ff";
      mapContext.fill();
    }
  } else if (number === 3) {
    const crown = point(0, postHeight + 0.2);
    mapContext.beginPath();
    mapContext.moveTo(point(-0.61, postHeight + 0.25).x, point(-0.61, postHeight + 0.25).y);
    mapContext.quadraticCurveTo(crown.x, crown.y - scale * 0.13, point(0.61, postHeight + 0.25).x, point(0.61, postHeight + 0.25).y);
    mapContext.strokeStyle = "#b9d1d6";
    mapContext.lineWidth = Math.max(4, scale * 0.1);
    mapContext.stroke();
    for (let tooth = -3; tooth <= 3; tooth += 1) {
      const top = point(tooth * 0.14, postHeight + 0.14);
      const bottom = point(tooth * 0.14, postHeight - 0.04);
      polygon([
        { x: top.x - scale * 0.025, y: top.y },
        { x: top.x + scale * 0.025, y: top.y },
        bottom,
      ], "#e8f4ec");
    }
    const eye = point(0, postHeight + 0.34);
    mapContext.beginPath();
    mapContext.arc(eye.x, eye.y, Math.max(2, scale * 0.055), 0, Math.PI * 2);
    mapContext.fillStyle = "#65dfff";
    mapContext.fill();
  } else if (number === 4) {
    const topLeft = point(-0.54, postHeight + 0.18);
    const topRight = point(0.54, postHeight + 0.18);
    mapContext.beginPath();
    mapContext.moveTo(topLeft.x, topLeft.y);
    mapContext.quadraticCurveTo(point(0, postHeight + 0.7).x, point(0, postHeight + 0.7).y, topRight.x, topRight.y);
    mapContext.strokeStyle = "#397ca0";
    mapContext.lineWidth = Math.max(4, scale * 0.13);
    mapContext.stroke();
    for (let rune = -2; rune <= 2; rune += 1) {
      const mark = point(rune * 0.18, postHeight + 0.26);
      mapContext.beginPath();
      mapContext.moveTo(mark.x - scale * 0.035, mark.y);
      mapContext.lineTo(mark.x, mark.y - scale * 0.06);
      mapContext.lineTo(mark.x + scale * 0.035, mark.y);
      mapContext.lineTo(mark.x, mark.y + scale * 0.06);
      mapContext.closePath();
      mapContext.fillStyle = "#62eaff";
      mapContext.fill();
    }
    mapContext.lineCap = "round";
    for (const side of [-1, 1]) {
      const start = point(side * 0.68, 0.08);
      const controlOne = point(side * 0.38, 0.36);
      const controlTwo = point(side * 0.82, 0.48);
      const turn = point(side * 0.56, 0.68);
      const controlThree = point(side * 0.32, 0.86);
      const controlFour = point(side * 0.7, 1.04);
      const end = point(side * 0.28, 1.18);
      mapContext.beginPath();
      mapContext.moveTo(start.x, start.y);
      mapContext.bezierCurveTo(
        controlOne.x, controlOne.y, controlTwo.x, controlTwo.y, turn.x, turn.y,
      );
      mapContext.bezierCurveTo(
        controlThree.x, controlThree.y, controlFour.x, controlFour.y, end.x, end.y,
      );
      mapContext.strokeStyle = "#09253b";
      mapContext.lineWidth = Math.max(5, scale * 0.14);
      mapContext.stroke();
      mapContext.strokeStyle = side < 0 ? "#32788e" : "#4aa1b0";
      mapContext.lineWidth = Math.max(3, scale * 0.075);
      mapContext.stroke();
      mapContext.fillStyle = "#8ff4ff";
      for (let sucker = 0; sucker < 4; sucker += 1) {
        const mark = point(side * (0.57 + (sucker % 2) * 0.06), 0.3 + sucker * 0.18);
        mapContext.beginPath();
        mapContext.arc(mark.x, mark.y, Math.max(1.5, scale * 0.035), 0, Math.PI * 2);
        mapContext.fill();
      }
    }
  }
  mapContext.restore();
}

function drawAquaStop(object) {
  const cleared = object.number <= state.worldEncounter;
  const active = object.number === state.worldEncounter + 1;
  const palette = aquaGatePalettes[object.number - 1];
  const base = projectWorld(object.x, 0, object.z);
  const spread = 0.62;
  const postHeight = 1.2;
  const width = 0.14;
  mapContext.save();
  mapContext.globalAlpha = cleared ? 0.42 : active ? 1 : 0.62;
  if (active) {
    mapContext.shadowColor = palette.accent;
    mapContext.shadowBlur = Math.max(12, Math.min(34, base.scale * 0.5));
  }
  for (const side of [-1, 1]) {
    polygon([
      projectWorld(object.x + side * spread - width / 2, 0, object.z),
      projectWorld(object.x + side * spread + width / 2, 0, object.z),
      projectWorld(object.x + side * spread + width / 2, postHeight, object.z),
      projectWorld(object.x + side * spread - width / 2, postHeight, object.z),
    ], cleared ? "#42545c" : palette.frame, "#152b38");
  }
  if (!cleared) {
    const left = projectWorld(object.x - spread, postHeight, object.z);
    const right = projectWorld(object.x + spread, postHeight, object.z);
    const crown = projectWorld(object.x, postHeight + 0.12, object.z);
    mapContext.beginPath();
    mapContext.moveTo(left.x, left.y);
    mapContext.quadraticCurveTo(crown.x, crown.y - base.scale * 0.06, right.x, right.y);
    mapContext.strokeStyle = palette.accent;
    mapContext.lineWidth = Math.max(3, base.scale * 0.08);
    mapContext.stroke();
  }
  mapContext.shadowBlur = 0;
  if (active) drawAquaGateDetails(object, postHeight, palette);
  mapContext.restore();

  mapContext.save();
  mapContext.globalAlpha = cleared ? 0.42 : active ? 1 : 0.62;
  mapContext.fillStyle = active ? palette.accent : "#c5e1e2";
  mapContext.font = `900 ${Math.max(8, base.scale * 0.2)}px Arial`;
  mapContext.textAlign = "center";
  mapContext.fillText(enemyNames[4 + object.number], base.x, base.y + base.scale * 0.18, base.scale * 2.4);
  mapContext.restore();
}

function drawRift(object, theme) {
  if (currentWorld().id === "aqua-land") {
    drawAquaRift(object, theme);
    return;
  }
  const base = projectWorld(object.x, 0, object.z);
  const isOpen = isWorldFinalBoss();
  const approach = isOpen
    ? Math.max(0, Math.min(1, (7 - (object.z - mapPosition.z)) / 7))
    : 0;
  const portalHeight = isOpen ? 6.2 : 2.8;
  const top = projectWorld(object.x, portalHeight, object.z);
  const width = base.scale * (isOpen ? 3.3 : 1.3);
  const height = base.scale * portalHeight;
  const centerY = (base.y + top.y) / 2;
  mapContext.save();
  mapContext.shadowColor = isOpen ? "#ff421c" : "#72847b";
  mapContext.shadowBlur = isOpen
    ? Math.max(16, Math.min(48, base.scale * (0.72 + approach * 0.7)))
    : 0;
  if (isOpen) {
    const haloRadius = width * 1.75;
    const halo = mapContext.createRadialGradient(
      base.x, centerY, width * 0.35,
      base.x, centerY, haloRadius,
    );
    halo.addColorStop(0, `rgba(255,70,20,${0.34 + approach * 0.24})`);
    halo.addColorStop(0.55, "rgba(176,28,12,.18)");
    halo.addColorStop(1, "rgba(255,60,18,0)");
    mapContext.fillStyle = halo;
    mapContext.beginPath();
    mapContext.ellipse(base.x, centerY, haloRadius, height * 0.72, 0, 0, Math.PI * 2);
    mapContext.fill();

    const interior = mapContext.createLinearGradient(base.x, centerY - height / 2, base.x, centerY + height / 2);
    interior.addColorStop(0, "rgba(35,8,12,.94)");
    interior.addColorStop(0.52, "rgba(155,24,16,.72)");
    interior.addColorStop(1, "rgba(255,94,25,.5)");
    mapContext.fillStyle = interior;
    mapContext.beginPath();
    mapContext.ellipse(base.x, centerY, width, height / 2, 0, 0, Math.PI * 2);
    mapContext.fill();
  }
  mapContext.beginPath();
  mapContext.ellipse(base.x, centerY, width, height / 2, 0, 0, Math.PI * 2);
  mapContext.strokeStyle = isOpen ? "#ff421c" : "#849288";
  mapContext.lineWidth = Math.max(3, base.scale * (isOpen ? 0.16 : 0.1));
  mapContext.stroke();
  mapContext.restore();

  const pillarWidth = base.scale * (isOpen ? 0.28 : 0.22);
  const pillarSpread = isOpen ? 1.12 : 0.88;
  const pillarHeight = isOpen ? portalHeight - 0.15 : 2.65;
  for (const side of [-1, 1]) {
    const foot = projectWorld(object.x + side * pillarSpread, 0, object.z);
    const cap = projectWorld(object.x + side * pillarSpread, pillarHeight, object.z);
    mapContext.fillStyle = isOpen ? theme.hill : "#6b8176";
    mapContext.fillRect(foot.x - pillarWidth / 2, cap.y, pillarWidth, foot.y - cap.y);
  }
  mapContext.fillStyle = isOpen ? "rgba(255,255,255,.92)" : "rgba(233,239,231,.72)";
  mapContext.font = `900 ${Math.max(8, base.scale * 0.28)}px Arial`;
  mapContext.textAlign = "center";
  if (isOpen) {
    mapContext.save();
    mapContext.strokeStyle = "#ffc15a";
    mapContext.lineWidth = Math.max(1.5, base.scale * 0.045);
    mapContext.shadowColor = "#ff501f";
    mapContext.shadowBlur = Math.min(10, base.scale * 0.18);
    const runeSize = Math.max(4, base.scale * 0.14);
    for (let index = 0; index < 8; index += 1) {
      const angle = -Math.PI / 2 + index * Math.PI / 4;
      const runeX = base.x + Math.cos(angle) * width * 1.08;
      const runeY = centerY + Math.sin(angle) * height * 0.56;
      mapContext.save();
      mapContext.translate(runeX, runeY);
      mapContext.rotate(angle + Math.PI / 2);
      mapContext.beginPath();
      mapContext.moveTo(0, -runeSize);
      mapContext.lineTo(runeSize * 0.65, 0);
      mapContext.lineTo(0, runeSize);
      mapContext.lineTo(-runeSize * 0.65, 0);
      mapContext.closePath();
      mapContext.stroke();
      mapContext.restore();
    }
    mapContext.restore();
  }
  mapContext.fillText(isOpen ? "KING DEVIL" : "SEALED RIFT", base.x, base.y + base.scale * 0.3);
}

function drawAquaRift(object, theme) {
  const base = projectWorld(object.x, 0, object.z);
  const isOpen = isWorldFinalBoss();
  const approach = isOpen ? Math.max(0, Math.min(1, (7 - (object.z - mapPosition.z)) / 7)) : 0;
  const portalHeight = isOpen ? 8.8 : 3.2;
  const top = projectWorld(object.x, portalHeight, object.z);
  const width = base.scale * (isOpen ? 5 : 1.5);
  const height = base.scale * portalHeight;
  const centerY = (base.y + top.y) / 2;
  mapContext.save();
  if (isOpen) {
    mapContext.shadowColor = "#287aff";
    mapContext.shadowBlur = Math.min(62, base.scale * (0.9 + approach * 0.9));
    const halo = mapContext.createRadialGradient(base.x, centerY, width * 0.18, base.x, centerY, width * 1.65);
    halo.addColorStop(0, `rgba(44,139,255,${0.38 + approach * 0.2})`);
    halo.addColorStop(0.55, "rgba(25,60,154,.25)");
    halo.addColorStop(1, "rgba(4,14,39,0)");
    mapContext.fillStyle = halo;
    mapContext.beginPath();
    mapContext.ellipse(base.x, centerY, width * 1.65, height * 0.74, 0, 0, Math.PI * 2);
    mapContext.fill();

    const interior = mapContext.createLinearGradient(base.x, centerY - height / 2, base.x, centerY + height / 2);
    interior.addColorStop(0, "rgba(4,13,35,.96)");
    interior.addColorStop(0.5, "rgba(16,54,112,.88)");
    interior.addColorStop(1, "rgba(33,138,220,.72)");
    mapContext.fillStyle = interior;
    mapContext.beginPath();
    mapContext.ellipse(base.x, centerY, width, height / 2, 0, 0, Math.PI * 2);
    mapContext.fill();

    for (let ring = 0; ring < 3; ring += 1) {
      mapContext.beginPath();
      mapContext.ellipse(base.x, centerY, width * (1.05 + ring * 0.1), height * (0.54 + ring * 0.07), 0, 0, Math.PI * 2);
      mapContext.strokeStyle = `rgba(84,206,255,${0.72 - ring * 0.16})`;
      mapContext.lineWidth = Math.max(2, base.scale * (0.055 - ring * 0.01));
      mapContext.stroke();
    }
    for (let rune = 0; rune < 12; rune += 1) {
      const angle = -Math.PI / 2 + rune * Math.PI / 6;
      const runeX = base.x + Math.cos(angle) * width * 1.08;
      const runeY = centerY + Math.sin(angle) * height * 0.56;
      const runeSize = Math.max(4, base.scale * 0.13);
      mapContext.save();
      mapContext.translate(runeX, runeY);
      mapContext.rotate(angle + Math.PI / 2);
      mapContext.strokeStyle = "#a9f3ff";
      mapContext.lineWidth = Math.max(1.5, base.scale * 0.035);
      mapContext.beginPath();
      mapContext.moveTo(0, -runeSize);
      mapContext.lineTo(runeSize * 0.65, 0);
      mapContext.lineTo(0, runeSize);
      mapContext.lineTo(-runeSize * 0.65, 0);
      mapContext.closePath();
      mapContext.stroke();
      mapContext.restore();
    }
  }

  mapContext.beginPath();
  mapContext.ellipse(base.x, centerY, width, height / 2, 0, 0, Math.PI * 2);
  mapContext.strokeStyle = isOpen ? "#65dfff" : "#587b91";
  mapContext.lineWidth = Math.max(3, base.scale * (isOpen ? 0.19 : 0.1));
  mapContext.stroke();
  mapContext.restore();

  const pillarWidth = base.scale * 0.32;
  const spread = isOpen ? 1.48 : 0.9;
  for (const side of [-1, 1]) {
    const foot = projectWorld(object.x + side * spread, 0, object.z);
    const cap = projectWorld(object.x + side * spread, portalHeight - 0.12, object.z);
    mapContext.fillStyle = isOpen ? "#173b5b" : "#45667a";
    mapContext.fillRect(foot.x - pillarWidth / 2, cap.y, pillarWidth, foot.y - cap.y);
  }
  mapContext.fillStyle = "#d9f7ff";
  mapContext.font = `900 ${Math.max(8, base.scale * 0.28)}px Arial`;
  mapContext.textAlign = "center";
  mapContext.fillText(isOpen ? "MOSASAURUS" : "SEALED ABYSS", base.x, base.y + base.scale * 0.3);
}

function drawObjectiveBeacon(object, theme) {
  const base = projectWorld(object.x, 0, object.z);
  const targetHeight = object.type === "rift" ? 4.2 : 1.15;
  const target = projectWorld(object.x, targetHeight, object.z);
  const beamHeight = Math.min(104, Math.max(48, mapHeight * 0.22));
  const beamTop = Math.max(10, target.y - beamHeight);
  const visibleHeight = target.y - beamTop;
  if (visibleHeight <= 0) return;
  const aqua = currentWorld().id === "aqua-land";
  const beamColors = aqua
    ? ["rgba(68,190,255,0)", "rgba(90,208,255,.2)", "rgba(207,249,255,.88)"]
    : ["rgba(255,130,67,0)", "rgba(255,160,100,.2)", "rgba(255,235,190,.82)"];

  const beamWidth = Math.max(4, Math.min(12, base.scale * 0.12));
  const beam = mapContext.createLinearGradient(base.x, beamTop, base.x, target.y);
  beam.addColorStop(0, beamColors[0]);
  beam.addColorStop(0.55, beamColors[1]);
  beam.addColorStop(1, beamColors[2]);

  mapContext.save();
  mapContext.shadowColor = theme.accent;
  mapContext.shadowBlur = 10;
  mapContext.fillStyle = beam;
  mapContext.fillRect(base.x - beamWidth / 2, beamTop, beamWidth, visibleHeight);

  const glowRadius = Math.max(14, Math.min(36, base.scale * 0.35));
  const glow = mapContext.createRadialGradient(base.x, base.y, 0, base.x, base.y, glowRadius);
  glow.addColorStop(0, aqua ? "rgba(89,200,255,.32)" : "rgba(255,155,90,.28)");
  glow.addColorStop(1, aqua ? "rgba(45,122,255,0)" : "rgba(255,130,67,0)");
  mapContext.fillStyle = glow;
  mapContext.beginPath();
  mapContext.ellipse(base.x, base.y, glowRadius, glowRadius * 0.28, 0, 0, Math.PI * 2);
  mapContext.fill();
  mapContext.restore();
}

function drawStop(object) {
  if (currentWorld().id === "aqua-land") {
    drawAquaStop(object);
    return;
  }
  const cleared = object.number < state.floor;
  const active = object.number === state.floor;
  const palette = bossGatePalettes[object.number - 1];
  const base = projectWorld(object.x, 0, object.z);
  const spread = 0.62;
  const postWidth = 0.14;
  const postHeight = 1.15;
  const color = cleared ? "#778578" : active ? palette.accent : "#8a9b91";
  const postFill = cleared ? "#62766a" : active ? palette.frame : "#71847a";

  mapContext.save();
  mapContext.globalAlpha = cleared ? 0.42 : 1;
  if (active) {
    mapContext.shadowColor = palette.accent;
    mapContext.shadowBlur = Math.max(12, Math.min(36, base.scale * 0.55));
  }
  for (const side of [-1, 1]) {
    const x = object.x + spread * side;
    if (cleared) {
      const snapY = side < 0 ? 0.43 : 0.32;
      const snapX = x + side * 0.13;
      polygon([
        projectWorld(x - postWidth / 2, 0, object.z),
        projectWorld(x + postWidth / 2, 0, object.z),
        projectWorld(x + postWidth / 2, snapY, object.z),
        projectWorld(x - postWidth / 2, snapY, object.z),
      ], postFill, "rgba(35, 54, 43, .48)");
      polygon([
        projectWorld(x - postWidth / 2, snapY, object.z),
        projectWorld(x + postWidth / 2, snapY, object.z),
        projectWorld(snapX + postWidth / 2, postHeight * 0.76, object.z),
        projectWorld(snapX - postWidth / 2, postHeight * 0.76, object.z),
      ], "#849184", "rgba(35, 54, 43, .58)");
      mapContext.beginPath();
      mapContext.moveTo(projectWorld(x - postWidth / 2, snapY, object.z).x, projectWorld(x - postWidth / 2, snapY, object.z).y);
      mapContext.lineTo(projectWorld(x + postWidth / 2, snapY, object.z).x, projectWorld(x + postWidth / 2, snapY, object.z).y);
      mapContext.strokeStyle = "#d1bb84";
      mapContext.lineWidth = Math.max(1, base.scale * 0.035);
      mapContext.stroke();

      const debrisX = x + side * 0.16;
      polygon([
        projectWorld(debrisX - 0.25, 0.035, object.z - 0.18),
        projectWorld(debrisX + 0.23, 0.035, object.z + 0.2),
        projectWorld(debrisX + 0.16, 0.1, object.z + 0.23),
        projectWorld(debrisX - 0.28, 0.1, object.z - 0.15),
      ], "#887653", "rgba(35, 54, 43, .45)");
    } else {
      polygon([
        projectWorld(x - postWidth / 2, 0, object.z),
        projectWorld(x + postWidth / 2, 0, object.z),
        projectWorld(x + postWidth / 2, postHeight, object.z),
        projectWorld(x - postWidth / 2, postHeight, object.z),
      ], postFill, "rgba(35, 54, 43, .42)");
      polygon([
        projectWorld(x - postWidth / 2, postHeight, object.z),
        projectWorld(x + postWidth / 2, postHeight, object.z),
        projectWorld(x + postWidth / 2, postHeight - 0.12, object.z),
        projectWorld(x - postWidth / 2, postHeight - 0.12, object.z),
      ], color);
    }
  }
  if (!cleared) {
    polygon([
      projectWorld(object.x - spread, postHeight, object.z),
      projectWorld(object.x + spread, postHeight, object.z),
      projectWorld(object.x + spread, postHeight - 0.15, object.z),
      projectWorld(object.x - spread, postHeight - 0.15, object.z),
    ], active ? "#b1a67b" : "#89918b", "rgba(35, 54, 43, .4)");
  } else {
    const brokenBeam = [
      { x: object.x - spread, z: object.z + 0.22, angle: -0.18 },
      { x: object.x + spread, z: object.z - 0.08, angle: 0.12 },
    ];
    brokenBeam.forEach((beam) => {
      polygon([
        projectWorld(beam.x - 0.05, 0.05, beam.z - 0.08),
        projectWorld(beam.x + 0.05, 0.05, beam.z + 0.08),
        projectWorld(beam.x + 0.05 + beam.angle, 0.14, beam.z + 0.08),
        projectWorld(beam.x - 0.05 + beam.angle, 0.14, beam.z - 0.08),
      ], "#927d57", "rgba(35, 54, 43, .42)");
    });
  }
  if (active) drawBossGateDetails(object, spread, postHeight, palette);
  mapContext.restore();

  mapContext.save();
  mapContext.globalAlpha = cleared ? 0.42 : 1;
  mapContext.fillStyle = color;
  mapContext.font = `900 ${Math.max(8, base.scale * 0.2)}px Arial`;
  mapContext.textAlign = "center";
  const label = cleared ? "CLEARED" : enemyNames[object.number - 1];
  mapContext.fillText(label, base.x, base.y + base.scale * 0.18, base.scale * 2.4);
  mapContext.restore();
}

function drawCreature() {
  const ground = projectWorld(mapPosition.x, 0, mapPosition.z);
  const size = ground.scale * 0.85;
  const bob = walkTime ? Math.sin(walkTime * 12) * size * 0.035 : 0;
  const idleTime = !walkTime && !reducedMotion.matches ? performance.now() / 1000 : 0;
  const idleBob = idleTime ? Math.sin(idleTime * characterIdleSpeeds[state.character]) * size * 0.012 : 0;
  const width = size * 0.72;
  const cx = ground.x;
  const footY = ground.y - bob + idleBob;

  mapContext.beginPath();
  mapContext.ellipse(cx, ground.y + size * 0.03, width * 0.75, size * 0.12, 0, 0, Math.PI * 2);
  mapContext.fillStyle = "rgba(10, 25, 30, .34)";
  mapContext.fill();

  if (state.character !== "gecko") {
    drawSelectedCreature(cx, footY, size, idleTime);
    return;
  }

  mapContext.save();
  mapContext.translate(cx, footY);
  mapContext.scale(mapFacing.x < 0 ? -size : size, size);
  mapContext.lineJoin = "round";
  mapContext.lineCap = "round";

  mapContext.strokeStyle = "#287b45";
  mapContext.lineWidth = 0.2;
  const tailSway = idleTime ? Math.sin(idleTime * 2.8) * 0.1 : 0;
  mapContext.beginPath();
  mapContext.moveTo(-0.24, -0.43);
  mapContext.bezierCurveTo(-0.72, -0.38, -1.02, -0.19 + tailSway, -0.88, 0.02 + tailSway);
  mapContext.bezierCurveTo(-0.8, 0.19 + tailSway, -0.58, 0.12 + tailSway, -0.65, -0.01 + tailSway);
  mapContext.stroke();

  mapContext.strokeStyle = "#348e4b";
  mapContext.lineWidth = 0.17;
  mapContext.beginPath();
  mapContext.moveTo(-0.25, -0.68);
  mapContext.lineTo(-0.54, -0.38);
  mapContext.moveTo(0.25, -0.68);
  mapContext.lineTo(0.55, -0.39);
  mapContext.moveTo(-0.24, -0.33);
  mapContext.lineTo(-0.42, -0.08);
  mapContext.moveTo(0.24, -0.33);
  mapContext.lineTo(0.43, -0.08);
  mapContext.stroke();

  mapContext.fillStyle = "#43aa57";
  mapContext.beginPath();
  mapContext.ellipse(0, -0.67, 0.4, 0.58, 0, 0, Math.PI * 2);
  mapContext.fill();
  mapContext.strokeStyle = "#216b42";
  mapContext.lineWidth = 0.035;
  mapContext.stroke();
  mapContext.fillStyle = "#a9df7e";
  mapContext.beginPath();
  mapContext.ellipse(0.02, -0.62, 0.24, 0.43, 0, 0, Math.PI * 2);
  mapContext.fill();

  mapContext.fillStyle = "#a8e27a";
  mapContext.beginPath();
  for (const spot of [[-0.2, -0.96], [0.18, -0.88], [-0.28, -0.59], [0.29, -0.5], [-0.2, -0.31], [0.16, -0.27]]) {
    mapContext.beginPath();
    mapContext.arc(spot[0], spot[1], 0.045, 0, Math.PI * 2);
    mapContext.fill();
  }

  mapContext.fillStyle = "#43aa57";
  mapContext.beginPath();
  mapContext.ellipse(0, -1.35, 0.49, 0.34, 0, 0, Math.PI * 2);
  mapContext.fill();
  mapContext.stroke();
  mapContext.fillStyle = "#74ca67";
  mapContext.beginPath();
  mapContext.ellipse(0, -1.19, 0.34, 0.17, 0, 0, Math.PI * 2);
  mapContext.fill();

  const facingSide = Math.abs(mapFacing.x) > Math.abs(mapFacing.z);
  const facingAway = !facingSide && mapFacing.z > 0;
  if (!facingAway) {
    mapContext.fillStyle = "#278447";
    mapContext.beginPath();
    mapContext.ellipse(facingSide ? 0.29 : -0.29, -1.53, 0.2, 0.22, 0, 0, Math.PI * 2);
    if (!facingSide) mapContext.ellipse(0.29, -1.53, 0.2, 0.22, 0, 0, Math.PI * 2);
    mapContext.fill();
    mapContext.fillStyle = "#fff0a0";
    mapContext.beginPath();
    mapContext.ellipse(facingSide ? 0.29 : -0.29, -1.54, 0.12, 0.15, 0, 0, Math.PI * 2);
    if (!facingSide) mapContext.ellipse(0.29, -1.54, 0.12, 0.15, 0, 0, Math.PI * 2);
    mapContext.fill();
    mapContext.fillStyle = "#18271d";
    mapContext.beginPath();
    mapContext.ellipse(facingSide ? 0.29 : -0.29, -1.54, 0.045, 0.11, 0, 0, Math.PI * 2);
    if (!facingSide) mapContext.ellipse(0.29, -1.54, 0.045, 0.11, 0, 0, Math.PI * 2);
    mapContext.fill();
    mapContext.fillStyle = "#fffbe1";
    mapContext.beginPath();
    mapContext.arc(facingSide ? 0.26 : -0.32, -1.59, 0.035, 0, Math.PI * 2);
    if (!facingSide) {
      mapContext.moveTo(0.295, -1.59);
      mapContext.arc(0.26, -1.59, 0.035, 0, Math.PI * 2);
    }
    mapContext.fill();

    mapContext.strokeStyle = "#287b45";
    mapContext.lineWidth = 0.035;
    mapContext.beginPath();
    mapContext.arc(facingSide ? 0.1 : 0, -1.14, 0.18, 0.15, Math.PI - 0.15);
    mapContext.stroke();
  } else {
    mapContext.fillStyle = "#278447";
    mapContext.beginPath();
    mapContext.ellipse(0, -1.53, 0.11, 0.09, 0, 0, Math.PI * 2);
    mapContext.fill();
  }

  mapContext.beginPath();
  mapContext.fillStyle = "#a9df7e";
  for (const foot of [[-0.61, -0.35], [0.62, -0.36], [-0.47, -0.02], [0.48, -0.02]]) {
    mapContext.beginPath();
    mapContext.ellipse(foot[0], foot[1], 0.15, 0.09, 0, 0, Math.PI * 2);
    mapContext.fill();
    for (const toe of [-0.07, 0, 0.07]) {
      mapContext.beginPath();
      mapContext.arc(foot[0] + toe, foot[1], 0.035, 0, Math.PI * 2);
      mapContext.fill();
    }
  }

  mapContext.restore();
}

function drawSelectedCreature(x, footY, size, idleTime) {
  const palettes = {
    giraffe: { fur: "#eab84d", shade: "#a96d2b", light: "#ffe59a", detail: "#8e5627" },
    tiger: { fur: "#ed8127", shade: "#a9401e", light: "#fff0d0", detail: "#39251e" },
    wolf: { fur: "#87999e", shade: "#4c5d66", light: "#e7e9df", detail: "#263943" },
    bear: { fur: "#8a5b3b", shade: "#533824", light: "#d8b287", detail: "#30231f" },
  };
  const colors = palettes[state.character];
  if (!colors) return;

  mapContext.save();
  mapContext.translate(x, footY);
  mapContext.scale(mapFacing.x < 0 ? -size : size, size);
  if (idleTime) {
    mapContext.rotate(Math.sin(idleTime * 1.5) * characterIdleSway[state.character]);
  }
  mapContext.lineJoin = "round";
  mapContext.lineCap = "round";

  const ellipse = (cx, cy, rx, ry, color, outline = false) => {
    mapContext.beginPath();
    mapContext.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    mapContext.fillStyle = color;
    mapContext.fill();
    if (outline) {
      mapContext.strokeStyle = colors.shade;
      mapContext.lineWidth = 0.035;
      mapContext.stroke();
    }
  };

  mapContext.strokeStyle = colors.shade;
  if (state.character === "bear") {
    ellipse(-0.39, -0.58, 0.13, 0.13, colors.shade);
  } else {
    const tailSway = idleTime ? Math.sin(idleTime * (state.character === "wolf" ? 1.8 : 2.4)) * 0.1 : 0;
    mapContext.lineWidth = state.character === "wolf" ? 0.22 : 0.14;
    mapContext.beginPath();
    mapContext.moveTo(-0.2, -0.55);
    mapContext.quadraticCurveTo(-0.73, -0.72 + tailSway, -0.66, -0.25 + tailSway);
    mapContext.stroke();
    if (state.character === "wolf") ellipse(-0.66, -0.25 + tailSway, 0.1, 0.13, colors.light);
    if (state.character === "giraffe") ellipse(-0.66, -0.25 + tailSway, 0.07, 0.1, colors.detail);
  }

  ellipse(-0.22, -0.24, 0.16, 0.3, colors.shade);
  ellipse(0.22, -0.24, 0.16, 0.3, colors.shade);
  ellipse(-0.22, -0.25, 0.1, 0.25, colors.fur);
  ellipse(0.22, -0.25, 0.1, 0.25, colors.fur);
  ellipse(-0.23, -0.04, state.character === "bear" ? 0.2 : 0.15, 0.09, colors.shade);
  ellipse(0.23, -0.04, state.character === "bear" ? 0.2 : 0.15, 0.09, colors.shade);
  ellipse(-0.23, -0.06, 0.1, 0.04, colors.light);
  ellipse(0.23, -0.06, 0.1, 0.04, colors.light);
  ellipse(-0.3, -0.62, 0.17, 0.33, colors.shade);
  ellipse(0.3, -0.62, 0.17, 0.33, colors.shade);
  ellipse(-0.3, -0.64, 0.11, 0.28, colors.fur);
  ellipse(0.3, -0.64, 0.11, 0.28, colors.fur);
  const bodyWidth = state.character === "bear" ? 0.46 : state.character === "giraffe" ? 0.34 : 0.39;
  ellipse(0, -0.76, bodyWidth, 0.56, colors.fur, true);
  ellipse(0.02, -0.68, 0.2, 0.34, colors.light);
  ellipse(-bodyWidth * 0.55, -0.96, 0.055, 0.13, colors.light);

  if (state.character === "giraffe") {
    mapContext.fillStyle = colors.fur;
    mapContext.fillRect(-0.14, -1.55, 0.28, 0.65);
    ellipse(-0.13, -1.48, 0.075, 0.09, colors.detail);
    ellipse(0.12, -1.29, 0.065, 0.08, colors.detail);
    ellipse(-0.12, -0.92, 0.07, 0.09, colors.detail);
    ellipse(-0.31, -1.68, 0.13, 0.08, colors.shade);
    ellipse(0.31, -1.68, 0.13, 0.08, colors.shade);
    ellipse(-0.31, -1.68, 0.075, 0.04, colors.light);
    ellipse(0.31, -1.68, 0.075, 0.04, colors.light);
    ellipse(0, -1.55, 0.34, 0.32, colors.fur, true);
    mapContext.strokeStyle = colors.detail;
    mapContext.lineWidth = 0.07;
    for (const hornX of [-0.16, 0.16]) {
      mapContext.beginPath();
      mapContext.moveTo(hornX, -1.82);
      mapContext.lineTo(hornX, -1.98);
      mapContext.stroke();
      ellipse(hornX, -1.99, 0.07, 0.06, colors.detail);
    }
  } else {
    if (state.character === "wolf") {
      mapContext.fillStyle = colors.shade;
      mapContext.beginPath();
      mapContext.moveTo(-0.34, -1.38);
      mapContext.lineTo(-0.28, -2.12);
      mapContext.lineTo(-0.04, -1.5);
      mapContext.closePath();
      mapContext.fill();
      mapContext.beginPath();
      mapContext.moveTo(0.34, -1.38);
      mapContext.lineTo(0.28, -2.12);
      mapContext.lineTo(0.04, -1.5);
      mapContext.closePath();
      mapContext.fill();
      mapContext.fillStyle = colors.light;
      mapContext.beginPath();
      mapContext.moveTo(-0.27, -1.5);
      mapContext.lineTo(-0.25, -1.98);
      mapContext.lineTo(-0.12, -1.53);
      mapContext.closePath();
      mapContext.fill();
      mapContext.beginPath();
      mapContext.moveTo(0.27, -1.5);
      mapContext.lineTo(0.25, -1.98);
      mapContext.lineTo(0.12, -1.53);
      mapContext.closePath();
      mapContext.fill();
    } else {
      ellipse(-0.31, -1.76, 0.16, 0.18, colors.shade);
      ellipse(0.31, -1.76, 0.16, 0.18, colors.shade);
      ellipse(-0.31, -1.76, 0.09, 0.11, colors.light);
      ellipse(0.31, -1.76, 0.09, 0.11, colors.light);
    }
    ellipse(0, -1.48, state.character === "bear" ? 0.46 : 0.43, 0.35, colors.fur, true);
  }

  if (state.character === "tiger") {
    mapContext.strokeStyle = colors.detail;
    mapContext.lineWidth = 0.08;
    for (const stripeX of [-0.28, -0.14, 0.14, 0.28]) {
      mapContext.beginPath();
      mapContext.moveTo(stripeX, -0.98);
      mapContext.lineTo(stripeX * 0.8, -0.75);
      mapContext.stroke();
    }
    mapContext.beginPath();
    mapContext.moveTo(-0.33, -1.68);
    mapContext.lineTo(-0.2, -1.56);
    mapContext.moveTo(0.33, -1.68);
    mapContext.lineTo(0.2, -1.56);
    mapContext.stroke();
    for (const side of [-1, 1]) {
      mapContext.beginPath();
      mapContext.moveTo(side * 0.35, -0.95);
      mapContext.lineTo(side * 0.2, -0.88);
      mapContext.lineTo(side * 0.34, -0.82);
      mapContext.moveTo(side * 0.35, -0.65);
      mapContext.lineTo(side * 0.22, -0.58);
      mapContext.stroke();
    }
  } else if (state.character === "giraffe") {
    ellipse(-0.24, -0.75, 0.07, 0.1, colors.detail);
    ellipse(0.25, -0.91, 0.07, 0.1, colors.detail);
    ellipse(0.24, -0.57, 0.06, 0.08, colors.detail);
  } else if (state.character === "wolf") {
    mapContext.fillStyle = colors.light;
    mapContext.beginPath();
    mapContext.moveTo(-0.24, -0.99);
    mapContext.lineTo(0, -0.81);
    mapContext.lineTo(0.24, -0.99);
    mapContext.lineTo(0.17, -0.7);
    mapContext.lineTo(0, -0.55);
    mapContext.lineTo(-0.17, -0.7);
    mapContext.closePath();
    mapContext.fill();
    for (const side of [-1, 1]) {
      mapContext.beginPath();
      mapContext.moveTo(side * 0.32, -1.52);
      mapContext.lineTo(side * 0.52, -1.44);
      mapContext.lineTo(side * 0.32, -1.29);
      mapContext.closePath();
      mapContext.fill();
    }
  } else if (state.character === "bear") {
    ellipse(-0.31, -0.58, 0.08, 0.09, colors.light);
    ellipse(0.31, -0.58, 0.08, 0.09, colors.light);
  }

  const facingSide = Math.abs(mapFacing.x) > Math.abs(mapFacing.z);
  const facingAway = !facingSide && mapFacing.z > 0;
  if (facingAway) {
    ellipse(0, -1.53, 0.12, 0.09, colors.shade);
  } else {
    ellipse(facingSide ? 0.17 : -0.17, -1.53, 0.045, 0.06, "#17231e");
    if (!facingSide) ellipse(0.17, -1.53, 0.045, 0.06, "#17231e");
    ellipse(facingSide ? 0.15 : -0.19, -1.55, 0.016, 0.02, "#fffbea");
    if (!facingSide) ellipse(0.15, -1.55, 0.016, 0.02, "#fffbea");
    ellipse(facingSide ? 0.16 : 0, -1.39, state.character === "wolf" ? 0.2 : 0.13, 0.1, colors.light);
    ellipse(facingSide ? 0.19 : 0, -1.43, 0.045, 0.035, colors.detail);
    if (state.character === "giraffe") {
      ellipse(facingSide ? 0.13 : -0.07, -1.38, 0.018, 0.02, colors.detail);
      if (!facingSide) ellipse(0.07, -1.38, 0.018, 0.02, colors.detail);
    }
    if (state.character === "wolf" || state.character === "tiger") {
      mapContext.strokeStyle = colors.detail;
      mapContext.lineWidth = 0.035;
      mapContext.beginPath();
      mapContext.moveTo(facingSide ? 0.11 : -0.25, -1.64);
      mapContext.lineTo(facingSide ? 0.23 : -0.1, -1.61);
      if (!facingSide) {
        mapContext.moveTo(0.25, -1.64);
        mapContext.lineTo(0.1, -1.61);
      }
      mapContext.stroke();
    }
    mapContext.strokeStyle = colors.shade;
    mapContext.lineWidth = 0.025;
    mapContext.beginPath();
    mapContext.moveTo(facingSide ? 0.19 : 0, -1.39);
    mapContext.lineTo(facingSide ? 0.19 : 0, -1.33);
    mapContext.moveTo(facingSide ? 0.19 : 0, -1.33);
    mapContext.quadraticCurveTo(facingSide ? 0.27 : -0.08, -1.28, facingSide ? 0.32 : -0.13, -1.32);
    if (!facingSide) {
      mapContext.moveTo(0, -1.33);
      mapContext.quadraticCurveTo(0.08, -1.28, 0.13, -1.32);
    }
    mapContext.stroke();
  }

  mapContext.restore();
}

function objectiveOpacity(object) {
  if (object.type === "stop") {
    if (object.number <= state.worldEncounter + 1) return 1;
  } else if (object.type === "rift") {
    if (isWorldFinalBoss()) return 1;
  } else {
    return 1;
  }

  const distance = object.z - mapPosition.z;
  if (distance <= 0) return 0;

  const isNextGate = object.type === "stop" && object.number === state.worldEncounter + 2;
  const fadeStart = isNextGate ? 7 : 4;
  const fadeEnd = isNextGate ? 18 : 20;
  const maxOpacity = isNextGate ? 0.58 : object.type === "rift" ? 0.18 : 0.34;
  const progress = Math.max(0, Math.min(1, (distance - fadeStart) / (fadeEnd - fadeStart)));
  const smoothFade = progress * progress * (3 - 2 * progress);
  return maxOpacity * (1 - smoothFade);
}

function updateRiftApproach() {
  const riftDistance = currentWorld().portalZ - mapPosition.z;
  const approaching = state.exploring
    && isWorldFinalBoss()
    && riftDistance >= 0
    && riftDistance <= 7;
  els.mapView.classList.toggle("rift-approach", approaching);
  els.riftWarning.setAttribute("aria-hidden", String(!approaching));
}

function drawBurntForestSilhouettes() {
  mapContext.save();
  mapContext.fillStyle = "rgba(32, 22, 22, .62)";
  burntForestSilhouettes.forEach(([xRatio, baseRatio, widthRatio, heightRatio]) => {
    const x = mapWidth * xRatio;
    const baseY = mapHeight * baseRatio;
    const width = mapWidth * widthRatio;
    const height = mapHeight * heightRatio;

    mapContext.beginPath();
    mapContext.moveTo(x - width * 0.07, baseY);
    mapContext.lineTo(x - width * 0.07, baseY - height * 0.35);
    mapContext.lineTo(x - width * 0.35, baseY - height * 0.3);
    mapContext.lineTo(x - width * 0.17, baseY - height * 0.53);
    mapContext.lineTo(x - width * 0.4, baseY - height * 0.68);
    mapContext.lineTo(x - width * 0.13, baseY - height * 0.66);
    mapContext.lineTo(x, baseY - height);
    mapContext.lineTo(x + width * 0.12, baseY - height * 0.64);
    mapContext.lineTo(x + width * 0.39, baseY - height * 0.72);
    mapContext.lineTo(x + width * 0.17, baseY - height * 0.48);
    mapContext.lineTo(x + width * 0.38, baseY - height * 0.32);
    mapContext.lineTo(x + width * 0.08, baseY - height * 0.38);
    mapContext.lineTo(x + width * 0.08, baseY);
    mapContext.closePath();
    mapContext.fill();
  });
  mapContext.restore();
}

function drawDistantFireGlow() {
  const horizonY = mapHeight * 0.46;
  mapContext.save();
  mapContext.beginPath();
  mapContext.rect(0, 0, mapWidth, horizonY);
  mapContext.clip();

  distantFireGlowPockets.forEach(([xRatio, radiusRatio, strength]) => {
    const x = mapWidth * xRatio;
    const radius = Math.min(mapWidth * radiusRatio, mapHeight * 0.18);
    const glow = mapContext.createRadialGradient(x, horizonY, 0, x, horizonY, radius);
    glow.addColorStop(0, "rgba(255,72,24,.24)");
    glow.addColorStop(0.52, "rgba(255,72,24,.12)");
    glow.addColorStop(1, "rgba(216,42,18,0)");
    mapContext.globalAlpha = strength;
    mapContext.fillStyle = glow;
    mapContext.fillRect(x - radius, horizonY - radius, radius * 2, radius);
  });
  mapContext.restore();
}

function drawAquaMap() {
  const theme = aquaRegionThemes[state.worldEncounter];
  const sky = mapContext.createLinearGradient(0, 0, 0, mapHeight);
  sky.addColorStop(0, theme.sky);
  sky.addColorStop(0.38, theme.hill);
  sky.addColorStop(1, theme.ground);
  mapContext.fillStyle = sky;
  mapContext.fillRect(0, 0, mapWidth, mapHeight);

  mapContext.save();
  mapContext.globalAlpha = 0.4;
  mapContext.fillStyle = theme.hill;
  mapContext.beginPath();
  mapContext.moveTo(0, mapHeight * 0.4);
  mapContext.quadraticCurveTo(mapWidth * 0.22, mapHeight * 0.28, mapWidth * 0.48, mapHeight * 0.39);
  mapContext.quadraticCurveTo(mapWidth * 0.76, mapHeight * 0.27, mapWidth, mapHeight * 0.37);
  mapContext.lineTo(mapWidth, mapHeight * 0.55);
  mapContext.lineTo(0, mapHeight * 0.55);
  mapContext.closePath();
  mapContext.fill();
  mapContext.restore();

  drawAquaGround(theme);
  drawAquaAtmosphere(theme);
  const objects = [
    ...floorObjects(),
    ...aquaMapDecorations,
  ]
    .filter((object) => object.z >= mapPosition.z - 7)
    .sort((a, b) => b.z - a.z);
  objects.forEach((object) => {
    if (object.type === "stop" || object.type === "rift") {
      mapContext.save();
      mapContext.globalAlpha = objectiveOpacity(object);
      if (object.type === "stop") drawAquaStop(object);
      else drawAquaRift(object, theme);
      mapContext.restore();
      return;
    }
    if (object.type === "decoration") {
      drawAquaDecoration(object, theme);
      return;
    }
  });
  const objective = isGateEncounter()
    ? { type: "stop", x: 0, z: currentWorld().stopPositions[state.worldEncounter], number: state.worldEncounter + 1 }
    : { type: "rift", x: 0, z: currentWorld().portalZ };
  drawObjectiveBeacon(objective, theme);
  drawCreature();
}

function drawMosswoodMap() {
  const theme = mosswoodRegionThemes[state.worldEncounter];
  const sky = mapContext.createLinearGradient(0, 0, 0, mapHeight);
  sky.addColorStop(0, theme.sky);
  sky.addColorStop(0.45, "#c2a58b");
  sky.addColorStop(1, theme.ground);
  mapContext.fillStyle = sky;
  mapContext.fillRect(0, 0, mapWidth, mapHeight);

  mapContext.fillStyle = theme.hill;
  mapContext.beginPath();
  mapContext.moveTo(0, mapHeight * 0.36);
  mapContext.quadraticCurveTo(mapWidth * 0.22, mapHeight * 0.25, mapWidth * 0.44, mapHeight * 0.35);
  mapContext.quadraticCurveTo(mapWidth * 0.72, mapHeight * 0.22, mapWidth, mapHeight * 0.33);
  mapContext.lineTo(mapWidth, mapHeight * 0.51);
  mapContext.lineTo(0, mapHeight * 0.51);
  mapContext.closePath();
  mapContext.fill();

  drawGround(theme);
  drawDistantFireGlow();
  drawBurntForestSilhouettes();
  mapContext.save();
  mapContext.fillStyle = "rgba(255, 164, 83, .4)";
  for (let ember = 0; ember < 18; ember += 1) {
    const x = mapWidth * ((ember * 0.379) % 1);
    const y = mapHeight * (0.12 + ((ember * 0.217) % 0.31));
    mapContext.fillRect(x, y, Math.max(1, mapWidth * 0.0015), Math.max(1, mapWidth * 0.0015));
  }
  mapContext.restore();
  const objects = [...floorObjects(), ...mosswoodDecorations.map((object) => ({ ...object, type: "decoration" }))]
    .filter((object) => object.z >= mapPosition.z - 7)
    .sort((a, b) => b.z - a.z);
  objects.forEach((object) => {
    mapContext.save();
    mapContext.globalAlpha = objectiveOpacity(object);
    if (object.type === "stop") drawStop(object);
    else if (object.type === "rift") drawRift(object, theme);
    else if (object.type === "decoration") drawMosswoodDecoration(object);
    else if (object.type === "tree") drawTree(object, theme);
    else if (object.type === "rock") drawRock(object, theme);
    else if (object.type === "crate") drawCrate(object);
    mapContext.restore();
  });
  const objective = isGateEncounter()
    ? { type: "stop", x: 0, z: currentWorld().stopPositions[state.worldEncounter], number: state.worldEncounter + 1 }
    : { type: "rift", x: 0, z: currentWorld().portalZ };
  drawObjectiveBeacon(objective, theme);
  drawCreature();
}

function drawMap() {
  updateRiftApproach();
  if (!state.exploring || !mapContext || !mapWidth || !mapHeight) return;
  if (currentWorld().id === "aqua-land") drawAquaMap();
  else drawMosswoodMap();
}

function positionBattleActors() {
  const width = els.arena.clientWidth;
  const height = els.arena.clientHeight;
  if (!width || !height) return;
  const playerMaxX = Math.max(0, width - els.player.offsetWidth);
  const enemyMaxX = Math.max(0, width - els.enemy.offsetWidth);
  const maxY = Math.max(0, height - els.player.offsetHeight);
  els.player.style.left = `${battlePosition.player.x * playerMaxX}px`;
  els.player.style.top = `${battlePosition.player.y * maxY}px`;
  els.enemy.style.left = `${battlePosition.enemy.x * enemyMaxX}px`;
  els.enemy.style.top = `${battlePosition.enemy.y * maxY}px`;
}

function resetBattlefield() {
  battlePosition.player.x = 0.16;
  battlePosition.player.y = 0.56;
  const style = currentBossStyle();
  battlePosition.enemy.x = style === "deadly-cobra" ? 0.88
    : style === "kraken" ? 0.66
      : style === "mosasaurus" ? 0.48
        : 0.76;
  battlePosition.enemy.y = style === "mosasaurus" ? 0.46 : 0.5;
  positionBattleActors();
}

function updateBattlefieldMovement(elapsed) {
  if (state.exploring || state.gameOver || state.introActive || !elapsed) return;

  let moveX = fightInput.x;
  let moveY = fightInput.y;
  if (pressedKeys.has("ArrowLeft") || pressedKeys.has("a")) moveX -= 1;
  if (pressedKeys.has("ArrowRight") || pressedKeys.has("d")) moveX += 1;
  if (pressedKeys.has("ArrowUp") || pressedKeys.has("w")) moveY -= 1;
  if (pressedKeys.has("ArrowDown") || pressedKeys.has("s")) moveY += 1;
  const magnitude = Math.hypot(moveX, moveY);
  if (!magnitude) return;

  const width = els.arena.clientWidth;
  const height = els.arena.clientHeight;
  const playerMaxX = Math.max(0, width - els.player.offsetWidth);
  const maxY = Math.max(0, height - els.player.offsetHeight);
  const nextX = Math.max(0, Math.min(1, battlePosition.player.x + moveX / magnitude * 220 * elapsed / Math.max(1, playerMaxX)));
  const nextY = Math.max(0.12, Math.min(0.88, battlePosition.player.y + moveY / magnitude * 190 * elapsed / Math.max(1, maxY)));
  battlePosition.player.x = nextX;
  battlePosition.player.y = nextY;
  positionBattleActors();
}

function updateMapMovement(timestamp) {
  const elapsed = lastMapFrame ? Math.min((timestamp - lastMapFrame) / 1000, 0.05) : 0;
  lastMapFrame = timestamp;
  if (state.exploring && !state.gameOver && !state.transitionActive && !state.introActive) {
    let moveX = mapInput.x;
    let moveZ = -mapInput.y;
    if (pressedKeys.has("ArrowLeft") || pressedKeys.has("a")) moveX -= 1;
    if (pressedKeys.has("ArrowRight") || pressedKeys.has("d")) moveX += 1;
    if (pressedKeys.has("ArrowUp") || pressedKeys.has("w")) moveZ += 1;
    if (pressedKeys.has("ArrowDown") || pressedKeys.has("s")) moveZ -= 1;

    const magnitude = Math.hypot(moveX, moveZ);
    if (magnitude > 0) {
      moveX /= Math.max(1, magnitude);
      moveZ /= Math.max(1, magnitude);
      mapFacing.x = moveX;
      mapFacing.z = moveZ;
      const step = 4.2 * elapsed;
      const nextX = Math.max(-2.8, Math.min(2.8, mapPosition.x + moveX * step));
      const nextZ = Math.max(0.7, Math.min(22.5, mapPosition.z + moveZ * step));
      const objects = floorObjects();
      const hitBurningTree = objects.some((object) => object.type === "tree"
        && Math.hypot(nextX - object.x, nextZ - object.z) < 0.62);
      if (hitBurningTree) {
        burnCharacter();
      }
      const collision = objects.some((object) => {
        if (object.type === "rift" || object.type === "stop") return false;
        const radius = object.type === "tree" ? 0.62 : 0.48;
        return Math.hypot(nextX - object.x, nextZ - object.z) < radius;
      });
      if (!hitBurningTree && !collision) {
        mapPosition.x = nextX;
        mapPosition.z = nextZ;
      }
      walkTime += elapsed;
      const nextStop = isGateEncounter()
        ? currentWorld().stopPositions[state.worldEncounter]
        : currentWorld().portalZ;
      if (!state.gameOver && mapPosition.z >= nextStop - 0.45 && Math.abs(mapPosition.x) < 1.45) {
        beginFloorFight();
      }
    } else {
      walkTime = 0;
    }
  }
  updateBattlefieldMovement(elapsed);
  drawMap();
  requestAnimationFrame(updateMapMovement);
}

function updateJoystick(event, joystick, thumb, input) {
  const bounds = joystick.getBoundingClientRect();
  const radius = bounds.width * 0.34;
  const dx = event.clientX - (bounds.left + bounds.width / 2);
  const dy = event.clientY - (bounds.top + bounds.height / 2);
  const distance = Math.hypot(dx, dy);
  const scale = distance > radius ? radius / distance : 1;
  const x = dx * scale;
  const y = dy * scale;
  input.x = x / radius;
  input.y = y / radius;
  thumb.style.transform = `translate(${x}px, ${y}px)`;
}

function animate(element, className, duration = 300) {
  const sessionId = combatSession;
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
  setTimeout(() => {
    if (sessionId === combatSession) element.classList.remove(className);
  }, duration);
}

function showImpact(element, kind) {
  const burst = document.createElement("span");
  burst.className = `combat-impact ${kind}`;
  for (let spark = 0; spark < 6; spark += 1) {
    const piece = document.createElement("span");
    piece.className = "impact-spark";
    piece.style.setProperty("--spark-angle", `${spark * 60}deg`);
    burst.appendChild(piece);
  }
  element.appendChild(burst);
  setTimeout(() => burst.remove(), 520);
}

function clearAquaticEffects() {
  els.arena.querySelectorAll(
    ".bubble-telegraph, .aqua-bubble-zone, .ink-patch, .shark-charge-line, .mosasaurus-charge-line, .kraken-slam-mark, .mosasaurus-sweep-mark",
  ).forEach((effect) => effect.remove());
  els.arena.classList.remove("ink-clouded");
  els.enemy.classList.remove("shark-charging");
  els.enemy.style.left = "";
  els.enemy.style.top = "";
}

function flashArena(kind) {
  const sessionId = combatSession;
  const flashes = [
    "impact-damage",
    "impact-critical",
    "impact-guard",
    "impact-lightning",
    "impact-poison",
    "impact-bite",
    "impact-victory",
  ];
  els.arena.classList.remove(...flashes);
  void els.arena.offsetWidth;
  els.arena.classList.add(kind);
  setTimeout(() => {
    if (sessionId === combatSession) els.arena.classList.remove(kind);
  }, kind === "impact-victory" ? 560 : 280);
}

function shakeArena(intensity) {
  const classes = ["arena-shake-light", "arena-shake-medium", "arena-shake-heavy"];
  const className = `arena-shake-${intensity}`;
  const durations = { light: 180, medium: 280, heavy: 420 };
  els.arena.classList.remove(...classes);
  void els.arena.offsetWidth;
  els.arena.classList.add(className);
  setTimeout(() => els.arena.classList.remove(className), durations[intensity]);
}

function showPoisonBreak(x, y, sessionId = combatSession) {
  const cloudDurationSeconds = state.scientistPhaseTwo ? 6 : 4;
  const burst = document.createElement("div");
  burst.className = "poison-break";
  burst.setAttribute("aria-hidden", "true");
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;

  const cloud = document.createElement("span");
  cloud.className = "poison-cloud";
  cloud.style.animationDuration = `${cloudDurationSeconds}s`;
  burst.appendChild(cloud);
  for (let shard = 0; shard < 5; shard += 1) {
    const piece = document.createElement("span");
    piece.className = "poison-glass-shard";
    piece.style.setProperty("--shard-angle", `${shard * 72}deg`);
    burst.appendChild(piece);
  }

  els.arena.appendChild(burst);
  let ticks = 0;
  const poisonTick = () => {
    if (!isActiveCombatSession(sessionId)) {
      burst.remove();
      return;
    }

    const arenaRect = els.arena.getBoundingClientRect();
    const playerRect = els.player.getBoundingClientRect();
    const playerCenterX = playerRect.left + playerRect.width / 2 - arenaRect.left;
    const playerCenterY = playerRect.top + playerRect.height / 2 - arenaRect.top;
    const dx = (playerCenterX - x) / 66;
    const dy = (playerCenterY - y) / 56;

    if (dx * dx + dy * dy <= 1) {
      state.playerHp = Math.max(0, state.playerHp - 5);
      animate(els.player, "poison-hit", 340);
      showImpact(els.player, "poison");
      flashArena("impact-poison");
      showFloatingText("POISON", "#b9f66b");
      updateUI();
      if (state.playerHp <= 0) {
        endFight(false);
        burst.remove();
        return;
      }
    }

    ticks += 1;
    if (ticks >= cloudDurationSeconds) burst.remove();
    else setTimeout(poisonTick, 1000);
  };
  setTimeout(poisonTick, 1000);
}

function throwPoisonBottle(onBreak, sessionId = combatSession) {
  const arenaRect = els.arena.getBoundingClientRect();
  const enemyRect = els.enemy.getBoundingClientRect();
  const playerRect = els.player.getBoundingClientRect();
  const start = {
    x: enemyRect.left + enemyRect.width * 0.22 - arenaRect.left,
    y: enemyRect.top + enemyRect.height * 0.4 - arenaRect.top,
  };
  const end = {
    x: playerRect.left + playerRect.width / 2 - arenaRect.left,
    y: playerRect.top + playerRect.height / 2 - arenaRect.top,
  };
  const bottle = document.createElement("span");
  bottle.className = "poison-bottle";
  bottle.setAttribute("aria-hidden", "true");
  bottle.style.left = `${start.x}px`;
  bottle.style.top = `${start.y}px`;
  bottle.style.setProperty("--flight-x", `${end.x - start.x}px`);
  bottle.style.setProperty("--flight-y", `${end.y - start.y}px`);
  els.arena.appendChild(bottle);
  requestAnimationFrame(() => {
    if (isActiveCombatSession(sessionId)) bottle.classList.add("flying");
  });

  setTimeout(() => {
    bottle.remove();
    if (!isActiveCombatSession(sessionId)) return;
    showPoisonBreak(end.x, end.y, sessionId);
    onBreak();
  }, 460);
}

function lightningPoints(start, end, segments = 12) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy);
  if (!length) return [start, end];
  const normalX = -dy / length;
  const normalY = dx / length;
  const jitter = Math.min(34, length * 0.12);
  const points = [start];

  for (let segment = 1; segment < segments; segment += 1) {
    const progress = segment / segments;
    const offset = (Math.random() - 0.5) * jitter * Math.sin(progress * Math.PI);
    points.push({
      x: start.x + dx * progress + normalX * offset,
      y: start.y + dy * progress + normalY * offset,
    });
  }
  points.push(end);
  return points;
}

function strikeLightning() {
  const arenaRect = els.arena.getBoundingClientRect();
  const playerRect = els.player.getBoundingClientRect();
  const enemyRect = els.enemy.getBoundingClientRect();
  if (!arenaRect.width || !arenaRect.height) return;

  const playerCenter = playerRect.left + playerRect.width / 2;
  const enemyCenter = enemyRect.left + enemyRect.width / 2;
  const direction = enemyCenter >= playerCenter ? 1 : -1;
  const start = {
    x: playerRect.left + playerRect.width * (direction > 0 ? 0.8 : 0.2) - arenaRect.left,
    y: playerRect.top + playerRect.height * 0.42 - arenaRect.top,
  };
  const end = {
    x: enemyRect.left + enemyRect.width * (direction > 0 ? 0.28 : 0.72) - arenaRect.left,
    y: enemyRect.top + enemyRect.height * 0.4 - arenaRect.top,
  };
  const mainPoints = lightningPoints(start, end);
  const branchStart = mainPoints[Math.floor(mainPoints.length * 0.58)];
  const branchEnd = {
    x: enemyRect.left + enemyRect.width * (direction > 0 ? 0.58 : 0.42) - arenaRect.left,
    y: enemyRect.top + enemyRect.height * 0.57 - arenaRect.top,
  };
  const branchPoints = lightningPoints(branchStart, branchEnd, 6);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "lightning-overlay");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", `0 0 ${arenaRect.width} ${arenaRect.height}`);
  svg.setAttribute("preserveAspectRatio", "none");

  const addBolt = (points) => {
    const pathData = points.map((point, index) =>
      `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
    for (const className of ["lightning-glow", "lightning-bolt"]) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("class", className);
      path.setAttribute("d", pathData);
      svg.appendChild(path);
    }
  };
  addBolt(mainPoints);
  addBolt(branchPoints);
  els.arena.appendChild(svg);
  setTimeout(() => svg.remove(), 420);
}

function showFloatingText(text, color = "#fff") {
  els.floatingText.textContent = text;
  els.floatingText.style.color = color;
  els.floatingText.classList.remove("show");
  void els.floatingText.offsetWidth;
  els.floatingText.classList.add("show");
}

function setControlsDisabled(disabled) {
  els.attack.disabled = disabled;
  els.block.disabled = disabled;
  els.ability.disabled = disabled || state.abilityCooldown > 0;
}

function isActiveCombatSession(sessionId) {
  return sessionId === combatSession && !state.exploring && !state.gameOver;
}

function resetScientistPhase() {
  state.scientistPhaseTwo = false;
  state.mosasaurusPhaseTwo = false;
  els.enemy.classList.remove("scientist-phase-two");
  els.enemy.classList.remove("mosasaurus-phase-two");
  els.scientistPhaseAlert.classList.remove("visible");
  els.scientistPhaseAlert.setAttribute("aria-hidden", "true");
  els.bossPhaseAlert.classList.remove("visible");
  els.bossPhaseAlert.setAttribute("aria-hidden", "true");
}

function triggerScientistPhaseTwo(sessionId) {
  if (
    !isActiveCombatSession(sessionId)
    || enemyStyles[state.floor - 1] !== "mad-scientist"
    || state.scientistPhaseTwo
    || state.enemyHp <= 0
    || state.enemyHp >= state.enemyMaxHp / 2
  ) return;

  state.scientistPhaseTwo = true;
  els.enemy.classList.add("scientist-phase-two");
  els.scientistPhaseAlert.classList.add("visible");
  els.scientistPhaseAlert.setAttribute("aria-hidden", "false");
  setTimeout(() => {
    if (sessionId !== combatSession) return;
    els.scientistPhaseAlert.classList.remove("visible");
    els.scientistPhaseAlert.setAttribute("aria-hidden", "true");
  }, 1400);
}

function triggerMosasaurusPhaseTwo(sessionId) {
  if (
    !isActiveCombatSession(sessionId)
    || currentBossStyle() !== "mosasaurus"
    || state.mosasaurusPhaseTwo
    || state.enemyHp <= 0
    || state.enemyHp >= state.enemyMaxHp / 2
  ) return;

  state.mosasaurusPhaseTwo = true;
  els.enemy.classList.add("mosasaurus-phase-two");
  els.bossPhaseAlert.textContent = "ABYSSAL PHASE II";
  els.bossPhaseAlert.classList.add("visible");
  els.bossPhaseAlert.setAttribute("aria-hidden", "false");
  setTimeout(() => {
    if (sessionId !== combatSession) return;
    els.bossPhaseAlert.classList.remove("visible");
    els.bossPhaseAlert.setAttribute("aria-hidden", "true");
  }, 1600);
}

function resolveEnemyAttack(poisoned = false, bitten = false, damageMultiplier = 1, floatingTextOverride = "") {
  const enemyDamage = Math.max(4, Math.ceil(6 + state.enemyLevel * 1.5 - state.defense));
  const scaledDamage = Math.ceil(enemyDamage * damageMultiplier);
  const damage = state.blocking ? Math.ceil(scaledDamage * 0.25) : scaledDamage;
  state.playerHp = Math.max(0, state.playerHp - damage);
  animate(els.player, poisoned ? "poison-hit" : "hit", 340);
  if (!bitten) animate(els.enemy, "attack");
  showImpact(els.player, state.blocking ? "guard" : poisoned ? "poison" : bitten ? "bite" : "damage");
  flashArena(state.blocking ? "impact-guard" : poisoned ? "impact-poison" : bitten ? "impact-bite" : "impact-damage");
  showFloatingText(
    floatingTextOverride || (state.blocking ? `BLOCK ${damage}` : bitten ? `BITE ${damage}` : `-${damage}`),
    floatingTextOverride ? "#ff684f" : state.blocking ? "#ffd873" : poisoned ? "#b9f66b" : bitten ? "#ffc04a" : "#ff4d67",
  );
  state.blocking = false;
  updateUI();

  if (state.playerHp <= 0) {
    endFight(false);
    return;
  }

  state.busy = bitten;
  setControlsDisabled(bitten);
}

function showMissileExplosion(x, y) {
  const explosion = document.createElement("span");
  explosion.className = "missile-explosion";
  explosion.setAttribute("aria-hidden", "true");
  explosion.style.left = `${x}px`;
  explosion.style.top = `${y}px`;
  els.arena.appendChild(explosion);
  setTimeout(() => explosion.remove(), 650);
}

function rushCobra(onBite, sessionId = combatSession) {
  const startLeft = els.enemy.offsetLeft;
  const startTop = els.enemy.offsetTop;
  const targetLeft = els.player.offsetLeft + (els.player.offsetWidth - els.enemy.offsetWidth) / 2;
  const targetTop = els.player.offsetTop + (els.player.offsetHeight - els.enemy.offsetHeight) / 2;
  els.enemy.parentElement.classList.add("cobra-lunging");
  els.enemy.classList.add("cobra-rushing");

  requestAnimationFrame(() => {
    if (!isActiveCombatSession(sessionId)) return;
    els.enemy.style.left = `${targetLeft}px`;
    els.enemy.style.top = `${targetTop}px`;
  });
  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) return;
    animate(els.enemy, "cobra-bite", 360);
    setTimeout(() => {
      if (isActiveCombatSession(sessionId)) onBite();
    }, 150);
  }, 300);
  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) return;
    els.enemy.style.left = `${startLeft}px`;
    els.enemy.style.top = `${startTop}px`;
  }, 680);
  setTimeout(() => {
    if (sessionId !== combatSession) return;
    els.enemy.classList.remove("cobra-rushing");
    els.enemy.parentElement.classList.remove("cobra-lunging");
    positionBattleActors();
    if (!state.gameOver && !state.exploring) {
      state.busy = false;
      setControlsDisabled(false);
    }
  }, 980);
}

function missileBarrage(sessionId = combatSession) {
  const arenaRect = els.arena.getBoundingClientRect();
  const playerRect = els.player.getBoundingClientRect();
  const target = {
    x: playerRect.left + playerRect.width / 2 - arenaRect.left,
    y: playerRect.top + playerRect.height / 2 - arenaRect.top,
  };
  const radius = 60;
  const warning = document.createElement("span");
  warning.className = "missile-warning";
  warning.setAttribute("aria-hidden", "true");
  warning.style.left = `${target.x}px`;
  warning.style.top = `${target.y}px`;
  warning.style.width = `${radius * 2}px`;
  warning.style.height = `${radius * 2}px`;
  els.arena.appendChild(warning);
  animate(els.enemy, "attack");

  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      warning.remove();
      return;
    }
    const currentArenaRect = els.arena.getBoundingClientRect();
    const currentPlayerRect = els.player.getBoundingClientRect();
    const playerCenterX = currentPlayerRect.left + currentPlayerRect.width / 2 - currentArenaRect.left;
    const playerCenterY = currentPlayerRect.top + currentPlayerRect.height / 2 - currentArenaRect.top;
    const directHit = Math.hypot(playerCenterX - target.x, playerCenterY - target.y) <= radius;
    warning.remove();
    showMissileExplosion(target.x, target.y);

    if (directHit) {
      resolveEnemyAttack(false, false, 1.5, "DIRECT HIT");
    } else {
      showFloatingText("MISSED", "#ffc857");
      state.blocking = false;
      state.busy = false;
      setControlsDisabled(false);
    }
  }, 1000);
}

function playerArenaPoint() {
  const arenaRect = els.arena.getBoundingClientRect();
  const playerRect = els.player.getBoundingClientRect();
  return {
    x: playerRect.left + playerRect.width / 2 - arenaRect.left,
    y: playerRect.top + playerRect.height / 2 - arenaRect.top,
  };
}

function addArenaMarker(className, x, y, width, height = width) {
  const marker = document.createElement("span");
  marker.className = className;
  marker.setAttribute("aria-hidden", "true");
  marker.style.left = `${x}px`;
  marker.style.top = `${y}px`;
  marker.style.width = `${width}px`;
  marker.style.height = `${height}px`;
  els.arena.appendChild(marker);
  return marker;
}

function finishEnemyResponse(sessionId, message = "DODGED") {
  if (!isActiveCombatSession(sessionId)) return;
  state.blocking = false;
  state.busy = false;
  setControlsDisabled(false);
  if (message) showFloatingText(message, "#a9f3ff");
}

function playerInsideAnyTarget(targets) {
  const player = playerArenaPoint();
  return targets.some((target) => Math.hypot(player.x - target.x, player.y - target.y) <= target.radius);
}

function clownKingBubbleBurst(sessionId) {
  const arenaRect = els.arena.getBoundingClientRect();
  const player = playerArenaPoint();
  const radius = Math.max(38, Math.min(56, arenaRect.width * 0.14));
  const targets = [
    { x: player.x, y: player.y, radius },
    { x: player.x - radius * 1.65, y: player.y + radius * 0.9, radius },
    { x: player.x + radius * 1.65, y: player.y - radius * 0.9, radius },
  ].map((target) => ({
    ...target,
    x: Math.max(radius, Math.min(arenaRect.width - radius, target.x)),
    y: Math.max(radius, Math.min(arenaRect.height - radius, target.y)),
  }));
  const burstId = `bubble-${++aquaBurstId}`;
  const markers = targets.map((target) => {
    const marker = addArenaMarker("bubble-telegraph", target.x, target.y, target.radius * 2);
    marker.dataset.burstId = burstId;
    return marker;
  });

  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      markers.forEach((marker) => marker.remove());
      return;
    }
    markers.forEach((marker) => marker.classList.replace("bubble-telegraph", "aqua-bubble-zone"));
    let responseResolved = false;
    const resolveResponse = (hit) => {
      if (responseResolved) return;
      responseResolved = true;
      clearInterval(monitorId);
      clearTimeout(expiryId);
      markers.forEach((marker) => marker.remove());
      if (hit) resolveEnemyAttack(false, false, 1, "BUBBLE BURST");
      else finishEnemyResponse(sessionId, "BUBBLE BURST DODGED");
    };
    const monitorId = setInterval(() => {
      if (!isActiveCombatSession(sessionId)) {
        responseResolved = true;
        clearInterval(monitorId);
        clearTimeout(expiryId);
        markers.forEach((marker) => marker.remove());
        return;
      }
      if (playerInsideAnyTarget(targets)) resolveResponse(true);
    }, 70);
    const expiryId = setTimeout(() => resolveResponse(false), 1700);
  }, 720);
}

function squidInkCloud(sessionId) {
  const arenaRect = els.arena.getBoundingClientRect();
  const player = playerArenaPoint();
  const x = Math.max(90, Math.min(arenaRect.width - 90, player.x));
  const y = Math.max(70, Math.min(arenaRect.height - 70, player.y));
  const patch = addArenaMarker("ink-patch", x, y, 190, 132);
  patch.classList.add("warning");
  animate(els.enemy, "throw-poison", 460);
  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      patch.remove();
      return;
    }
    const currentPlayer = playerArenaPoint();
    const hit = ((currentPlayer.x - x) / 95) ** 2 + ((currentPlayer.y - y) / 66) ** 2 <= 1;
    patch.classList.remove("warning");
    patch.classList.add("active");
    els.arena.classList.add("ink-clouded");
    if (hit) resolveEnemyAttack(false, false, 1, "INK CLOUD");
    else finishEnemyResponse(sessionId, "INK CLOUD DODGED");
    setTimeout(() => {
      patch.remove();
      if (sessionId === combatSession) els.arena.classList.remove("ink-clouded");
    }, 2600);
  }, 620);
}

function sharkCharge(sessionId, mosasaurus = false) {
  const arenaRect = els.arena.getBoundingClientRect();
  const enemyRect = els.enemy.getBoundingClientRect();
  const enemyHeight = enemyRect.height;
  const laneHeight = mosasaurus ? Math.max(76, enemyHeight * 0.58) : Math.max(54, enemyHeight * 0.36);
  const laneY = mosasaurus ? arenaRect.height * 0.55 : enemyRect.top - arenaRect.top + enemyHeight / 2;
  const indicator = addArenaMarker(
    mosasaurus ? "mosasaurus-charge-line" : "shark-charge-line",
    arenaRect.width / 2,
    laneY,
    arenaRect.width,
    laneHeight,
  );
  animate(els.enemy, "attack", 420);

  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      indicator.remove();
      return;
    }
    els.enemy.classList.add("shark-charging");
    els.enemy.style.left = `${-els.enemy.offsetWidth}px`;
    setTimeout(() => {
      if (!isActiveCombatSession(sessionId)) {
        indicator.remove();
        return;
      }
      const player = playerArenaPoint();
      const hit = Math.abs(player.y - laneY) <= laneHeight / 2 + els.player.offsetHeight * 0.24;
      indicator.remove();
      els.enemy.classList.remove("shark-charging");
      positionBattleActors();
      if (hit) resolveEnemyAttack(false, false, 1, mosasaurus ? "ABYSSAL CHARGE" : "CHARGE HIT");
      else finishEnemyResponse(sessionId, "DODGED");
    }, mosasaurus ? 360 : 290);
  }, mosasaurus ? 820 : 680);
}

function krakenTentacleSlam(sessionId) {
  const arenaRect = els.arena.getBoundingClientRect();
  const player = playerArenaPoint();
  const radius = Math.max(42, Math.min(58, arenaRect.width * 0.15));
  const targets = [
    { x: player.x, y: player.y, radius },
    {
      x: Math.max(radius, Math.min(arenaRect.width - radius, player.x + (player.x < arenaRect.width / 2 ? 110 : -110))),
      y: Math.max(radius, Math.min(arenaRect.height - radius, player.y + 46)),
      radius,
    },
  ];
  const markers = targets.map((target) =>
    addArenaMarker("kraken-slam-mark", target.x, target.y, target.radius * 2));
  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      markers.forEach((marker) => marker.remove());
      return;
    }
    markers.forEach((marker) => marker.classList.add("impact"));
    setTimeout(() => {
      if (!isActiveCombatSession(sessionId)) return;
      const hit = playerInsideAnyTarget(targets);
      markers.forEach((marker) => marker.remove());
      if (hit) resolveEnemyAttack(false, false, 1, "TENTACLE SLAM");
      else finishEnemyResponse(sessionId, "DODGED");
    }, 140);
  }, 760);
}

function mosasaurusTailSweep(sessionId) {
  const arenaRect = els.arena.getBoundingClientRect();
  const player = playerArenaPoint();
  const laneHeight = Math.max(78, arenaRect.height * 0.19);
  const laneY = Math.max(laneHeight / 2, Math.min(arenaRect.height - laneHeight / 2, player.y));
  const marker = addArenaMarker("mosasaurus-sweep-mark", arenaRect.width / 2, laneY, arenaRect.width, laneHeight);
  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      marker.remove();
      return;
    }
    marker.classList.add("impact");
    setTimeout(() => {
      if (!isActiveCombatSession(sessionId)) return;
      const currentPlayer = playerArenaPoint();
      const hit = Math.abs(currentPlayer.y - laneY) <= laneHeight / 2 + els.player.offsetHeight * 0.2;
      marker.remove();
      if (hit) resolveEnemyAttack(false, false, 1.5, "TIDAL TAIL SWEEP");
      else finishEnemyResponse(sessionId, "DODGED");
    }, 150);
  }, 620);
}

function enemyTurn() {
  if (state.gameOver) return;
  const sessionId = combatSession;
  animate(els.enemy, "windup", 430);
  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) return;
    if (enemyStyles[state.floor - 1] === "robot" && Math.random() < 0.4) {
      shakeArena("medium");
      missileBarrage(sessionId);
      return;
    }
    if (
      enemyStyles[state.floor - 1] === "mad-scientist"
      && Math.random() < (state.scientistPhaseTwo ? 0.9 : 0.7)
    ) {
      shakeArena("medium");
      animate(els.enemy, "throw-poison", 460);
      throwPoisonBottle(() => resolveEnemyAttack(true), sessionId);
      return;
    }
    if (enemyStyles[state.floor - 1] === "deadly-cobra") {
      shakeArena("medium");
      rushCobra(() => resolveEnemyAttack(false, true), sessionId);
      return;
    }
    const aquaStyle = currentBossStyle();
    if (aquaStyle === "clown-king" && Math.random() < 0.6) {
      shakeArena("medium");
      clownKingBubbleBurst(sessionId);
      return;
    }
    if (aquaStyle === "giant-squid" && Math.random() < 0.62) {
      shakeArena("medium");
      squidInkCloud(sessionId);
      return;
    }
    if (aquaStyle === "great-white-shark" && Math.random() < 0.58) {
      shakeArena("medium");
      sharkCharge(sessionId);
      return;
    }
    if (aquaStyle === "kraken" && Math.random() < 0.68) {
      shakeArena("medium");
      krakenTentacleSlam(sessionId);
      return;
    }
    if (aquaStyle === "mosasaurus") {
      const specialChance = state.mosasaurusPhaseTwo ? 0.86 : 0.58;
      if (Math.random() < specialChance) {
        if (state.mosasaurusPhaseTwo && Math.random() < 0.58) mosasaurusTailSweep(sessionId);
        else sharkCharge(sessionId, true);
        shakeArena("medium");
        return;
      }
    }
    resolveEnemyAttack();
  }, 430);
}

function performAttack() {
  if (state.busy || state.gameOver) return;
  const sessionId = combatSession;
  state.busy = true;
  setControlsDisabled(true);

  let damage = state.attack + Math.floor(Math.random() * 7);
  let text = `-${damage}`;
  let color = "#56e1ff";
  let critical = false;
  if (Math.random() < state.critChance) {
    damage = Math.round(damage * 1.75);
    text = `CRIT ${damage}`;
    color = "#ffc857";
    critical = true;
  }

  state.enemyHp = Math.max(0, state.enemyHp - damage);
  animate(els.player, "attack");
  animate(els.enemy, "hit", 340);
  showImpact(els.enemy, critical ? "critical" : "hit");
  if (critical) {
    flashArena("impact-critical");
    shakeArena("light");
  }
  showFloatingText(text, color);
  updateUI();
  triggerScientistPhaseTwo(sessionId);
  triggerMosasaurusPhaseTwo(sessionId);

  if (state.enemyHp <= 0) {
    setTimeout(() => {
      if (isActiveCombatSession(sessionId)) winFight(sessionId);
    }, 420);
  } else {
    enemyTurn();
  }
}

function block() {
  if (state.busy || state.gameOver) return;
  state.busy = true;
  state.blocking = true;
  setControlsDisabled(true);
  animate(els.player, "guard", 400);
  showFloatingText("GUARD", "#ffd873");
  enemyTurn();
}

function useAbility() {
  if (state.busy || state.gameOver || state.abilityCooldown > 0) return;
  const sessionId = combatSession;
  state.busy = true;
  setControlsDisabled(true);

  const healAmount = 12 + state.healBonus;
  const healed = Math.min(state.playerMaxHp - state.playerHp, healAmount);
  state.playerHp = Math.min(state.playerMaxHp, state.playerHp + healAmount);
  const damage = 24 + state.level * 3;
  state.enemyHp = Math.max(0, state.enemyHp - damage);
  state.abilityCooldown = 4;
  animate(els.player, "cast-lightning", 380);
  animate(els.enemy, "hit", 340);
  strikeLightning();
  showImpact(els.enemy, "lightning");
  flashArena("impact-lightning");
  showFloatingText(`LIGHTNING ${damage}${healed > 0 ? ` +${Math.ceil(healed)}` : ""}`, "#9af4ff");
  updateUI();
  triggerScientistPhaseTwo(sessionId);
  triggerMosasaurusPhaseTwo(sessionId);

  els.cooldown.textContent = state.abilityCooldown;
  els.cooldown.classList.add("active");

  if (state.enemyHp <= 0) {
    setTimeout(() => {
      if (isActiveCombatSession(sessionId)) winFight(sessionId);
    }, 420);
  } else {
    enemyTurn();
  }
}

function cooldownTick() {
  if (state.abilityCooldown <= 0) return;
  state.abilityCooldown--;
  if (state.abilityCooldown === 0) {
    els.cooldown.classList.remove("active");
  } else {
    els.cooldown.textContent = state.abilityCooldown;
  }
  if (!state.busy) els.ability.disabled = false;
}

function winFight(sessionId = combatSession) {
  if (!isActiveCombatSession(sessionId)) return;
  state.busy = true;
  setControlsDisabled(true);
  clearAquaticEffects();
  shakeArena("heavy");
  flashArena("impact-victory");
  const xpGain = 38 + state.enemyLevel * 12;
  state.xp += xpGain;
  showFloatingText(
    `${enemyNames[currentBossIndex()]} DEFEATED +${xpGain} XP`,
    "#ffc857",
  );

  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) return;
    if (isFinalCampaignBoss()) {
      endFight(true);
      return;
    }
    if (state.xp >= state.xpNeeded) {
      state.xp -= state.xpNeeded;
      pendingVictoryAction = isWorldFinalBoss() ? "world-transition" : "advance";
      openSkillModal();
      return;
    }
    continueAfterVictory();
  }, 650);
}

function continueAfterVictory() {
  if (isWorldFinalBoss() && state.worldIndex < worldConfigs.length - 1) {
    beginWorldTransition();
  } else {
    advanceStop();
  }
}

function openSkillModal() {
  const skills = [
    { icon: "&#9876;", name: "Force Edge", text: "+6 strike damage", apply: () => { state.attack += 6; } },
    { icon: "&#9829;", name: "Core Armor", text: "+25 max health and defense", apply: () => { state.playerMaxHp += 25; state.playerHp = state.playerMaxHp; state.defense += 2; } },
    { icon: "&#10022;", name: "Critical Eye", text: "+12% critical chance", apply: () => { state.critChance = Math.min(.5, state.critChance + .12); } },
  ];

  els.skillOptions.innerHTML = "";
  skills.forEach((skill) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "skill-option";
    button.innerHTML = `<span class="skill-icon">${skill.icon}</span><span class="skill-text"><strong>${skill.name}</strong><span>${skill.text}</span></span>`;
    button.addEventListener("click", () => {
      skill.apply();
      state.level++;
      state.xpNeeded = Math.round(state.xpNeeded * 1.28);
      els.skillModal.classList.remove("open");
      els.skillModal.setAttribute("aria-hidden", "true");
      const nextAction = pendingVictoryAction;
      pendingVictoryAction = "";
      if (nextAction === "world-transition") beginWorldTransition();
      else continueAfterVictory();
    });
    els.skillOptions.appendChild(button);
  });

  els.skillModal.classList.add("open");
  els.skillModal.setAttribute("aria-hidden", "false");
}

function advanceStop() {
  combatSession += 1;
  resetScientistPhase();
  state.floor++;
  state.worldEncounter++;
  state.enemyLevel = state.floor + state.level - 1;
  state.enemyMaxHp = enemyHealthForCurrentStop();
  state.enemyHp = state.enemyMaxHp;
  state.playerHp = Math.min(state.playerMaxHp, state.playerHp + Math.ceil(state.playerMaxHp * .4));
  state.busy = false;
  mapPosition.x = 0;
  mapPosition.z = currentWorld().stopPositions[state.worldEncounter - 1] - 1;
  updateUI();
  setExploring(true);
  setControlsDisabled(false);
}

function beginWorldTransition() {
  const sessionId = ++combatSession;
  state.busy = true;
  state.introActive = true;
  state.transitionActive = true;
  state.blocking = false;
  pressedKeys.clear();
  joystickPointer = null;
  mapInput.x = 0;
  mapInput.y = 0;
  fightInput.x = 0;
  fightInput.y = 0;
  fightJoystickPointer = null;
  els.fightJoystickThumb.style.transform = "translate(0, 0)";
  clearAquaticEffects();
  setControlsDisabled(true);

  const showStage = (stage, kicker, title, subtitle = "") => {
    els.worldTransition.className = `world-transition visible ${stage}`;
    els.worldTransitionKicker.textContent = kicker;
    els.worldTransitionTitle.textContent = title;
    els.worldTransitionSubtitle.textContent = subtitle;
    els.worldTransition.setAttribute("aria-hidden", "false");
  };
  showStage("world-complete", "WORLD COMPLETE", "MOSSWOOD CLEARED");

  setTimeout(() => {
    if (sessionId !== combatSession) return;
    showStage("world-unlocked", "NEW WORLD UNLOCKED", "AQUA LAND");
    setTimeout(() => {
      if (sessionId !== combatSession) return;
      state.worldIndex = 1;
      state.worldEncounter = 0;
      state.floor++;
      state.enemyLevel = state.floor + state.level - 1;
      state.enemyMaxHp = enemyHealthForCurrentStop();
      state.enemyHp = state.enemyMaxHp;
      state.playerHp = Math.min(
        state.playerMaxHp,
        state.playerHp + Math.ceil(state.playerMaxHp * .4),
      );
      state.campaignWon = false;
      resetScientistPhase();
      mapPosition.x = 0;
      mapPosition.z = 1.4;
      mapFacing.x = 0;
      mapFacing.z = -1;
      walkTime = 0;
      resetBattlefield();
      updateUI();
      setExploring(true);
      els.mapView.classList.add("world-reveal");
      showStage("aqua-reveal", "", "", "");
      setTimeout(() => {
        if (sessionId !== combatSession) return;
        els.worldTransition.classList.remove("visible", "world-complete", "world-unlocked", "aqua-reveal");
        els.worldTransition.setAttribute("aria-hidden", "true");
        els.mapView.classList.remove("world-reveal");
        state.transitionActive = false;
        state.introActive = false;
        state.busy = false;
        setControlsDisabled(false);
      }, 1050);
    }, 1550);
  }, 1650);
}

function beginFloorFight() {
  if (!state.exploring || state.gameOver) return;
  combatSession += 1;
  resetScientistPhase();
  state.busy = false;
  setExploring(false);
  els.gameShell.classList.add("fighting");
  resetBattlefield();
  updateUI();
  startBossIntro();
}

function clearBossIntroStyle() {
  for (const style of enemyStyles) {
    els.bossIntro.classList.remove(`${style}-intro`);
  }
  els.bossIntro.classList.remove("toxic-intro");
}

function startBossIntro() {
  const sessionId = combatSession;
  const fadeDuration = 380;
  const holdDuration = 1100;
  const bossStyle = enemyStyles[state.floor - 1];
  const intro = bossIntroCopy[state.floor - 1];
  clearBossIntroStyle();
  els.bossIntroTitle.textContent = intro.title;
  els.bossIntroSubtitle.textContent = intro.subtitle;
  els.bossIntro.classList.add(`${bossStyle}-intro`);
  els.bossIntro.classList.toggle("toxic-intro", bossStyle === "mad-scientist");
  state.introActive = true;
  state.busy = true;
  pressedKeys.clear();
  fightJoystickPointer = null;
  fightInput.x = 0;
  fightInput.y = 0;
  els.fightJoystickThumb.style.transform = "translate(0, 0)";
  setControlsDisabled(true);
  els.bossIntro.classList.add("visible");
  els.bossIntro.setAttribute("aria-hidden", "false");

  setTimeout(() => {
    if (!isActiveCombatSession(sessionId)) return;
    els.bossIntro.classList.remove("visible");
    setTimeout(() => {
      if (!isActiveCombatSession(sessionId)) return;
      els.bossIntro.setAttribute("aria-hidden", "true");
      els.bossIntro.classList.remove("toxic-intro");
      state.introActive = false;
      state.busy = false;
      setControlsDisabled(false);
    }, fadeDuration);
  }, fadeDuration + holdDuration);
}

function exitFight() {
  if (state.exploring || state.gameOver || state.enemyHp <= 0) return;
  combatSession += 1;
  resetScientistPhase();
  state.busy = false;
  state.introActive = false;
  state.blocking = false;
  pressedKeys.clear();
  fightJoystickPointer = null;
  fightInput.x = 0;
  fightInput.y = 0;
  els.player.classList.remove("attack", "guard", "hit", "poison-hit", "cast-lightning");
  els.enemy.classList.remove("attack", "windup", "hit", "throw-poison", "cobra-rushing", "cobra-bite");
  els.enemy.parentElement.classList.remove("cobra-lunging");
  clearAquaticEffects();
  els.arena.querySelectorAll(".combat-impact, .lightning-overlay, .poison-bottle, .poison-break, .missile-warning, .missile-explosion")
    .forEach((effect) => effect.remove());
  els.arena.classList.remove(
    "impact-damage",
    "impact-critical",
    "impact-guard",
    "impact-lightning",
    "impact-poison",
    "impact-bite",
    "impact-victory",
    "arena-shake-light",
    "arena-shake-medium",
    "arena-shake-heavy",
  );
  els.bossIntro.classList.remove("visible");
  clearBossIntroStyle();
  els.bossIntro.setAttribute("aria-hidden", "true");
  els.floatingText.textContent = "";
  els.floatingText.classList.remove("show");
  resetBattlefield();
  setExploring(true);
  updateUI();
  setControlsDisabled(false);
}

function endFight(won) {
  state.gameOver = true;
  state.busy = true;
  state.campaignWon = won;
  els.exitFight.disabled = true;
  setControlsDisabled(true);
  clearAquaticEffects();
  els.gameOverTitle.textContent = won ? "Campaign complete!" : "Defeat";
  els.gameOverText.textContent = won
    ? "You defeated the guardians of Mosswood and Aqua Land."
    : `${enemyNames[currentBossIndex()]} is still standing. Rest up and try again.`;
  els.continueButton.textContent = won ? "PLAY AGAIN" : "TRY AGAIN";
  els.gameOverModal.classList.add("open");
  els.gameOverModal.setAttribute("aria-hidden", "false");
}

function burnCharacter() {
  state.gameOver = true;
  state.busy = true;
  mapInput.x = 0;
  mapInput.y = 0;
  pressedKeys.clear();
  els.joystickThumb.style.transform = "translate(0, 0)";
  setControlsDisabled(true);
  els.burnModal.classList.add("open");
  els.burnModal.setAttribute("aria-hidden", "false");
}

function restartAfterBurn() {
  combatSession += 1;
  resetScientistPhase();
  state.level = 1;
  state.xp = 0;
  state.xpNeeded = 100;
  state.playerMaxHp = 100;
  state.playerHp = 100;
  state.attack = 18;
  state.defense = 4;
  state.critChance = 0.12;
  state.healBonus = 0;
  state.worldIndex = 0;
  state.worldEncounter = 0;
  state.floor = 1;
  state.enemyLevel = 1;
  state.enemyMaxHp = enemyHealthForCurrentStop();
  state.enemyHp = state.enemyMaxHp;
  state.abilityCooldown = 0;
  state.blocking = false;
  state.busy = false;
  state.introActive = false;
  state.gameOver = false;
  state.campaignWon = false;
  state.transitionActive = false;
  pendingVictoryAction = "";
  mapPosition.x = 0;
  mapPosition.z = 1.4;
  mapFacing.x = 0;
  mapFacing.z = -1;
  walkTime = 0;
  resetBattlefield();
  els.cooldown.classList.remove("active");
  els.burnModal.classList.remove("open");
  els.burnModal.setAttribute("aria-hidden", "true");
  els.worldTransition.classList.remove("visible", "world-complete", "world-unlocked", "aqua-reveal");
  els.worldTransition.setAttribute("aria-hidden", "true");
  els.mapView.classList.remove("world-reveal");
  updateUI();
  setExploring(true);
  setControlsDisabled(false);
}

function resetFight() {
  combatSession += 1;
  resetScientistPhase();
  clearAquaticEffects();
  const completedCampaign = state.gameOver && state.campaignWon;
  if (completedCampaign) {
    state.worldIndex = 0;
    state.worldEncounter = 0;
    state.floor = 1;
    state.level = 1;
    state.xp = 0;
    state.xpNeeded = 100;
    state.attack = 18;
    state.defense = 4;
    state.critChance = .12;
    state.healBonus = 0;
    state.playerMaxHp = 100;
    state.enemyLevel = 1;
  }
  state.playerHp = state.playerMaxHp;
  state.enemyLevel = state.floor + state.level - 1;
  state.enemyMaxHp = enemyHealthForCurrentStop();
  state.enemyHp = state.enemyMaxHp;
  state.abilityCooldown = 0;
  state.blocking = false;
  state.busy = false;
  state.gameOver = false;
  state.campaignWon = false;
  state.transitionActive = false;
  state.introActive = false;
  pendingVictoryAction = "";
  mapPosition.x = 0;
  mapPosition.z = 1.4;
  resetBattlefield();
  els.cooldown.classList.remove("active");
  els.gameOverModal.classList.remove("open");
  els.gameOverModal.setAttribute("aria-hidden", "true");
  els.worldTransition.classList.remove("visible", "world-complete", "world-unlocked", "aqua-reveal");
  els.worldTransition.setAttribute("aria-hidden", "true");
  els.mapView.classList.remove("world-reveal");
  updateUI();
  if (completedCampaign) setExploring(true);
  else {
    setExploring(false);
    els.gameShell.classList.add("fighting");
  }
  setControlsDisabled(false);
  if (!completedCampaign) startBossIntro();
}

els.attack.addEventListener("click", performAttack);
els.block.addEventListener("click", block);
els.ability.addEventListener("click", useAbility);
els.exitFight.addEventListener("click", exitFight);
els.continueButton.addEventListener("click", resetFight);
els.burnRestartButton.addEventListener("click", restartAfterBurn);
const characterModal = document.querySelector("#characterModal");
const characterOptions = document.querySelectorAll(".character-option");
characterOptions.forEach((option) => {
  const template = document.getElementById(`hero-${option.dataset.character}`);
  option.querySelector(".character-icon").append(template.content.cloneNode(true));
  option.addEventListener("click", () => {
    const character = option.dataset.character;
    state.character = character;
    state.characterName = character.toUpperCase();
    updateUI();
    characterModal.classList.remove("open");
    characterModal.setAttribute("aria-hidden", "true");
    setExploring(true);
    setControlsDisabled(false);
  });
});
els.joystick.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (state.transitionActive || state.introActive) return;
  joystickPointer = event.pointerId;
  els.joystick.setPointerCapture(event.pointerId);
  updateJoystick(event, els.joystick, els.joystickThumb, mapInput);
});
els.joystick.addEventListener("pointermove", (event) => {
  if (event.pointerId === joystickPointer) {
    updateJoystick(event, els.joystick, els.joystickThumb, mapInput);
  }
});
const releaseJoystick = (event) => {
  if (event.pointerId !== joystickPointer) return;
  joystickPointer = null;
  mapInput.x = 0;
  mapInput.y = 0;
  els.joystickThumb.style.transform = "translate(0, 0)";
};
els.joystick.addEventListener("pointerup", releaseJoystick);
els.joystick.addEventListener("pointercancel", releaseJoystick);
els.fightJoystick.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (state.introActive) return;
  fightJoystickPointer = event.pointerId;
  els.fightJoystick.setPointerCapture(event.pointerId);
  updateJoystick(event, els.fightJoystick, els.fightJoystickThumb, fightInput);
});
els.fightJoystick.addEventListener("pointermove", (event) => {
  if (event.pointerId === fightJoystickPointer) {
    updateJoystick(event, els.fightJoystick, els.fightJoystickThumb, fightInput);
  }
});
const releaseFightJoystick = (event) => {
  if (event.pointerId !== fightJoystickPointer) return;
  fightJoystickPointer = null;
  fightInput.x = 0;
  fightInput.y = 0;
  els.fightJoystickThumb.style.transform = "translate(0, 0)";
};
els.fightJoystick.addEventListener("pointerup", releaseFightJoystick);
els.fightJoystick.addEventListener("pointercancel", releaseFightJoystick);
window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "w", "a", "s", "d"].includes(key)) {
    if (state.exploring || !state.gameOver) event.preventDefault();
    if (state.introActive) return;
    pressedKeys.add(key);
  }
});
window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  pressedKeys.delete(key);
});
window.addEventListener("blur", () => pressedKeys.clear());
window.addEventListener("resize", () => {
  if (state.exploring) {
    resizeMapCanvas();
    drawMap();
  } else {
    positionBattleActors();
  }
});
setInterval(cooldownTick, 1000);
state.enemyLevel = state.floor;
state.enemyMaxHp = enemyHealthForCurrentStop();
state.enemyHp = state.enemyMaxHp;
updateUI();
els.player.dataset.character = state.character;
setExploring(false);
setControlsDisabled(true);
requestAnimationFrame(updateMapMovement);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
