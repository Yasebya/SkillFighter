let gameplayPaused = false;
const gameTimers = new Set();
let pausedAnimations = [];

function scheduleGameTimer(timer) {
  if (gameplayPaused) return;
  timer.started = performance.now();
  timer.nativeId = window.setTimeout(() => {
    timer.nativeId = undefined;
    if (!timer.interval) gameTimers.delete(timer);
    timer.callback();
    if (timer.interval && gameTimers.has(timer)) {
      timer.remaining = timer.interval;
      scheduleGameTimer(timer);
    }
  }, timer.remaining);
}

function gameSetTimeout(callback, delay) {
  const timer = { callback, remaining: delay, interval: 0, nativeId: undefined, started: 0 };
  gameTimers.add(timer);
  scheduleGameTimer(timer);
  return timer;
}

function gameSetInterval(callback, delay) {
  const timer = { callback, remaining: delay, interval: delay, nativeId: undefined, started: 0 };
  gameTimers.add(timer);
  scheduleGameTimer(timer);
  return timer;
}

function gameClearTimer(timer) {
  if (!timer || !gameTimers.delete(timer)) return;
  window.clearTimeout(timer.nativeId);
}

function gameRequestAnimationFrame(callback) {
  requestAnimationFrame((time) => {
    if (gameplayPaused) gameSetTimeout(() => gameRequestAnimationFrame(callback), 0);
    else callback(time);
  });
}

function pauseGameplay() {
  if (gameplayPaused) return;
  gameplayPaused = true;
  const now = performance.now();
  for (const timer of gameTimers) {
    if (timer.nativeId === undefined) continue;
    window.clearTimeout(timer.nativeId);
    timer.nativeId = undefined;
    timer.remaining = Math.max(0, timer.remaining - (now - timer.started));
  }
  const roots = [els.gameShell, ...document.querySelectorAll(".modal.open:not(.cinematic):not(.settings-modal)")];
  pausedAnimations = roots.flatMap((root) => typeof root.getAnimations === "function" ? root.getAnimations({ subtree: true }) : [])
    .filter((animation) => animation.playState === "running");
  pausedAnimations.forEach((animation) => animation.pause());
  document.body.classList.add("gameplay-paused");
  pressedKeys.clear();
  resetMapJoystick();
  resetFightJoystick();
}

function resumeGameplay() {
  if (!gameplayPaused) return;
  document.body.classList.remove("gameplay-paused");
  pausedAnimations.forEach((animation) => {
    if (animation.playState === "paused") animation.play();
  });
  pausedAnimations = [];
  gameplayPaused = false;
  for (const timer of gameTimers) scheduleGameTimer(timer);
}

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
  whirlwindCooldown: 0,
  busy: false,
  introActive: false,
  transitionActive: false,
  scientistPhaseTwo: false,
  gameOver: false,
  exploring: false,
  floor: 1,
  stopCount: 4,
  worldIndex: 0,
  worldEncounter: 0,
  campaignWon: false,
  mosasaurusPhaseTwo: false,
  newBossPhaseTwo: false,
};

const enemyNames = [
  "ROBOT", "MAD SCIENTIST", "DEADLY COBRA", "SCORPION", "KING DEVIL",
  "CLOWN KING", "GIANT SQUID", "GREAT WHITE SHARK", "KRAKEN", "MOSASAURUS",
  "GIANT OWL", "DEER KING", "ALPHA WOLF", "WOODLAND GUARDIAN", "FOREST TITAN",
  "EMPEROR PENGUIN", "GIANT SEAL", "SNOW FOX SPIRIT", "YETI", "ICE DRAGON",
  "GIANT CAMEL", "RATTLESNAKE", "SAND SCORPION", "PHARAOH GUARDIAN", "SAND WYRM",
  "MONKEY KING", "ANCIENT CROCODILE", "SHADOW PANTHER", "GORILLA TITAN", "ANCIENT SLOTH KING",
  "AETHERWING", "TEMPEST HORN", "ZEPHYR SERPENT", "SOLAR PHOENIX", "TITAN OF THE STORM",
];
const enemyStyles = [
  "robot", "mad-scientist", "deadly-cobra", "scorpion", "king-devil",
  "clown-king", "giant-squid", "great-white-shark", "kraken", "mosasaurus",
  "giant-owl", "deer-king", "alpha-wolf", "woodland-guardian", "forest-titan",
  "emperor-penguin", "giant-seal", "snow-fox-spirit", "yeti", "ice-dragon",
  "giant-camel", "rattlesnake", "sand-scorpion", "pharaoh-guardian", "sand-wyrm",
  "monkey-king", "ancient-crocodile", "shadow-panther", "gorilla-titan", "ancient-sloth-king",
  "aetherwing", "tempest-horn", "zephyr-serpent", "solar-phoenix", "titan-of-the-storm",
];
const bossIntroCopy = [
  { title: "ROBOT GUARDIAN", subtitle: "" },
  { title: "MAD SCIENTIST", subtitle: "Master of Toxic Experiments" },
  { title: "DEADLY COBRA", subtitle: "Guardian of Devil's Playground" },
  { title: "SCORPION", subtitle: "The Desert Executioner" },
  { title: "KING DEVIL", subtitle: "Ruler of Devil's Playground · World 1 Final Boss" },
  { title: "CLOWN KING", subtitle: "Ruler of the Coral Realm" },
  { title: "GIANT SQUID", subtitle: "Terror of the Depths" },
  { title: "GREAT WHITE SHARK", subtitle: "Hunter of the Open Sea" },
  { title: "KRAKEN", subtitle: "Ancient Lord of Tentacles" },
  { title: "MOSASAURUS", subtitle: "King of the Abyss" },
  { title: "GIANT OWL", subtitle: "Watcher of the Woods" },
  { title: "DEER KING", subtitle: "Lord of the Grove" },
  { title: "ALPHA WOLF", subtitle: "Pack Leader" },
  { title: "WOODLAND GUARDIAN", subtitle: "Guardian of Roots" },
  { title: "FOREST TITAN", subtitle: "Ancient Heart of Wildwood" },
  { title: "EMPEROR PENGUIN", subtitle: "Ruler of the Frozen Coast" },
  { title: "GIANT SEAL", subtitle: "Master of the Bay" },
  { title: "SNOW FOX SPIRIT", subtitle: "Guardian of Winter" },
  { title: "YETI", subtitle: "Terror of the Frozen Wilds" },
  { title: "ICE DRAGON", subtitle: "Ancient Frostlord" },
  { title: "GIANT CAMEL", subtitle: "Beast of the Dunes" },
  { title: "RATTLESNAKE", subtitle: "Venom of the Sands" },
  { title: "SAND SCORPION", subtitle: "Executioner of the Desert" },
  { title: "PHARAOH GUARDIAN", subtitle: "Keeper of the Lost Empire" },
  { title: "SAND WYRM", subtitle: "Ancient Ruler of the Dunes" },
  { title: "MONKEY KING", subtitle: "Ruler of the Canopy" },
  { title: "ANCIENT CROCODILE", subtitle: "Terror of the River" },
  { title: "SHADOW PANTHER", subtitle: "Hunter of the Darkness" },
  { title: "GORILLA TITAN", subtitle: "King of the Valley" },
  { title: "ANCIENT SLOTH KING", subtitle: "The Sleeping Guardian" },
  { title: "AETHERWING", subtitle: "Guardian of the Clouds" },
  { title: "TEMPEST HORN", subtitle: "Breaker of Mountains" },
  { title: "ZEPHYR SERPENT", subtitle: "Ruler of the Endless Sky" },
  { title: "SOLAR PHOENIX", subtitle: "The Eternal Flame" },
  { title: "TITAN OF THE STORM", subtitle: "King of the Sky Kingdom" },
];
const mapTheme = {
  name: "DEVIL'S PLAYGROUND",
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
const mapBaseZoom = 2.3;
const defaultMapZoom = 1;
const minMapZoom = 0.7;
const maxMapZoom = 1.4;
const mapZoomStep = 0.1;
const maxMapCameraYaw = Math.PI / 4;
const mapCameraDragSensitivity = 0.006;
const combatZoomScales = { near: 1.06, normal: 1, far: 0.9 };
const defaultCombatZoom = "normal";
const mapCameraHeight = 4;
const expandTrailZ = (z) => 1.4 + (z - 1.4) * 2.25;
const stopPositions = [5.5, 9.5, 13.5, 17.5].map(expandTrailZ);
const portalZ = expandTrailZ(21.5);
const worldConfigs = [
  {
    id: "mosswood",
    name: "DEVIL'S PLAYGROUND",
    regions: ["DEVIL'S PLAYGROUND", "DEVIL'S PLAYGROUND", "DEVIL'S PLAYGROUND", "DEVIL'S PLAYGROUND", "DEVIL'S PLAYGROUND"],
    stopPositions,
    portalZ,
    gateCount: 4,
    completionCoinBonus: 100,
  },
  {
    id: "aqua-land",
    name: "AQUA LAND",
    regions: ["CORAL KINGDOM", "INK DEPTHS", "SHARK WATERS", "KRAKEN TEMPLE", "ABYSS TRENCH"],
    stopPositions,
    portalZ,
    gateCount: 4,
    completionCoinBonus: 300,
  },
  {
    id: "wildwood", name: "WILDWOOD",
    regions: ["OWL WOODS", "DEER GROVE", "WOLF TERRITORY", "ANCIENT THICKET", "TITAN GLADE"],
    stopPositions, portalZ, gateCount: 4, completionCoinBonus: 600,
  },
  {
    id: "arctic-realm", name: "ARCTIC REALM",
    regions: ["PENGUIN COAST", "SEAL BAY", "FOX PASS", "FROZEN STRONGHOLD", "GLACIER PEAK"],
    stopPositions, portalZ, gateCount: 4, completionCoinBonus: 800,
  },
  {
    id: "desert-kingdom", name: "DESERT KINGDOM",
    regions: ["CAMEL CROSSING", "SERPENT DUNES", "SCORPION PIT", "PHARAOH TEMPLE", "GREAT DESERT"],
    stopPositions, portalZ, gateCount: 4, completionCoinBonus: 1000,
  },
  {
    id: "jungle-world", name: "JUNGLE WORLD",
    regions: ["MONKEY CANOPY", "CROCODILE RIVER", "SHADOW JUNGLE", "GORILLA VALLEY", "LOST TEMPLE"],
    stopPositions, portalZ, gateCount: 4, completionCoinBonus: 2200,
  },
  {
    id: "sky-kingdom", name: "SKY KINGDOM",
    regions: ["CLOUD MEADOWS", "STORM HIGHLANDS", "CELESTIAL REEFS", "SUNSPIRE SANCTUARY", "CROWN OF HEAVEN"],
    stopPositions, portalZ, gateCount: 4, completionCoinBonus: 2400,
  },
];

const rosterWorlds = [
  { id: "mosswood", name: "DEVIL'S PLAYGROUND", theme: "Burning Forest", available: true },
  { id: "aqua-land", name: "AQUA LAND", theme: "Underwater Kingdom", available: true, unlockFlag: "aquaUnlocked" },
  { id: "wildwood", name: "WILDWOOD", theme: "Enchanted Forest", available: true, unlockFlag: "wildwoodUnlocked" },
  { id: "arctic-realm", name: "ARCTIC REALM", theme: "Frozen Arctic Kingdom", available: true, unlockFlag: "arcticUnlocked" },
  { id: "desert-kingdom", name: "DESERT KINGDOM", theme: "Ancient Desert Empire", available: true, unlockFlag: "desertUnlocked" },
  { id: "jungle-world", name: "JUNGLE WORLD", theme: "Ancient Jungle Civilization", available: true, unlockFlag: "jungleUnlocked" },
  { id: "sky-kingdom", name: "SKY KINGDOM", theme: "Kingdom Above the Clouds", available: true, unlockFlag: "skyUnlocked" },
];
const characters = [
  { id: "gecko", name: "GECKO", world: "mosswood", cost: 0, description: "A lively little adventurer." },
  { id: "giraffe", name: "GIRAFFE", world: "mosswood", cost: 100, description: "A graceful guardian with a big heart." },
  { id: "wolf", name: "WOLF", world: "mosswood", cost: 150, description: "A loyal and watchful companion." },
  { id: "bear", name: "BEAR", world: "mosswood", cost: 200, description: "A sturdy friend with a gentle spirit." },
  { id: "tiger", name: "TIGER", world: "mosswood", cost: 250, description: "A confident champion with bold stripes." },
  { id: "clown-fish", name: "CLOWN FISH", world: "aqua-land", cost: 300, description: "Small but fearless." },
  { id: "sea-turtle", name: "SEA TURTLE", world: "aqua-land", cost: 350, description: "Ancient guardian of the reef." },
  { id: "dolphin", name: "DOLPHIN", world: "aqua-land", cost: 400, description: "Hero of the waves." },
  { id: "octopus", name: "OCTOPUS", world: "aqua-land", cost: 450, description: "Master of the deep." },
  { id: "shark-pup", name: "SHARK PUP", world: "aqua-land", cost: 500, description: "Future king of the ocean." },
  { id: "owl", name: "OWL", world: "wildwood", cost: 550, description: "A wise watcher of moonlit woods." },
  { id: "deer", name: "DEER", world: "wildwood", cost: 600, description: "A gentle spirit with a brave heart." },
  { id: "raccoon", name: "RACCOON", world: "wildwood", cost: 650, description: "A clever explorer with curious paws." },
  { id: "beaver", name: "BEAVER", world: "wildwood", cost: 700, description: "A cheerful builder of forest dreams." },
  { id: "hedgehog", name: "HEDGEHOG", world: "wildwood", cost: 750, description: "A little hero with a prickly coat." },
  { id: "penguin", name: "PENGUIN", world: "arctic-realm", cost: 800, description: "A cheerful traveler on icy shores." },
  { id: "seal", name: "SEAL", world: "arctic-realm", cost: 850, description: "A playful friend of the frozen sea." },
  { id: "snow-fox", name: "SNOW FOX", world: "arctic-realm", cost: 900, description: "A nimble wanderer in fresh snow." },
  { id: "polar-bear", name: "POLAR BEAR", world: "arctic-realm", cost: 950, description: "A steadfast guardian of the ice." },
  { id: "reindeer", name: "REINDEER", world: "arctic-realm", cost: 1000, description: "A warm-hearted guide through winter." },
  { id: "camel", name: "CAMEL", world: "desert-kingdom", cost: 1050, description: "A patient traveler of endless dunes." },
  { id: "horned-lizard", name: "HORNED LIZARD", world: "desert-kingdom", cost: 1100, description: "A spiky little desert defender." },
  { id: "fennec-fox", name: "FENNEC FOX", world: "desert-kingdom", cost: 1150, description: "A bright-eyed listener of the sands." },
  { id: "desert-scorpion", name: "DESERT SCORPION", world: "desert-kingdom", cost: 1200, description: "A brave sentinel of ancient ruins." },
  { id: "rattlesnake", name: "RATTLESNAKE", world: "desert-kingdom", cost: 1250, description: "A spirited guardian of desert trails." },
  { id: "monkey", name: "MONKEY", world: "jungle-world", cost: 1300, description: "A nimble explorer of the high canopy." },
  { id: "parrot", name: "PARROT", world: "jungle-world", cost: 1350, description: "A bright-feathered friend of the ruins." },
  { id: "crocodile", name: "CROCODILE", world: "jungle-world", cost: 1400, description: "A patient guardian of ancient waters." },
  { id: "panther", name: "PANTHER", world: "jungle-world", cost: 1450, description: "A quiet traveler of the shadow jungle." },
  { id: "gorilla", name: "GORILLA", world: "jungle-world", cost: 1500, description: "A mighty protector of the valley." },
  { id: "hawk", name: "HAWK", world: "sky-kingdom", cost: 1600, description: "A keen-eyed cloud explorer." },
  { id: "falcon", name: "FALCON", world: "sky-kingdom", cost: 1650, description: "A swift friend of the open sky." },
  { id: "mountain-goat", name: "MOUNTAIN GOAT", world: "sky-kingdom", cost: 1700, description: "A sure-footed mountain climber." },
  { id: "phoenix-chick", name: "PHOENIX CHICK", world: "sky-kingdom", cost: 1750, description: "A little spark of celestial sunshine." },
  { id: "flying-squirrel", name: "FLYING SQUIRREL", world: "sky-kingdom", cost: 1800, description: "A playful glider among the clouds." },
];
const characterById = new Map(characters.map((character) => [character.id, character]));
const auras = [
  { id: "inferno", name: "INFERNO AURA", boss: "KING DEVIL", milestone: "aquaUnlocked", color: "#ff914c", glow: "rgba(255, 104, 35, .35)" },
  { id: "ocean", name: "OCEAN AURA", boss: "MOSASAURUS", milestone: "wildwoodUnlocked", color: "#77eaff", glow: "rgba(52, 189, 235, .35)" },
  { id: "nature", name: "NATURE AURA", boss: "FOREST TITAN", milestone: "arcticUnlocked", color: "#a7ed76", glow: "rgba(103, 205, 79, .35)" },
  { id: "frost", name: "FROST AURA", boss: "ICE DRAGON", milestone: "desertUnlocked", color: "#c5f6ff", glow: "rgba(142, 223, 255, .35)" },
  { id: "desert", name: "DESERT AURA", boss: "SAND WYRM", milestone: "jungleUnlocked", color: "#ffd27a", glow: "rgba(232, 174, 77, .35)" },
  { id: "jungle", name: "JUNGLE AURA", boss: "ANCIENT SLOTH KING", milestone: "skyUnlocked", color: "#7ce6a0", glow: "rgba(49, 175, 101, .35)" },
  { id: "storm", name: "STORM AURA", boss: "TITAN OF THE STORM", color: "#d9e8ff", glow: "rgba(131, 167, 255, .35)" },
];
const auraById = new Map(auras.map((aura) => [aura.id, aura]));
const auraArtwork = {
  inferno: {
    body: `<path d="M54 209 Q37 177 63 143 Q57 116 82 88 Q77 128 99 129 Q86 78 133 40 Q123 80 149 101 Q167 73 160 30 Q202 64 200 102 Q220 87 221 52 Q267 91 250 137 Q276 120 270 94 Q305 150 280 209Z" fill="#f24d19" opacity=".8"/>
      <path d="M73 213 Q62 185 92 156 Q91 131 111 117 Q109 148 126 152 Q116 114 147 91 Q145 120 169 135 Q187 119 182 94 Q221 127 211 155 Q230 148 234 125 Q262 160 249 213Z" fill="#ffb331"/>`,
    particles: `<g fill="none" stroke="#ffd387" stroke-width="3" opacity=".8"><path d="M74 71 Q81 58 74 44 T74 17 M272 72 Q279 59 272 46 T272 19"/></g>
      <g fill="#ffe994"><path d="M68 113 l4 -9 4 9 -4 5Z M256 67 l4 -9 4 9 -4 5Z M103 50 l3 -7 3 7 -3 4Z M239 123 l3 -7 3 7 -3 4Z"/><circle cx="90" cy="89" r="3"/><circle cx="258" cy="157" r="3"/><circle cx="218" cy="29" r="3"/></g>`,
  },
  ocean: {
    body: `<path d="M28 181 Q28 100 88 81 Q67 102 73 119 Q94 95 120 108 Q95 113 99 140 Q117 123 136 131 L136 202Z M312 181 Q312 100 252 81 Q273 102 267 119 Q246 95 220 108 Q245 113 241 140 Q223 123 204 131 L204 202Z" fill="#41c9e8" opacity=".75"/>
      <path d="M41 184 Q77 159 111 180 T180 180 T250 180 T311 176 M44 202 Q75 177 107 196 T174 196 T242 196 T300 192" fill="none" stroke="#bafcff" stroke-width="7" stroke-linecap="round"/>`,
    particles: `<g fill="none" stroke="#c7ffff" stroke-width="3"><circle cx="73" cy="66" r="8"/><circle cx="101" cy="39" r="5"/><circle cx="260" cy="55" r="10"/><circle cx="238" cy="29" r="4"/><circle cx="277" cy="120" r="5"/></g>
      <path d="M62 112 l3 -8 3 8 8 3 -8 3 -3 8 -3 -8 -8 -3Z M267 95 l3 -7 3 7 7 3 -7 3 -3 7 -3 -7 -7 -3Z" fill="#e1ffff"/>`,
  },
  nature: {
    body: `<path d="M40 204 Q54 141 104 119 Q86 155 73 199 M300 204 Q286 141 236 119 Q254 155 267 199" fill="#4a9d55" stroke="#8bdb79" stroke-width="4"/>
      <path d="M48 185 Q78 161 100 161 M292 185 Q262 161 240 161 M58 211 Q91 185 120 210 M282 211 Q249 185 220 210" fill="none" stroke="#b2ef95" stroke-width="5" stroke-linecap="round"/>`,
    particles: `<g fill="#aaf294" stroke="#2c7348" stroke-width="2"><path d="M67 87 Q67 62 106 62 Q104 84 67 87Z M238 75 Q238 47 280 47 Q278 72 238 75Z M67 144 Q67 123 97 123 Q95 142 67 144Z M252 150 Q252 128 284 128 Q282 148 252 150Z"/></g>
      <g fill="#fff7a4"><circle cx="104" cy="104" r="5"/><circle cx="231" cy="88" r="5"/><circle cx="86" cy="146" r="4"/><circle cx="256" cy="155" r="4"/></g>
      <path d="M115 38 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z M220 28 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z" fill="#caff9d"/>`,
  },
  frost: {
    body: `<path d="M45 206 L67 131 L83 160 L96 109 L112 205 M228 205 L245 96 L261 153 L275 119 L299 206Z" fill="#a2e8fa" fill-opacity=".85" stroke="#e1fbff" stroke-width="4" stroke-linejoin="round"/>
      <path d="M63 197 L67 143 M82 193 L96 121 M246 195 L245 108 M274 195 L275 130" stroke="#f3ffff" stroke-width="3"/>
      <path d="M26 209 Q52 193 80 207 T134 207 T189 207 T244 207 T314 204" fill="none" stroke="#e2ffff" stroke-width="13" stroke-linecap="round" opacity=".65"/>`,
    particles: `<g fill="none" stroke="#e8ffff" stroke-width="3" stroke-linecap="round"><path d="M68 47 v24 M56 59 h24 M59 50 l18 18 M77 50 L59 68 M262 26 v28 M248 40 h28 M252 30 l20 20 M272 30 l-20 20 M108 24 v18 M99 33 h18 M282 82 v18 M273 91 h18"/></g>`,
  },
  desert: {
    body: `<path d="M33 176 Q69 130 129 145 M208 126 Q272 99 307 130 M37 194 Q76 166 119 177 M217 176 Q274 145 307 163" fill="none" stroke="#f1c17b" stroke-width="12" stroke-linecap="round" opacity=".8"/>
      <path d="M29 211 Q77 184 125 203 T223 203 T311 196 M53 221 Q89 207 120 214 M223 216 Q264 203 295 208" fill="none" stroke="#ffe0a2" stroke-width="6" stroke-linecap="round"/>`,
    particles: `<path d="M72 102 Q79 89 72 76 T72 50 M269 95 Q276 82 269 69 T269 43" fill="none" stroke="#ffe0a2" stroke-width="3" opacity=".75"/>
      <g fill="#ffe4a3"><circle cx="69" cy="126" r="4"/><circle cx="100" cy="81" r="3"/><circle cx="258" cy="103" r="4"/><circle cx="285" cy="145" r="3"/><circle cx="228" cy="47" r="4"/><circle cx="118" cy="48" r="4"/></g>`,
  },
  jungle: {
    body: `<path d="M54 215 Q20 174 59 147 Q93 123 62 95 Q39 73 57 43 M286 215 Q320 174 281 147 Q247 123 278 95 Q301 73 283 43" fill="none" stroke="#74c66a" stroke-width="9" stroke-linecap="round"/>
      <g fill="#82df72" stroke="#367f46" stroke-width="2"><path d="M44 90 Q44 68 76 68 Q75 88 44 90Z M63 152 Q63 129 96 129 Q95 150 63 152Z M257 90 Q257 68 289 68 Q288 88 257 90Z M244 165 Q244 142 277 142 Q276 163 244 165Z"/></g>
      <path d="M44 214 Q78 186 112 209 M296 214 Q262 186 228 209" fill="none" stroke="#b3d971" stroke-width="6" stroke-linecap="round"/>`,
    particles: `<g fill="none" stroke="#f3df83" stroke-width="3"><path d="M92 48 L102 34 L112 48 L102 62Z M228 48 L238 34 L248 48 L238 62Z M92 79 L103 69 L114 79 M226 79 L237 69 L248 79"/></g>
      <g fill="#fff4a8"><circle cx="83" cy="111" r="4"/><circle cx="260" cy="110" r="4"/><circle cx="216" cy="29" r="3"/><circle cx="108" cy="22" r="3"/></g>`,
  },
  storm: {
    body: `<path d="M42 92 Q44 57 76 57 Q87 27 121 35 Q143 7 172 32 Q204 7 225 36 Q260 25 269 55 Q303 55 300 93Z" fill="#5c6e9a" stroke="#afc7f5" stroke-width="4"/>
      <path d="M58 83 Q77 68 96 80 M245 80 Q262 67 281 81 M137 41 Q151 29 164 38" fill="none" stroke="#d4dfff" stroke-width="3" opacity=".8"/>
      <path d="M34 211 L63 198 L82 207 L105 193 M235 193 L258 207 L277 198 L306 211" fill="none" stroke="#b3dbff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
    particles: `<path d="M89 63 L60 111 L82 104 L53 156 M252 59 L278 100 L259 104 L288 152 M142 34 L125 67 L141 63 L127 89 M216 42 L200 75 L217 71 L207 96" fill="none" stroke="#fff3a0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M94 133 L64 156 L82 160 L62 188 M247 128 L275 150 L258 155 L279 185" fill="none" stroke="#d9f6ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <g fill="#fffbd0"><path d="M55 102 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z M285 102 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3Z"/><circle cx="110" cy="167" r="4"/><circle cx="230" cy="32" r="4"/></g>`,
  },
};
function auraSvg(auraId, layer) {
  const art = auraArtwork[auraId];
  const content = layer ? art[layer] : `<g class="aura-body">${art.body}</g><g class="aura-particles">${art.particles}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="aura-art" viewBox="0 0 340 235" preserveAspectRatio="none" aria-hidden="true">${content}</svg>`;
}
const bossCoinRewards = [
  50, 75, 100, 125, 150, 125, 150, 175, 200, 250,
  350, 400, 450, 500, 600, 550, 600, 650, 700, 750,
  750, 850, 950, 1050, 1150,
  1000, 1100, 1200, 1300, 1600,
  1200, 1300, 1400, 1500, 1800,
];
const newBossArtwork = {
  "giant-owl": `
    <g class="boss-motion" fill="#795034" stroke="#382a26" stroke-width="5">
      <path d="M66 107 Q3 90 18 174 Q40 183 77 146Z"/><path d="M174 107 Q237 90 222 174 Q200 183 163 146Z"/>
    </g>
    <ellipse cx="120" cy="150" rx="72" ry="87" fill="#9a6841" stroke="#443127" stroke-width="6"/>
    <path d="M63 74 L61 38 L88 59 Q120 47 152 59 L179 38 L177 74" fill="#795034" stroke="#443127" stroke-width="6"/>
    <path d="M72 155 Q120 132 168 155 L155 206 Q120 229 85 206Z" fill="#ddbc82"/>
    <circle cx="92" cy="101" r="28" fill="#f3dda2"/><circle cx="148" cy="101" r="28" fill="#f3dda2"/>
    <circle cx="93" cy="102" r="12" fill="#df9e31"/><circle cx="147" cy="102" r="12" fill="#df9e31"/>
    <circle cx="94" cy="103" r="5" fill="#202c28"/><circle cx="146" cy="103" r="5" fill="#202c28"/>
    <path d="M109 122 L120 141 L131 122Z" fill="#f2bc50" stroke="#60412a" stroke-width="3"/>
    <path d="M83 218 L72 237 M95 220 L95 241 M145 220 L145 241 M157 218 L168 237" stroke="#e6b659" stroke-width="8" stroke-linecap="round"/>`,
  "deer-king": `
    <g class="boss-motion" fill="none" stroke="#d7bb79" stroke-width="9" stroke-linecap="round">
      <path d="M82 75 Q50 60 41 22 M57 57 L23 42 M48 40 L55 15 M158 75 Q190 60 199 22 M183 57 L217 42 M192 40 L185 15"/>
    </g>
    <path d="M68 165 Q72 116 120 113 Q168 116 172 165 L188 222 L153 229 L144 194 L96 194 L87 229 L52 222Z" fill="#835b3e" stroke="#493927" stroke-width="6"/>
    <path d="M72 70 Q47 55 42 79 Q49 101 74 98 M168 70 Q193 55 198 79 Q191 101 166 98" fill="#b8875d" stroke="#493927" stroke-width="5"/>
    <path d="M75 76 Q120 43 165 76 L158 130 Q120 158 82 130Z" fill="#ba8b5e" stroke="#493927" stroke-width="6"/>
    <path d="M91 111 Q120 99 149 111 L143 136 Q120 150 97 136Z" fill="#ead3a2"/>
    <circle cx="99" cy="96" r="6" fill="#192c23"/><circle cx="141" cy="96" r="6" fill="#192c23"/>
    <path d="M113 119 L127 119 L120 127Z" fill="#553a2e"/>
    <path d="M103 61 L110 49 L120 59 L130 49 L137 61" fill="none" stroke="#d5ef8c" stroke-width="5"/>`,
  "alpha-wolf": `
    <g class="boss-motion"><path d="M172 166 Q228 132 224 87 Q252 164 182 199Z" fill="#829394" stroke="#384c4e" stroke-width="6"/></g>
    <path d="M62 152 Q66 110 120 111 Q174 110 178 152 L194 220 L156 228 L144 190 L96 190 L84 228 L46 220Z" fill="#728586" stroke="#344749" stroke-width="6"/>
    <path d="M72 84 L64 35 L99 62 Q120 52 141 62 L176 35 L168 84 Q171 126 120 143 Q69 126 72 84Z" fill="#8b9b99" stroke="#344749" stroke-width="6"/>
    <path d="M76 90 L106 108 L120 101 L134 108 L164 90 L151 126 L120 143 L89 126Z" fill="#d2d7c6"/>
    <path d="M83 85 L103 91 M157 85 L137 91" stroke="#233d3d" stroke-width="7" stroke-linecap="round"/>
    <circle cx="98" cy="93" r="4" fill="#f6ce5a"/><circle cx="142" cy="93" r="4" fill="#f6ce5a"/>
    <path d="M109 118 L131 118 L120 127Z" fill="#293d3b"/>`,
  "woodland-guardian": `
    <g class="boss-motion" fill="#4d7650" stroke="#294c35" stroke-width="5">
      <circle cx="60" cy="63" r="35"/><circle cx="107" cy="42" r="39"/><circle cx="154" cy="45" r="38"/><circle cx="190" cy="71" r="33"/>
    </g>
    <path d="M84 67 Q120 53 156 67 L166 155 L210 203 L189 218 L151 190 L163 232 L77 232 L89 190 L51 218 L30 203 L74 155Z" fill="#755839" stroke="#3d412b" stroke-width="7"/>
    <path d="M98 79 Q89 142 101 213 M137 74 Q150 140 138 216 M117 159 L125 199" fill="none" stroke="#ae8952" stroke-width="5"/>
    <path d="M84 110 L107 103 L104 117 L88 119 M156 110 L133 103 L136 117 L152 119" fill="#d5ef84"/>
    <path d="M102 143 Q120 152 138 143" fill="none" stroke="#293b29" stroke-width="5"/>
    <circle cx="122" cy="183" r="11" fill="#a2e87a" stroke="#507e43" stroke-width="4"/>`,
  "forest-titan": `
    <g class="boss-motion" fill="#537e43" stroke="#294b33" stroke-width="5"><path d="M32 87 Q10 31 73 42 L91 85Z"/><path d="M208 87 Q230 31 167 42 L149 85Z"/></g>
    <path d="M66 77 L83 41 L157 41 L174 77 L199 101 L215 190 L186 206 L163 158 L158 224 L82 224 L77 158 L54 206 L25 190 L41 101Z" fill="#59634c" stroke="#283e30" stroke-width="8"/>
    <path d="M81 89 Q120 64 159 89 L151 146 L89 146Z" fill="#8b7752" stroke="#3c4834" stroke-width="5"/>
    <path d="M92 102 L110 97 L106 111 L92 113 M148 102 L130 97 L134 111 L148 113" fill="#d5ff98"/>
    <path d="M87 169 L120 149 L153 169 L147 203 L120 218 L93 203Z" fill="#89cb6d" stroke="#d2f89b" stroke-width="5"/>
    <path d="M120 159 L111 180 L125 179 L116 207" fill="none" stroke="#ecffd1" stroke-width="5"/>`,
  "emperor-penguin": `
    <g class="boss-motion" fill="#294556" stroke="#1b3140" stroke-width="5"><path d="M65 124 Q15 123 26 192 L73 170Z"/><path d="M175 124 Q225 123 214 192 L167 170Z"/></g>
    <ellipse cx="120" cy="152" rx="69" ry="87" fill="#34586a" stroke="#203845" stroke-width="6"/>
    <ellipse cx="120" cy="163" rx="47" ry="66" fill="#f5f4e3"/>
    <circle cx="120" cy="82" r="51" fill="#294556" stroke="#203845" stroke-width="6"/>
    <path d="M72 81 Q82 59 99 67 L120 89 L141 67 Q158 59 168 81 L151 109 Q120 120 89 109Z" fill="#f4f4e5"/>
    <circle cx="100" cy="87" r="6" fill="#17303c"/><circle cx="140" cy="87" r="6" fill="#17303c"/>
    <path d="M108 100 L132 100 L120 115Z" fill="#edae43"/>
    <path d="M88 43 L94 24 L107 35 L120 18 L133 35 L146 24 L152 43Z" fill="#efd381" stroke="#9e8d55" stroke-width="3"/>
    <path d="M78 229 L105 229 M135 229 L162 229" stroke="#e5a84c" stroke-width="12" stroke-linecap="round"/>`,
  "giant-seal": `
    <g class="boss-motion" fill="#7399a7" stroke="#3a6574" stroke-width="6"><path d="M169 159 Q224 153 220 204 Q195 222 157 192Z"/></g>
    <path d="M35 173 Q29 117 75 94 Q123 67 172 113 Q211 149 190 190 Q162 224 72 211 Q38 207 35 173Z" fill="#a6c5cc" stroke="#426979" stroke-width="6"/>
    <path d="M78 176 Q94 164 108 191 Q93 214 65 210Z" fill="#7399a7" stroke="#426979" stroke-width="5"/>
    <circle cx="82" cy="132" r="7" fill="#203d4b"/><circle cx="132" cy="127" r="7" fill="#203d4b"/>
    <ellipse cx="107" cy="150" rx="27" ry="16" fill="#e0e9df"/>
    <path d="M101 145 L113 145 L107 153Z" fill="#345261"/>
    <path d="M79 151 L48 145 M80 157 L46 159 M134 151 L165 144 M134 157 L168 158" stroke="#66858d" stroke-width="3"/>`,
  "snow-fox-spirit": `
    <g class="boss-motion"><path d="M163 176 Q225 174 214 84 Q252 157 197 218 Q176 231 148 207Z" fill="#d7eff3" stroke="#80b0ca" stroke-width="6"/><path d="M199 127 Q220 150 205 180" fill="none" stroke="#fff" stroke-width="10"/></g>
    <path d="M72 150 Q120 110 168 150 L175 224 L139 228 L132 194 L108 194 L101 228 L65 224Z" fill="#c6e5ec" stroke="#6d9db3" stroke-width="6"/>
    <path d="M72 88 L62 35 L102 63 Q120 54 138 63 L178 35 L168 88 Q164 132 120 145 Q76 132 72 88Z" fill="#e9f8f6" stroke="#80aabc" stroke-width="6"/>
    <path d="M72 93 L105 111 L120 104 L135 111 L168 93 L150 130 L120 145 L90 130Z" fill="#fff"/>
    <path d="M88 91 L105 96 M152 91 L135 96" stroke="#456e80" stroke-width="5"/><path d="M115 119 L125 119 L120 125Z" fill="#4d7484"/>
    <path d="M120 48 L126 57 L120 66 L114 57Z" fill="#96eaff"/>`,
  "yeti": `
    <g class="yeti-shoulders" stroke="#527b90" stroke-width="5" stroke-linejoin="round">
      <path d="M82 89 Q42 62 25 99 L15 135 L23 130 L13 164 L26 157 L20 185 L48 198 L76 166 L94 115Z" fill="#dceff2"/>
      <path d="M158 89 Q198 62 215 99 L225 135 L217 130 L227 164 L214 157 L220 185 L192 198 L164 166 L146 115Z" fill="#dceff2"/>
      <path d="M25 103 L42 75 L64 82 L77 103 L60 122 L39 119Z M215 103 L198 75 L176 82 L163 103 L180 122 L201 119Z" fill="#85baca" stroke="#c8f7ff"/>
      <path d="M38 81 L32 48 L53 70 L64 43 L69 83 M202 81 L208 48 L187 70 L176 43 L171 83" fill="#b9f4ff" stroke="#76c4da"/>
    </g>
    <path d="M76 109 Q83 73 120 70 Q157 73 164 109 L179 170 L165 188 L172 225 L147 239 L137 224 L120 237 L103 224 L93 239 L68 225 L75 188 L61 170Z" fill="#eef9f8" stroke="#7297a5" stroke-width="6" stroke-linejoin="round"/>
    <path d="M77 135 L91 149 L84 163 L99 174 L91 185 M163 135 L149 149 L156 163 L141 174 L149 185 M106 168 L120 182 L134 168 M102 193 L120 209 L138 193" fill="none" stroke="#b3d4dd" stroke-width="5" stroke-linecap="round"/>
    <path d="M28 157 Q19 160 16 180 L20 207 L33 216 L42 207 L51 216 L60 205 L72 204 L77 182 L61 161Z M212 157 Q221 160 224 180 L220 207 L207 216 L198 207 L189 216 L180 205 L168 204 L163 182 L179 161Z" fill="#8cb4c3" stroke="#4f798b" stroke-width="5"/>
    <path d="M20 205 L25 222 L35 210 M40 210 L45 226 L53 210 M60 203 L64 218 L71 202 M220 205 L215 222 L205 210 M200 210 L195 226 L187 210 M180 203 L176 218 L169 202" fill="#efffff" stroke="#75acc0" stroke-width="3"/>
    <path d="M80 79 L76 52 L90 60 L96 37 L109 47 L120 25 L131 47 L144 37 L150 60 L164 52 L160 79 L155 113 L138 130 L120 124 L102 130 L85 113Z" fill="#f3fbfa" stroke="#769aa7" stroke-width="6" stroke-linejoin="round"/>
    <path d="M88 79 Q120 64 152 79 L147 108 Q120 125 93 108Z" fill="#386177" stroke="#8eb9c7" stroke-width="4"/>
    <path d="M89 81 L110 87 M151 81 L130 87" stroke="#b9e8ef" stroke-width="7" stroke-linecap="round"/>
    <g class="yeti-eyes" fill="#7ef4ff"><path d="M94 87 L109 90 L105 96 L96 94Z M146 87 L131 90 L135 96 L144 94Z"/></g>
    <path d="M102 106 Q120 113 138 106 L134 118 L106 118Z" fill="#183d51"/><path d="M108 108 L111 115 L114 109 M126 109 L129 115 L132 108" fill="#efffff"/>
    <g class="yeti-crystals" fill="#b9f7ff" stroke="#6bbdd9" stroke-width="3"><path d="M91 143 L101 119 L110 145 L101 158Z M130 145 L140 119 L149 143 L139 158Z M109 159 L120 130 L131 159 L120 176Z"/><path d="M120 136 L120 169 M101 125 L101 152 M140 125 L140 152" fill="none" stroke="#fff"/></g>
    <g class="yeti-rage-crystals" fill="#e0ffff" stroke="#73d9f4" stroke-width="3"><path d="M30 79 L21 31 L48 69 M210 79 L219 31 L192 69 M104 142 L120 103 L136 142 L120 161Z"/><path d="M120 109 L120 153" fill="none" stroke="#fff"/></g>
    <g class="yeti-breath" fill="#d9ffff"><ellipse cx="120" cy="124" rx="13" ry="5" opacity=".8"/><ellipse cx="105" cy="134" rx="12" ry="6" opacity=".45"/><ellipse cx="133" cy="139" rx="16" ry="7" opacity=".35"/></g>
    <g class="yeti-snow" fill="#efffff"><circle cx="14" cy="93" r="3"/><circle cx="224" cy="128" r="3"/><circle cx="62" cy="37" r="2"/><circle cx="187" cy="30" r="2.5"/><circle cx="44" cy="138" r="2"/><circle cx="200" cy="155" r="2"/></g>`,
  "ice-dragon": `
    <g class="boss-motion" fill="#709fbf" stroke="#a8e8f4" stroke-width="5">
      <path d="M94 131 Q55 53 7 39 L18 100 L11 145 L42 131 L51 166 L78 146Z"/><path d="M146 131 Q185 53 233 39 L222 100 L229 145 L198 131 L189 166 L162 146Z"/>
      <path d="M14 48 L72 135 M226 48 L168 135 M23 102 L72 135 M217 102 L168 135" fill="none" stroke="#dcffff" stroke-width="3" opacity=".65"/>
    </g>
    <path d="M89 140 Q63 187 86 228 L154 228 Q177 187 151 140Z" fill="#5a89a9" stroke="#c5eff5" stroke-width="6"/>
    <path d="M84 79 L70 25 L105 53 L120 34 L135 53 L170 25 L156 79 L154 121 L120 147 L86 121Z" fill="#8fc2d6" stroke="#d6f8f8" stroke-width="6"/>
    <path d="M85 91 L107 99 M155 91 L133 99" stroke="#365d7e" stroke-width="8"/>
    <circle cx="102" cy="97" r="5" fill="#e3ffff"/><circle cx="138" cy="97" r="5" fill="#e3ffff"/>
    <path d="M99 117 L120 132 L141 117 L135 139 L120 146 L105 139Z" fill="#426d89"/>
    <path d="M101 167 L120 147 L139 167 L132 211 L120 220 L108 211Z" fill="#c3f4f7"/>
    <g class="dragon-crystals" fill="#c8ffff" stroke="#76ccdf" stroke-width="3"><path d="M76 151 L66 129 L84 138 L91 157Z M164 151 L174 129 L156 138 L149 157Z M105 62 L120 42 L135 62 L120 76Z"/><path d="M120 159 L112 180 L123 177 L116 207" fill="none" stroke="#fff" stroke-width="3"/></g>
    <path class="dragon-fury-crystals" d="M84 153 L68 115 L97 144 L103 162 M156 153 L172 115 L143 144 L137 162 M106 58 L120 20 L134 58" fill="#e7ffff" stroke="#9befff" stroke-width="3"/>`,
  "giant-camel": `
    <g class="boss-motion"><path d="M172 156 Q211 159 209 110" fill="none" stroke="#966b42" stroke-width="10" stroke-linecap="round"/></g>
    <path d="M52 167 Q49 120 78 114 Q85 70 111 111 Q133 76 150 115 Q182 120 184 167 L176 224 L152 224 L145 183 L92 183 L85 224 L61 224Z" fill="#c99b65" stroke="#815c38" stroke-width="6"/>
    <path d="M70 127 Q54 99 58 59 Q62 30 91 35 Q116 38 114 66 L109 117Z" fill="#d7ad79" stroke="#815c38" stroke-width="6"/>
    <ellipse cx="79" cy="77" rx="31" ry="22" fill="#e9c796" stroke="#815c38" stroke-width="5"/>
    <circle cx="83" cy="54" r="5" fill="#3b3028"/><path d="M57 81 Q73 91 90 81" fill="none" stroke="#815c38" stroke-width="4"/>
    <path d="M103 135 L158 135 L165 165 L96 165Z" fill="#a44837" stroke="#edc578" stroke-width="5"/>
    <path d="M110 145 L120 154 L130 145 L140 154 L150 145" fill="none" stroke="#f8d786" stroke-width="4"/>
    <path d="M96 124 L107 104 L150 104 L164 124 L157 145 L103 145Z" fill="#765238" stroke="#f2d18a" stroke-width="4"/>
    <path d="M106 113 L152 113 L156 128 L102 128Z" fill="#bd873f" stroke="#f5d894" stroke-width="3"/>
    <path d="M129 111 L129 128 M119 119 L139 119" stroke="#fff0b5" stroke-width="3"/>
    <path d="M62 43 L75 26 L102 29 L115 46 L104 53 L92 45 L80 53Z M58 101 L77 111 L105 102 L109 120 L80 137 L61 123Z" fill="#b68b4f" stroke="#f0cc83" stroke-width="4"/>
    <path d="M64 49 L75 44 M100 47 L110 49 M70 115 L80 122 L99 112" fill="none" stroke="#ffedb5" stroke-width="3"/>
    <circle cx="92" cy="36" r="5" fill="#79d8d1"/><circle cx="129" cy="119" r="4" fill="#71c8ca"/>
    <path d="M92 181 L92 211 M145 181 L145 211" stroke="#91633b" stroke-width="5"/>`,
  rattlesnake: `
    <g class="boss-motion"><path d="M162 194 Q212 177 204 117 L223 99" fill="none" stroke="#a47c42" stroke-width="16" stroke-linecap="round"/><circle cx="224" cy="95" r="13" fill="#e8c77d" stroke="#866536" stroke-width="5"/></g>
    <path d="M56 207 Q29 190 48 170 Q67 150 112 160 Q157 170 150 192 Q145 210 102 207 Q80 205 84 190 Q88 181 106 185" fill="none" stroke="#715338" stroke-width="27" stroke-linecap="round"/>
    <path d="M56 207 Q29 190 48 170 Q67 150 112 160 Q157 170 150 192 Q145 210 102 207 Q80 205 84 190 Q88 181 106 185" fill="none" stroke="#d2ae6c" stroke-width="18" stroke-linecap="round"/>
    <path d="M78 164 Q42 139 50 91 Q52 65 80 61 L90 105 L142 105 L152 61 Q180 65 182 91 Q190 139 142 170Z" fill="#88673e" stroke="#5d422b" stroke-width="6"/>
    <path d="M68 97 L81 109 L67 119 M164 97 L151 109 L165 119 M64 128 L81 140 M168 128 L151 140" fill="none" stroke="#e1c47e" stroke-width="5"/>
    <path d="M78 164 Q72 138 84 110 L145 110 Q158 144 142 170Z" fill="#b08b50" stroke="#715338" stroke-width="6"/>
    <path d="M68 77 Q74 45 116 45 Q158 45 164 77 L149 110 Q117 129 83 110Z" fill="#c9a567" stroke="#715338" stroke-width="6"/>
    <path d="M81 76 L104 82 M151 76 L128 82" stroke="#59472f" stroke-width="7"/>
    <circle cx="99" cy="83" r="5" fill="#e7d56f"/><circle cx="133" cy="83" r="5" fill="#e7d56f"/>
    <path class="snake-venom" d="M92 106 L99 120 L104 109 M128 109 L133 120 L140 106" fill="#d9f6b2" stroke="#9be75e" stroke-width="2"/>
    <path d="M107 103 L116 112 L125 103 M116 112 L116 124 L108 130 M116 124 L124 130" fill="none" stroke="#ad493c" stroke-width="4"/>`,
  "sand-scorpion": `
    <g class="boss-motion"><path d="M154 148 Q206 139 190 73 Q181 38 157 52 L165 69 Q181 64 178 83 Q179 111 150 115" fill="none" stroke="#a75e38" stroke-width="18"/><path class="scorpion-stinger" d="M158 46 L144 25 L148 66Z" fill="#fff1a8" stroke="#ffad5c" stroke-width="3"/></g>
    <ellipse cx="120" cy="160" rx="55" ry="49" fill="#c5824b" stroke="#7b452e" stroke-width="6"/>
    <path d="M72 143 Q43 119 28 140 L7 129 Q-3 153 18 164 Q-1 178 14 193 Q35 202 51 179 L72 181 M168 143 Q197 119 212 140 L233 129 Q243 153 222 164 Q241 178 226 193 Q205 202 189 179 L168 181" fill="#b86e40" stroke="#7b452e" stroke-width="7"/>
    <path d="M77 181 L49 208 M91 196 L75 225 M163 181 L191 208 M149 196 L165 225" stroke="#8b5033" stroke-width="9" stroke-linecap="round"/>
    <path d="M83 134 Q120 114 157 134 L148 161 L92 161Z" fill="#e2a35f"/>
    <path d="M87 169 Q120 181 153 169 M92 183 Q120 194 148 183 M94 197 Q120 207 146 197" fill="none" stroke="#f5c27b" stroke-width="3"/>
    <path d="M89 133 L107 138 M151 133 L133 138" stroke="#6b3b2b" stroke-width="5"/><circle cx="103" cy="140" r="5" fill="#ffd46c"/><circle cx="137" cy="140" r="5" fill="#ffd46c"/>`,
  "pharaoh-guardian": `
    <g class="boss-motion" fill="#bd9148" stroke="#67462f" stroke-width="6"><path d="M70 135 L37 155 L24 212 L56 216 L80 168Z"/><path d="M170 135 L203 155 L216 212 L184 216 L160 168Z"/></g>
    <path d="M71 125 L88 111 L152 111 L169 125 L161 220 L79 220Z" fill="#d5ae66" stroke="#755536" stroke-width="6"/>
    <path d="M70 82 L57 30 L96 57 Q120 45 144 57 L183 30 L170 82 L159 120 L120 139 L81 120Z" fill="#4f6473" stroke="#c89d51" stroke-width="7"/>
    <path d="M76 77 L98 84 M164 77 L142 84" stroke="#ead28e" stroke-width="7"/>
    <path d="M100 97 L140 97 L135 118 L120 128 L105 118Z" fill="#d5af6c"/>
    <path d="M93 158 L120 140 L147 158 L120 178Z" fill="#54879a" stroke="#f1d77d" stroke-width="5"/>
    <path d="M79 191 L161 191 M85 205 L155 205" stroke="#826544" stroke-width="5"/>`,
  "sand-wyrm": `
    <g class="boss-motion" fill="#b9783f" stroke="#70442f" stroke-width="6">
      <path d="M80 181 Q30 154 27 101 Q51 124 76 122 L96 151Z"/><path d="M160 181 Q210 154 213 101 Q189 124 164 122 L144 151Z"/>
    </g>
    <path d="M83 236 Q69 200 75 160 Q79 121 120 105 Q161 121 165 160 Q171 200 157 236Z" fill="#c99051" stroke="#73482f" stroke-width="7"/>
    <path d="M91 177 Q120 165 149 177 M88 197 Q120 187 152 197 M88 217 Q120 209 152 217" fill="none" stroke="#ecbf75" stroke-width="6"/>
    <path d="M67 89 Q68 31 120 24 Q172 31 173 89 L161 139 L79 139Z" fill="#d7a564" stroke="#73482f" stroke-width="7"/>
    <path d="M80 78 L103 88 M160 78 L137 88" stroke="#73482f" stroke-width="8"/>
    <circle cx="99" cy="86" r="5" fill="#ffef9d"/><circle cx="141" cy="86" r="5" fill="#ffef9d"/>
    <ellipse cx="120" cy="113" rx="35" ry="28" fill="#58382d" stroke="#f1c47b" stroke-width="5"/>
    <path d="M91 103 L101 117 L108 100 M149 103 L139 117 L132 100 M94 126 L105 114 L111 131 M146 126 L135 114 L129 131" fill="#f8dfac"/>`,
  "monkey-king": `
    <path d="M46 161 Q17 194 40 222 Q59 239 70 215 Q56 202 70 187" fill="none" stroke="#8c4e2d" stroke-width="17" stroke-linecap="round"/>
    <path d="M54 133 Q31 102 49 67 Q68 31 121 32 Q174 33 191 72 Q204 103 181 139 L165 206 L76 206Z" fill="#a96c3e" stroke="#533a2b" stroke-width="7"/>
    <path d="M48 72 L61 29 L92 51 L117 16 L143 50 L179 27 L190 77Z" fill="#d9a83b" stroke="#6b4c29" stroke-width="7"/>
    <path d="M66 86 Q89 67 108 88 M132 88 Q151 67 173 86" fill="none" stroke="#4b352a" stroke-width="9"/>
    <circle cx="91" cy="93" r="7" fill="#ffe88a"/><circle cx="150" cy="93" r="7" fill="#ffe88a"/>
    <ellipse cx="120" cy="119" rx="39" ry="27" fill="#d49865" stroke="#533a2b" stroke-width="5"/>
    <path d="M95 128 Q120 145 146 128 M77 158 L163 158 M82 173 L158 173" fill="none" stroke="#f0c45f" stroke-width="8"/>
    <path d="M57 159 L22 184 M182 159 L218 184" stroke="#a96c3e" stroke-width="20" stroke-linecap="round"/>`,
  "ancient-crocodile": `
    <path d="M42 126 Q22 94 35 65 L57 78 L69 46 L89 72 L112 42 L132 70 L158 48 L170 78 L201 66 L190 116 L212 139 L185 164 L59 164Z" fill="#58734d" stroke="#293d34" stroke-width="7"/>
    <path d="M56 115 Q20 106 11 126 Q30 151 87 154 L177 148 L207 132 L183 111Z" fill="#84965d" stroke="#293d34" stroke-width="7"/>
    <path d="M62 145 L76 164 L87 146 L101 165 L112 146 L127 164 L139 144 L153 159" fill="#f0dfb0" stroke="#554b38" stroke-width="3"/>
    <circle cx="76" cy="103" r="7" fill="#ffd971"/><circle cx="142" cy="101" r="7" fill="#ffd971"/>
    <path d="M45 178 Q115 202 183 175 M55 191 Q119 214 169 188" fill="none" stroke="#42624b" stroke-width="9"/>
    <path d="M53 138 Q44 161 32 177 M169 146 Q181 165 195 179" stroke="#58734d" stroke-width="17" stroke-linecap="round"/>`,
  "shadow-panther": `
    <path d="M49 161 Q22 190 44 222 Q61 237 72 211 Q56 195 76 177" fill="none" stroke="#171b24" stroke-width="18" stroke-linecap="round"/>
    <path d="M47 125 Q36 85 61 57 L48 24 L86 43 Q119 27 151 43 L190 24 L177 61 Q202 97 182 133 L168 198 L71 198Z" fill="#171c27" stroke="#05080f" stroke-width="8"/>
    <path d="M54 77 L71 52 L91 75 M147 75 L168 52 L185 78" fill="#252b38" stroke="#05080f" stroke-width="5"/>
    <path d="M68 92 L106 101 M172 92 L134 101" stroke="#b6ff78" stroke-width="8"/>
    <ellipse cx="89" cy="102" rx="7" ry="5" fill="#eaff8c"/><ellipse cx="151" cy="102" rx="7" ry="5" fill="#eaff8c"/>
    <path d="M98 122 Q120 133 142 122 Q135 151 120 153 Q105 151 98 122Z" fill="#56606b" stroke="#0a0d14" stroke-width="5"/>
    <path d="M68 159 Q120 178 172 159" fill="none" stroke="#74858a" stroke-width="6"/>`,
  "gorilla-titan": `
    <path d="M37 97 Q22 54 61 37 L88 56 Q120 39 152 56 L180 37 Q218 60 196 105 L181 135 L200 211 L160 224 L141 178 L99 178 L79 224 L40 211 L59 135Z" fill="#4a403a" stroke="#211d1b" stroke-width="8"/>
    <path d="M57 65 L31 31 L80 47 M183 65 L209 31 L160 47" fill="#69736b" stroke="#282b28" stroke-width="8"/>
    <path d="M69 91 Q92 77 108 95 M132 95 Q148 77 171 91" fill="none" stroke="#171a19" stroke-width="12"/>
    <circle cx="91" cy="99" r="5" fill="#e9d47b"/><circle cx="149" cy="99" r="5" fill="#e9d47b"/>
    <path d="M79 118 Q120 136 161 118 L151 145 Q120 159 89 145Z" fill="#b1a17f" stroke="#36342e" stroke-width="5"/>
    <path d="M72 157 L168 157 M82 170 L158 170" stroke="#a18e66" stroke-width="9"/>
    <path d="M38 115 L12 174 L42 190 M202 115 L228 174 L198 190" fill="none" stroke="#4a403a" stroke-width="22" stroke-linecap="round"/>`,
  "ancient-sloth-king": `
    <path d="M49 132 Q13 118 18 78 Q23 46 48 53 Q33 85 62 99" fill="none" stroke="#514738" stroke-width="18" stroke-linecap="round"/>
    <path d="M172 130 Q213 112 202 72 Q195 43 174 52 Q191 83 159 100" fill="none" stroke="#514738" stroke-width="18" stroke-linecap="round"/>
    <path d="M48 135 Q26 88 47 48 Q74 12 121 16 Q170 12 194 53 Q211 91 185 142 L177 234 L57 234Z" fill="#66704d" stroke="#303b30" stroke-width="9"/>
    <path d="M60 62 Q80 39 103 54 M139 54 Q164 39 182 62" fill="none" stroke="#8d9668" stroke-width="9"/>
    <path d="M67 87 Q93 70 109 88 M133 88 Q150 70 173 87" fill="none" stroke="#26332d" stroke-width="10"/>
    <ellipse cx="91" cy="95" rx="8" ry="6" fill="#ffe16f"/><ellipse cx="151" cy="95" rx="8" ry="6" fill="#ffe16f"/>
    <path d="M96 115 Q120 132 145 115 Q143 153 120 159 Q99 151 96 115Z" fill="#b5a17a" stroke="#3b4536" stroke-width="6"/>
    <path d="M62 163 L177 163 M58 184 L181 184 M65 205 L175 205" stroke="#d3a948" stroke-width="7"/>
    <path d="M72 170 L82 180 L72 190 M120 166 L130 177 L120 188 M166 170 L156 180 L166 190" fill="none" stroke="#f2d875" stroke-width="4"/>
    <path d="M52 72 Q84 91 63 119 Q48 140 76 159 M187 73 Q158 96 181 120 Q198 140 165 159" fill="none" stroke="#405b39" stroke-width="11" stroke-linecap="round"/>
    <path d="M64 103 Q43 95 43 79 Q61 81 70 95 M176 104 Q197 96 197 80 Q180 82 170 96 M75 145 Q55 145 50 131 Q67 128 78 139 M164 145 Q184 145 190 131 Q173 128 161 139" fill="#83a653" stroke="#405b39" stroke-width="4"/>`,
  "aetherwing": `
    <g class="boss-motion" fill="#d9f7ff" stroke="#5498b8" stroke-width="5" stroke-linejoin="round">
      <path d="M94 111 Q48 41 5 38 L26 75 L10 82 L43 103 L22 111 L75 139Z M146 111 Q192 41 235 38 L214 75 L230 82 L197 103 L218 111 L165 139Z"/>
      <path d="M18 45 L80 117 M222 45 L160 117" fill="none" stroke="#fff3a8" stroke-width="5"/>
    </g>
    <path d="M84 131 Q120 104 156 131 L152 199 L120 232 L88 199Z" fill="#8bbcd0" stroke="#46768c" stroke-width="6"/>
    <path d="M81 76 Q120 37 159 76 L152 121 L120 146 L88 121Z" fill="#eafcff" stroke="#46768c" stroke-width="6"/>
    <path d="M86 89 L108 96 M154 89 L132 96" stroke="#4c829b" stroke-width="8"/>
    <path d="M91 96 L106 98 M149 96 L134 98" stroke="#fff58b" stroke-width="5"/>
    <path d="M106 111 L134 111 L120 132Z" fill="#e6b951" stroke="#846735" stroke-width="4"/>
    <path d="M101 193 L87 220 L102 215 M139 193 L153 220 L138 215" fill="none" stroke="#d4ae53" stroke-width="8" stroke-linecap="round"/>`,
  "tempest-horn": `
    <g class="boss-motion" fill="none" stroke="#ffe99c" stroke-width="17" stroke-linecap="round">
      <path d="M74 90 Q20 91 25 48 Q29 18 59 26 Q43 38 53 53 Q61 64 79 58 M166 90 Q220 91 215 48 Q211 18 181 26 Q197 38 187 53 Q179 64 161 58"/>
    </g>
    <path d="M45 138 Q48 89 120 86 Q192 89 195 138 L180 218 L151 230 L143 196 L97 196 L89 230 L60 218Z" fill="#8397a8" stroke="#364f68" stroke-width="7"/>
    <path d="M65 131 L84 105 L120 118 L156 105 L175 131 L160 174 L120 190 L80 174Z" fill="#496880" stroke="#c5eaff" stroke-width="5"/>
    <path d="M81 72 Q120 47 159 72 L155 117 L120 145 L85 117Z" fill="#dce8e7" stroke="#4b667a" stroke-width="6"/>
    <path d="M90 88 L108 94 M150 88 L132 94" stroke="#ffe57c" stroke-width="7"/>
    <path d="M110 109 L130 109 L120 121Z" fill="#425268"/>
    <path d="M120 133 L111 154 L123 151 L116 175" fill="none" stroke="#fff394" stroke-width="5"/>`,
  "zephyr-serpent": `
    <g class="boss-motion" fill="none" stroke-linecap="round">
      <path d="M65 174 C-4 216 5 105 74 119 C137 131 166 221 221 173 C239 157 226 133 204 136" stroke="#4e8cab" stroke-width="33"/>
      <path d="M65 174 C-4 216 5 105 74 119 C137 131 166 221 221 173 C239 157 226 133 204 136" stroke="#bceff2" stroke-width="22"/>
      <path d="M20 184 Q59 226 104 197 M150 96 Q195 72 222 106" stroke="#ecffff" stroke-width="4"/>
    </g>
    <path d="M64 107 L48 69 L76 78 L90 43 L108 68 Q133 56 154 71 L177 48 L177 80 Q199 97 184 121 L159 140 L113 134 L87 146Z" fill="#bdebf0" stroke="#568ba0" stroke-width="6" stroke-linejoin="round"/>
    <path d="M104 92 L123 97 M166 89 L149 97" stroke="#50798b" stroke-width="7"/>
    <circle cx="117" cy="99" r="5" fill="#fff49d"/><circle cx="153" cy="99" r="5" fill="#fff49d"/>
    <path d="M120 117 Q139 126 158 115" fill="none" stroke="#426f84" stroke-width="5"/>
    <path d="M42 129 Q21 108 28 88 M188 137 Q215 126 216 113" fill="none" stroke="#eaffff" stroke-width="4"/>`,
  "solar-phoenix": `
    <g class="boss-motion" fill="#f3a83b" stroke="#bd6930" stroke-width="5" stroke-linejoin="round">
      <path d="M91 118 Q43 37 6 50 L31 77 L9 89 L45 101 L22 119 L78 146Z M149 118 Q197 37 234 50 L209 77 L231 89 L195 101 L218 119 L162 146Z"/>
      <path d="M23 63 L80 125 M217 63 L160 125" fill="none" stroke="#fff0a1" stroke-width="7"/>
    </g>
    <path d="M87 128 Q120 104 153 128 L148 190 L120 234 L92 190Z" fill="#f5c055" stroke="#b86c32" stroke-width="6"/>
    <path d="M85 81 Q120 47 155 81 L149 116 L120 141 L91 116Z" fill="#ffe393" stroke="#c58339" stroke-width="6"/>
    <path d="M89 70 L96 37 L110 58 L121 22 L132 58 L146 37 L151 70" fill="#ffb747" stroke="#e47736" stroke-width="5"/>
    <path d="M94 91 L109 96 M146 91 L131 96" stroke="#a9572d" stroke-width="6"/>
    <path d="M108 108 L132 108 L120 127Z" fill="#cb6f30"/>
    <path d="M104 190 L90 229 L112 210 L120 243 L128 210 L150 229 L136 190" fill="#ffcf62" stroke="#ec8b38" stroke-width="5"/>`,
  "titan-of-the-storm": `
    <g class="titan-vortex" fill="none" stroke="#8fdfff" stroke-width="5" opacity=".8">
      <ellipse cx="120" cy="145" rx="111" ry="78" transform="rotate(-18 120 145)"/>
      <ellipse cx="120" cy="145" rx="99" ry="101" transform="rotate(22 120 145)"/>
    </g>
    <g class="boss-motion" fill="#577a9b" stroke="#b6eaff" stroke-width="5" stroke-linejoin="round">
      <path d="M81 97 L53 57 L18 76 L30 109 L11 132 L36 155 L25 184 L65 191 L86 153Z"/>
      <path d="M159 97 L187 57 L222 76 L210 109 L229 132 L204 155 L215 184 L175 191 L154 153Z"/>
      <path d="M33 95 L50 75 L67 99 L52 117Z M207 95 L190 75 L173 99 L188 117Z" fill="#d0b76a"/>
    </g>
    <path d="M75 110 Q62 135 76 157 Q63 177 84 190 Q67 207 89 217 Q105 235 120 231 Q135 235 151 217 Q173 207 156 190 Q177 177 164 157 Q178 135 165 110Z" fill="#607f9c" stroke="#b4e8fa" stroke-width="6"/>
    <path d="M80 139 L100 123 L120 135 L140 123 L160 139 L149 174 L120 193 L91 174Z" fill="#435a78" stroke="#e3c36c" stroke-width="6"/>
    <path d="M120 135 L108 157 L121 154 L113 180 L134 150 L121 152 L132 135Z" fill="#fff4a8"/>
    <path d="M83 76 L72 44 L98 52 L120 19 L142 52 L168 44 L157 76 L154 109 L120 129 L86 109Z" fill="#4a6481" stroke="#d1eff8" stroke-width="6" stroke-linejoin="round"/>
    <path d="M90 77 L108 84 M150 77 L132 84" stroke="#e7c86e" stroke-width="8"/>
    <path class="titan-eyes" d="M92 87 L109 90 L105 96 L94 94Z M148 87 L131 90 L135 96 L146 94Z" fill="#b5faff"/>
    <path d="M101 109 L120 117 L139 109" fill="none" stroke="#a7e7f7" stroke-width="5"/>
    <path d="M24 161 L15 182 L26 180 L19 204 M215 157 L225 179 L213 176 L221 204" fill="none" stroke="#fff49a" stroke-width="6"/>`,
};
const newBossAttacks = {
  "giant-owl": { first: { name: "FEATHER STORM", shape: "area", count: 3, radius: 39, delay: 780 } },
  "deer-king": { first: { name: "NATURE CHARGE", shape: "lane", delay: 800, size: 60 } },
  "alpha-wolf": { first: { name: "PREDATOR RUSH", shape: "lane", delay: 660, size: 54 } },
  "woodland-guardian": { first: { name: "ROOT SLAM", shape: "area", count: 2, radius: 54, delay: 850 } },
  "forest-titan": { first: { name: "TITAN SLAM", shape: "area", count: 1, radius: 70, delay: 950 }, second: { name: "FOREST FURY", shape: "area", count: 3, radius: 48, delay: 760 } },
  "emperor-penguin": { first: { name: "ICE SLIDE", shape: "lane", delay: 780, size: 60 } },
  "giant-seal": { first: { name: "SNOW WAVE", shape: "lane", delay: 850, size: 76 } },
  "snow-fox-spirit": { first: { name: "SPIRIT DASH", shape: "area", count: 2, radius: 42, delay: 700 } },
  "yeti": { first: { name: "GLACIER SMASH", shape: "area", count: 1, radius: 65, delay: 900 } },
  "ice-dragon": {
    first: { name: "FROST BREATH", effect: "frost-breath", shape: "lane", delay: 850, size: 90 },
    alternate: { name: "ICEFALL", effect: "icefall", shape: "area", count: 3, radius: 42, delay: 850 },
    second: { name: "FROST STORM", effect: "frost-storm", shape: "area", count: 3, radius: 49, delay: 760 },
  },
  "giant-camel": {
    first: { name: "SAND SPIT", effect: "sand-spit", shape: "area", count: 2, radius: 42, delay: 800 },
    alternate: { name: "STAMPEDE", effect: "stampede", shape: "lane", delay: 850, size: 65 },
  },
  rattlesnake: {
    first: { name: "POISON STRIKE", warningName: "RATTLE WARNING", effect: "rattle", shape: "area", count: 1, radius: 55, delay: 850 },
    alternate: { name: "VENOM POOL", warningName: "RATTLE WARNING · VENOM POOL", effect: "venom-pool-strike", shape: "area", count: 1, radius: 52, delay: 850, venomPool: true },
  },
  "sand-scorpion": {
    first: { name: "BURROW", warningName: "BURROW STRIKE", effect: "burrow-strike", shape: "area", count: 1, radius: 55, delay: 900, burrow: true },
    alternate: { name: "STINGER BARRAGE", effect: "stinger-barrage", shape: "area", count: 3, radius: 40, delay: 800 },
  },
  "pharaoh-guardian": { first: { name: "CURSE BLAST", shape: "area", count: 1, radius: 68, delay: 900 } },
  "sand-wyrm": { first: { name: "BURROW STRIKE", shape: "area", count: 1, radius: 65, delay: 850 }, second: { name: "SANDSTORM FURY", shape: "lane", delay: 760, size: 100 } },
  "monkey-king": { first: { name: "BANANA BARRAGE", shape: "area", count: 3, radius: 40, delay: 900 } },
  "ancient-crocodile": { first: { name: "RIVER CHARGE", shape: "lane", delay: 760, size: 70 } },
  "shadow-panther": { first: { name: "SHADOW DASH", shape: "lane", delay: 420, size: 58 } },
  "gorilla-titan": { first: { name: "GROUND SMASH", shape: "area", count: 3, radius: 48, delay: 850 } },
  "ancient-sloth-king": {
    first: { name: "TITAN SLAM", warningName: "EARTH SHAKER", shape: "area", count: 1, radius: 78, delay: 1050 },
    second: { name: "JUNGLE FURY", shape: "area", count: 3, radius: 52, delay: 520 },
  },
  "aetherwing": { first: { name: "THUNDER DIVE", shape: "lane", delay: 800, size: 60 } },
  "tempest-horn": { first: { name: "STORM CHARGE", shape: "lane", delay: 850, size: 72 } },
  "zephyr-serpent": { first: { name: "HURRICANE STRIKE", shape: "area", count: 3, radius: 45, delay: 820 } },
  "solar-phoenix": { first: { name: "SOLAR FLARE", shape: "area", count: 2, radius: 55, delay: 900 } },
  "titan-of-the-storm": {
    first: { name: "STORM SMASH", shape: "area", count: 1, radius: 78, delay: 1050 },
    second: { name: "SKYFALL TEMPEST", effect: "skyfall-tempest", shape: "area", count: 3, radius: 50, delay: 800 },
  },
};
const aquaPhaseAttacks = {
  "giant-squid": { name: "TENTACLE STRIKE", effect: "tentacle-strike", shape: "area", count: 3, radius: 45, delay: 760 },
  "great-white-shark": { name: "FEEDING FRENZY", effect: "feeding-frenzy", shape: "lane", size: 58, delay: 700 },
};
const newBossVictories = {
  "giant-owl": "The woods fall quiet.", "deer-king": "The grove is at peace.",
  "alpha-wolf": "The pack retreats.", "woodland-guardian": "The roots settle.",
  "forest-titan": "Wildwood's heart is free.", "emperor-penguin": "The frozen coast is clear.",
  "giant-seal": "Calm returns to the bay.", "snow-fox-spirit": "The winter spirit rests.",
  "yeti": "The stronghold is yours.", "ice-dragon": "The frost begins to thaw.",
  "giant-camel": "The crossing is clear.", rattlesnake: "The dunes are safe.",
  "sand-scorpion": "The pit falls silent.", "pharaoh-guardian": "The temple yields its secrets.",
  "sand-wyrm": "The desert empire is at peace.",
  "monkey-king": "The canopy welcomes its guests.",
  "ancient-crocodile": "The river runs clear again.",
  "shadow-panther": "The shadows grow quiet.",
  "gorilla-titan": "The valley stands in peace.",
  "ancient-sloth-king": "The Sleeping Guardian rests once more.",
  "aetherwing": "The clouds are calm again.", "tempest-horn": "The highlands shine after the storm.",
  "zephyr-serpent": "Gentle winds return to the reefs.", "solar-phoenix": "The sanctuary glows in peace.",
  "titan-of-the-storm": "The heavens are free.",
};
function newBossSvg(style, context) {
  const gradient = `boss-shading-${style}-${context}`;
  const mask = `boss-mask-${style}-${context}`;
  const art = newBossArtwork[style];
  return `<svg viewBox="0 0 240 260" role="presentation">
    <defs>
      <linearGradient id="${gradient}" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity=".36"/>
        <stop offset=".45" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#081320" stop-opacity=".38"/>
      </linearGradient>
      <mask id="${mask}" style="mask-type:alpha">${art}</mask>
    </defs>
    ${art}
    <rect width="240" height="260" fill="url(#${gradient})" mask="url(#${mask})"/>
  </svg>`;
}
let newBossAttackCount = 0;
const futureHeroArt = {
  owl: {
    fur: "#bd8f65", shade: "#694d42", light: "#f6dbac",
    back: '<path d="M45 113 Q13 111 18 153 Q32 170 52 146 M115 113 Q147 111 142 153 Q128 170 108 146" fill="#9a7056"/>',
    ears: '<path d="M45 62 L42 27 L66 42 M115 62 L118 27 L94 42" fill="#9a7056"/>',
    face: '<ellipse cx="64" cy="69" rx="14" ry="16" fill="#f6dbac"/><ellipse cx="96" cy="69" rx="14" ry="16" fill="#f6dbac"/><path d="M74 81 L86 81 L80 91 Z" fill="#e6a747"/>',
  },
  deer: {
    fur: "#c89264", shade: "#805b47", light: "#f5d6af",
    back: '<path d="M65 149 Q20 145 25 168 Q33 178 65 163Z" fill="#f5d6af"/>',
    ears: '<path d="M52 48 L45 20 M45 29 L34 20 M45 29 L55 18 M108 48 L115 20 M115 29 L126 20 M115 29 L105 18" fill="none" stroke-width="5"/><path d="M48 53 Q25 35 26 58 L47 70 M112 53 Q135 35 134 58 L113 70" fill="#c89264"/>',
    face: '<ellipse cx="80" cy="83" rx="20" ry="11" fill="#f5d6af"/><path d="M76 78 L84 78 L80 84 Z" fill="#694d42"/>',
  },
  raccoon: {
    fur: "#96a2a3", shade: "#485b64", light: "#e9e9d8",
    back: '<path d="M45 143 Q15 123 12 153 Q13 174 38 173" fill="#7c8b91"/><path d="M17 141 L33 150 M14 153 L29 162" fill="none" stroke="#45545d" stroke-width="6"/>',
    ears: '<path d="M43 57 L40 28 L63 42 M117 57 L120 28 L97 42" fill="#7c8b91"/>',
    face: '<path d="M48 65 Q60 51 77 65 L77 78 Q60 85 48 73 M112 65 Q100 51 83 65 L83 78 Q100 85 112 73" fill="#48535a"/><ellipse cx="80" cy="85" rx="17" ry="9" fill="#e9e9d8"/>',
  },
  beaver: {
    fur: "#a87750", shade: "#624737", light: "#e3bc8c",
    back: '<path d="M48 143 Q15 130 13 154 Q12 183 49 177 Z" fill="#6a5142"/><path d="M21 150 L38 168 M19 161 L29 172 M32 143 L43 154" fill="none" stroke="#a27e60" stroke-width="2"/>',
    ears: '<circle cx="47" cy="48" r="12" fill="#a87750"/><circle cx="113" cy="48" r="12" fill="#a87750"/>',
    face: '<ellipse cx="80" cy="81" rx="22" ry="11" fill="#e3bc8c"/><path d="M73 87 L73 99 L80 99 L80 88 M80 88 L80 99 L87 99 L87 87" fill="#fff5df"/>',
  },
  hedgehog: {
    fur: "#bf9a79", shade: "#644d43", light: "#f6dcc0",
    back: '<path d="M35 116 L19 95 L34 93 L20 75 L36 73 L28 54 L48 57 L57 42 L104 42 L114 57 L132 54 L124 73 L140 75 L126 93 L141 95 L125 116 Z" fill="#755447"/>',
    ears: '<circle cx="48" cy="54" r="10" fill="#d2a787"/><circle cx="112" cy="54" r="10" fill="#d2a787"/>',
    face: '<ellipse cx="80" cy="83" rx="23" ry="12" fill="#f6dcc0"/><circle cx="80" cy="80" r="4" fill="#513a34"/>',
  },
  penguin: {
    fur: "#536c7d", shade: "#304757", light: "#f4f4e9",
    back: '<path d="M42 110 Q16 114 23 155 L48 141 M118 110 Q144 114 137 155 L112 141" fill="#536c7d"/>',
    ears: "",
    face: '<ellipse cx="80" cy="74" rx="32" ry="26" fill="#f4f4e9"/><path d="M90 77 L122 83 L91 92Z" fill="#efa842"/>',
  },
  seal: {
    fur: "#a8c9cd", shade: "#56818b", light: "#e6f4ee",
    back: '<path d="M49 148 Q18 158 24 179 Q43 180 58 165 M111 148 Q142 158 136 179 Q117 180 102 165" fill="#82afb7"/>',
    ears: "",
    face: '<ellipse cx="80" cy="83" rx="21" ry="12" fill="#e6f4ee"/><path d="M58 82 L39 78 M58 88 L38 89 M102 82 L121 78 M102 88 L122 89" fill="none" stroke-width="2"/><circle cx="80" cy="80" r="4" fill="#385a65"/>',
  },
  "snow-fox": {
    fur: "#e5f0ec", shade: "#86a2ad", light: "#ffffff",
    back: '<path d="M50 132 Q5 96 8 145 Q7 184 54 177 L65 158Z" fill="#e5f0ec"/><path d="M9 134 Q2 172 32 177 Q17 165 17 150Z" fill="#fff" stroke="none"/>',
    ears: '<path d="M46 59 L43 28 L66 44 M114 59 L117 28 L94 44" fill="#e5f0ec"/><path d="M48 49 L48 37 L57 44 M112 49 L112 37 L103 44" fill="#e6c6c6" stroke="none"/>',
    face: '<path d="M51 79 Q80 100 109 79 Q102 97 80 99 Q58 97 51 79" fill="#fff"/><circle cx="80" cy="82" r="4" fill="#536b75"/>',
  },
  "polar-bear": {
    fur: "#e1ece6", shade: "#8caab1", light: "#ffffff",
    back: '<circle cx="43" cy="149" r="10" fill="#e1ece6"/>',
    ears: '<circle cx="46" cy="45" r="14" fill="#e1ece6"/><circle cx="114" cy="45" r="14" fill="#e1ece6"/><circle cx="46" cy="45" r="6" fill="#b9c9c6" stroke="none"/><circle cx="114" cy="45" r="6" fill="#b9c9c6" stroke="none"/>',
    face: '<ellipse cx="80" cy="83" rx="22" ry="12" fill="#fff"/><path d="M73 80 Q80 75 87 80 L83 86 L77 86 Z" fill="#506c75"/>',
  },
  reindeer: {
    fur: "#a97d5b", shade: "#6b4c3b", light: "#ecd2af",
    back: '<path d="M63 148 Q21 150 28 168 L63 162Z" fill="#ecd2af"/>',
    ears: '<path d="M52 49 L41 19 L29 14 M41 19 L36 6 M42 27 L27 23 M108 49 L119 19 L131 14 M119 19 L124 6 M118 27 L133 23" fill="none" stroke-width="6"/><path d="M50 54 Q26 40 29 62 L48 70 M110 54 Q134 40 131 62 L112 70" fill="#a97d5b"/>',
    face: '<ellipse cx="80" cy="83" rx="21" ry="12" fill="#ecd2af"/><ellipse cx="80" cy="80" rx="5" ry="4" fill="#624737"/>',
  },
  camel: {
    fur: "#d8aa71", shade: "#916744", light: "#f4d8a6",
    back: '<path d="M91 139 Q99 102 110 109 Q120 74 130 109 Q142 94 146 124 L142 158 L109 157Z" fill="#bf8e5c"/>',
    ears: '<path d="M48 53 Q31 34 31 58 L48 69 M112 53 Q129 34 129 58 L112 69" fill="#d8aa71"/>',
    face: '<ellipse cx="80" cy="84" rx="23" ry="13" fill="#f4d8a6"/><path d="M72 82 L75 82 M85 82 L88 82" fill="none" stroke-width="4"/>',
  },
  "horned-lizard": {
    fur: "#c89d6b", shade: "#826148", light: "#f3d9a8",
    back: '<path d="M43 130 L19 118 L34 143 L17 151 L45 157 M117 130 L141 118 L126 143 L143 151 L115 157" fill="#c89d6b"/>',
    ears: '<path d="M45 56 L31 31 L51 43 L56 24 L67 40 M115 56 L129 31 L109 43 L104 24 L93 40" fill="#c89d6b"/>',
    face: '<ellipse cx="80" cy="83" rx="23" ry="11" fill="#f3d9a8"/><path d="M60 51 L65 55 M100 51 L95 55" stroke-width="3"/>',
  },
  "fennec-fox": {
    fur: "#efd099", shade: "#ac825a", light: "#fff1d2",
    back: '<path d="M65 140 Q11 127 14 158 Q19 184 65 168 Z" fill="#efd099"/><path d="M14 156 Q12 178 31 176 L37 168 Q24 169 14 156" fill="#fff1d2" stroke="none"/>',
    ears: '<path d="M45 61 Q20 39 25 5 Q55 12 66 44 M115 61 Q140 39 135 5 Q105 12 94 44" fill="#efd099"/><path d="M43 48 Q32 29 32 17 Q48 21 55 42 M117 48 Q128 29 128 17 Q112 21 105 42" fill="#eebdb0" stroke="none"/>',
    face: '<ellipse cx="80" cy="83" rx="20" ry="10" fill="#fff1d2"/><circle cx="80" cy="80" r="4" fill="#795641"/>',
  },
  "desert-scorpion": {
    fur: "#db9663", shade: "#8b503b", light: "#f5c69a",
    back: '<path d="M109 138 Q147 125 137 89 Q132 73 144 62 Q158 49 144 37 L132 44 L140 52 Q121 58 122 79 Q128 113 108 117" fill="#c7784f"/><path d="M43 123 Q14 113 18 139 Q22 151 39 143 M117 123 Q146 113 142 139 Q138 151 121 143" fill="#db9663"/>',
    ears: "",
    face: '<path d="M60 84 Q80 94 100 84" fill="none" stroke-width="3"/><path d="M49 59 L66 62 M111 59 L94 62" fill="none" stroke-width="4"/>',
  },
  rattlesnake: {
    fur: "#bfad72", shade: "#77643e", light: "#e8d7a3",
    back: '<path d="M47 140 Q5 133 16 168 Q24 190 58 175 M114 145 Q142 130 138 109" fill="none" stroke="#77643e" stroke-width="17"/><path d="M47 140 Q5 133 16 168 Q24 190 58 175 M114 145 Q142 130 138 109" fill="none" stroke="#bfad72" stroke-width="10"/><circle cx="138" cy="104" r="8" fill="#e8c66c"/>',
    ears: "",
    face: '<path d="M53 54 L65 59 M107 54 L95 59" fill="none" stroke-width="4"/><path d="M70 84 Q80 89 90 84 M80 89 L80 97 L75 101 M80 97 L85 101" fill="none" stroke-width="2"/>',
  },
  monkey: {
    fur: "#a96c3e", shade: "#633d2c", light: "#e7bd8c",
    back: '<path d="M111 145 Q145 132 137 103 Q131 83 145 75 Q158 68 146 55 L135 61 L141 68 Q124 73 125 96 Q132 122 109 126" fill="none" stroke="#8b512f" stroke-width="13"/>',
    ears: '<circle cx="45" cy="65" r="16" fill="#a96c3e"/><circle cx="115" cy="65" r="16" fill="#a96c3e"/><circle cx="45" cy="65" r="8" fill="#e7bd8c"/><circle cx="115" cy="65" r="8" fill="#e7bd8c"/>',
    face: '<ellipse cx="80" cy="82" rx="26" ry="20" fill="#e7bd8c"/><path d="M70 85 Q80 91 90 85" fill="none" stroke="#633d2c" stroke-width="3"/>',
  },
  parrot: {
    fur: "#28a879", shade: "#17624f", light: "#f4d45c",
    back: '<path d="M104 146 L142 193 L119 181 L107 202 L94 166Z" fill="#ee6543"/>',
    ears: '<path d="M57 53 Q45 15 71 33 Q81 41 80 57 M96 53 Q106 18 123 31 Q127 49 107 62" fill="#ee6543"/>',
    face: '<ellipse cx="80" cy="76" rx="22" ry="19" fill="#e8f4d7"/><path d="M98 71 Q133 67 130 90 L114 106 L108 91 L97 90Z" fill="#f3b83e"/>',
  },
  crocodile: {
    fur: "#6d8d58", shade: "#3d5d42", light: "#aaba78",
    back: '<path d="M59 137 Q5 142 -30 103 Q-26 164 55 174Z" fill="#6d8d58"/><path d="M-19 118 L-12 108 L-5 125 L2 115 L9 132 L16 123 L23 139" fill="none" stroke="#3d5d42" stroke-width="4"/>',
    ears: '<path d="M48 53 L56 42 L64 52 M96 52 L104 42 L112 53" fill="#6d8d58"/>',
    face: '<path d="M76 78 Q101 72 120 82 L151 89 Q158 93 154 105 Q129 115 102 110 L76 106Z" fill="#aaba78"/><path d="M111 104 L116 110 L121 105 M132 104 L137 109 L142 103" fill="none" stroke="#f3edc6" stroke-width="3"/><circle cx="137" cy="93" r="3" fill="#3d5d42"/>',
  },
  panther: {
    fur: "#252c32", shade: "#11181d", light: "#73877c",
    back: '<path d="M53 151 Q5 163 16 117 Q19 103 29 104" fill="none" stroke="#252c32" stroke-width="12" stroke-linecap="round"/>',
    ears: '<path d="M46 63 L39 30 L66 48 M114 63 L121 30 L94 48" fill="#252c32"/><path d="M48 51 L46 39 L57 48 M112 51 L114 39 L103 48" fill="#a7b976" stroke="none"/>',
    face: '<path d="M55 75 Q80 60 105 75 L99 98 Q80 111 61 98Z" fill="#73877c"/><ellipse cx="67" cy="77" rx="5" ry="4" fill="#dfff78"/><ellipse cx="93" cy="77" rx="5" ry="4" fill="#dfff78"/>',
  },
  gorilla: {
    fur: "#51473e", shade: "#2b2926", light: "#9b8a76",
    back: '<path d="M48 122 Q18 130 24 158 L48 166 M112 122 Q142 130 136 158 L112 166" fill="#51473e"/>',
    ears: '<circle cx="45" cy="62" r="13" fill="#51473e"/><circle cx="115" cy="62" r="13" fill="#51473e"/><path d="M45 115 L30 139 M115 115 L130 139" stroke="#51473e" stroke-width="10"/>',
    face: '<ellipse cx="80" cy="82" rx="27" ry="23" fill="#9b8a76"/><path d="M61 79 Q69 73 76 80 M99 79 Q91 73 84 80" fill="none" stroke="#2b2926" stroke-width="5"/><path d="M66 91 Q80 101 94 91" fill="none" stroke="#2b2926" stroke-width="4"/>',
  },
  hawk: {
    fur: "#b78352", shade: "#65473d", light: "#f5deaa",
    back: '<path d="M48 112 Q7 98 12 145 L44 160 M112 112 Q153 98 148 145 L116 160" fill="#996a46"/>',
    ears: '<path d="M48 48 L38 24 L64 39 M112 48 L122 24 L96 39" fill="#b78352"/>',
    face: '<path d="M63 78 L97 78 L80 99Z" fill="#e6ad47"/><path d="M49 58 L70 63 M111 58 L90 63" fill="none" stroke-width="5"/>',
  },
  falcon: {
    fur: "#8199b2", shade: "#405774", light: "#e8f2ed",
    back: '<path d="M49 110 Q10 88 15 147 L45 160 M111 110 Q150 88 145 147 L115 160" fill="#627f9d"/>',
    ears: '<path d="M50 46 L43 23 L64 38 M110 46 L117 23 L96 38" fill="#8199b2"/>',
    face: '<path d="M57 72 L65 86 M103 72 L95 86" stroke="#405774" stroke-width="6"/><path d="M68 79 L92 79 L80 96Z" fill="#e6bf63"/>',
  },
  "mountain-goat": {
    fur: "#ece9da", shade: "#8c918d", light: "#fffaf0",
    back: '<path d="M55 150 Q25 142 30 166 L55 163Z" fill="#d7d9d0"/>',
    ears: '<path d="M53 45 Q35 24 48 10 M107 45 Q125 24 112 10" fill="none" stroke="#867969" stroke-width="8"/><path d="M47 54 Q25 44 31 64 L49 71 M113 54 Q135 44 129 64 L111 71" fill="#ece9da"/>',
    face: '<ellipse cx="80" cy="83" rx="21" ry="12" fill="#fffaf0"/><path d="M75 82 L85 82 L80 87Z M72 93 L80 104 L88 93" fill="#998b78"/>',
  },
  "phoenix-chick": {
    fur: "#f2ac45", shade: "#bc6138", light: "#ffe6a1",
    back: '<path d="M54 145 L25 182 L47 173 L48 196 L68 164 M106 145 L135 182 L113 173 L112 196 L92 164" fill="#ef7939"/>',
    ears: '<path d="M53 49 L59 25 L70 39 L80 16 L90 39 L101 25 L107 49" fill="#f47e3b"/>',
    face: '<ellipse cx="80" cy="76" rx="25" ry="20" fill="#ffe6a1"/><path d="M68 81 L92 81 L80 95Z" fill="#e28635"/>',
  },
  "flying-squirrel": {
    fur: "#b69477", shade: "#745b54", light: "#f4dbbd",
    back: '<path d="M48 118 Q15 103 12 161 L48 150 M112 118 Q145 103 148 161 L112 150" fill="#e6c6a9"/><path d="M50 151 Q5 143 16 180 Q28 199 58 175" fill="#b69477"/>',
    ears: '<path d="M46 58 L40 27 L64 44 M114 58 L120 27 L96 44" fill="#b69477"/><path d="M47 49 L46 36 L56 45 M113 49 L114 36 L104 45" fill="#e7b5a3" stroke="none"/>',
    face: '<ellipse cx="80" cy="84" rx="21" ry="11" fill="#f4dbbd"/><circle cx="80" cy="80" r="4" fill="#745b54"/>',
  },
};
const profileStorageKey = "animal-crush-profile-v1";
const treasureCoinRewards = [150, 200, 250, 300, 350, 400, 450];
const treasureChestKinds = ["coins", "skill", "mystery"];
let profile = null;
let pendingReward = null;
let pendingNewGameProfile = null;
let pendingNewGameDestination = null;
let pendingTreasureChamber = null;
let rewardedCombatSession = -1;
let collectionReturn = "menu";
let selectionMode = "start";

const futureHeroShapes = {
  owl: {
    body: "M51 102 Q80 91 109 102 Q125 132 108 176 L98 185 L96 198 L85 198 L80 187 L75 198 L64 198 L62 185 L52 176 Q35 132 51 102Z",
    head: "M43 69 Q43 36 62 34 L80 43 L98 34 Q117 36 117 69 Q115 98 80 102 Q45 98 43 69Z",
    detail: "M62 112 Q80 101 98 112 Q106 134 99 161 Q80 176 61 161 Q54 134 62 112Z",
    left: "M51 110 Q18 111 15 150 L26 169 L51 151Z",
    right: "M109 110 Q142 111 145 150 L134 169 L109 151Z",
  },
  deer: {
    body: "M61 98 Q80 90 99 98 L105 144 L103 194 L94 198 L87 157 L84 195 L76 198 L72 157 L66 198 L57 195 L55 144Z",
    head: "M53 62 Q55 37 80 38 Q105 37 107 62 L100 84 Q94 99 80 101 Q66 99 60 84Z",
  },
  raccoon: {
    body: "M54 102 Q80 92 106 102 Q120 120 112 158 L105 194 L91 198 L81 177 L72 198 L57 194 L48 158 Q40 120 54 102Z",
    head: "M43 65 Q44 38 80 38 Q116 38 117 65 Q112 95 80 102 Q48 95 43 65Z",
    left: "M51 113 Q32 112 29 141 L33 160 L45 163 L57 140Z",
    right: "M109 113 Q128 112 131 141 L127 160 L115 163 L103 140Z",
  },
  beaver: {
    body: "M50 104 Q80 94 110 104 Q121 132 110 170 L110 191 Q107 199 92 198 L80 184 L68 198 Q53 199 50 191 L50 170 Q39 132 50 104Z",
    head: "M43 69 Q43 40 80 39 Q117 40 117 69 Q115 98 80 103 Q45 98 43 69Z",
    detail: "M65 119 Q80 107 95 119 Q103 138 97 164 Q80 176 63 164 Q57 138 65 119Z",
    left: "M50 118 Q34 119 35 146 L42 157 L55 148Z",
    right: "M110 118 Q126 119 125 146 L118 157 L105 148Z",
  },
  hedgehog: {
    body: "M47 120 Q80 100 113 120 Q127 145 110 178 L103 190 L102 198 L89 198 L80 183 L71 198 L58 198 L57 190 L50 178 Q33 145 47 120Z",
    head: "M48 68 Q48 42 80 42 Q112 42 112 68 Q111 96 80 102 Q49 96 48 68Z",
  },
  penguin: {
    body: "M55 91 Q80 84 105 91 Q127 112 123 155 Q121 182 105 191 L115 198 L91 198 L80 189 L69 198 L45 198 L55 191 Q39 182 37 155 Q33 112 55 91Z",
    head: "M50 64 Q50 36 80 36 Q110 36 110 64 Q110 95 80 101 Q50 95 50 64Z",
    detail: "M59 106 Q80 95 101 106 Q112 128 108 158 Q105 179 80 184 Q55 179 52 158 Q48 128 59 106Z",
  },
  seal: {
    body: "M57 94 Q80 100 103 94 Q111 106 120 119 Q139 129 136 157 Q134 179 110 183 L125 198 L99 193 L80 182 L61 193 L35 198 L50 183 Q26 179 24 157 Q21 129 40 119 Q49 106 57 94Z",
    head: "M45 68 Q45 40 80 40 Q115 40 115 68 Q114 97 80 103 Q46 97 45 68Z",
    detail: "M53 131 Q80 117 107 131 Q116 145 110 163 Q80 180 50 163 Q44 145 53 131Z",
  },
  "snow-fox": {
    body: "M57 86 Q80 91 103 86 L108 119 L111 141 L109 180 L101 197 L91 197 L87 163 L80 155 L73 163 L69 197 L59 197 L51 180 L49 141 L52 119Z",
    head: "M48 63 Q49 42 80 42 Q111 42 112 63 L104 83 L80 101 L56 83Z",
  },
  "polar-bear": {
    body: "M49 103 Q80 91 111 103 Q128 121 126 161 L119 190 Q116 200 99 198 L82 180 L78 180 L61 198 Q44 200 41 190 L34 161 Q32 121 49 103Z",
    head: "M39 68 Q39 37 80 37 Q121 37 121 68 Q119 100 80 104 Q41 100 39 68Z",
    detail: "M59 117 Q80 104 101 117 Q111 142 102 169 Q80 180 58 169 Q49 142 59 117Z",
    left: "M44 111 Q24 116 25 153 L32 168 L46 166 L57 135Z",
    right: "M116 111 Q136 116 135 153 L128 168 L114 166 L103 135Z",
  },
  reindeer: {
    body: "M55 100 Q80 91 105 100 Q114 121 109 151 L107 194 L97 198 L89 165 L84 196 L75 198 L70 165 L63 198 L53 194 L51 151 Q46 121 55 100Z",
    head: "M49 65 Q50 40 80 40 Q110 40 111 65 L104 86 Q97 100 80 103 Q63 100 56 86Z",
  },
  camel: {
    body: "M68 90 L92 90 L97 121 Q118 128 119 151 L116 193 L105 198 L100 163 L91 158 L89 194 L81 198 L76 164 L70 194 L61 198 L58 157 Q49 137 63 121Z",
    head: "M50 65 Q49 39 80 39 Q111 39 110 65 L105 88 Q99 102 80 103 Q61 102 55 88Z",
    headOffset: -14,
  },
  "horned-lizard": {
    body: "M49 86 Q80 93 111 86 L111 105 L124 114 L118 125 L132 137 L121 144 L127 161 L113 164 L113 184 L99 193 L90 184 L80 194 L70 184 L61 193 L47 184 L47 164 L33 161 L39 144 L28 137 L42 125 L36 114 L49 105Z",
    head: "M40 65 L47 48 Q80 34 113 48 L120 65 L110 87 L80 101 L50 87Z",
  },
  "fennec-fox": {
    body: "M62 86 Q80 92 98 86 L100 105 Q109 121 104 148 L101 178 L96 197 L87 197 L83 161 L77 161 L73 197 L64 197 L59 178 L56 148 Q51 121 60 105Z",
    head: "M49 64 Q50 43 80 43 Q110 43 111 64 L101 85 L80 99 L59 85Z",
  },
  "desert-scorpion": {
    body: "M53 86 Q80 92 107 86 L109 110 L112 130 L129 125 L119 142 L131 148 L113 151 L124 167 L107 164 L111 180 L96 176 L91 195 L80 185 L69 195 L64 176 L49 180 L53 164 L36 167 L47 151 L29 148 L41 142 L31 125 L48 130 L51 110Z",
    head: "M47 66 Q48 41 80 42 Q112 41 113 66 L107 86 L80 99 L53 86Z",
    left: "M47 119 Q24 110 17 123 Q4 120 10 136 Q1 148 15 153 Q27 154 30 143 L48 145Z",
    right: "M113 119 Q136 110 143 123 Q156 120 150 136 Q159 148 145 153 Q133 154 130 143 L112 145Z",
  },
  rattlesnake: {
    body: "M64 98 Q80 91 96 98 Q110 118 105 144 Q132 154 123 177 Q114 200 77 195 Q42 202 33 183 Q24 166 48 155 Q52 141 55 125Z",
    head: "M46 64 Q48 43 80 43 Q112 43 114 64 L106 84 Q95 97 80 100 Q65 97 54 84Z",
  },
  monkey: {
    body: "M58 103 Q80 94 102 103 Q111 121 105 157 L102 190 Q99 199 88 196 L80 174 L72 196 Q61 199 58 190 L55 157 Q49 121 58 103Z",
    head: "M48 67 Q48 41 80 41 Q112 41 112 67 Q111 97 80 102 Q49 97 48 67Z",
    detail: "M66 116 Q80 105 94 116 Q101 136 95 156 Q80 166 65 156 Q59 136 66 116Z",
    left: "M56 108 Q36 109 27 140 L19 177 Q19 187 31 186 L45 153 L60 137Z",
    right: "M104 108 Q124 109 133 140 L141 177 Q141 187 129 186 L115 153 L100 137Z",
  },
  parrot: {
    body: "M59 100 Q80 92 101 100 Q115 119 109 152 Q105 171 94 181 L90 196 L81 196 L79 182 L74 182 L71 196 L62 196 L64 176 Q47 157 50 133 Q50 111 59 100Z",
    head: "M50 64 Q49 37 80 37 Q111 37 111 64 Q110 94 80 100 Q50 95 50 64Z",
    left: "M53 107 Q26 107 25 145 Q31 165 51 168 L63 138Z",
    right: "M107 107 Q134 107 135 145 Q129 165 109 168 L97 138Z",
  },
  crocodile: {
    body: "M53 108 Q84 103 112 113 Q135 123 135 148 L144 159 L133 167 L132 185 L121 191 L113 171 L101 169 L98 190 L87 194 L80 172 L70 172 L65 194 L54 190 L50 169 L40 170 L34 188 L23 185 L25 158 Q25 127 53 108Z",
    head: "M45 66 Q46 43 80 43 Q114 43 115 66 L108 91 Q99 104 80 106 Q61 104 52 91Z",
    viewBox: "-35 0 195 210",
  },
  panther: {
    body: "M60 104 Q80 96 100 104 Q111 123 106 151 L103 182 L98 197 L88 197 L84 163 L76 163 L72 197 L62 197 L57 182 L54 151 Q49 123 60 104Z",
    head: "M46 64 Q48 41 80 41 Q112 41 114 64 L109 85 L80 101 L51 85Z",
  },
  gorilla: {
    body: "M46 101 Q80 86 114 101 Q125 115 117 151 L110 179 L106 195 L91 198 L80 178 L69 198 L54 195 L50 179 L43 151 Q35 115 46 101Z",
    head: "M42 67 Q42 39 80 39 Q118 39 118 67 Q117 97 80 103 Q43 97 42 67Z",
    detail: "M54 116 Q80 104 106 116 L101 148 Q80 158 59 148Z",
    left: "M49 103 Q21 103 15 134 L11 180 Q12 194 29 193 L39 160 L56 137Z",
    right: "M111 103 Q139 103 145 134 L149 180 Q148 194 131 193 L121 160 L104 137Z",
  },
  hawk: {
    body: "M54 100 Q80 90 106 100 Q115 126 109 160 L99 189 L93 198 L83 198 L80 183 L77 198 L67 198 L61 189 L51 160 Q45 126 54 100Z",
    head: "M46 65 Q46 39 80 38 Q114 39 114 65 Q110 97 80 101 Q50 97 46 65Z",
    detail: "M61 110 Q80 100 99 110 L101 158 Q80 174 59 158Z",
    left: "M52 108 Q17 103 13 150 L29 165 L56 143Z",
    right: "M108 108 Q143 103 147 150 L131 165 L104 143Z",
  },
  falcon: {
    body: "M58 98 Q80 90 102 98 Q113 123 106 157 L99 189 L92 198 L84 198 L80 183 L76 198 L68 198 L61 189 L54 157 Q47 123 58 98Z",
    head: "M49 64 Q49 38 80 38 Q111 38 111 64 Q109 96 80 101 Q51 96 49 64Z",
    detail: "M63 109 Q80 101 97 109 L99 157 Q80 169 61 157Z",
    left: "M54 108 Q19 100 17 147 L31 163 L58 142Z",
    right: "M106 108 Q141 100 143 147 L129 163 L102 142Z",
  },
  "mountain-goat": {
    body: "M52 103 Q80 91 108 103 Q116 127 110 154 L107 194 L96 198 L89 164 L84 196 L76 198 L71 164 L64 198 L53 194 L50 154 Q44 127 52 103Z",
    head: "M47 65 Q48 39 80 39 Q112 39 113 65 L105 88 Q97 101 80 103 Q63 101 55 88Z",
  },
  "phoenix-chick": {
    body: "M52 103 Q80 89 108 103 Q124 131 111 168 L101 189 L96 198 L85 198 L80 183 L75 198 L64 198 L59 189 L49 168 Q36 131 52 103Z",
    head: "M44 67 Q44 37 80 37 Q116 37 116 67 Q113 99 80 103 Q47 99 44 67Z",
    detail: "M60 116 Q80 104 100 116 Q106 142 98 164 Q80 175 62 164 Q54 142 60 116Z",
    left: "M51 111 Q21 108 20 148 L34 164 L56 143Z",
    right: "M109 111 Q139 108 140 148 L126 164 L104 143Z",
  },
  "flying-squirrel": {
    body: "M53 104 Q80 94 107 104 Q119 125 110 159 L104 192 L91 198 L80 178 L69 198 L56 192 L50 159 Q41 125 53 104Z",
    head: "M44 65 Q45 39 80 39 Q115 39 116 65 Q112 97 80 102 Q48 97 44 65Z",
    detail: "M64 114 Q80 106 96 114 Q103 138 96 160 Q80 170 64 160 Q57 138 64 114Z",
    left: "M51 110 Q30 105 18 153 L38 162 L57 140Z",
    right: "M109 110 Q130 105 142 153 L122 162 L103 140Z",
  },
};

function createFutureHeroTemplates() {
  for (const [id, art] of Object.entries(futureHeroArt)) {
    const shape = futureHeroShapes[id];
    const template = document.createElement("template");
    template.id = `hero-${id}`;
    template.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="hero-art hero-art--future hero-art--${id}" viewBox="${shape.viewBox || "0 0 160 210"}" aria-hidden="true">
      <g class="hero-tail" stroke="${art.shade}" stroke-width="3" stroke-linejoin="round">${art.back}</g>
      <g class="hero-body" stroke="${art.shade}" stroke-width="3" stroke-linejoin="round">
        <path d="${shape.body}" fill="${art.fur}"/>
        ${shape.detail ? `<path d="${shape.detail}" fill="${art.light}" stroke="none"/>` : ""}
        ${shape.left ? `<path class="hero-arm hero-arm-left" d="${shape.left}" fill="${art.fur}"/>` : ""}
        ${shape.right ? `<path class="hero-arm hero-arm-right" d="${shape.right}" fill="${art.fur}"/>` : ""}
        <g transform="translate(0 ${shape.headOffset || 0})"><g class="hero-head">
          <g class="hero-ears">${art.ears}</g>
          <path d="${shape.head}" fill="${art.fur}"/>
          ${art.face}
          <g class="hero-eyes" fill="#263e43" stroke="none"><ellipse cx="65" cy="68" rx="4" ry="6"/><ellipse cx="95" cy="68" rx="4" ry="6"/><circle cx="66" cy="66" r="1.5" fill="#fff"/><circle cx="96" cy="66" r="1.5" fill="#fff"/></g>
        </g></g>
      </g>
    </svg>`;
    document.body.append(template);
  }
}

function newProfile() {
  return {
    version: 1, playerName: "", coins: 0, owned: ["gecko"], selected: "gecko",
    aquaUnlocked: false, wildwoodUnlocked: false, arcticUnlocked: false,
    desertUnlocked: false, jungleUnlocked: false, skyUnlocked: false, clownGiftClaimed: false,
    unlockedAuras: [], selectedAura: null,
    mapZoom: defaultMapZoom, combatZoom: defaultCombatZoom,
  };
}

function validProfile(value) {
  return value && value.version === 1
    && typeof value.playerName === "string" && value.playerName.length <= 24
    && Number.isSafeInteger(value.coins) && value.coins >= 0
    && Array.isArray(value.owned) && value.owned.includes("gecko")
    && value.owned.every((id) => characterById.has(id) && rosterWorlds.find((world) => world.id === characterById.get(id).world).available)
    && new Set(value.owned).size === value.owned.length
    && value.owned.includes(value.selected)
    && typeof value.aquaUnlocked === "boolean"
    && typeof value.wildwoodUnlocked === "boolean"
    && (value.arcticUnlocked === undefined || typeof value.arcticUnlocked === "boolean")
    && (value.desertUnlocked === undefined || typeof value.desertUnlocked === "boolean")
    && (value.jungleUnlocked === undefined || typeof value.jungleUnlocked === "boolean")
    && (value.skyUnlocked === undefined || typeof value.skyUnlocked === "boolean")
    && typeof value.clownGiftClaimed === "boolean"
    && (!value.clownGiftClaimed || value.owned.includes("clown-fish"))
    && (value.mapZoom === undefined
      || (Number.isFinite(value.mapZoom) && value.mapZoom >= minMapZoom && value.mapZoom <= maxMapZoom))
    && (value.combatZoom === undefined || Object.prototype.hasOwnProperty.call(combatZoomScales, value.combatZoom))
    && ((value.unlockedAuras === undefined && value.selectedAura === undefined)
      || (Array.isArray(value.unlockedAuras)
        && value.unlockedAuras.every((id) => auraById.has(id))
        && new Set(value.unlockedAuras).size === value.unlockedAuras.length
        && (value.selectedAura === null || value.unlockedAuras.includes(value.selectedAura))));
}

function showStorageError(message) {
  const notice = document.querySelector("#storageNotice");
  const host = pendingNewGameProfile && document.querySelector("#newGameConfirmModal.open")
    ? document.querySelector("#newGameConfirmModal")
    : pendingReward && !pendingReward.saved
      ? document.querySelector("#victoryModal")
      : pendingTreasureChamber && pendingTreasureChamber.nextProfile && !pendingTreasureChamber.saved
        ? document.querySelector("#treasureModal") : document.querySelector(".modal.open");
  if (host) host.append(notice);
  document.querySelector("#storageMessage").textContent = message;
  notice.hidden = false;
  const focusRetry = () => {
    if (!notice.hidden && notice.offsetParent !== null) {
      document.querySelector("#storageRetry").focus({ preventScroll: true });
    }
  };
  if (gameplayPaused) focusRetry();
  else gameSetTimeout(focusRetry, 200);
}

function loadProfile() {
  try {
    const saved = localStorage.getItem(profileStorageKey);
    const loaded = saved === null ? newProfile() : JSON.parse(saved);
    if (!validProfile(loaded)) throw new Error("The saved profile is invalid.");
    profile = {
      ...loaded,
      arcticUnlocked: loaded.arcticUnlocked === undefined ? false : loaded.arcticUnlocked,
      desertUnlocked: loaded.desertUnlocked === undefined ? false : loaded.desertUnlocked,
      jungleUnlocked: loaded.jungleUnlocked === undefined ? false : loaded.jungleUnlocked,
      skyUnlocked: loaded.skyUnlocked === undefined ? false : loaded.skyUnlocked,
      unlockedAuras: loaded.unlockedAuras === undefined
        ? auras.filter((aura) => aura.milestone && loaded[aura.milestone]).map((aura) => aura.id)
        : loaded.unlockedAuras,
      selectedAura: loaded.selectedAura === undefined ? null : loaded.selectedAura,
      mapZoom: loaded.mapZoom === undefined ? defaultMapZoom : loaded.mapZoom,
      combatZoom: loaded.combatZoom === undefined ? defaultCombatZoom : loaded.combatZoom,
    };
    mapZoomLevel = profile.mapZoom;
    combatZoom = profile.combatZoom;
    applyCombatZoom();
    updateCombatZoomControls();
    document.querySelector("#storageNotice").hidden = true;
    return true;
  } catch (error) {
    console.error("Could not load Animal Crush profile:", error);
    showStorageError("Your profile could not be loaded. Check browser storage and retry; it has not been overwritten.");
    return false;
  }
}

function saveProfile(next) {
  if (!validProfile(next)) {
    showStorageError("The profile could not be saved because its data is invalid.");
    return false;
  }
  try {
    localStorage.setItem(profileStorageKey, JSON.stringify(next));
  } catch (error) {
    console.error("Could not save Animal Crush profile:", error);
    showStorageError("Your progress could not be saved. Check browser storage and retry.");
    return false;
  }
  profile = next;
  document.querySelector("#storageNotice").hidden = true;
  updateProfileUI();
  return true;
}

function updateProfileUI() {
  document.querySelectorAll("[data-coin-balance]").forEach((element) => {
    element.textContent = `${profile.coins} COINS`;
  });
  document.querySelector("#profilePlayerName").textContent = profile.playerName;
  document.querySelector("#menuGreeting").textContent = profile.playerName
    ? `Welcome back, ${profile.playerName}.`
    : "Choose your champion. Explore the worlds.";
  document.querySelector("#victoryPlayer").textContent = profile.playerName;
}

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
const worldScenery = {
  mosswood: [
    { kind: "volcano", x: -42, z: 130, size: 37 },
    { kind: "tower", x: 55, z: 92, size: 15 },
    { kind: "burnt-tree", x: 32, z: 42, size: 9 },
    { kind: "burnt-tree", x: 49, z: 62, size: 11 },
    { kind: "burnt-tree", x: -28, z: 62, size: 8 },
    { kind: "tower", x: 69, z: 112, size: 12 },
    { kind: "burnt-tree", x: 86, z: 86, size: 15 },
    { kind: "village", x: -30, z: 29, size: 16 },
    { kind: "bridge-ruin", x: -38, z: 61, size: 13 },
    { kind: "worksite", x: -45, z: 80, size: 15 },
    { kind: "historic-ruins", x: -54, z: 105, size: 15 },
    { kind: "watch-post", x: 28, z: 42, size: 9 },
    { kind: "monument", x: 25, z: 22, size: 12 },
    { kind: "civilization-road", x: 0, z: 0, size: 1, points: [[-30, 29], [-57, 55], [-45, 80], [-54, 105], [-42, 130]] },
    { kind: "civilian-district", x: 37, z: 17, size: 20 },
    { kind: "civilization-site", x: -57, z: 55, size: 18 },
    { kind: "civilian-district", x: 63, z: 79, size: 21, ruined: true },
  ],
  "aqua-land": [
    { kind: "sea-temple", x: 32, z: 128, size: 32 },
    { kind: "shipwreck", x: -52, z: 80, size: 16 },
    { kind: "reef", x: -28, z: 48, size: 11 },
    { kind: "reef", x: 51, z: 78, size: 13 },
    { kind: "reef", x: -63, z: 107, size: 15 },
    { kind: "reef", x: -86, z: 86, size: 17 },
    { kind: "village", x: 32, z: 32, size: 16 },
    { kind: "worksite", x: -27, z: 43, size: 11 },
    { kind: "bridge-ruin", x: 27, z: 75, size: 13 },
    { kind: "historic-ruins", x: 22, z: 99, size: 15 },
    { kind: "watch-post", x: -40, z: 64, size: 10 },
    { kind: "monument", x: -25, z: 23, size: 12 },
    { kind: "civilization-road", x: 0, z: 0, size: 1, points: [[32, 32], [55, 59], [27, 75], [22, 99], [32, 128]] },
    { kind: "civilian-district", x: -36, z: 17, size: 20 },
    { kind: "civilization-site", x: 55, z: 59, size: 18 },
    { kind: "civilian-district", x: -58, z: 84, size: 21, ruined: true },
  ],
  wildwood: [
    { kind: "great-tree", x: 28, y: -5, z: 126, size: 35 },
    { kind: "wood-ruin", x: -55, z: 92, size: 15 },
    { kind: "great-tree", x: -27, z: 46, size: 11 },
    { kind: "great-tree", x: 45, z: 70, size: 14 },
    { kind: "great-tree", x: -58, z: 104, size: 15 },
    { kind: "great-tree", x: -85, z: 88, size: 17 },
    { kind: "village", x: 34, z: 30, size: 16 },
    { kind: "worksite", x: -29, z: 54, size: 13 },
    { kind: "bridge-ruin", x: 20, z: 64, size: 13 },
    { kind: "historic-ruins", x: 38, z: 94, size: 15 },
    { kind: "watch-post", x: -51, z: 82, size: 11 },
    { kind: "monument", x: -24, z: 24, size: 12 },
    { kind: "civilization-road", x: 0, z: 0, size: 1, points: [[34, 30], [55, 53], [20, 64], [38, 94], [28, 126]] },
    { kind: "civilian-district", x: -38, z: 20, size: 20 },
    { kind: "civilization-site", x: 55, z: 53, size: 18 },
    { kind: "civilian-district", x: -62, z: 70, size: 21, ruined: true },
  ],
  "arctic-realm": [
    { kind: "ice-castle", x: 29, y: -3, z: 128, size: 31 },
    { kind: "glacier", x: -44, z: 81, size: 22 },
    { kind: "glacier", x: -29, z: 52, size: 14 },
    { kind: "glacier", x: 64, z: 108, size: 21 },
    { kind: "glacier", x: -72, z: 115, size: 18 },
    { kind: "glacier", x: -88, z: 84, size: 20 },
    { kind: "village", x: -31, z: 30, size: 16 },
    { kind: "worksite", x: 31, z: 46, size: 14 },
    { kind: "bridge-ruin", x: -33, z: 62, size: 14 },
    { kind: "historic-ruins", x: 33, z: 90, size: 15 },
    { kind: "watch-post", x: 49, z: 66, size: 10 },
    { kind: "monument", x: 25, z: 23, size: 12 },
    { kind: "civilization-road", x: 0, z: 0, size: 1, points: [[-31, 30], [-56, 58], [-33, 62], [-44, 81]] },
    { kind: "civilian-district", x: 36, z: 18, size: 20 },
    { kind: "civilization-site", x: -56, z: 58, size: 18 },
    { kind: "civilian-district", x: 62, z: 80, size: 21, ruined: true },
  ],
  "desert-kingdom": [
    { kind: "pyramid", x: -40, z: 130, size: 34 },
    { kind: "desert-ruin", x: 55, z: 94, size: 17 },
    { kind: "dune", x: 35, z: 53, size: 16 },
    { kind: "dune", x: -49, z: 69, size: 18 },
    { kind: "desert-ruin", x: 72, z: 116, size: 12 },
    { kind: "dune", x: 87, z: 87, size: 21 },
    { kind: "village", x: -31, z: 31, size: 16 },
    { kind: "bridge-ruin", x: -32, z: 69, size: 14 },
    { kind: "historic-ruins", x: -35, z: 99, size: 16 },
    { kind: "worksite", x: 29, z: 43, size: 11 },
    { kind: "watch-post", x: 45, z: 70, size: 11 },
    { kind: "monument", x: 25, z: 22, size: 12 },
    { kind: "civilization-road", x: 0, z: 0, size: 1, points: [[-31, 31], [-56, 54], [-32, 69], [-35, 99], [-40, 130]] },
    { kind: "civilian-district", x: 36, z: 17, size: 20 },
    { kind: "civilization-site", x: -56, z: 54, size: 18 },
    { kind: "civilian-district", x: 63, z: 81, size: 21, ruined: true },
  ],
  "jungle-world": [
    { kind: "jungle-temple", x: 32, z: 129, size: 32 },
    { kind: "waterfall", x: -49, z: 89, size: 19 },
    { kind: "jungle-tree", x: -26, z: 49, size: 11 },
    { kind: "jungle-tree", x: 48, z: 70, size: 15 },
    { kind: "jungle-tree", x: -63, z: 109, size: 15 },
    { kind: "jungle-tree", x: -87, z: 89, size: 17 },
    { kind: "village", x: -34, z: 31, size: 16 },
    { kind: "worksite", x: 29, z: 42, size: 12 },
    { kind: "bridge-ruin", x: -35, z: 69, size: 14 },
    { kind: "historic-ruins", x: 25, z: 96, size: 16 },
    { kind: "watch-post", x: -52, z: 85, size: 11 },
    { kind: "monument", x: 25, z: 24, size: 12 },
    { kind: "civilization-road", x: 0, z: 0, size: 1, points: [[-34, 31], [-57, 61], [-35, 69], [-49, 89]] },
    { kind: "civilian-district", x: 38, z: 18, size: 20 },
    { kind: "civilization-site", x: -57, z: 61, size: 18 },
    { kind: "civilian-district", x: 60, z: 79, size: 21, ruined: true },
  ],
  "sky-kingdom": [
    { kind: "sky-temple", x: -34, y: -3, z: 130, size: 32 },
    { kind: "sky-bank", x: -28, y: 1, z: 83, size: 40 },
    { kind: "airship", x: 55, y: 12, z: 100, size: 12 },
    { kind: "sky-island", x: 34, y: 4, z: 52, size: 12 },
    { kind: "sky-island", x: -50, y: 5, z: 76, size: 15 },
    { kind: "sky-island", x: 70, y: 5, z: 119, size: 16 },
    { kind: "sky-island", x: 87, y: 3, z: 87, size: 17 },
    { kind: "village", x: -31, y: 2, z: 30, size: 15 },
    { kind: "bridge-ruin", x: -33, y: 3, z: 70, size: 14 },
    { kind: "historic-ruins", x: -31, y: 4, z: 99, size: 16 },
    { kind: "worksite", x: 30, y: 5, z: 47, size: 12 },
    { kind: "watch-post", x: 46, y: 5, z: 72, size: 10 },
    { kind: "monument", x: 26, y: 2, z: 23, size: 12 },
    { kind: "civilian-district", x: 37, y: 3, z: 20, size: 20 },
    { kind: "civilization-site", x: -58, y: 3, z: 57, size: 18 },
    { kind: "civilian-district", x: 63, y: 4, z: 83, size: 20, ruined: true },
    { kind: "civilization-road", x: 0, z: 0, size: 1, points: [[-31, 30, 2], [-58, 57, 3], [-33, 70, 3]] },
  ],
};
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
const aquaMapDecorations = aquaDecorations.map((object) => ({ ...object, type: "decoration", z: expandTrailZ(object.z) }));
const mosswoodMapDecorations = mosswoodDecorations.map((object) => ({ ...object, z: expandTrailZ(object.z) }));

const els = {
  gameShell: document.querySelector(".game-shell"),
  mapView: document.querySelector("#mapView"),
  mapWorld: document.querySelector("#mapWorld"),
  mapCanvas: document.querySelector("#mapCanvas"),
  mapZoomIn: document.querySelector("#mapZoomIn"),
  mapZoomOut: document.querySelector("#mapZoomOut"),
  mapCameraRecenter: document.querySelector("#mapCameraRecenter"),
  mapLocation: document.querySelector("#mapLocation"),
  regionName: document.querySelector("#regionName"),
  hudWorld: document.querySelector("#hudWorld"),
  hudRegion: document.querySelector("#hudRegion"),
  hudPortrait: document.querySelector("#hudPortrait"),
  floorCount: document.querySelector("#floorCount"),
  mapHint: document.querySelector("#mapHint"),
  riftWarning: document.querySelector("#riftWarning"),
  joystick: document.querySelector("#joystick"),
  joystickThumb: document.querySelector("#joystickThumb"),
  fightJoystick: document.querySelector("#fightJoystick"),
  fightJoystickThumb: document.querySelector("#fightJoystickThumb"),
  arena: document.querySelector("#arena"),
  arenaScene: document.querySelector("#arenaScene"),
  arenaBackdrop: document.querySelector("#arenaBackdrop"),
  arenaWarnings: document.querySelector("#arenaWarnings"),
  player: document.querySelector("#player"),
  playerHitbox: document.querySelector("#playerHitbox"),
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
  bossIntroArt: document.querySelector("#bossIntroArt"),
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
  whirlwind: document.querySelector("#whirlwindButton"),
  ability: document.querySelector("#abilityButton"),
  cooldown: document.querySelector("#cooldownText"),
  whirlwindCooldown: document.querySelector("#whirlwindCooldownText"),
  skillModal: document.querySelector("#skillModal"),
  skillOptions: document.querySelector("#skillOptions"),
  gameOverModal: document.querySelector("#gameOverModal"),
  gameOverTitle: document.querySelector("#gameOverTitle"),
  gameOverText: document.querySelector("#gameOverText"),
  continueButton: document.querySelector("#continueButton"),
  newCampaignButton: document.querySelector("#newCampaignButton"),
  newGameConfirmModal: document.querySelector("#newGameConfirmModal"),
  newGameConfirmTitle: document.querySelector("#newGameConfirmTitle"),
  newGameConfirmWarning: document.querySelector("#newGameConfirmWarning"),
  confirmNewGameButton: document.querySelector("#confirmNewGameButton"),
  cancelNewGameButton: document.querySelector("#cancelNewGameButton"),
  burnModal: document.querySelector("#burnModal"),
  burnRestartButton: document.querySelector("#burnRestartButton"),
  treasureModal: document.querySelector("#treasureModal"),
  treasureWorld: document.querySelector("#treasureWorld"),
  treasurePrompt: document.querySelector("#treasurePrompt"),
  treasureChests: [...document.querySelectorAll(".treasure-chest")],
  treasureReward: document.querySelector("#treasureReward"),
  treasureRewardKicker: document.querySelector("#treasureRewardKicker"),
  treasureRewardTitle: document.querySelector("#treasureRewardTitle"),
  treasureRewardDescription: document.querySelector("#treasureRewardDescription"),
  treasureContinue: document.querySelector("#treasureContinueButton"),
  skillKicker: document.querySelector("#skillKicker"),
  skillTitle: document.querySelector("#skillTitle"),
};

const mapInput = { x: 0, y: 0 };
const fightInput = { x: 0, y: 0 };
const mapCameraPointers = new Map();
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const characterIdleSpeeds = {
  gecko: 2.8, giraffe: 1.15, tiger: 1.6, wolf: 2, bear: 0.9,
  "clown-fish": 3, dolphin: 1.6, "sea-turtle": 1, octopus: 1.5, "shark-pup": 2,
};
for (const id of Object.keys(futureHeroArt)) characterIdleSpeeds[id] = 1.5;
const characterIdleSway = { giraffe: 0.025, tiger: 0.008, wolf: 0.014, bear: 0.005 };
const aquaCharacters = new Set(["clown-fish", "dolphin", "sea-turtle", "octopus", "shark-pup"]);
const futureMapSprites = new Map();
const auraMapSprites = new Map();
const pressedKeys = new Set();
const mapPosition = { x: 0, z: 1.4 };
const mapCamera = { x: 0, z: 1.4 };
let mapCameraYaw = 0;
let mapCameraCosYaw = 1;
let mapCameraSinYaw = 0;
const burningTreeRadius = 0.62;
const obstacleRadius = 0.48;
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
let mapZoomLevel = defaultMapZoom;
let combatZoom = defaultCombatZoom;
let mapLookPointerId = null;
let lastMapTap = null;
let pinchStartDistance = 0;
let pinchStartZoom = defaultMapZoom;
let pinchZoomChanged = false;
let walkTime = 0;
let combatSession = 0;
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
  els.arena.dataset.boss = enemyStyle;
  const newArt = newBossArtwork[enemyStyle];
  els.arena.classList.toggle("new-campaign-arena", Boolean(newArt));
  const artHost = els.enemy.querySelector(".new-boss-art");
  if (newArt && artHost.dataset.boss !== enemyStyle) {
    artHost.innerHTML = newBossSvg(enemyStyle, "arena");
    artHost.dataset.boss = enemyStyle;
  }
  els.enemy.classList.toggle("new-campaign-boss", Boolean(newArt));
  for (const style of enemyStyles) {
    els.enemy.parentElement.classList.toggle(`${style}-boss`, enemyStyle === style);
  }
  els.exitFight.disabled = state.gameOver || state.enemyHp <= 0;
  els.enemy.setAttribute("aria-label", enemyNames[currentBossIndex()]);
  els.playerLevel.textContent = `LV.${state.level}`;
  els.playerName.textContent = profile && profile.playerName
    ? `${profile.playerName} · ${state.characterName}`
    : state.characterName;
  els.playerName.title = els.playerName.textContent;
  if (els.player.dataset.character !== state.character || !els.playerArt.firstElementChild || !els.hudPortrait.firstElementChild) {
    const template = document.getElementById(`hero-${state.character}`);
    els.playerArt.replaceChildren(template.content.cloneNode(true));
    els.hudPortrait.replaceChildren(template.content.cloneNode(true));
  }
  els.player.dataset.character = state.character;
  setAuraVisual(els.player.querySelector(".player-aura"), profile && profile.selectedAura);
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
    snapMapCamera();
    resizeMapCanvas();
  } else {
    resetMapJoystick();
    resetMapCameraPointers();
  }
  fightInput.x = 0;
  fightInput.y = 0;
  els.fightJoystickThumb.style.transform = "translate(0, 0)";
}

function updateMapHud() {
  const world = currentWorld();
  const bossName = enemyNames[currentBossIndex()];
  const region = currentRegionName();
  els.hudWorld.textContent = world.name;
  els.hudRegion.textContent = region === world.name ? "" : region;
  els.mapLocation.textContent = world.name;
  els.regionName.textContent = world.id === "mosswood" ? "" : region;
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
      : `FOUR REGIONS CLEARED <span>·</span> FACE THE ${bossName}`;
  }
  els.mapView.setAttribute(
    "aria-label",
    world.id === "mosswood"
      ? "Four named fights and King Devil at the portal on the Devil's Playground trail"
      : `${world.name}: ${currentRegionName()} exploration`,
  );
  els.mapCanvas.setAttribute(
    "aria-label",
    world.id === "mosswood"
      ? "The Devil's Playground trail, four named enemies, and King Devil at the portal. Drag to look; double-tap to recenter. When focused, use Q and E to look and Home to recenter."
      : `${world.name} world path; current objective ${bossName}. Drag to look; double-tap to recenter. When focused, use Q and E to look and Home to recenter.`,
  );
  document.querySelector("#mapHazardHint").hidden = world.id !== "mosswood";
}

function snapMapCamera() {
  mapCamera.x = mapPosition.x;
  mapCamera.z = mapPosition.z;
}

function setMapCameraYaw(value) {
  mapCameraYaw = Math.max(-maxMapCameraYaw, Math.min(maxMapCameraYaw, value));
  mapCameraCosYaw = Math.cos(mapCameraYaw);
  mapCameraSinYaw = Math.sin(mapCameraYaw);
}

function recenterMapCamera() {
  snapMapCamera();
  setMapCameraYaw(0);
  lastMapTap = null;
  drawMap();
}

function updateMapScale() {
  if (!mapWidth || !mapHeight) return;
  mapScale = mapHeight * mapBaseZoom * mapZoomLevel * (mapWidth / mapHeight >= 1.4 ? 0.9 : 1);
}

function saveCameraPreferences() {
  if (!profile) {
    showStorageError("Camera preferences could not be saved because the player profile is unavailable.");
    return false;
  }
  return saveProfile({ ...profile, mapZoom: mapZoomLevel, combatZoom });
}

function setMapZoom(value, persist = true) {
  if (!Number.isFinite(value)) return false;
  const nextZoom = Math.round(Math.max(minMapZoom, Math.min(maxMapZoom, value)) * 100) / 100;
  if (nextZoom === mapZoomLevel) return false;
  mapZoomLevel = nextZoom;
  updateMapScale();
  drawMap();
  if (persist) saveCameraPreferences();
  return true;
}

function applyCombatZoom() {
  const width = Math.max(1, els.arena.clientWidth);
  const height = Math.max(1, els.arena.clientHeight);
  const requestedScale = combatZoomScales[combatZoom] || combatZoomScales[defaultCombatZoom];
  const safeScale = Math.min(requestedScale, 1 + 16 / width, 1 + 16 / height);
  const scale = safeScale.toFixed(3);
  els.arenaScene.style.setProperty("--combat-zoom", scale);
  els.arenaBackdrop.style.setProperty("--combat-zoom", scale);
  els.arenaWarnings.style.setProperty("--combat-zoom", scale);
}

function updateCombatZoomControls() {
  document.querySelectorAll("[data-combat-zoom]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.combatZoom === combatZoom));
  });
}

function setCombatZoom(value) {
  if (!Object.prototype.hasOwnProperty.call(combatZoomScales, value)) return;
  combatZoom = value;
  applyCombatZoom();
  updateCombatZoomControls();
  saveCameraPreferences();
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
  updateMapScale();
}

function trailCenter(z, worldIndex = state.worldIndex) {
  const phase = worldIndex * 0.7;
  return 4.5 * (Math.sin((z - 1.4) * 0.22 + phase) - Math.sin(phase));
}

function mapCameraDepth(x, z) {
  const horizontal = x + trailCenter(z) - trailCenter(mapCamera.z) - mapCamera.x;
  return 18.5 + horizontal * mapCameraSinYaw + (z - mapCamera.z) * mapCameraCosYaw;
}

function projectWorld(x, y, z) {
  const horizontal = x + trailCenter(z) - trailCenter(mapCamera.z) - mapCamera.x;
  const forward = z - mapCamera.z;
  const depth = 18.5 + horizontal * mapCameraSinYaw + forward * mapCameraCosYaw;
  const scale = mapScale / depth;
  return {
    x: mapWidth / 2 + (mapCamera.x * 0.7 + horizontal * mapCameraCosYaw - forward * mapCameraSinYaw) * scale,
    y: mapHeight * 0.08 + mapScale * mapCameraHeight / depth - y * scale,
    scale,
  };
}

function trailBand(left, right, nearZ, farZ, height = 0) {
  const points = [];
  const segments = Math.ceil((farZ - nearZ) / 1.25);
  for (let i = 0; i <= segments; i += 1) {
    points.push(projectWorld(left, height, nearZ + (farZ - nearZ) * i / segments));
  }
  for (let i = segments; i >= 0; i -= 1) {
    points.push(projectWorld(right, height, nearZ + (farZ - nearZ) * i / segments));
  }
  return points;
}

function drawTrailEdges(nearZ, farZ) {
  mapContext.save();
  mapContext.lineJoin = "round";
  for (const [color, width] of [["rgba(15, 25, 30, .55)", 4], ["rgba(255, 247, 205, .8)", 2]]) {
    mapContext.strokeStyle = color;
    mapContext.lineWidth = width;
    for (const side of [-1, 1]) {
      mapContext.beginPath();
      for (let z = nearZ; z < farZ + 1; z += 1) {
        const point = projectWorld(side * 1.55, 0.03, Math.min(z, farZ));
        if (z === nearZ) mapContext.moveTo(point.x, point.y);
        else mapContext.lineTo(point.x, point.y);
      }
      mapContext.stroke();
    }
  }
  mapContext.restore();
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
  const leftEdge = trailBand(-4, -1.72, nearZ, farZ);
  const rightEdge = trailBand(1.72, 4, nearZ, farZ);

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
  polygon(trailBand(-4, 4, nearZ, farZ), terrainColors[currentWorld().id][1]);
  drawGroundFire(nearZ, farZ);

  for (let z = Math.floor(nearZ / 1.25) * 1.25; z < farZ; z += 1.25) {
    polygon(trailBand(-1.55, 1.55, z, z + 1.25, 0.015),
      Math.floor(z / 2.5) % 2 ? theme.path : `${theme.path}e8`);
  }
  drawTrailEdges(nearZ, farZ);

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
  if (currentWorld().id !== "mosswood") {
    return [
      ...currentWorld().stopPositions.map((z, index) => ({ type: "stop", x: 0, z, number: index + 1 })),
      { type: "rift", x: 0, z: currentWorld().portalZ },
    ];
  }
  const obstacles = [
    { type: "tree", x: -2.35, z: 5.2 },
    { type: "tree", x: 2.6, z: 7.5 },
    { type: "tree", x: -2.8, z: 12.1 },
    { type: "tree", x: 2.2, z: 16 },
    { type: "tree", x: -2, z: 19.5 },
    { type: "rock", x: 1.35, z: 4.5 },
    { type: "rock", x: -1.4, z: 9.5 },
    { type: "rock", x: 1.25, z: 13.6 },
    { type: "crate", x: -1.6, z: 16.4 },
  ];
  return [
    ...obstacles.map((object) => ({ ...object, z: expandTrailZ(object.z) })),
    ...currentWorld().stopPositions.map((z, index) => ({ type: "stop", x: 0, z, number: index + 1 })),
    { type: "rift", x: 0, z: currentWorld().portalZ },
  ];
}

function drawObstacleZone(object, radius, fill, stroke) {
  const points = [];
  for (let i = 0; i < 32; i += 1) {
    const angle = i * Math.PI * 2 / 32;
    points.push(projectWorld(object.x + Math.cos(angle) * radius, 0.035, object.z + Math.sin(angle) * radius));
  }
  mapContext.save();
  mapContext.lineWidth = 2;
  polygon(points, fill, stroke);
  mapContext.restore();
}

function drawTree(object, theme) {
  const { x, z } = object;
  drawObstacleZone(object, burningTreeRadius, "rgba(255, 70, 32, .25)", "#ffe093");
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
  drawObstacleZone(object, obstacleRadius, "rgba(174, 231, 234, .12)", "#bceff2");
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
  drawObstacleZone(object, obstacleRadius, "rgba(174, 231, 234, .12)", "#bceff2");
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
  const time = reducedMotion.matches ? 0 : performance.now() * 0.00022;
  const depth = state.worldEncounter / 4;
  const rays = [
    [mapWidth * 0.16, mapWidth * 0.04, 0.3],
    [mapWidth * 0.48, mapWidth * 0.055, 0.22],
    [mapWidth * 0.79, mapWidth * 0.035, 0.25],
  ];

  mapContext.save();
  rays.forEach(([x, width, opacity], index) => {
    const drift = Math.sin(time + index * 1.7) * mapWidth * 0.025;
    mapContext.save();
    mapContext.translate(x + drift, mapHeight * 0.18);
    mapContext.rotate(-0.12);
    mapContext.scale(width, mapHeight * 0.5);
    const ray = mapContext.createRadialGradient(0, 0, 0, 0, 0, 1);
    ray.addColorStop(0, `rgba(150,245,255,${opacity * (1 - depth * 0.72)})`);
    ray.addColorStop(1, "rgba(89,210,239,0)");
    mapContext.fillStyle = ray;
    mapContext.beginPath();
    mapContext.arc(0, 0, 1, 0, Math.PI * 2);
    mapContext.fill();
    mapContext.restore();
  });

  const fishPositions = [[-9, 2.8, 18], [10, 3.6, 30], [-12, 3.2, 46], [13, 4, 63]];
  fishPositions.forEach(([baseX, height, z], fish) => {
    const phase = time * 1.5 + fish * 2.2;
    const x = baseX + Math.sin(phase) * 1.5;
    if (worldSceneryDepth(x, z) <= 8) return;
    const point = projectWorldScenery(x, height, z);
    const size = Math.max(2, Math.min(16, point.scale * 0.24));
    mapContext.save();
    mapContext.translate(point.x, point.y);
    mapContext.scale(fish % 2 ? -1 : 1, 1);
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
  });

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
  polygon(trailBand(-4, 4, nearZ, farZ), terrainColors[currentWorld().id][1]);

  for (let z = Math.floor(nearZ / 1.25) * 1.25; z < farZ; z += 1.25) {
    const color = Math.floor(z / 2.5) % 2 ? theme.path : `${theme.path}c8`;
    polygon(trailBand(-1.55, 1.55, z, z + 1.25, 0.018), color);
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
  drawTrailEdges(nearZ, farZ);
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

  drawMapAura(cx, footY, size);
  if (futureHeroArt[state.character]) {
    drawFutureCreature(cx, footY, size, idleTime);
    return;
  }
  if (aquaCharacters.has(state.character)) {
    drawAquaCreature(cx, footY, size, idleTime);
    return;
  }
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

function drawMapAura(x, footY, size) {
  const aura = profile && auraById.get(profile.selectedAura);
  if (!aura) return;
  let sprites = auraMapSprites.get(aura.id);
  if (!sprites) {
    sprites = {};
    for (const layer of ["body", "particles"]) {
      const sprite = new Image();
      sprite.onerror = () => console.error(`Could not render ${aura.id} aura ${layer}.`);
      sprite.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(auraSvg(aura.id, layer))}`;
      sprites[layer] = sprite;
    }
    auraMapSprites.set(aura.id, sprites);
  }
  const time = reducedMotion.matches ? 0 : performance.now() / 1000;
  mapContext.save();
  mapContext.translate(x, footY - size * 0.8);
  const glow = mapContext.createRadialGradient(0, 0, size * 0.2, 0, 0, size * 1.15);
  glow.addColorStop(0, aura.glow);
  glow.addColorStop(1, "transparent");
  mapContext.fillStyle = glow;
  mapContext.fillRect(-size * 1.2, -size * 1.2, size * 2.4, size * 2.4);
  for (const layer of ["body", "particles"]) {
    const sprite = sprites[layer];
    if (!sprite.complete || !sprite.naturalWidth) continue;
    const drift = reducedMotion.matches ? 0 : Math.sin(time * (layer === "body" ? 1.5 : 2)) * size * 0.035;
    mapContext.globalAlpha = layer === "particles" && !reducedMotion.matches ? 0.8 + 0.2 * Math.sin(time * 1.3) : 1;
    mapContext.drawImage(sprite, -size * 1.55, -size * 1.55 + drift, size * 3.1, size * 2.8);
  }
  mapContext.restore();
}

function drawFutureCreature(x, footY, size, idleTime) {
  const character = state.character;
  let sprite = futureMapSprites.get(character);
  if (!sprite) {
    const artwork = document.getElementById(`hero-${character}`).content.firstElementChild;
    const svg = new XMLSerializer().serializeToString(artwork);
    sprite = new Image();
    sprite.onerror = () => console.error(`Could not render map artwork for ${character}.`);
    sprite.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    futureMapSprites.set(character, sprite);
  }
  if (!sprite.complete || !sprite.naturalWidth) return;
  mapContext.save();
  mapContext.translate(x, footY);
  mapContext.scale(mapFacing.x < 0 ? -1 : 1, 1);
  if (idleTime) mapContext.rotate(Math.sin(idleTime * 1.5) * 0.025);
  mapContext.drawImage(sprite, -size * 0.62, -size * 1.65, size * 1.24, size * 1.65);
  mapContext.restore();
}

function drawAquaCreature(x, footY, size, idleTime) {
  const colors = {
    "clown-fish": ["#f78a32", "#943d2b", "#fff5db"],
    dolphin: ["#79c3d6", "#3a758b", "#e0f6f3"],
    "sea-turtle": ["#82c28b", "#346b5d", "#c5e1a1"],
    octopus: ["#bf86d9", "#6f4a8f", "#f4d0f0"],
    "shark-pup": ["#86a9bf", "#45677b", "#e7f2ef"],
  };
  const [base, outline, light] = colors[state.character];
  const motion = idleTime ? Math.sin(idleTime * characterIdleSpeeds[state.character]) : 0;
  mapContext.save();
  mapContext.translate(x, footY);
  mapContext.scale(mapFacing.x < 0 ? -size : size, size);
  mapContext.lineJoin = "round";
  mapContext.lineCap = "round";
  mapContext.lineWidth = 0.045;
  mapContext.strokeStyle = outline;
  const ellipse = (cx, cy, rx, ry, fill) => {
    mapContext.beginPath();
    mapContext.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    mapContext.fillStyle = fill;
    mapContext.fill();
    mapContext.stroke();
  };
  const shape = (points, fill) => {
    mapContext.beginPath();
    mapContext.moveTo(points[0][0], points[0][1]);
    for (const point of points.slice(1)) mapContext.lineTo(point[0], point[1]);
    mapContext.closePath();
    mapContext.fillStyle = fill;
    mapContext.fill();
    mapContext.stroke();
  };
  const eye = (cx, cy) => {
    ellipse(cx, cy, 0.075, 0.095, "#fff");
    ellipse(cx + 0.015, cy, 0.03, 0.055, "#253e4a");
  };

  if (state.character === "clown-fish") {
    shape([[-0.35, -0.83], [-0.76, -1.08 + motion * 0.06], [-0.68, -0.78], [-0.76, -0.53 + motion * 0.06], [-0.34, -0.65]], base);
    shape([[-0.2, -1.04], [-0.12, -1.29], [0.15, -1.04]], base);
    ellipse(0, -0.8, 0.49, 0.38, base);
    mapContext.strokeStyle = outline;
    mapContext.lineWidth = 0.18;
    for (const stripe of [-0.16, 0.13]) {
      mapContext.beginPath(); mapContext.moveTo(stripe, -1.15); mapContext.quadraticCurveTo(stripe - 0.08, -0.8, stripe, -0.45); mapContext.stroke();
    }
    mapContext.strokeStyle = light;
    mapContext.lineWidth = 0.11;
    for (const stripe of [-0.16, 0.13]) {
      mapContext.beginPath(); mapContext.moveTo(stripe, -1.15); mapContext.quadraticCurveTo(stripe - 0.08, -0.8, stripe, -0.45); mapContext.stroke();
    }
    mapContext.strokeStyle = outline; mapContext.lineWidth = 0.045;
    ellipse(0.02, -0.67 + motion * 0.025, 0.15, 0.11, base);
    eye(0.31, -0.88);
  } else if (state.character === "sea-turtle") {
    shape([[-0.32, -0.65], [-0.67, -0.82 + motion * 0.06], [-0.67, -0.54], [-0.34, -0.46]], base);
    shape([[0.32, -0.65], [0.67, -0.82 - motion * 0.06], [0.67, -0.54], [0.34, -0.46]], base);
    ellipse(0, -0.64, 0.43, 0.46, "#579477");
    ellipse(0, -0.64, 0.31, 0.34, light);
    shape([[-0.19, -0.72], [0, -0.87], [0.19, -0.72], [0.16, -0.54], [0, -0.42], [-0.16, -0.54]], "#89ba82");
    ellipse(0, -1.19, 0.32, 0.27, base);
    eye(-0.13, -1.21); eye(0.13, -1.21);
  } else if (state.character === "octopus") {
    mapContext.lineWidth = 0.16;
    mapContext.strokeStyle = outline;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        mapContext.beginPath();
        mapContext.moveTo(side * 0.16, -0.55);
        mapContext.quadraticCurveTo(side * (0.36 + i * 0.1), -0.12 + motion * 0.04, side * (0.47 + i * 0.1), -0.25 + i * 0.07);
        mapContext.stroke();
      }
    }
    mapContext.lineWidth = 0.045; mapContext.strokeStyle = outline;
    ellipse(0, -0.9, 0.39, 0.52, base);
    eye(-0.15, -0.9); eye(0.15, -0.9);
    mapContext.beginPath(); mapContext.arc(0, -0.73, 0.1, 0.15, Math.PI - 0.15); mapContext.stroke();
  } else {
    shape([[-0.16, -0.4], [-0.48, -0.12 + motion * 0.06], [-0.12, -0.15], [0, -0.29], [0.14, -0.15], [0.45, -0.12 - motion * 0.06], [0.16, -0.4]], base);
    shape([[-0.3, -0.95], [-0.12, -1.4], [0.05, -0.95]], base);
    ellipse(0, -0.78, 0.34, 0.57, base);
    ellipse(0.05, -0.68, 0.22, 0.37, light);
    shape([[-0.24, -0.76], [-0.61, -0.53 + motion * 0.04], [-0.28, -0.51]], base);
    shape([[0.24, -0.76], [0.57, -0.53 - motion * 0.04], [0.28, -0.51]], base);
    eye(0.15, -1.05);
    if (state.character === "dolphin") {
      shape([[0.21, -1.02], [0.48, -0.98], [0.25, -0.91]], base);
    } else {
      mapContext.beginPath(); mapContext.moveTo(0.04, -0.87); mapContext.lineTo(0.22, -0.87); mapContext.stroke();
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
  return 0;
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

const worldAccentPositions = {
  mosswood: [[45, 70]],
  "aqua-land": [[-31, 48], [48, 73]],
  wildwood: [[-34, 55], [47, 76]],
  "arctic-realm": [[-41, 67]],
  "desert-kingdom": [[53, 75]],
  "jungle-world": [[-35, 57], [49, 77]],
  "sky-kingdom": [[39, 68]],
};

function worldAccents() {
  return worldAccentPositions[currentWorld().id]
    .map(([x, z]) => ({ type: "landmark", x: x - trailCenter(z), z, side: Math.sign(x) }))
    .filter((object) => mapCameraDepth(object.x, object.z) > 8);
}

function drawWorldAccent(object) {
  const point = projectWorld(object.x, 0, object.z);
  const world = currentWorld().id;
  const opacity = Math.max(0, Math.min(1, (object.z - mapPosition.z + 0.3) / 2.3));
  if (opacity === 0) return;
  mapContext.save();
  mapContext.globalAlpha = opacity;
  mapContext.translate(point.x, point.y);
  mapContext.scale(point.scale * object.side, point.scale);
  mapContext.lineJoin = "round";
  mapContext.lineCap = "round";
  if (world === "sky-kingdom") {
    mapContext.fillStyle = "#aecedc";
    mapContext.beginPath();
    mapContext.moveTo(-2, -0.5);
    mapContext.bezierCurveTo(-1.6, -0.1, -1.1, -0.45, -0.65, -0.12);
    mapContext.bezierCurveTo(-0.2, 0.05, 0.25, -0.32, 0.7, -0.17);
    mapContext.bezierCurveTo(1.25, -0.18, 1.8, -0.35, 2, -0.7);
    mapContext.bezierCurveTo(1.7, -1.1, -1.55, -1.1, -2, -0.5);
    mapContext.fill();
    mapContext.fillStyle = "#f2fbf8";
    for (const [x, y, rx, ry] of [[-1.1, -0.75, 0.7, 0.35], [-0.4, -1.05, 0.8, 0.52], [0.55, -0.95, 0.85, 0.45], [1.25, -0.68, 0.65, 0.3]]) {
      mapContext.beginPath(); mapContext.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); mapContext.fill();
    }
    mapContext.fillStyle = "#e0c47b";
    mapContext.fillRect(-0.75, -1.8, 0.14, 1); mapContext.fillRect(0.61, -1.8, 0.14, 1);
    mapContext.fillRect(-0.88, -1.9, 1.76, 0.13);
  } else if (world === "aqua-land") {
    mapContext.fillStyle = "#174a57";
    mapContext.beginPath(); mapContext.ellipse(0, -0.12, 1.7, 0.35, 0, 0, Math.PI * 2); mapContext.fill();
    mapContext.strokeStyle = "#256b71";
    mapContext.lineWidth = 0.28;
    for (const [x, height] of [[-1.1, 1.6], [-0.15, 2.4], [0.9, 1.9]]) {
      mapContext.beginPath();
      mapContext.moveTo(x, -0.15);
      mapContext.bezierCurveTo(x + 0.16, -height * 0.4, x - 0.16, -height * 0.7, x + 0.08, -height);
      mapContext.moveTo(x, -height * 0.5);
      mapContext.quadraticCurveTo(x - 0.45, -height * 0.58, x - 0.5, -height * 0.8);
      mapContext.moveTo(x, -height * 0.65);
      mapContext.quadraticCurveTo(x + 0.42, -height * 0.72, x + 0.48, -height * 0.95);
      mapContext.stroke();
    }
  } else if (world === "wildwood" || world === "jungle-world") {
    mapContext.fillStyle = world === "wildwood" ? "#254936" : "#1d4031";
    mapContext.beginPath();
    mapContext.moveTo(-1.2, 0);
    mapContext.bezierCurveTo(-0.55, -0.3, -0.65, -1.25, -0.55, -2.1);
    mapContext.lineTo(0.3, -2.1);
    mapContext.bezierCurveTo(0.35, -1.2, 0.55, -0.35, 1.25, 0);
    mapContext.bezierCurveTo(0.55, -0.2, -0.45, -0.2, -1.2, 0);
    mapContext.fill();
    mapContext.fillStyle = world === "wildwood" ? "#397149" : "#306746";
    for (const [x, y, rx, ry] of [[-1, -1.85, 0.8, 0.55], [-0.45, -2.4, 0.85, 0.68], [0.45, -2.35, 0.9, 0.7], [1.1, -1.85, 0.75, 0.52]]) {
      mapContext.beginPath(); mapContext.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); mapContext.fill();
    }
    mapContext.strokeStyle = world === "wildwood" ? "#8ab673" : "#78a35c";
    mapContext.lineWidth = 0.08;
    mapContext.beginPath();
    mapContext.moveTo(-0.25, -0.3);
    mapContext.bezierCurveTo(-0.55, -0.9, 0.05, -1.2, -0.18, -1.9);
    mapContext.stroke();
  } else if (world === "mosswood") {
    mapContext.fillStyle = "#4b2920";
    mapContext.beginPath();
    mapContext.moveTo(-1.9, 0);
    mapContext.quadraticCurveTo(-1.35, -0.45, -0.9, -1.3);
    mapContext.lineTo(-0.45, -1.9);
    mapContext.quadraticCurveTo(0, -1.72, 0.45, -1.9);
    mapContext.lineTo(1.05, -0.95);
    mapContext.quadraticCurveTo(1.4, -0.35, 1.9, 0);
    mapContext.quadraticCurveTo(0, -0.12, -1.9, 0);
    mapContext.fill();
    mapContext.fillStyle = "rgba(98, 70, 65, .72)";
    mapContext.beginPath();
    mapContext.moveTo(-0.5, -1.75);
    mapContext.bezierCurveTo(-0.9, -2.05, -0.6, -2.4, -0.35, -2.48);
    mapContext.bezierCurveTo(-0.65, -2.9, -0.15, -3.2, 0.2, -3);
    mapContext.bezierCurveTo(0.6, -3.2, 0.95, -2.78, 0.65, -2.52);
    mapContext.bezierCurveTo(1, -2.22, 0.65, -1.95, 0.45, -1.75);
    mapContext.bezierCurveTo(0.15, -1.94, -0.15, -1.62, -0.5, -1.75);
    mapContext.fill();
    mapContext.strokeStyle = "#d36a38"; mapContext.lineWidth = 0.08;
    mapContext.beginPath(); mapContext.moveTo(-0.38, -1.82);
    mapContext.quadraticCurveTo(0, -1.7, 0.38, -1.82); mapContext.stroke();
  } else if (world === "desert-kingdom") {
    mapContext.fillStyle = "#ad7549";
    mapContext.beginPath(); mapContext.moveTo(-2, 0);
    mapContext.bezierCurveTo(-1.25, -0.2, -0.65, -1.5, 0.15, -1.65);
    mapContext.bezierCurveTo(0.65, -1.72, 1.25, -0.4, 2, 0);
    mapContext.quadraticCurveTo(0, -0.14, -2, 0); mapContext.fill();
    mapContext.strokeStyle = "#e4b578"; mapContext.lineWidth = 0.09;
    mapContext.beginPath(); mapContext.moveTo(-1.1, -0.25);
    mapContext.quadraticCurveTo(0, -1.45, 0.9, -0.42); mapContext.stroke();
  } else {
    mapContext.fillStyle = "#92c7d7";
    mapContext.beginPath(); mapContext.moveTo(-1.9, 0);
    mapContext.lineTo(-1.05, -1.25); mapContext.lineTo(-0.65, -0.85);
    mapContext.lineTo(0.05, -2.3); mapContext.lineTo(0.65, -1.15);
    mapContext.lineTo(1, -1.55); mapContext.quadraticCurveTo(1.35, -0.55, 1.9, 0);
    mapContext.quadraticCurveTo(0, -0.2, -1.9, 0); mapContext.fill();
    mapContext.strokeStyle = "#e4ffff"; mapContext.lineWidth = 0.08;
    mapContext.beginPath(); mapContext.moveTo(-0.2, -1.8);
    mapContext.lineTo(0.05, -2.3); mapContext.lineTo(0.3, -1.82); mapContext.stroke();
  }
  mapContext.restore();
}

function drawVisibleObjective(object, theme, draw) {
  const opacity = objectiveOpacity(object);
  if (opacity === 0) return;
  mapContext.save();
  mapContext.globalAlpha = opacity;
  if ((object.type === "stop" && object.number === state.worldEncounter + 1)
    || (object.type === "rift" && isWorldFinalBoss())) drawObjectiveBeacon(object, theme);
  draw();
  mapContext.restore();
}

function worldSceneryDepth(x, z) {
  return mapCameraDepth(x - trailCenter(z), z);
}

function projectWorldScenery(x, y, z) {
  return projectWorld(x - trailCenter(z), y, z);
}

function drawSceneryGround(theme) {
  const nearDepth = 2;
  const corners = [
    { x: -140, z: -80 }, { x: 140, z: -80 },
    { x: 140, z: 160 }, { x: -140, z: 160 },
  ];
  const ground = [];
  let previous = corners[corners.length - 1];
  let previousDepth = worldSceneryDepth(previous.x, previous.z);
  for (const point of corners) {
    const depth = worldSceneryDepth(point.x, point.z);
    if ((depth >= nearDepth) !== (previousDepth >= nearDepth)) {
      const t = (nearDepth - previousDepth) / (depth - previousDepth);
      ground.push({ x: previous.x + (point.x - previous.x) * t, z: previous.z + (point.z - previous.z) * t });
    }
    if (depth >= nearDepth) ground.push(point);
    previous = point;
    previousDepth = depth;
  }
  if (ground.length >= 3) {
    const color = mapContext.createLinearGradient(0, mapHeight * 0.08, 0, mapHeight * 0.3);
    color.addColorStop(0, `${theme.hill}00`);
    color.addColorStop(0.55, `${theme.hill}aa`);
    color.addColorStop(1, theme.ground);
    polygon(ground.map((point) => projectWorldScenery(point.x, 0, point.z)), color);
  }
}

const worldHazeColors = {
  "aqua-land": "rgba(127, 220, 220, .16)",
  wildwood: "rgba(177, 220, 170, .17)",
  "arctic-realm": "rgba(222, 248, 255, .24)",
  "desert-kingdom": "rgba(255, 213, 147, .21)",
  "jungle-world": "rgba(159, 221, 185, .17)",
  "sky-kingdom": "rgba(235, 250, 255, .24)",
};

function drawWorldAtmosphere(world) {
  mapContext.save();
  mapContext.scale(mapWidth, mapHeight);
  const haze = mapContext.createLinearGradient(0, 0.18, 0, 0.6);
  haze.addColorStop(0, "transparent");
  haze.addColorStop(0.55, worldHazeColors[world]);
  haze.addColorStop(1, "transparent");
  mapContext.fillStyle = haze;
  mapContext.fillRect(0, 0.18, 1, 0.42);
  mapContext.restore();
}

const civilizationColors = {
  mosswood: { wall: ["#5b3730", "#81513e", "#a46a4b"], roof: ["#3e2d2b", "#714238", "#9d5940"], detail: "#ef9a52", road: "#80604c" },
  "aqua-land": { wall: ["#39767a", "#579795", "#84b8ad"], roof: ["#876e80", "#bd9092", "#e2b4a1"], detail: "#c5e8ce", road: "#4b8581" },
  wildwood: { wall: ["#61513a", "#8b7654", "#ac9870"], roof: ["#30553b", "#48724a", "#709663"], detail: "#e5d58b", road: "#70815a" },
  "arctic-realm": { wall: ["#80afc4", "#b2d8e0", "#e3f5ef"], roof: ["#608a9d", "#7eaabd", "#d5e9e9"], detail: "#ffe0a2", road: "#a5c9d4" },
  "desert-kingdom": { wall: ["#b17f50", "#d0a16a", "#edc98c"], roof: ["#a66e44", "#c99158", "#ebbd79"], detail: "#f8e5a5", road: "#d0a26d" },
  "jungle-world": { wall: ["#635e42", "#898664", "#b5a679"], roof: ["#31563b", "#4a7850", "#8da35f"], detail: "#e6c46a", road: "#6d7950" },
  "sky-kingdom": { wall: ["#a1bccb", "#d4e4df", "#fff4d8"], roof: ["#b79a65", "#dfc486", "#fff0bc"], detail: "#ffefab", road: "#d1e6e3" },
};

function buildSceneryMesh(object, world) {
  const faces = [];
  const colors = civilizationColors[world];
  const sky = world === "sky-kingdom";
  const worldIndex = worldConfigs.findIndex((config) => config.id === world);
  const baseHeight = sky ? -2 : terrainHeight(worldIndex, object.x, object.z);
  // Lower terrain and compressed relief keep distant landmarks within the shallow camera horizon.
  const face = (color, points) => faces.push({
    color,
    points: points.map(([x, y, z]) => ({
      x: object.x + x * object.size,
      y: baseHeight
        + ((object.y || 0) + y * object.size) * 0.32,
      z: object.z + z * object.size,
    })),
  });
  const frustum = (x, y, z, width, depth, height, topWidth, topDepth, colors) => {
    const b = [
      [x - width / 2, y, z - depth / 2], [x + width / 2, y, z - depth / 2],
      [x + width / 2, y, z + depth / 2], [x - width / 2, y, z + depth / 2],
    ];
    const t = [
      [x - topWidth / 2, y + height, z - topDepth / 2], [x + topWidth / 2, y + height, z - topDepth / 2],
      [x + topWidth / 2, y + height, z + topDepth / 2], [x - topWidth / 2, y + height, z + topDepth / 2],
    ];
    for (let i = 0; i < 4; i += 1) face(colors[i % 2], [b[i], b[(i + 1) % 4], t[(i + 1) % 4], t[i]]);
    face(colors[2], t);
  };
  const block = (x, y, z, w, d, h, colors) => frustum(x, y, z, w, d, h, w, d, colors);
  const tree = (jungle) => {
    const bark = jungle ? ["#443c29", "#66533a", "#806a46"] : ["#4c4634", "#6d5e43", "#8a7854"];
    const leaves = jungle ? ["#23563c", "#34734a", "#57905a"] : ["#31563b", "#43774a", "#71935d"];
    frustum(0, 0, 0, 0.28, 0.25, 0.9, 0.16, 0.16, bark);
    for (const [x, z, y, size] of [[-0.22, 0, 0.68, 0.53], [0.2, 0.06, 0.74, 0.57], [0, -0.06, 0.9, 0.58]]) {
      frustum(x, y, z, size, size * 0.8, 0.25, size * 0.7, size * 0.6, leaves);
    }
  };
  const temple = (stone, roof) => {
    block(0, 0, 0, 1.25, 0.9, 0.12, stone);
    for (const x of [-0.46, 0, 0.46]) {
      for (const z of [-0.3, 0.3]) block(x, 0.12, z, 0.1, 0.1, 0.58, stone);
    }
    block(0, 0.7, 0, 1.22, 0.85, 0.1, stone);
    frustum(0, 0.8, 0, 1.34, 0.96, 0.25, 0.05, 0.05, roof);
  };
  const island = () => {
    frustum(0, -0.38, 0, 0.14, 0.12, 0.38, 1.6, 1.1, ["#819fb1", "#b4ccd2", "#e9f4ec"]);
    frustum(0, 0, 0, 1.6, 1.1, 0.06, 1.45, 1, ["#accbd0", "#d0e6df", "#f6fbec"]);
  };
  const house = (x, z, scale, damaged = false, ground = 0) => {
    const lifted = ground + (world === "jungle-world" ? 0.12 : 0);
    if (world === "jungle-world") {
      for (const dx of [-0.12, 0.12]) block(x + dx * scale, ground, z, 0.04 * scale, 0.25 * scale, 0.12, colors.wall);
    }
    block(x, lifted, z, 0.38 * scale, 0.3 * scale, 0.34 * scale, colors.wall);
    if (!damaged) {
      frustum(x, lifted + 0.34 * scale, z, 0.46 * scale, 0.36 * scale, 0.2 * scale,
        world === "desert-kingdom" ? 0.32 * scale : 0.04 * scale,
        world === "desert-kingdom" ? 0.24 * scale : 0.04 * scale, colors.roof);
    } else {
      block(x - 0.12 * scale, lifted + 0.34 * scale, z, 0.05 * scale, 0.27 * scale, 0.14 * scale, colors.roof);
    }
    const front = z - 0.155 * scale;
    face(colors.roof[0], [[x - 0.06 * scale, lifted, front], [x + 0.06 * scale, lifted, front],
      [x + 0.06 * scale, lifted + 0.19 * scale, front], [x - 0.06 * scale, lifted + 0.19 * scale, front]]);
    face(colors.detail, [[x + 0.09 * scale, lifted + 0.18 * scale, front - 0.002],
      [x + 0.15 * scale, lifted + 0.18 * scale, front - 0.002],
      [x + 0.15 * scale, lifted + 0.24 * scale, front - 0.002],
      [x + 0.09 * scale, lifted + 0.24 * scale, front - 0.002]]);
  };
  const statue = (x, z, scale) => {
    block(x, 0, z, 0.32 * scale, 0.28 * scale, 0.1 * scale, colors.wall);
    frustum(x, 0.1 * scale, z, 0.2 * scale, 0.18 * scale, 0.35 * scale, 0.12 * scale, 0.12 * scale, colors.wall);
    block(x, 0.45 * scale, z, 0.13 * scale, 0.12 * scale, 0.13 * scale, colors.roof);
    if (world === "mosswood") {
      for (const side of [-1, 1]) {
        frustum(x + side * 0.08 * scale, 0.56 * scale, z, 0.05 * scale, 0.05 * scale, 0.13 * scale, 0.01 * scale, 0.01 * scale, colors.roof);
      }
    }
  };
  const groundAt = (x, z) => sky ? 0
    : (terrainHeight(worldIndex, object.x + x * object.size, object.z + z * object.size) - baseHeight) / (object.size * 0.32);
  const tent = (x, z, scale) => {
    const y = groundAt(x, z);
    const w = 0.23 * scale;
    const d = 0.22 * scale;
    const h = 0.38 * scale;
    face(colors.roof[1], [[x - w, y, z - d], [x, y + h, z - d], [x, y + h, z + d], [x - w, y, z + d]]);
    face(colors.roof[2], [[x, y + h, z - d], [x + w, y, z - d], [x + w, y, z + d], [x, y + h, z + d]]);
    face(colors.wall[0], [[x - w, y, z - d], [x + w, y, z - d], [x, y + h, z - d]]);
    face(colors.detail, [[x - w * 0.2, y, z - d - 0.003], [x + w * 0.2, y, z - d - 0.003], [x, y + h * 0.42, z - d - 0.003]]);
  };

  switch (object.kind) {
    case "civilian-district": {
      if (sky) island();
      const damaged = world === "mosswood" || object.ruined;
      for (const [x, z, scale] of [[-0.58, -0.08, 0.85], [-0.15, 0.16, 0.72], [0.3, -0.08, 0.9], [0.65, 0.2, 0.65]]) {
        if (world === "arctic-realm" && x < 0) tent(x, z, scale);
        else house(x, z, scale, damaged && x !== -0.15, groundAt(x, z));
      }
      if (world === "mosswood") {
        const y = groundAt(0, 0.55);
        block(0, y, 0.55, 0.24, 0.2, 0.5, colors.wall);
        face("#f19a4a", [[-0.07, y + 0.08, 0.445], [0.07, y + 0.08, 0.445],
          [0.07, y + 0.23, 0.445], [-0.07, y + 0.23, 0.445]]);
      } else if (world === "aqua-land") {
        for (const [x, z] of [[-0.8, 0.36], [0.75, -0.37]]) {
          frustum(x, groundAt(x, z), z, 0.13, 0.13, 0.4, 0.04, 0.04, ["#b9787e", "#dca092", "#f0c4aa"]);
        }
      } else if (world === "wildwood") {
        const y = groundAt(0.7, -0.38);
        frustum(0.7, y, -0.38, 0.22, 0.18, 0.48, 0.13, 0.12, colors.wall);
        frustum(0.7, y + 0.48, -0.38, 0.58, 0.48, 0.2, 0.4, 0.35, colors.roof);
      } else if (world === "arctic-realm") {
        const y = groundAt(0, 0.55);
        block(0, y, 0.55, 0.62, 0.14, 0.08, colors.wall);
        block(-0.2, y + 0.08, 0.55, 0.08, 0.1, 0.25, colors.roof);
      } else if (world === "desert-kingdom") {
        const y = groundAt(0, 0.52);
        block(0, y, 0.52, 0.38, 0.35, 0.12, colors.wall);
        face("#82b9ad", [[-0.12, y + 0.13, 0.42], [0.12, y + 0.13, 0.42],
          [0.12, y + 0.13, 0.62], [-0.12, y + 0.13, 0.62]]);
      } else if (world === "jungle-world") {
        const y = groundAt(-0.72, 0.42);
        block(-0.72, y, 0.42, 0.15, 0.15, 0.55, colors.wall);
        frustum(-0.72, y + 0.55, 0.42, 0.65, 0.5, 0.2, 0.4, 0.35, colors.roof);
      } else {
        block(0, 0.05, 0.56, 1.2, 0.14, 0.08, colors.wall);
        for (const x of [-0.48, 0.48]) block(x, 0.13, 0.56, 0.05, 0.06, 0.2, colors.roof);
      }
      break;
    }
    case "civilization-site": {
      if (sky) island();
      const y = groundAt(0, 0);
      if (world === "mosswood") {
        const furnaceY = groundAt(-0.42, 0);
        const vatY = groundAt(0.35, 0);
        block(-0.42, furnaceY, 0, 0.48, 0.42, 0.3, colors.wall);
        block(-0.42, furnaceY + 0.3, 0, 0.17, 0.17, 0.6, colors.wall);
        face("#ee8a3d", [[-0.55, furnaceY + 0.08, -0.22], [-0.29, furnaceY + 0.08, -0.22],
          [-0.29, furnaceY + 0.2, -0.22], [-0.55, furnaceY + 0.2, -0.22]]);
        block(0.35, vatY, 0, 0.65, 0.36, 0.12, colors.roof);
        face("#f3a043", [[0.08, vatY + 0.13, -0.12], [0.62, vatY + 0.13, -0.12],
          [0.62, vatY + 0.13, 0.12], [0.08, vatY + 0.13, 0.12]]);
        house(0.55, 0.42, 0.6, true, groundAt(0.55, 0.42));
      } else if (world === "aqua-land") {
        block(0, y + 0.08, 0, 1.35, 0.28, 0.08, colors.wall);
        for (const x of [-0.52, 0, 0.52]) block(x, groundAt(x, 0), 0, 0.1, 0.18, 0.18, colors.wall);
        frustum(0.24, groundAt(0.24, -0.42), -0.42, 0.75, 0.25, 0.15, 0.55, 0.18, colors.roof);
        block(-0.55, groundAt(-0.55, 0.3), 0.3, 0.1, 0.1, 0.4, colors.wall);
      } else if (world === "wildwood") {
        for (let i = 0; i < 6; i += 1) {
          const angle = i * Math.PI / 3;
          const x = Math.cos(angle) * 0.5;
          const z = Math.sin(angle) * 0.34;
          frustum(x, groundAt(x, z), z, 0.12, 0.12, 0.38, 0.08, 0.08, colors.wall);
        }
        tent(0.74, 0.35, 0.75);
      } else if (world === "arctic-realm") {
        tent(-0.55, 0, 1);
        tent(0.05, 0.18, 0.8);
        block(0.55, groundAt(0.55, -0.25), -0.25, 0.55, 0.16, 0.08, colors.roof);
        block(0.55, groundAt(0.55, -0.25) + 0.08, -0.25, 0.14, 0.13, 0.1, colors.wall);
        block(0.58, groundAt(0.58, 0.38), 0.38, 0.08, 0.08, 0.55, colors.wall);
      } else if (world === "desert-kingdom") {
        tent(-0.53, 0, 1);
        tent(0.05, 0.22, 0.8);
        block(0.56, groundAt(0.56, -0.15), -0.15, 0.35, 0.32, 0.16, colors.wall);
        for (const x of [0.4, 0.72]) block(x, groundAt(x, -0.15) + 0.12, -0.15, 0.06, 0.08, 0.35, colors.wall);
        block(0.56, groundAt(0.56, -0.15) + 0.46, -0.15, 0.42, 0.2, 0.06, colors.roof);
      } else if (world === "jungle-world") {
        block(0, y, 0, 1.25, 0.75, 0.12, colors.wall);
        block(0, y + 0.12, 0.12, 0.82, 0.45, 0.12, colors.wall);
        for (const x of [-0.28, 0.28]) block(x, y + 0.24, 0.12, 0.12, 0.13, 0.4, colors.wall);
        block(0, y + 0.64, 0.12, 0.7, 0.2, 0.08, colors.roof);
        house(-0.7, -0.38, 0.55, true, groundAt(-0.7, -0.38));
      } else {
        block(0, 0.08, -0.18, 1.3, 0.3, 0.08, colors.wall);
        for (const x of [-0.5, 0.5]) block(x, 0.16, -0.18, 0.08, 0.08, 0.35, colors.roof);
        frustum(0, 0.35, 0.28, 0.85, 0.28, 0.14, 0.65, 0.22, colors.wall);
        block(0, 0.48, 0.28, 0.05, 0.05, 0.35, colors.roof);
        face(colors.detail, [[0, 0.8, 0.26], [0.32, 0.52, 0.26], [0, 0.52, 0.26]]);
      }
      break;
    }
    case "village":
      if (sky) island();
      face(colors.road, [[-0.8, 0.01, -0.4], [0.7, 0.01, -0.44], [0.65, 0.01, -0.28], [-0.75, 0.01, -0.25]]);
      house(-0.49, -0.03, 0.95, world === "mosswood");
      house(0, 0.2, 0.78);
      house(0.48, -0.04, 0.9, world === "mosswood");
      if (world === "aqua-land") {
        frustum(0, 0.05, 0.52, 0.15, 0.15, 0.45, 0.06, 0.06, ["#b9787e", "#dca092", "#f0c4aa"]);
        frustum(-0.72, 0, 0.48, 0.13, 0.13, 0.35, 0.05, 0.05, ["#bc878e", "#e7ae9c", "#f1cfb1"]);
      } else if (world === "jungle-world") {
        block(-0.7, 0, 0.46, 0.16, 0.17, 0.55, colors.wall);
        frustum(-0.7, 0.55, 0.46, 0.55, 0.48, 0.22, 0.4, 0.35, colors.roof);
      } else {
        block(0.04, 0, 0.55, 0.12, 0.12, 0.5, colors.wall);
        frustum(0.04, 0.5, 0.55, 0.22, 0.22, 0.16, 0.02, 0.02, colors.roof);
      }
      break;
    case "historic-ruins":
      if (sky) island();
      block(0, 0, 0, 1.2, 0.66, 0.09, colors.wall);
      for (const x of [-0.44, 0, 0.44]) {
        block(x, 0.09, 0.04, 0.12, 0.15, x === 0.44 ? 0.29 : 0.52, colors.wall);
      }
      block(-0.2, 0.61, 0.04, 0.72, 0.18, 0.1, colors.roof);
      statue(0.58, -0.38, 0.8);
      block(-0.7, 0, -0.32, 0.25, 0.2, 0.1, colors.wall);
      break;
    case "monument":
      if (sky) island();
      block(0, 0, 0, 0.9, 0.65, 0.08, colors.wall);
      statue(0, 0, 1);
      for (const x of [-0.38, 0.38]) {
        block(x, 0.08, 0.18, 0.1, 0.12, x < 0 ? 0.35 : 0.22, colors.wall);
      }
      break;
    case "bridge-ruin":
      if (sky) {
        for (const x of [-0.7, 0.7]) {
          frustum(x, -0.3, 0, 0.08, 0.08, 0.3, 0.55, 0.5, ["#819fb1", "#b4ccd2", "#e9f4ec"]);
        }
      }
      for (const x of [-0.55, 0.55]) {
        block(x, 0, 0, 0.16, 0.36, 0.3, colors.wall);
        block(x, 0.3, 0, 0.63, 0.4, 0.08, colors.roof);
      }
      if (world !== "mosswood") block(0, 0.3, 0, 0.5, 0.4, 0.08, colors.roof);
      for (const z of [-0.22, 0.22]) {
        const sections = world === "mosswood" ? [[-0.84, -0.23], [0.23, 0.84]] : [[-0.84, 0.84]];
        for (const [left, right] of sections) {
          face(colors.detail, [[left, 0.45, z], [right, 0.45, z], [right, 0.48, z], [left, 0.48, z]]);
        }
      }
      break;
    case "watch-post":
      if (sky) island();
      block(0, 0, 0, 0.43, 0.4, 0.64, colors.wall);
      frustum(0, 0.64, 0, 0.55, 0.5, 0.24, 0.08, 0.08, colors.roof);
      face(colors.detail, [[-0.09, 0.35, -0.205], [0.09, 0.35, -0.205],
        [0.09, 0.49, -0.205], [-0.09, 0.49, -0.205]]);
      statue(0.58, -0.12, 0.7);
      break;
    case "worksite":
      if (sky) island();
      if (world === "arctic-realm" || world === "aqua-land") {
        frustum(0, 0, 0, 1.2, 0.42, 0.24, 0.85, 0.32, colors.wall);
        block(-0.05, 0.22, 0, 0.05, 0.05, world === "aqua-land" ? 0.3 : 0.6, colors.roof);
        if (world === "arctic-realm") {
          face(colors.detail, [[0, 0.77, -0.01], [0.42, 0.32, -0.01], [0, 0.32, -0.01]]);
        } else {
          block(0.4, 0.05, -0.12, 0.12, 0.12, 0.12, colors.roof);
        }
      } else if (world === "desert-kingdom") {
        for (const x of [-0.6, 0, 0.6]) block(x, 0, 0, 0.16, 0.25, 0.52, colors.wall);
        block(0, 0.52, 0, 1.4, 0.28, 0.12, colors.roof);
        house(0, -0.44, 0.7);
      } else {
        house(-0.4, 0, 0.8, world === "mosswood");
        block(0.35, 0, 0, 0.09, 0.09, 0.85, colors.wall);
        block(0.07, 0.65, 0, 0.65, 0.1, 0.08, colors.roof);
        face(colors.detail, [[0.05, 0.64, -0.06], [0.11, 0.64, -0.06], [0.11, 0.2, -0.06], [0.05, 0.2, -0.06]]);
        if (world === "wildwood") {
          face("#669c9a", [[-0.1, 0.01, -0.55], [0.75, 0.01, -0.55], [0.75, 0.01, -0.18], [-0.1, 0.01, -0.18]]);
          const wheel = [];
          for (let i = 0; i < 8; i += 1) {
            const angle = i * Math.PI / 4;
            wheel.push([0.3 + Math.cos(angle) * 0.24, 0.3 + Math.sin(angle) * 0.24, -0.08]);
          }
          face(colors.roof[1], wheel);
          face(colors.detail, [[0.27, 0.08, -0.09], [0.33, 0.08, -0.09], [0.33, 0.52, -0.09], [0.27, 0.52, -0.09]]);
          face(colors.detail, [[0.08, 0.27, -0.09], [0.52, 0.27, -0.09], [0.52, 0.33, -0.09], [0.08, 0.33, -0.09]]);
        }
        block(0.3, 0, -0.28, 0.55, 0.22, 0.12, colors.roof);
      }
      break;
    case "civilization-road":
      for (let i = 1; i < object.points.length; i += 1) {
        const [startX, startZ, startY] = object.points[i - 1];
        const [endX, endZ, endY] = object.points[i];
        const length = Math.hypot(endX - startX, endZ - startZ);
        const nx = -(endZ - startZ) / length;
        const nz = (endX - startX) / length;
        const pieces = Math.ceil(length / 8);
        const roadPoint = (t, side) => {
          const x = startX + (endX - startX) * t + nx * side;
          const z = startZ + (endZ - startZ) * t + nz * side;
          const y = sky ? -2 + (startY + (endY - startY) * t) * 0.32 + 0.05
            : terrainHeight(worldIndex, x, z) + 0.2;
          return { x, y, z };
        };
        for (let piece = 0; piece < pieces; piece += 1) {
          const from = piece / pieces;
          const to = (piece + (sky ? 1 : 0.88)) / pieces;
          faces.push({ color: colors.road, points: [roadPoint(from, -1), roadPoint(from, 1),
            roadPoint(to, 1), roadPoint(to, -1)] });
        }
      }
      break;
    case "sky-bank":
      face("#accbd5", [[-1.1, -0.12, -0.25], [-0.83, -0.19, -0.62], [-0.3, -0.15, -0.76], [0.22, -0.17, -0.7], [0.8, -0.13, -0.48], [1.05, -0.1, 0], [0.63, -0.1, 0.42], [-0.45, -0.1, 0.52]]);
      face("#e6f4f0", [[-1.1, 0, -0.25], [-0.83, 0, -0.62], [-0.3, 0.06, -0.76], [0.22, 0.04, -0.7], [0.8, 0.03, -0.48], [1.05, 0, 0], [0.63, 0.04, 0.42], [-0.45, 0.03, 0.52]]);
      break;
    case "volcano":
      frustum(0, 0, 0, 1.8, 1.4, 0.85, 0.43, 0.35, ["#5d352c", "#784233", "#342c2b"]);
      face("#eb713b", [[-0.12, 0.84, -0.2], [0.04, 0.84, -0.2], [0.25, 0.02, -0.72], [0.13, 0.02, -0.72]]);
      face("#ffb44d", [[-0.07, 0.84, -0.21], [-0.02, 0.84, -0.21], [0.19, 0.02, -0.73], [0.15, 0.02, -0.73]]);
      break;
    case "tower":
      frustum(0, 0, 0, 0.65, 0.65, 0.9, 0.48, 0.48, ["#493433", "#69483e", "#8a5944"]);
      for (const x of [-0.2, 0.2]) block(x, 0.9, 0, 0.14, 0.48, 0.18, ["#493433", "#69483e", "#8a5944"]);
      face("#d46c39", [[-0.1, 0.25, -0.33], [0.1, 0.25, -0.33], [0.1, 0.53, -0.29], [-0.1, 0.53, -0.29]]);
      break;
    case "burnt-tree":
      frustum(0, 0, 0, 0.2, 0.18, 1, 0.08, 0.08, ["#302724", "#52372c", "#805041"]);
      frustum(-0.2, 0.53, 0, 0.48, 0.09, 0.13, 0.25, 0.06, ["#302724", "#52372c", "#805041"]);
      frustum(0.18, 0.7, 0, 0.44, 0.09, 0.12, 0.2, 0.06, ["#302724", "#52372c", "#805041"]);
      break;
    case "sea-temple":
      temple(["#397b7a", "#579390", "#89b7a4"], ["#386c72", "#5a9a94", "#9ac5b2"]);
      break;
    case "shipwreck":
      frustum(0, 0, 0, 1.2, 0.45, 0.3, 0.9, 0.35, ["#5c5b4b", "#837660", "#a69570"]);
      block(-0.12, 0.3, 0, 0.06, 0.06, 0.6, ["#5c5b4b", "#837660", "#a69570"]);
      face("#85a9a0", [[-0.09, 0.8, 0], [0.42, 0.46, 0], [-0.09, 0.4, 0]]);
      break;
    case "reef":
      frustum(0, 0, 0, 1.1, 0.75, 0.22, 0.75, 0.55, ["#285f62", "#397c78", "#5d9b8b"]);
      for (const [x, z, h] of [[-0.3, -0.1, 0.53], [0, 0.1, 0.75], [0.3, -0.08, 0.47]]) {
        frustum(x, 0.2, z, 0.15, 0.15, h, 0.07, 0.07, ["#b56e75", "#df9a8b", "#f4c2a1"]);
        frustum(x + 0.12, 0.35, z, 0.2, 0.09, h * 0.35, 0.08, 0.07, ["#b56e75", "#df9a8b", "#f4c2a1"]);
      }
      break;
    case "great-tree":
      tree(false);
      break;
    case "jungle-tree":
      tree(true);
      break;
    case "wood-ruin":
      temple(["#526b55", "#71866a", "#a0ae83"], ["#486d4b", "#688b5c", "#91aa77"]);
      break;
    case "glacier":
      frustum(0, 0, 0, 1.5, 1.1, 0.8, 0.25, 0.25, ["#7cb3c7", "#b3dae2", "#e7f7f3"]);
      face("#e8fafa", [[-0.13, 0.8, -0.13], [0.12, 0.8, -0.13], [0.29, 0.48, -0.3], [0, 0.56, -0.27], [-0.27, 0.46, -0.32]]);
      break;
    case "ice-castle":
      block(0, 0, 0, 1.1, 0.75, 0.45, ["#79a8bd", "#b5dce2", "#e5f7f3"]);
      for (const x of [-0.42, 0.42]) {
        block(x, 0.42, 0, 0.25, 0.32, 0.5, ["#80afc3", "#c5e7eb", "#e7fbf9"]);
        frustum(x, 0.92, 0, 0.32, 0.38, 0.35, 0.02, 0.02, ["#8cc6d8", "#d9f6f7", "#f2ffff"]);
      }
      block(0, 0.45, 0, 0.38, 0.4, 0.4, ["#7eafc6", "#b9e2e8", "#f2ffff"]);
      break;
    case "pyramid":
      frustum(0, 0, 0, 1.5, 1.35, 1.05, 0.02, 0.02, ["#bf8c56", "#e0b576", "#f2d89d"]);
      break;
    case "desert-ruin":
      temple(["#b17f50", "#d4a36a", "#e9c78b"], ["#ba8654", "#d9b278", "#efd199"]);
      break;
    case "dune":
      frustum(0, 0, 0, 1.8, 1.2, 0.38, 0.35, 0.3, ["#bc814c", "#d5a467", "#e9c185"]);
      break;
    case "jungle-temple":
      for (let i = 0; i < 3; i += 1) {
        block(0, i * 0.22, 0, 1.35 - i * 0.3, 1.1 - i * 0.25, 0.22, ["#6e7350", "#96936a", "#b5aa79"]);
      }
      block(0, 0.66, 0, 0.35, 0.32, 0.3, ["#6e7350", "#96936a", "#c0aa6f"]);
      face("#d8b962", [[-0.08, 0.05, -0.56], [0.08, 0.05, -0.56], [0.08, 0.58, -0.18], [-0.08, 0.58, -0.18]]);
      break;
    case "waterfall":
      frustum(0, 0, 0, 1.35, 0.85, 0.95, 1.0, 0.62, ["#345344", "#4b6f56", "#77976c"]);
      face("#a7e9d4", [[-0.17, 0.94, -0.32], [0.16, 0.94, -0.32], [0.26, 0.02, -0.44], [-0.23, 0.02, -0.44]]);
      face("#d0f9e6", [[-0.08, 0.94, -0.32], [-0.03, 0.94, -0.32], [0.02, 0.02, -0.44], [-0.07, 0.02, -0.44]]);
      break;
    case "sky-temple":
    case "sky-island":
      frustum(0, -0.6, 0, 0.08, 0.08, 0.6, 1.55, 1.0, ["#7999b0", "#a3bdc7", "#e2f1e9"]);
      frustum(0, 0, 0, 1.55, 1, 0.12, 1.35, 0.88, ["#a6c8ce", "#c9e2dc", "#f3fbec"]);
      if (object.kind === "sky-temple") {
        temple(["#c4cbd0", "#e4e6d9", "#fff5d5"], ["#cdb276", "#e6ce91", "#fff0bc"]);
      } else {
        for (const [index, color] of ["#f3a5ab", "#f6d395", "#b9e5bf", "#a1d6e8"].entries()) {
          const x = 0.12 + index * 0.07;
          face(color, [[x, -0.05, -0.49], [x + 0.07, -0.05, -0.49], [x + 0.13, -0.85, -0.53], [x + 0.06, -0.85, -0.53]]);
        }
      }
      break;
    case "airship":
      frustum(0, 0, 0, 0.9, 0.3, 0.18, 1.2, 0.38, ["#6e6759", "#9b8260", "#d4b17b"]);
      block(-0.3, 0.18, 0, 0.04, 0.04, 0.28, ["#6e6759", "#9b8260", "#d4b17b"]);
      block(0.3, 0.18, 0, 0.04, 0.04, 0.28, ["#6e6759", "#9b8260", "#d4b17b"]);
      frustum(0, 0.42, 0, 1.0, 0.38, 0.2, 1.2, 0.48, ["#cfb982", "#ead8a5", "#fff0c4"]);
      frustum(0, 0.62, 0, 1.2, 0.48, 0.2, 0.65, 0.25, ["#cfb982", "#ead8a5", "#fff0c4"]);
      break;
  }
  return faces;
}

const terrainColors = {
  mosswood: ["#3c2927", "#604034", "#80523c", "#a46a45"],
  "aqua-land": ["#204d58", "#326e70", "#4b8a84", "#6ca69a"],
  wildwood: ["#244431", "#355c3e", "#4b7550", "#698b61"],
  "arctic-realm": ["#719cb0", "#9ac4d0", "#c5e1e4", "#e4f3ef"],
  "desert-kingdom": ["#a76e43", "#c18a56", "#d9a86e", "#ecc78b"],
  "jungle-world": ["#214734", "#305d3e", "#47754a", "#638c5a"],
  "sky-kingdom": ["#7899ad", "#a0c0c9", "#c9e2dd", "#ecf6e8"],
};

function terrainChannelX(world, z) {
  if (world === "mosswood") return -38 + 3 * Math.sin(z * 0.045);
  if (world === "jungle-world" || world === "desert-kingdom") return 38 + 3 * Math.sin(z * 0.045 + 1);
  return null;
}

function terrainHeight(worldIndex, x, z) {
  const distance = Math.abs(x - trailCenter(z, worldIndex));
  const slope = Math.max(0, Math.min(1, (distance - 4) / 15));
  const blend = slope * slope * (3 - 2 * slope);
  const world = worldConfigs[worldIndex].id;
  const rolling = Math.sin(x * 0.075 + z * 0.045) + 0.55 * Math.cos(x * 0.11 - z * 0.075);
  let relief = rolling * 1.8;
  if (world === "mosswood") {
    const crater = Math.hypot((x + 42) / 17, (z - 64) / 22);
    relief += 2.2 * Math.exp(-((crater - 1) ** 2) * 5) - 2.5 * Math.exp(-(crater ** 2) * 3);
  } else if (world === "aqua-land") {
    relief = Math.round(rolling * 1.4) * 1.3;
  } else if (world === "arctic-realm") {
    relief = Math.abs(rolling) * 2.5 - 1.6;
  } else if (world === "desert-kingdom") {
    relief = 2.5 * Math.sin(x * 0.13 + z * 0.045) + 0.6 * Math.sin(z * 0.11);
  } else if (world === "jungle-world") {
    relief = Math.round(rolling * 1.5) * 1.4;
  } else if (world === "sky-kingdom") {
    relief = rolling * 0.65;
  }
  const channel = terrainChannelX(world, z);
  if (channel !== null) relief -= 2.4 * Math.exp(-(((x - channel) / 5) ** 2));
  return blend * ((world === "sky-kingdom" ? -2.5 : -4) + relief);
}

function sceneryMeshGroup(faces) {
  const bounds = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity, minZ: Infinity, maxZ: -Infinity };
  for (const { points } of faces) {
    for (const point of points) {
      bounds.minX = Math.min(bounds.minX, point.x);
      bounds.maxX = Math.max(bounds.maxX, point.x);
      bounds.minY = Math.min(bounds.minY, point.y);
      bounds.maxY = Math.max(bounds.maxY, point.y);
      bounds.minZ = Math.min(bounds.minZ, point.z);
      bounds.maxZ = Math.max(bounds.maxZ, point.z);
    }
  }
  return { faces, bounds };
}

function buildTerrainGroups(worldIndex) {
  const world = worldConfigs[worldIndex].id;
  const colors = terrainColors[world];
  const sky = world === "sky-kingdom";
  const widths = sky ? [4, 8, 14, 21] : [4, 9, 15, 24, 38, 60, 90];
  const ranges = sky ? [[-12, 12], [16, 36], [40, 60]] : [[-48, 160]];
  const groups = [];
  const point = (side, width, z) => {
    const x = trailCenter(z, worldIndex) + side * width;
    return { x, y: terrainHeight(worldIndex, x, z), z };
  };
  const widthsAt = (side, z) => {
    const channel = terrainChannelX(world, z);
    if (channel === null || Math.sign(channel) !== side) return widths;
    const distance = Math.abs(channel - trailCenter(z, worldIndex));
    return [4, 9, 15, distance - 3, distance, distance + 3, 65, 90];
  };
  for (const [start, end] of ranges) {
    for (let z = start; z < end; z += 24) {
      for (const side of [-1, 1]) {
        const faces = [];
        for (let near = z; near < Math.min(z + 24, end); near += 8) {
          const far = Math.min(near + 8, end);
          const nearWidths = widthsAt(side, near);
          const farWidths = widthsAt(side, far);
          for (let band = 0; band < nearWidths.length - 1; band += 1) {
            const a = point(side, nearWidths[band], near);
            const b = point(side, nearWidths[band + 1], near);
            const c = point(side, farWidths[band + 1], far);
            const d = point(side, farWidths[band], far);
            const slope = (b.y + c.y - a.y - d.y) / 2;
            const shade = slope > 0.6 ? 3 : slope > -0.5 ? 2 : slope > -1.5 ? 1 : 0;
            let color = colors[shade];
            if (nearWidths.length !== widths.length && (band === 3 || band === 4)) {
              if (world === "mosswood") color = band === 3 ? "#d75d2e" : "#f1943e";
              if (world === "jungle-world") color = band === 3 ? "#559b92" : "#83c2ad";
              if (world === "desert-kingdom") color = colors[0];
            }
            faces.push({ color, points: [a, b, c, d], terrain: true });
          }
          if (sky) {
            const a = point(side, widths[widths.length - 1], near);
            const b = point(side, widths[widths.length - 1], far);
            const underside = (p) => ({
              x: trailCenter(p.z, worldIndex) + (p.x - trailCenter(p.z, worldIndex)) * 0.45,
              y: p.y - 6,
              z: p.z,
            });
            faces.push({ color: colors[0], points: [a, b, underside(b), underside(a)], terrain: true });
          }
        }
        if (sky) {
          for (const edge of [start, end]) {
            if (edge < z || edge > z + 24 || (edge === z + 24 && edge !== end)) continue;
            const inner = point(side, 0, edge);
            const outer = point(side, widths[widths.length - 1], edge);
            const lowerInner = { ...inner, y: inner.y - 6 };
            const lowerOuter = {
              x: inner.x + (outer.x - inner.x) * 0.45,
              y: outer.y - 6,
              z: edge,
            };
            faces.push({ color: colors[0], points: [inner, outer, lowerOuter, lowerInner], terrain: true });
          }
        }
        groups.push(sceneryMeshGroup(faces));
      }
    }
  }
  return groups;
}

const worldSceneryMeshes = Object.fromEntries(
  Object.entries(worldScenery).map(([world, objects]) => {
    const worldIndex = worldConfigs.findIndex((config) => config.id === world);
    return [world, [...objects.map((object) => sceneryMeshGroup(buildSceneryMesh(object, world))),
      ...buildTerrainGroups(worldIndex)]];
  }),
);

function sceneryGroupVisible({ bounds }) {
  const corners = [];
  for (const x of [bounds.minX, bounds.maxX]) {
    for (const z of [bounds.minZ, bounds.maxZ]) {
      const depth = worldSceneryDepth(x, z);
      for (const y of [bounds.minY, bounds.maxY]) corners.push({ x, y, z, depth });
    }
  }
  if (corners.every((corner) => corner.depth < 4)) return false;
  // A near-plane crossing can project beyond the box's corner projections.
  if (corners.some((corner) => corner.depth < 4)) return true;
  const projected = corners.map((corner) => projectWorldScenery(corner.x, corner.y, corner.z));
  return !(projected.every((point) => point.x < 0) || projected.every((point) => point.x > mapWidth)
    || projected.every((point) => point.y < 0) || projected.every((point) => point.y > mapHeight));
}

function clipSceneryFace(points) {
  const clipped = [];
  const near = 4;
  let previous = points[points.length - 1];
  let previousDepth = worldSceneryDepth(previous.x, previous.z);
  for (const point of points) {
    const depth = worldSceneryDepth(point.x, point.z);
    if ((depth >= near) !== (previousDepth >= near)) {
      const t = (near - previousDepth) / (depth - previousDepth);
      clipped.push({
        x: previous.x + (point.x - previous.x) * t,
        y: previous.y + (point.y - previous.y) * t,
        z: previous.z + (point.z - previous.z) * t,
      });
    }
    if (depth >= near) clipped.push(point);
    previous = point;
    previousDepth = depth;
  }
  return clipped;
}

function drawWorldScenery(world, theme) {
  if (world !== "sky-kingdom") drawSceneryGround(theme);
  const faces = worldSceneryMeshes[world]
    .filter(sceneryGroupVisible)
    .flatMap((group) => group.faces)
    .map((face) => {
      const points = clipSceneryFace(face.points);
      if (points.length < 3) return null;
      const depth = points.reduce((sum, point) => sum + worldSceneryDepth(point.x, point.z), 0) / points.length;
      return { color: face.color, points, depth, terrain: face.terrain };
    })
    .filter(Boolean)
    .sort((a, b) => b.depth - a.depth);
  mapContext.save();
  for (const face of faces) {
    const points = face.points.map((point) => projectWorldScenery(point.x, point.y, point.z));
    if (points.every((point) => point.x < 0) || points.every((point) => point.x > mapWidth)
      || points.every((point) => point.y < 0) || points.every((point) => point.y > mapHeight)) continue;
    if (face.terrain) {
      mapContext.lineWidth = 0.8;
      polygon(points, face.color, face.color);
    } else {
      polygon(points, face.color);
    }
  }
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

  drawWorldAtmosphere("aqua-land");
  drawWorldScenery("aqua-land", theme);
  drawAquaGround(theme);
  drawAquaAtmosphere(theme);
  const objects = [
    ...floorObjects(),
    ...aquaMapDecorations,
    ...worldAccents(),
  ]
    .filter((object) => object.z >= mapPosition.z - 7 && object.z <= mapPosition.z + 35)
    .sort((a, b) => mapCameraDepth(b.x, b.z) - mapCameraDepth(a.x, a.z));
  objects.forEach((object) => {
    if (object.type === "stop" || object.type === "rift") {
      drawVisibleObjective(object, theme, () => {
        if (object.type === "stop") drawAquaStop(object);
        else drawAquaRift(object, theme);
      });
      return;
    }
    if (object.type === "landmark") {
      drawWorldAccent(object);
      return;
    }
    if (object.type === "decoration") {
      drawAquaDecoration(object, theme);
      return;
    }
  });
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

  drawWorldScenery("mosswood", theme);
  drawGround(theme);
  mapContext.save();
  mapContext.fillStyle = "rgba(255, 164, 83, .4)";
  for (let ember = 0; ember < 18; ember += 1) {
    const x = mapWidth * ((ember * 0.379) % 1);
    const y = mapHeight * (0.12 + ((ember * 0.217) % 0.31));
    mapContext.fillRect(x, y, Math.max(1, mapWidth * 0.0015), Math.max(1, mapWidth * 0.0015));
  }
  mapContext.restore();
  const objects = [...floorObjects(), ...mosswoodMapDecorations, ...worldAccents()]
    .filter((object) => object.z >= mapPosition.z - 7 && object.z <= mapPosition.z + 35)
    .sort((a, b) => mapCameraDepth(b.x, b.z) - mapCameraDepth(a.x, a.z));
  objects.forEach((object) => {
    if (object.type === "stop" || object.type === "rift") {
      drawVisibleObjective(object, theme, () => {
        if (object.type === "stop") drawStop(object);
        else drawRift(object, theme);
      });
      return;
    }
    mapContext.save();
    if (object.type === "landmark") drawWorldAccent(object);
    else if (object.type === "decoration") drawMosswoodDecoration(object);
    else if (object.type === "tree") drawTree(object, theme);
    else if (object.type === "rock") drawRock(object, theme);
    else if (object.type === "crate") drawCrate(object);
    mapContext.restore();
  });
  drawCreature();
}

const newWorldScenes = {
  wildwood: {
    palettes: [
      ["#1c483c", "#32745a", "#143a2c", "#658d52", "#b4f08a"],
      ["#305b3e", "#50815b", "#264b32", "#91a965", "#e7ee8b"],
      ["#1c3840", "#32594d", "#172e2d", "#657a59", "#c5e1bc"],
      ["#193b2e", "#355c3a", "#1a3225", "#698b4c", "#96ef81"],
      ["#102d25", "#295a37", "#10271c", "#517c42", "#b4ff91"],
    ],
    decorations: [
      ["tree", -18, 5], ["mushroom", -16, 8], ["circle", 21, 12],
      ["roots", 23, 18], ["ruin", -21, 23], ["tree", -24, 30],
      ["mushroom", 19, 34], ["circle", -18, 40], ["roots", 24, 45],
    ],
  },
  "arctic-realm": {
    palettes: [
      ["#8cc6da", "#b7e5ed", "#488198", "#c5e7e8", "#ebffff"],
      ["#669cb9", "#a9cfdb", "#35667f", "#aed5e1", "#d9faff"],
      ["#5d789e", "#8db4c4", "#304d68", "#9ebfcd", "#ccf3ff"],
      ["#426580", "#719fb7", "#25495d", "#8db7c7", "#c4efff"],
      ["#263d61", "#577d9c", "#1a3650", "#7da6c1", "#b4f4ff"],
    ],
    decorations: [
      ["lake", 20, 6], ["glacier", -23, 10], ["cave", -25, 16],
      ["statue", 19, 21], ["ruin", 24, 27], ["glacier", -22, 32],
      ["lake", -19, 39], ["cave", 26, 44],
    ],
  },
  "desert-kingdom": {
    palettes: [
      ["#e6b16f", "#ce9458", "#ad6c3e", "#e7c686", "#fff1b1"],
      ["#d99d57", "#bd7445", "#9a5932", "#e8ba75", "#ffe29a"],
      ["#c98949", "#a95c39", "#81462c", "#dba96d", "#ffd77d"],
      ["#bb8146", "#9f6339", "#70452f", "#d4aa70", "#ffdb80"],
      ["#c38038", "#96502b", "#673623", "#d9a25c", "#ffe59b"],
    ],
    decorations: [
      ["oasis", 20, 5], ["palm", 23, 9], ["dune", -22, 14],
      ["statue", 20, 20], ["ruin", 24, 25], ["dune", -25, 31],
      ["palm", -18, 37], ["pyramid", 25, 43],
    ],
  },
  "jungle-world": {
    palettes: [
      ["#28705a", "#4b8a5e", "#173e32", "#4f7650", "#e7c85f"],
      ["#176b68", "#347d6b", "#103b3b", "#456e52", "#72e0c4"],
      ["#152f2d", "#24483d", "#0c201f", "#304b3d", "#9cdd78"],
      ["#31563a", "#557349", "#183528", "#66583a", "#e3b94d"],
      ["#172c26", "#324a32", "#0b1c19", "#51452e", "#ffd45f"],
    ],
    decorations: [
      ["giant-tree", -23, 6], ["hanging-vine", -18, 10], ["stone-statue", 22, 15],
      ["ruin", 26, 20], ["waterfall", -25, 25], ["gold-relic", 19, 31],
      ["giant-tree", 26, 36], ["ruin", -24, 42],
    ],
  },
  "sky-kingdom": {
    palettes: [
      ["#74cceb", "#d9eff6", "#92bad2", "#edfaff", "#fff3b6"],
      ["#567fa7", "#a9c5d5", "#4b6786", "#dbeef2", "#f7e794"],
      ["#6cb7ce", "#c5e8eb", "#6797ac", "#e7f7f5", "#bcf6ff"],
      ["#e8c986", "#f7e6bf", "#bcb2a6", "#fff3d3", "#ffe286"],
      ["#293f69", "#657a9d", "#33435e", "#d0e7f1", "#ffe99b"],
    ],
    decorations: [
      ["cloud-garden", 20, 5], ["floating-ruin", -24, 10], ["rainbow-fall", -27, 16],
      ["lightning-tower", 23, 21], ["sky-arch", 27, 27], ["cloud-garden", -22, 32],
      ["floating-ruin", 24, 38], ["rainbow-fall", -28, 44],
    ],
  },
};

function drawNewWorldDecoration(object, scene, theme) {
  const p = projectWorld(object.x, 0, object.z);
  const s = p.scale;
  const kind = object.kind;
  mapContext.save();
  mapContext.translate(p.x, p.y);
  mapContext.scale(s, s);
  mapContext.lineJoin = "round";
  mapContext.lineCap = "round";
  mapContext.lineWidth = 0.045;
  mapContext.strokeStyle = theme.accent;
  if (scene === "sky-kingdom") {
    mapContext.fillStyle = "#819bb2";
    mapContext.beginPath(); mapContext.ellipse(0, -0.02, 0.75, 0.17, 0, 0, Math.PI * 2); mapContext.fill();
    mapContext.fillStyle = "#e7f5ed";
    mapContext.beginPath(); mapContext.ellipse(0, -0.15, 0.75, 0.19, 0, 0, Math.PI * 2); mapContext.fill();
    if (kind === "rainbow-fall") {
      for (const [index, color] of ["#ff9da8", "#ffcf87", "#fff2a1", "#b9efca", "#a8ddff"].entries()) {
        mapContext.fillStyle = color; mapContext.globalAlpha = 0.65;
        const x = -0.3 + index * 0.12;
        mapContext.beginPath(); mapContext.moveTo(x, -0.18);
        mapContext.bezierCurveTo(x + 0.12, 0.2, x - 0.08, 0.64, x + 0.05, 0.97);
        mapContext.bezierCurveTo(x + 0.04, 0.6, x + 0.22, 0.18, x + 0.13, -0.18);
        mapContext.fill();
      }
    } else if (kind === "lightning-tower") {
      mapContext.fillStyle = "#8798b0"; mapContext.fillRect(-0.16, -1.6, 0.32, 1.45);
      mapContext.fillStyle = "#e1c77a";
      mapContext.beginPath(); mapContext.moveTo(0, -2); mapContext.lineTo(0.25, -1.6); mapContext.lineTo(0, -1.35); mapContext.lineTo(-0.25, -1.6); mapContext.closePath(); mapContext.fill();
      mapContext.strokeStyle = "#fff2a8"; mapContext.beginPath(); mapContext.moveTo(0.04, -1.9); mapContext.lineTo(-0.08, -1.55); mapContext.lineTo(0.08, -1.6); mapContext.lineTo(-0.03, -1.3); mapContext.stroke();
    } else if (kind === "cloud-garden") {
      mapContext.fillStyle = "#a9dcb6";
      for (const x of [-0.38, 0, 0.38]) {
        mapContext.beginPath(); mapContext.arc(x, -0.37, 0.2, 0, Math.PI * 2); mapContext.fill();
        mapContext.fillStyle = "#fff5c3"; mapContext.beginPath(); mapContext.arc(x, -0.53, 0.055, 0, Math.PI * 2); mapContext.fill();
        mapContext.fillStyle = "#a9dcb6";
      }
    } else {
      mapContext.fillStyle = "#e6e1d0";
      mapContext.fillRect(-0.47, -1.05, 0.16, 0.9); mapContext.fillRect(0.31, -1.05, 0.16, 0.9);
      mapContext.fillStyle = "#e2c77f";
      if (kind === "sky-temple") {
        mapContext.beginPath(); mapContext.moveTo(-0.65, -1.05); mapContext.lineTo(0, -1.52); mapContext.lineTo(0.65, -1.05); mapContext.closePath(); mapContext.fill();
      } else {
        mapContext.fillRect(-0.55, -1.14, 1.1, 0.12);
      }
      mapContext.fillStyle = "#fff2b0"; mapContext.beginPath(); mapContext.arc(0, -0.75, 0.1, 0, Math.PI * 2); mapContext.fill();
    }
  } else if (scene === "wildwood") {
    if (kind === "tree" || kind === "roots") {
      mapContext.fillStyle = "#294330";
      mapContext.beginPath();
      mapContext.moveTo(-0.2, 0); mapContext.lineTo(-0.13, -1.65);
      mapContext.lineTo(0.13, -1.65); mapContext.lineTo(0.22, 0); mapContext.closePath();
      mapContext.fill();
      mapContext.strokeStyle = "#759656";
      for (const side of [-1, 1]) {
        mapContext.beginPath(); mapContext.moveTo(0, -0.15);
        mapContext.quadraticCurveTo(side * 0.32, -0.28, side * 0.62, 0);
        mapContext.stroke();
      }
      mapContext.fillStyle = "#437c4b";
      for (const [x, y, r] of [[-0.31, -1.55, 0.37], [0.28, -1.6, 0.4], [0, -1.88, 0.43]]) {
        mapContext.beginPath(); mapContext.arc(x, y, r, 0, Math.PI * 2); mapContext.fill();
      }
      mapContext.fillStyle = "#bdf38a";
      for (const [x, y] of [[-0.4, -1.5], [0.1, -1.9], [0.34, -1.5]]) {
        mapContext.beginPath(); mapContext.arc(x, y, 0.045, 0, Math.PI * 2); mapContext.fill();
      }
    } else if (kind === "mushroom") {
      for (const [x, size] of [[-0.2, 0.45], [0.24, 0.3]]) {
        mapContext.fillStyle = "#c8dfa6"; mapContext.fillRect(x - size * 0.08, -size * 0.55, size * 0.16, size * 0.55);
        mapContext.fillStyle = "#a9ed87"; mapContext.beginPath();
        mapContext.ellipse(x, -size * 0.55, size * 0.4, size * 0.21, 0, Math.PI, 0);
        mapContext.fill();
      }
    } else if (kind === "circle") {
      mapContext.strokeStyle = "#b0d287";
      mapContext.beginPath(); mapContext.ellipse(0, -0.07, 0.62, 0.15, 0, 0, Math.PI * 2); mapContext.stroke();
      mapContext.fillStyle = "#668568";
      for (const x of [-0.48, -0.16, 0.16, 0.48]) mapContext.fillRect(x - 0.055, -0.3, 0.11, 0.25);
    } else {
      mapContext.fillStyle = "#526e57";
      for (const x of [-0.36, 0.05, 0.34]) {
        mapContext.fillRect(x - 0.1, -0.7 - (x === 0.05 ? 0.2 : 0), 0.2, 0.7);
        mapContext.strokeRect(x - 0.1, -0.7 - (x === 0.05 ? 0.2 : 0), 0.2, 0.7);
      }
    }
  } else if (scene === "arctic-realm") {
    mapContext.fillStyle = kind === "lake" ? "#8cc9df" : "#c2e9ee";
    if (kind === "lake") {
      mapContext.beginPath(); mapContext.ellipse(0, -0.06, 0.65, 0.13, 0, 0, Math.PI * 2); mapContext.fill();
    } else if (kind === "statue") {
      mapContext.beginPath(); mapContext.arc(0, -0.9, 0.2, 0, Math.PI * 2); mapContext.fill();
      mapContext.beginPath(); mapContext.moveTo(-0.2, -0.65); mapContext.lineTo(0.2, -0.65);
      mapContext.lineTo(0.3, 0); mapContext.lineTo(-0.3, 0); mapContext.closePath(); mapContext.fill(); mapContext.stroke();
      mapContext.fillRect(-0.4, -0.06, 0.8, 0.08);
    } else if (kind === "ruin") {
      mapContext.fillRect(-0.48, -0.85, 0.18, 0.85); mapContext.fillRect(0.3, -0.85, 0.18, 0.85);
      mapContext.fillRect(-0.55, -0.92, 1.1, 0.13);
    } else if (kind === "cave") {
      mapContext.beginPath(); mapContext.moveTo(-0.68, 0); mapContext.lineTo(-0.4, -0.95);
      mapContext.lineTo(0.38, -1.05); mapContext.lineTo(0.68, 0); mapContext.closePath(); mapContext.fill();
      mapContext.fillStyle = "#345d75";
      mapContext.beginPath(); mapContext.arc(0, 0, 0.3, Math.PI, 0); mapContext.fill();
    } else {
      mapContext.beginPath(); mapContext.moveTo(-0.65, 0); mapContext.lineTo(-0.24, -0.95);
      mapContext.lineTo(0.02, -0.56); mapContext.lineTo(0.36, -1.25);
      mapContext.lineTo(0.68, 0); mapContext.closePath(); mapContext.fill(); mapContext.stroke();
      mapContext.strokeStyle = "#75b5d1";
      mapContext.beginPath(); mapContext.moveTo(-0.24, -0.95); mapContext.lineTo(-0.08, -0.15);
      mapContext.moveTo(0.36, -1.25); mapContext.lineTo(0.2, -0.18); mapContext.stroke();
    }
  } else if (scene === "jungle-world") {
    if (kind === "giant-tree") {
      mapContext.fillStyle = "#493c2b";
      mapContext.beginPath();
      mapContext.moveTo(-0.3, 0); mapContext.lineTo(-0.2, -1.65);
      mapContext.lineTo(-0.12, -2.05); mapContext.lineTo(0.16, -2.05);
      mapContext.lineTo(0.24, -1.55); mapContext.lineTo(0.32, 0); mapContext.closePath();
      mapContext.fill();
      mapContext.strokeStyle = "#896d3d";
      mapContext.lineWidth = 0.1;
      mapContext.beginPath(); mapContext.moveTo(-0.02, -0.2); mapContext.quadraticCurveTo(-0.27, -0.7, -0.05, -1.15);
      mapContext.moveTo(0.11, -0.75); mapContext.quadraticCurveTo(0.31, -1.05, 0.08, -1.55); mapContext.stroke();
      mapContext.fillStyle = "#33734b";
      for (const [x, y, radius] of [[-0.45, -1.8, 0.56], [0.35, -1.95, 0.6], [0, -2.35, 0.66]]) {
        mapContext.beginPath(); mapContext.arc(x, y, radius, 0, Math.PI * 2); mapContext.fill();
      }
      mapContext.fillStyle = "#6eaa55";
      for (const [x, y] of [[-0.38, -2], [0.28, -2.25], [0.5, -1.85]]) {
        mapContext.beginPath(); mapContext.arc(x, y, 0.12, 0, Math.PI * 2); mapContext.fill();
      }
    } else if (kind === "hanging-vine") {
      const sway = reducedMotion.matches ? 0 : Math.sin(performance.now() * 0.001 + object.z) * 0.12;
      mapContext.strokeStyle = "#7caf4e"; mapContext.lineWidth = 0.07;
      mapContext.beginPath(); mapContext.moveTo(-0.42, -2.2);
      mapContext.bezierCurveTo(-0.15, -1.65, 0.12 + sway, -1.05, -0.04, -0.25);
      mapContext.stroke();
      mapContext.fillStyle = "#e7b94b";
      mapContext.beginPath(); mapContext.ellipse(-0.04, -0.18, 0.11, 0.17, 0.2, 0, Math.PI * 2); mapContext.fill();
    } else if (kind === "waterfall") {
      mapContext.fillStyle = "#354d3d";
      mapContext.beginPath(); mapContext.moveTo(-0.72, 0); mapContext.lineTo(-0.57, -1.8);
      mapContext.lineTo(0.57, -1.8); mapContext.lineTo(0.72, 0); mapContext.closePath(); mapContext.fill();
      const water = mapContext.createLinearGradient(0, -1.7, 0, -0.08);
      water.addColorStop(0, "rgba(151,238,211,.88)"); water.addColorStop(1, "rgba(71,181,160,.12)");
      mapContext.fillStyle = water; mapContext.beginPath(); mapContext.moveTo(-0.19, -1.7);
      mapContext.bezierCurveTo(-0.23, -1.2, -0.1, -0.6, -0.3, -0.08);
      mapContext.quadraticCurveTo(0, 0.02, 0.3, -0.08);
      mapContext.bezierCurveTo(0.1, -0.6, 0.23, -1.2, 0.19, -1.7);
      mapContext.fill();
      mapContext.fillStyle = "#77cfb0"; mapContext.beginPath(); mapContext.ellipse(0, -0.05, 0.72, 0.13, 0, 0, Math.PI * 2); mapContext.fill();
    } else if (kind === "stone-statue") {
      mapContext.fillStyle = "#777765";
      mapContext.fillRect(-0.42, -0.18, 0.84, 0.18);
      mapContext.fillRect(-0.31, -0.78, 0.62, 0.6);
      mapContext.beginPath(); mapContext.arc(0, -0.94, 0.27, 0, Math.PI * 2); mapContext.fill();
      mapContext.fillStyle = "#bdc66b";
      for (const x of [-0.1, 0.1]) { mapContext.beginPath(); mapContext.arc(x, -0.96, 0.035, 0, Math.PI * 2); mapContext.fill(); }
      mapContext.strokeStyle = "#a19a6c"; mapContext.strokeRect(-0.31, -0.78, 0.62, 0.6);
    } else if (kind === "gold-relic") {
      mapContext.fillStyle = "#d6ac48"; mapContext.strokeStyle = "#fff0a1"; mapContext.lineWidth = 0.06;
      mapContext.beginPath(); mapContext.moveTo(0, -1.1); mapContext.lineTo(0.48, -0.55);
      mapContext.lineTo(0.36, -0.05); mapContext.lineTo(-0.36, -0.05);
      mapContext.lineTo(-0.48, -0.55); mapContext.closePath(); mapContext.fill(); mapContext.stroke();
      mapContext.fillStyle = "#fff1a1"; mapContext.beginPath(); mapContext.arc(0, -0.57, 0.13, 0, Math.PI * 2); mapContext.fill();
    } else {
      mapContext.fillStyle = "#6e725e";
      mapContext.fillRect(-0.52, -0.82, 0.18, 0.82); mapContext.fillRect(0.34, -0.82, 0.18, 0.82);
      mapContext.fillRect(-0.6, -0.96, 1.2, 0.16);
      mapContext.strokeStyle = "#a4a17b"; mapContext.strokeRect(-0.52, -0.82, 0.18, 0.82);
      mapContext.strokeRect(0.34, -0.82, 0.18, 0.82);
    }
  } else if (kind === "palm" || kind === "oasis") {
    if (kind === "oasis") {
      mapContext.fillStyle = "#6ab6ad"; mapContext.beginPath();
      mapContext.ellipse(0, -0.05, 0.7, 0.16, 0, 0, Math.PI * 2); mapContext.fill();
    }
    mapContext.strokeStyle = "#79542e"; mapContext.lineWidth = 0.15;
    mapContext.beginPath(); mapContext.moveTo(0, 0); mapContext.quadraticCurveTo(0.2, -0.65, 0, -1.2); mapContext.stroke();
    mapContext.strokeStyle = "#67914a"; mapContext.lineWidth = 0.09;
    for (const side of [-1, 1]) {
      mapContext.beginPath(); mapContext.moveTo(0, -1.2);
      mapContext.quadraticCurveTo(side * 0.35, -1.5, side * 0.6, -1.05); mapContext.stroke();
    }
  } else if (kind === "dune") {
    mapContext.strokeStyle = "#f3ca87"; mapContext.lineWidth = 0.09;
    mapContext.beginPath(); mapContext.moveTo(-0.7, -0.04);
    mapContext.quadraticCurveTo(-0.15, -0.5, 0.65, -0.05); mapContext.stroke();
    mapContext.beginPath(); mapContext.moveTo(-0.3, -0.01);
    mapContext.quadraticCurveTo(0.2, -0.22, 0.7, 0); mapContext.stroke();
  } else if (kind === "statue") {
    mapContext.fillStyle = "#c4955c";
    mapContext.fillRect(-0.5, -0.18, 1, 0.18);
    mapContext.fillRect(-0.3, -0.67, 0.6, 0.49);
    mapContext.beginPath(); mapContext.arc(0, -0.82, 0.2, 0, Math.PI * 2); mapContext.fill();
    mapContext.strokeStyle = "#f6d393"; mapContext.strokeRect(-0.3, -0.67, 0.6, 0.49);
  } else if (kind === "ruin") {
    mapContext.fillStyle = "#c5965e";
    mapContext.fillRect(-0.45, -0.86, 0.16, 0.86); mapContext.fillRect(0.29, -0.86, 0.16, 0.86);
    mapContext.fillRect(-0.55, -0.94, 1.1, 0.14);
  } else {
    mapContext.fillStyle = kind === "statue" ? "#b88752" : "#d4a36a";
    mapContext.beginPath(); mapContext.moveTo(-0.65, 0);
    mapContext.lineTo(kind === "ruin" ? -0.48 : 0, kind === "ruin" ? -0.9 : -1.05);
    mapContext.lineTo(kind === "ruin" ? 0.48 : 0.65, kind === "ruin" ? -0.9 : 0);
    mapContext.lineTo(0.65, 0); mapContext.closePath(); mapContext.fill(); mapContext.stroke();
  }
  mapContext.restore();
}

function drawNewWorldGate(object, scene, theme) {
  const base = projectWorld(object.x, 0, object.z);
  const active = object.number === state.worldEncounter + 1;
  const cleared = object.number <= state.worldEncounter;
  const p = (x, y) => projectWorld(object.x + x, y, object.z);
  const top = 1.35;
  const scale = base.scale;
  mapContext.save();
  mapContext.globalAlpha *= cleared ? 0.42 : active ? 1 : 0.66;
  mapContext.strokeStyle = theme.accent;
  mapContext.fillStyle = theme.hill;
  mapContext.lineWidth = Math.max(3, scale * 0.12);
  mapContext.lineCap = "round";
  if (active) { mapContext.shadowColor = theme.accent; mapContext.shadowBlur = Math.min(20, scale * 0.3); }
  for (const side of [-1, 1]) {
    mapContext.beginPath(); mapContext.moveTo(p(side * 0.65, 0).x, p(side * 0.65, 0).y);
    mapContext.lineTo(p(side * 0.65, top).x, p(side * 0.65, top).y); mapContext.stroke();
  }
  mapContext.beginPath(); mapContext.moveTo(p(-0.65, top).x, p(-0.65, top).y);
  mapContext.quadraticCurveTo(p(0, top + 0.5).x, p(0, top + 0.5).y, p(0.65, top).x, p(0.65, top).y);
  mapContext.stroke();
  mapContext.shadowBlur = 0;
  mapContext.lineWidth = Math.max(2, scale * 0.05);
  for (const side of [-1, 1]) {
    const tip = p(side * 0.95, top + 0.45);
    const crest = p(side * 0.3, top + 0.1);
    if (scene === "sky-kingdom" && object.number === 1) {
      polygon([crest, p(side * 1.35, top + 0.7), p(side * 1.05, top + 0.1), p(side * 0.6, top - 0.15)], "#f0fbff", "#9acde5");
      mapContext.strokeStyle = "#fff5bc";
      mapContext.beginPath(); mapContext.moveTo(crest.x, crest.y); mapContext.quadraticCurveTo(tip.x, tip.y, p(side * 1.3, top + 0.25).x, p(side * 1.3, top + 0.25).y); mapContext.stroke();
    } else if (scene === "sky-kingdom" && object.number === 2) {
      mapContext.strokeStyle = "#ffe99b"; mapContext.lineWidth = Math.max(4, scale * 0.14);
      mapContext.beginPath(); mapContext.moveTo(crest.x, crest.y); mapContext.quadraticCurveTo(tip.x, tip.y, p(side * 0.75, top + 0.9).x, p(side * 0.75, top + 0.9).y); mapContext.stroke();
      polygon([p(side * 0.8, 0.6), p(side * 1.02, 1.05), p(side * 1.2, 0.6), p(side * 1.02, 0.3)], "#b9f5ff", "#fff5b3");
    } else if (scene === "sky-kingdom" && object.number === 3) {
      mapContext.strokeStyle = "#c4f8ff"; mapContext.lineWidth = Math.max(4, scale * 0.12);
      mapContext.beginPath(); mapContext.moveTo(p(side * 0.88, 0).x, p(side * 0.88, 0).y);
      mapContext.bezierCurveTo(p(side * 1.25, 0.55).x, p(side * 1.25, 0.55).y, p(side * 0.43, 0.95).x, p(side * 0.43, 0.95).y, tip.x, tip.y); mapContext.stroke();
    } else if (scene === "sky-kingdom" && object.number === 4) {
      polygon([p(side * 0.5, 0.15), p(side * 1.1, 0.35), p(side * 0.87, 0.8), p(side * 0.95, 1.3), p(side * 0.52, 0.95)], "#ffd477", "#fff6bf");
    } else if (scene === "jungle-world" && object.number === 1) {
      mapContext.strokeStyle = "#65834a";
      mapContext.lineWidth = Math.max(4, scale * 0.13);
      mapContext.beginPath(); mapContext.moveTo(crest.x, crest.y);
      mapContext.bezierCurveTo(p(side * 0.52, top + 0.45).x, p(side * 0.52, top + 0.45).y,
        p(side * 1.1, top + 0.25).x, p(side * 1.1, top + 0.25).y, tip.x, tip.y);
      mapContext.stroke();
      const fruit = p(side * 0.38, 0.5);
      mapContext.fillStyle = "#e5aa3c"; mapContext.beginPath();
      mapContext.arc(fruit.x, fruit.y, Math.max(2, scale * 0.065), 0, Math.PI * 2); mapContext.fill();
      const lantern = p(side * 0.76, 0.76);
      mapContext.fillStyle = "#ffd46c"; mapContext.shadowColor = "#ffd46c";
      mapContext.shadowBlur = Math.min(12, scale * 0.16); mapContext.beginPath();
      mapContext.arc(lantern.x, lantern.y, Math.max(2, scale * 0.055), 0, Math.PI * 2); mapContext.fill();
      mapContext.shadowBlur = 0;
    } else if (scene === "jungle-world" && object.number === 2) {
      const jaw = p(side * 0.75, 0.75);
      polygon([p(side * 0.48, 0.25), p(side * 0.98, 0.35), p(side * 0.78, 0.92), p(side * 0.38, 0.8)], "#65745d", "#293b31");
      for (let tooth = 0; tooth < 2; tooth += 1) {
        polygon([
          p(side * (0.53 + tooth * 0.18), 0.79),
          p(side * (0.62 + tooth * 0.18), 0.61),
          p(side * (0.7 + tooth * 0.18), 0.82),
        ], "#d9d4b0", "#495345");
      }
      mapContext.strokeStyle = "#5ba99a"; mapContext.lineWidth = Math.max(3, scale * 0.08);
      mapContext.beginPath(); mapContext.moveTo(jaw.x, jaw.y); mapContext.lineTo(p(side * 0.2, 0.18).x, p(side * 0.2, 0.18).y); mapContext.stroke();
    } else if (scene === "jungle-world" && object.number === 3) {
      polygon([p(side * 0.48, 0.18), p(side * 1.04, 0.18), p(side * 0.96, 1.05), p(side * 0.55, 1.05)], "#343e35", "#81905c");
      const eye = p(side * 0.75, 0.78);
      mapContext.fillStyle = "#c8ff6d"; mapContext.shadowColor = "#c8ff6d";
      mapContext.shadowBlur = Math.min(14, scale * 0.2);
      mapContext.beginPath(); mapContext.ellipse(eye.x, eye.y, Math.max(3, scale * 0.09), Math.max(2, scale * 0.045), 0, 0, Math.PI * 2); mapContext.fill();
      mapContext.shadowBlur = 0;
    } else if (scene === "jungle-world" && object.number === 4) {
      polygon([p(side * 0.42, 0.18), p(side * 0.93, 0.15), p(side * 1.05, 0.7), p(side * 0.69, 0.92), p(side * 0.39, 0.69)], "#777463", "#c5a84c");
      for (let rune = 0; rune < 3; rune += 1) {
        const mark = p(side * (0.58 + rune * 0.1), 0.48 + rune * 0.11);
        mapContext.fillStyle = "#e0c65e"; mapContext.fillRect(mark.x - scale * 0.025, mark.y - scale * 0.025, scale * 0.05, scale * 0.05);
      }
    } else if (scene === "wildwood" && object.number === 1) {
      polygon([crest, tip, p(side * 0.8, top - 0.15), p(side * 0.45, top - 0.05)], "#b9d690", theme.accent);
      const lantern = p(side * 0.7, 0.65);
      mapContext.fillStyle = "#ffe49a"; mapContext.beginPath(); mapContext.arc(lantern.x, lantern.y, Math.max(2, scale * 0.08), 0, Math.PI * 2); mapContext.fill();
    } else if (scene === "wildwood" && object.number === 2) {
      mapContext.beginPath(); mapContext.moveTo(crest.x, crest.y); mapContext.lineTo(tip.x, tip.y);
      mapContext.lineTo(p(side * 0.85, top + 0.7).x, p(side * 0.85, top + 0.7).y); mapContext.stroke();
    } else if (scene === "wildwood" && object.number === 3) {
      polygon([p(side * 0.52, top + 0.05), p(side * 0.83, top + 0.3), p(side * 0.88, top - 0.05), p(side * 0.7, top - 0.25)], "#869688", theme.accent);
      for (let claw = 0; claw < 3; claw += 1) {
        const a = p(side * (0.6 + claw * 0.08), 0.5);
        const b = p(side * (0.66 + claw * 0.08), 0.72);
        mapContext.beginPath(); mapContext.moveTo(a.x, a.y); mapContext.lineTo(b.x, b.y); mapContext.stroke();
      }
    } else if (scene === "wildwood") {
      mapContext.beginPath(); mapContext.moveTo(p(side * 0.9, 0).x, p(side * 0.9, 0).y);
      mapContext.quadraticCurveTo(p(side * 0.3, 0.5).x, p(side * 0.3, 0.5).y, tip.x, tip.y); mapContext.stroke();
    } else if (scene === "arctic-realm" && object.number === 2) {
      mapContext.beginPath(); mapContext.moveTo(p(side * 0.9, 0.35).x, p(side * 0.9, 0.35).y);
      mapContext.quadraticCurveTo(p(side * 0.2, 0.55).x, p(side * 0.2, 0.55).y, p(side * 0.55, 0.9).x, p(side * 0.55, 0.9).y); mapContext.stroke();
    } else if (scene === "arctic-realm") {
      polygon([crest, tip, p(side * 0.75, top - 0.1)], object.number === 4 ? "#5d8aa3" : "#d6f5f4", theme.accent);
      if (object.number === 4) polygon([p(side * 0.65, top), p(side * 0.95, top), p(side * 0.95, 0.55), p(side * 0.65, 0.7)], "#375f82");
    } else if (object.number === 1) {
      mapContext.beginPath(); mapContext.moveTo(crest.x, crest.y); mapContext.quadraticCurveTo(tip.x, tip.y, p(side * 1.15, top).x, p(side * 1.15, top).y); mapContext.stroke();
    } else if (object.number === 2) {
      mapContext.beginPath(); mapContext.moveTo(p(side * 0.75, 0).x, p(side * 0.75, 0).y);
      mapContext.quadraticCurveTo(p(side * 0.35, 0.6).x, p(side * 0.35, 0.6).y, tip.x, tip.y); mapContext.stroke();
    } else if (object.number === 3) {
      mapContext.beginPath(); mapContext.moveTo(crest.x, crest.y); mapContext.lineTo(tip.x, tip.y);
      mapContext.lineTo(p(side * 0.7, top + 0.65).x, p(side * 0.7, top + 0.65).y); mapContext.stroke();
    } else {
      polygon([crest, p(0, top + 0.65), tip], "#e4b85c", theme.accent);
    }
  }
  for (let rune = -1; rune <= 1; rune += 1) {
    const mark = p(rune * 0.22, top + 0.15);
    mapContext.beginPath(); mapContext.arc(mark.x, mark.y, Math.max(1.5, scale * 0.04), 0, Math.PI * 2);
    mapContext.fillStyle = theme.accent; mapContext.fill();
  }
  if (scene === "sky-kingdom" && object.number === 1) {
    for (const side of [-1, 1]) {
      const cloud = p(side * 0.72, 0.25);
      mapContext.fillStyle = "#f4ffff";
      for (const offset of [-0.12, 0, 0.12]) {
        mapContext.beginPath(); mapContext.arc(cloud.x + scale * offset, cloud.y, Math.max(2, scale * 0.13), 0, Math.PI * 2); mapContext.fill();
      }
    }
  }
  if (scene === "sky-kingdom" && object.number === 4) {
    const sun = p(0, top + 0.48);
    mapContext.fillStyle = "#fff4b1"; mapContext.strokeStyle = "#fff4b1";
    mapContext.beginPath(); mapContext.arc(sun.x, sun.y, Math.max(3, scale * 0.14), 0, Math.PI * 2); mapContext.fill();
    for (let ray = 0; ray < 8; ray += 1) {
      const angle = ray * Math.PI / 4;
      mapContext.beginPath(); mapContext.moveTo(sun.x + Math.cos(angle) * scale * 0.2, sun.y + Math.sin(angle) * scale * 0.2);
      mapContext.lineTo(sun.x + Math.cos(angle) * scale * 0.3, sun.y + Math.sin(angle) * scale * 0.3); mapContext.stroke();
    }
  }
  if (scene === "wildwood" && object.number === 3) {
    const moon = p(0, top + 0.45);
    mapContext.fillStyle = "#e7f7d0"; mapContext.beginPath();
    mapContext.arc(moon.x, moon.y, Math.max(3, scale * 0.12), 0, Math.PI * 2); mapContext.fill();
  }
  if (scene === "desert-kingdom" && object.number === 1) {
    const oasis = p(0, 0.12);
    mapContext.fillStyle = "#72c9bf"; mapContext.beginPath();
    mapContext.ellipse(oasis.x, oasis.y, scale * 0.36, scale * 0.07, 0, 0, Math.PI * 2); mapContext.fill();
  }
  mapContext.fillStyle = "#fff";
  mapContext.textAlign = "center";
  mapContext.font = `900 ${Math.max(8, scale * 0.2)}px Arial`;
  mapContext.fillText(enemyNames[state.worldIndex * 5 + object.number - 1], base.x, base.y + scale * 0.18, scale * 2.4);
  mapContext.restore();
}

function drawNewWorldRift(object, theme) {
  const base = projectWorld(object.x, 0, object.z);
  const open = isWorldFinalBoss();
  const world = currentWorld().id;
  const height = base.scale * (open ? (world === "sky-kingdom" ? 11 : world === "jungle-world" ? 9.4 : 7.5) : 3.2);
  const width = base.scale * (open ? (world === "sky-kingdom" ? 6 : world === "jungle-world" ? 5.2 : 3.7) : 1.4);
  const centerY = base.y - height / 2;
  mapContext.save();
  mapContext.shadowColor = theme.accent;
  mapContext.shadowBlur = open ? Math.min(45, base.scale * 0.65) : 0;
  mapContext.fillStyle = open ? theme.hill : theme.ground;
  mapContext.strokeStyle = theme.accent;
  mapContext.lineWidth = Math.max(3, base.scale * 0.18);
  mapContext.beginPath(); mapContext.ellipse(base.x, centerY, width, height / 2, 0, 0, Math.PI * 2);
  mapContext.fill(); mapContext.stroke();
  mapContext.shadowBlur = 0;
  if (world === "sky-kingdom" && open) {
    for (let ring = 0; ring < 3; ring += 1) {
      mapContext.strokeStyle = ring === 1 ? "#fff3a8" : "#b7f4ff";
      mapContext.lineWidth = Math.max(2, base.scale * 0.1);
      mapContext.beginPath(); mapContext.ellipse(base.x, centerY, width * (0.32 + ring * 0.18), height * (0.16 + ring * 0.1), -0.3, 0, Math.PI * 2); mapContext.stroke();
    }
    for (const side of [-1, 1]) {
      polygon([{ x: base.x + side * width * 0.8, y: base.y }, { x: base.x + side * width * 1.12, y: base.y - height * 0.14 }, { x: base.x + side * width, y: centerY - height * 0.3 }, { x: base.x + side * width * 0.72, y: centerY - height * 0.2 }], "#b9c9d2", "#fff1a3");
      mapContext.strokeStyle = "#fff4a8"; mapContext.lineWidth = Math.max(2, base.scale * 0.09);
      mapContext.beginPath(); mapContext.moveTo(base.x + side * width * 0.8, centerY - height * 0.4); mapContext.lineTo(base.x + side * width * 0.55, centerY); mapContext.lineTo(base.x + side * width * 0.72, centerY); mapContext.lineTo(base.x + side * width * 0.4, centerY + height * 0.35); mapContext.stroke();
    }
  } else if (world === "jungle-world" && open) {
    mapContext.strokeStyle = "#d6b649";
    mapContext.lineWidth = Math.max(5, base.scale * 0.22);
    mapContext.beginPath();
    mapContext.moveTo(base.x - width * 0.9, base.y);
    mapContext.lineTo(base.x - width * 0.9, centerY - height * 0.42);
    mapContext.quadraticCurveTo(base.x, centerY - height * 0.56, base.x + width * 0.9, centerY - height * 0.42);
    mapContext.lineTo(base.x + width * 0.9, base.y);
    mapContext.stroke();
    mapContext.fillStyle = "#81765a";
    for (const side of [-1, 1]) {
      mapContext.fillRect(base.x + side * width * 0.98 - base.scale * 0.22, base.y - height * 0.88, base.scale * 0.44, height * 0.88);
      mapContext.fillStyle = "#d6b649";
      mapContext.fillRect(base.x + side * width * 0.98 - base.scale * 0.3, base.y - height * 0.9, base.scale * 0.6, base.scale * 0.16);
      mapContext.fillStyle = "#81765a";
    }
    mapContext.shadowColor = "#ffe16d";
    mapContext.shadowBlur = open ? Math.min(34, base.scale * 0.7) : 0;
    mapContext.fillStyle = "rgba(255,215,89,.35)";
    mapContext.beginPath(); mapContext.ellipse(base.x, centerY, width * 0.62, height * 0.42, 0, 0, Math.PI * 2); mapContext.fill();
    mapContext.shadowBlur = 0;
  } else if (world === "wildwood") {
    for (const side of [-1, 1]) {
      polygon([
        { x: base.x + side * width * 0.9, y: base.y },
        { x: base.x + side * width * 1.14, y: base.y },
        { x: base.x + side * width * 1.1, y: centerY - height * 0.4 },
        { x: base.x + side * width * 0.86, y: centerY - height * 0.4 },
      ], "#61765a", theme.accent);
    }
  } else if (world === "arctic-realm") {
    for (const side of [-1, 1]) {
      polygon([
        { x: base.x + side * width * 0.8, y: base.y },
        { x: base.x + side * width * 1.3, y: base.y },
        { x: base.x + side * width * 1.08, y: centerY - height * 0.38 },
      ], "#b9e8ef", theme.accent);
    }
  } else {
    mapContext.strokeStyle = theme.accent;
    mapContext.lineWidth = Math.max(2, base.scale * 0.07);
    mapContext.beginPath();
    for (let i = 0; i <= 30; i += 1) {
      const angle = i * Math.PI / 7;
      const radius = (i / 30) * width * 0.75;
      const x = base.x + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius * 0.65;
      if (i === 0) mapContext.moveTo(x, y); else mapContext.lineTo(x, y);
    }
    mapContext.stroke();
  }
  for (let i = 0; i < 10; i += 1) {
    const angle = i * Math.PI / 5;
    const x = base.x + Math.cos(angle) * width;
    const y = centerY + Math.sin(angle) * height / 2;
    mapContext.save(); mapContext.translate(x, y); mapContext.rotate(angle);
    mapContext.strokeRect(-base.scale * 0.06, -base.scale * 0.06, base.scale * 0.12, base.scale * 0.12);
    mapContext.restore();
  }
  mapContext.fillStyle = "#fff";
  mapContext.textAlign = "center";
  mapContext.font = `900 ${Math.max(8, base.scale * 0.24)}px Arial`;
  mapContext.fillText(open ? enemyNames[state.worldIndex * 5 + 4] : "SEALED RIFT", base.x, base.y + base.scale * 0.3);
  mapContext.restore();
}

function drawJungleAtmosphere(theme) {
  const time = reducedMotion.matches ? 0 : performance.now() * 0.00024;
  mapContext.save();
  const glow = mapContext.createRadialGradient(mapWidth * 0.48, mapHeight * 0.35, 0, mapWidth * 0.48, mapHeight * 0.35, mapWidth * 0.48);
  glow.addColorStop(0, "rgba(219,202,105,.2)");
  glow.addColorStop(1, "rgba(219,202,105,0)");
  mapContext.fillStyle = glow;
  mapContext.fillRect(0, 0, mapWidth, mapHeight * 0.75);
  mapContext.fillStyle = theme.accent;
  mapContext.globalAlpha = 0.62;
  for (let mote = 0; mote < 13; mote += 1) {
    const x = mapWidth * ((mote * 0.379 + time * 0.035) % 1);
    const y = mapHeight * (0.16 + ((mote * 0.217 + time * 0.06) % 0.38));
    mapContext.beginPath(); mapContext.arc(x, y, mote % 3 ? 1.5 : 2.4, 0, Math.PI * 2); mapContext.fill();
  }
  mapContext.restore();
}

function drawJungleGround(theme) {
  const nearZ = mapPosition.z - 8;
  const farZ = mapPosition.z + 30;
  polygon(trailBand(-4, 4, nearZ, farZ), terrainColors[currentWorld().id][1]);
  for (let z = Math.floor(nearZ / 1.25) * 1.25; z < farZ; z += 1.25) {
    polygon(trailBand(-1.55, 1.55, z, z + 1.25, 0.018),
      Math.floor(z / 2.5) % 2 ? "#52734c" : "#466844");
  }
  mapContext.save();
  mapContext.globalAlpha = 0.32;
  mapContext.strokeStyle = "#8b9b52";
  mapContext.lineWidth = Math.max(1.5, mapWidth * 0.002);
  for (let z = nearZ; z < farZ; z += 3.2) {
    const side = z % 2 ? -1 : 1;
    const start = projectWorld(side * 1.55, 0.03, z);
    const end = projectWorld(side * 1.8, 0.03, z + 1.8);
    mapContext.beginPath(); mapContext.moveTo(start.x, start.y);
    mapContext.quadraticCurveTo(mapWidth / 2, (start.y + end.y) / 2, end.x, end.y); mapContext.stroke();
  }
  mapContext.restore();
  drawTrailEdges(nearZ, farZ);
}

function drawSkyAtmosphere() {
  mapContext.save();
  const sun = mapContext.createRadialGradient(mapWidth * 0.74, mapHeight * 0.14, 0, mapWidth * 0.74, mapHeight * 0.14, mapWidth * 0.3);
  sun.addColorStop(0, "rgba(255,250,203,.9)"); sun.addColorStop(1, "rgba(255,239,188,0)");
  mapContext.fillStyle = sun; mapContext.fillRect(0, 0, mapWidth, mapHeight * 0.7);
  mapContext.restore();
}

function drawSkyGround(theme) {
  const nearZ = mapPosition.z - 8;
  const farZ = mapPosition.z + 30;
  polygon(trailBand(-2.05, 2.05, nearZ, farZ), "#b0d7e2");
  polygon(trailBand(-1.75, 1.75, nearZ, farZ, 0.01), "#e8f7f4");
  for (let z = Math.floor(nearZ / 1.25) * 1.25; z < farZ; z += 1.25) {
    polygon(trailBand(-1.55, 1.55, z, z + 1.25, 0.018),
      Math.floor(z / 2.5) % 2 ? theme.path : "#d4ebed");
  }
  drawTrailEdges(nearZ, farZ);
}

function drawNewWorldMap() {
  const sceneId = currentWorld().id;
  const scene = newWorldScenes[sceneId];
  const [skyColor, hill, ground, path, accent] = scene.palettes[state.worldEncounter];
  const theme = { sky: skyColor, hill, ground, path, accent };
  const sky = mapContext.createLinearGradient(0, 0, 0, mapHeight);
  sky.addColorStop(0, theme.sky); sky.addColorStop(0.45, theme.hill); sky.addColorStop(1, theme.ground);
  mapContext.fillStyle = sky; mapContext.fillRect(0, 0, mapWidth, mapHeight);
  drawWorldAtmosphere(sceneId);
  if (sceneId === "jungle-world") drawJungleAtmosphere(theme);
  if (sceneId === "sky-kingdom") drawSkyAtmosphere();
  if (sceneId === "arctic-realm") {
    mapContext.save(); mapContext.globalAlpha = 0.25; mapContext.strokeStyle = "#97ffe3"; mapContext.lineWidth = mapHeight * 0.06;
    mapContext.beginPath(); mapContext.moveTo(0, mapHeight * 0.16);
    mapContext.bezierCurveTo(mapWidth * 0.3, mapHeight * 0.02, mapWidth * 0.6, mapHeight * 0.3, mapWidth, mapHeight * 0.1);
    mapContext.stroke(); mapContext.restore();
  }
  drawWorldScenery(sceneId, theme);
  if (sceneId === "jungle-world") drawJungleGround(theme);
  else if (sceneId === "sky-kingdom") drawSkyGround(theme);
  else drawAquaGround(theme);
  const decorations = scene.decorations
    .map(([kind, x, z]) => ({ type: "decoration", kind, x: x - trailCenter(z), z }))
    .filter((object) => mapCameraDepth(object.x, object.z) > 8);
  const objects = [...floorObjects(), ...decorations, ...worldAccents()]
    .filter((object) => object.z >= mapPosition.z - 7 && object.z <= mapPosition.z + 35)
    .sort((a, b) => mapCameraDepth(b.x, b.z) - mapCameraDepth(a.x, a.z));
  for (const object of objects) {
    if (object.type === "stop" || object.type === "rift") {
      drawVisibleObjective(object, theme, () => {
        if (object.type === "stop") drawNewWorldGate(object, sceneId, theme);
        else drawNewWorldRift(object, theme);
      });
    } else if (object.type === "landmark") {
      drawWorldAccent(object);
    } else {
      drawNewWorldDecoration(object, sceneId, theme);
    }
  }
  const time = reducedMotion.matches ? 0 : performance.now() * 0.00015;
  mapContext.save(); mapContext.fillStyle = theme.accent; mapContext.globalAlpha = 0.65;
  for (let i = 0; i < 20; i += 1) {
    const particleSpeed = sceneId === "wildwood" ? 0.04 : sceneId === "jungle-world" ? 0.025 : 0.16;
    const x = mapWidth * ((i * 0.379 + time * particleSpeed) % 1);
    const y = mapHeight * (0.08 + ((i * 0.217 + time * 0.1) % 0.52));
    mapContext.beginPath(); mapContext.arc(x, y, sceneId === "wildwood" ? 2 : 1.5, 0, Math.PI * 2); mapContext.fill();
  }
  mapContext.restore();
  drawCreature();
}

function drawMap() {
  updateRiftApproach();
  if (!state.exploring || !mapContext || !mapWidth || !mapHeight) return;
  if (currentWorld().id === "aqua-land") drawAquaMap();
  else if (currentWorld().id === "mosswood") drawMosswoodMap();
  else drawNewWorldMap();
}

let lastBattlePlayerPoint = null;

function positionBattleActors() {
  const width = els.arena.clientWidth;
  const height = els.arena.clientHeight;
  if (!width || !height) return;
  const artScale = Math.max(0.68, Math.min(1, width / 500, height / 430)).toFixed(3);
  if (els.arena.style.getPropertyValue("--combat-art-scale") !== artScale) {
    els.arena.style.setProperty("--combat-art-scale", artScale);
  }
  const playerMaxX = Math.max(0, width - els.player.offsetWidth);
  const enemyMaxX = Math.max(0, width - els.enemy.offsetWidth);
  const maxY = Math.max(0, height - els.player.offsetHeight);
  const playerLeft = `${battlePosition.player.x * playerMaxX}px`;
  const playerTop = `${battlePosition.player.y * maxY}px`;
  els.player.style.left = playerLeft;
  els.player.style.top = playerTop;
  els.playerHitbox.style.left = playerLeft;
  els.playerHitbox.style.top = playerTop;
  els.enemy.style.left = `${battlePosition.enemy.x * enemyMaxX}px`;
  els.enemy.style.top = `${battlePosition.enemy.y * maxY}px`;
  lastBattlePlayerPoint = playerArenaPoint();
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

function mapObstacleAlong(fromX, fromZ, toX, toZ, objects) {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const distanceSquared = dx * dx + dz * dz;
  return objects.some((object) => {
    if (object.type !== "tree" && object.type !== "rock" && object.type !== "crate") return false;
    const radius = object.type === "tree" ? burningTreeRadius : obstacleRadius;
    const projection = distanceSquared
      ? Math.max(0, Math.min(1, ((object.x - fromX) * dx + (object.z - fromZ) * dz) / distanceSquared))
      : 0;
    return Math.hypot(fromX + projection * dx - object.x, fromZ + projection * dz - object.z) < radius;
  });
}

function mapObstacleAt(x, z, objects) {
  return mapObstacleAlong(x, z, x, z, objects);
}

function updateMapMovement(timestamp) {
  if (gameplayPaused) {
    lastMapFrame = timestamp;
    requestAnimationFrame(updateMapMovement);
    return;
  }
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
      let nextX = Math.max(-2.8, Math.min(2.8, mapPosition.x + moveX * step));
      const nextZ = Math.max(0.7, Math.min(currentWorld().portalZ + 1, mapPosition.z + moveZ * step));
      const objects = floorObjects();
      if (moveZ > 0 && Math.abs(moveX) <= moveZ * 0.04 && !mapObstacleAt(nextX, nextZ, objects)) {
        const drift = Math.min(Math.abs(nextX), (nextZ - mapPosition.z) * 0.2);
        const assistedX = nextX - Math.sign(nextX) * drift;
        if (!mapObstacleAlong(mapPosition.x, mapPosition.z, assistedX, nextZ, objects)) {
          nextX = assistedX;
        }
      }
      const hitBurningTree = objects.some((object) => object.type === "tree"
        && Math.hypot(nextX - object.x, nextZ - object.z) < burningTreeRadius);
      if (hitBurningTree) {
        burnCharacter();
      } else if (!mapObstacleAt(nextX, nextZ, objects)) {
        mapPosition.x = nextX;
        mapPosition.z = nextZ;
      } else {
        const candidates = Math.abs(moveZ) >= Math.abs(moveX)
          ? [{ x: mapPosition.x, z: nextZ }, { x: nextX, z: mapPosition.z }]
          : [{ x: nextX, z: mapPosition.z }, { x: mapPosition.x, z: nextZ }];
        const slide = candidates.find((candidate) =>
          !mapObstacleAt(candidate.x, candidate.z, objects));
        if (slide) {
          mapPosition.x = slide.x;
          mapPosition.z = slide.z;
        }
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
  if (state.exploring) {
    const follow = reducedMotion.matches ? 1 : 1 - Math.exp(-12 * elapsed);
    mapCamera.x += (mapPosition.x - mapCamera.x) * follow;
    mapCamera.z += (mapPosition.z - mapCamera.z) * follow;
  }
  updateBattlefieldMovement(elapsed);
  drawMap();
  requestAnimationFrame(updateMapMovement);
}

function updateJoystick(event, joystick, thumb, input) {
  const bounds = joystick.getBoundingClientRect();
  const exploration = input === mapInput;
  const radius = bounds.width * (exploration ? 0.42 : 0.34);
  const dx = event.clientX - (bounds.left + bounds.width / 2);
  const dy = event.clientY - (bounds.top + bounds.height / 2);
  const distance = Math.hypot(dx, dy);
  const scale = distance > radius ? radius / distance : 1;
  const x = dx * scale;
  const y = dy * scale;
  input.x = x / radius;
  input.y = y / radius;
  if (exploration) {
    const magnitude = Math.hypot(input.x, input.y);
    const adjusted = Math.max(0, (magnitude - 0.08) / 0.92);
    const strength = adjusted * (0.65 + 0.35 * adjusted);
    const factor = magnitude ? strength / magnitude : 0;
    input.x *= factor;
    input.y *= factor;
  }
  thumb.style.transform = `translate(${x}px, ${y}px)`;
}

function animate(element, className, duration = 300) {
  const sessionId = combatSession;
  const hitbox = element === els.player ? els.playerHitbox : null;
  element.classList.remove(className);
  if (hitbox) hitbox.classList.remove(className);
  void element.offsetWidth;
  if (hitbox) void hitbox.offsetWidth;
  element.classList.add(className);
  if (hitbox) hitbox.classList.add(className);
  gameSetTimeout(() => {
    if (sessionId === combatSession) {
      element.classList.remove(className);
      if (hitbox) hitbox.classList.remove(className);
    }
  }, duration);
}

function showImpact(element, kind) {
  const burst = document.createElement("span");
  burst.className = `combat-impact ${kind}`;
  const sparkCount = kind === "critical" ? 12 : 6;
  for (let spark = 0; spark < sparkCount; spark += 1) {
    const piece = document.createElement("span");
    piece.className = "impact-spark";
    piece.style.setProperty("--spark-angle", `${spark * 360 / sparkCount}deg`);
    burst.appendChild(piece);
  }
  element.appendChild(burst);
  gameSetTimeout(() => burst.remove(), 520);
}

function showSlashTrail(critical = false) {
  const start = arenaElementPoint(els.playerHitbox);
  const end = arenaElementPoint(els.enemy, 0.5, 0.44);
  const slash = document.createElement("span");
  slash.className = `slash-trail${critical ? " critical" : ""}`;
  slash.setAttribute("aria-hidden", "true");
  slash.style.left = `${end.x}px`;
  slash.style.top = `${end.y}px`;
  slash.style.setProperty("--slash-angle", `${Math.atan2(end.y - start.y, end.x - start.x) - Math.PI / 3}rad`);
  for (let streak = 0; streak < 3; streak += 1) slash.appendChild(document.createElement("i"));
  els.arenaScene.appendChild(slash);
  gameSetTimeout(() => slash.remove(), 360);
}

function showWhirlwindEffect(radius) {
  const player = playerArenaPoint();
  const effect = document.createElement("span");
  effect.className = "whirlwind-effect";
  effect.setAttribute("aria-hidden", "true");
  effect.style.left = `${player.x}px`;
  effect.style.top = `${player.y}px`;
  effect.style.width = `${radius * 2}px`;
  effect.style.height = `${radius * 2}px`;
  for (let streak = 0; streak < 8; streak += 1) {
    const wind = document.createElement("i");
    wind.className = "wind-streak";
    wind.style.setProperty("--wind-angle", `${streak * 45}deg`);
    effect.appendChild(wind);
  }
  for (let dust = 0; dust < 10; dust += 1) {
    const particle = document.createElement("i");
    particle.className = "whirlwind-dust";
    particle.style.setProperty("--dust-angle", `${dust * 36}deg`);
    particle.style.setProperty("--dust-distance", `${30 + (dust % 3) * 14}px`);
    particle.style.setProperty("--dust-delay", `${(dust % 4) * 24}ms`);
    effect.appendChild(particle);
  }
  els.arenaScene.appendChild(effect);
  gameSetTimeout(() => effect.remove(), 760);
}

function clearAquaticEffects() {
  els.arena.querySelectorAll(
    ".bubble-telegraph, .aqua-bubble-zone, .ink-patch, .shark-charge-line, .mosasaurus-charge-line, .kraken-slam-mark, .mosasaurus-sweep-mark, .new-attack-warning, .venom-pool",
  ).forEach((effect) => effect.remove());
  els.arena.classList.remove("ink-clouded");
  els.enemy.classList.remove("shark-charging", "boss-burrowing", "boss-rattling");
  els.enemy.style.left = "";
  els.enemy.style.top = "";
}

function flashArena(kind) {
  const sessionId = combatSession;
  const flashes = [
    "impact-damage",
    "impact-critical",
    "impact-whirlwind",
    "impact-lightning",
    "impact-poison",
    "impact-bite",
    "impact-victory",
  ];
  els.arena.classList.remove(...flashes);
  void els.arena.offsetWidth;
  els.arena.classList.add(kind);
  const duration = kind === "impact-victory" ? 560
    : kind === "impact-whirlwind" ? 520
      : kind === "impact-lightning" || kind === "impact-critical" ? 460
        : 280;
  gameSetTimeout(() => {
    if (sessionId === combatSession) els.arena.classList.remove(kind);
  }, duration);
}

function shakeArena(intensity) {
  const classes = ["arena-shake-light", "arena-shake-medium", "arena-shake-heavy"];
  const className = `arena-shake-${intensity}`;
  const durations = { light: 180, medium: 280, heavy: 420 };
  els.arena.classList.remove(...classes);
  void els.arena.offsetWidth;
  els.arena.classList.add(className);
  gameSetTimeout(() => els.arena.classList.remove(className), durations[intensity]);
}

const arenaPositions = new WeakMap();

function trackArenaPosition(element, point, fullWidth = false, end = null) {
  arenaPositions.set(element, { point, fullWidth, end });
}

function resizeArenaPositions(dx, dy) {
  const width = els.arena.clientWidth;
  if (!width || !els.arena.clientHeight) return;
  // Keep each active hazard's distance from the player unchanged on rotation.
  els.arena.querySelectorAll("*").forEach((element) => {
    const position = arenaPositions.get(element);
    if (!position) return;
    position.point.x = position.fullWidth ? width / 2 : position.point.x + dx;
    position.point.y += dy;
    element.style.left = `${position.point.x}px`;
    element.style.top = `${position.point.y}px`;
    if (position.fullWidth) element.style.width = `${width}px`;
    if (position.end) {
      position.end.x += dx;
      position.end.y += dy;
    }
  });
}

function showPoisonBreak(x, y, sessionId = combatSession) {
  const cloudDurationSeconds = state.scientistPhaseTwo ? 6 : 4;
  const target = { x, y };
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

  els.arenaScene.appendChild(burst);
  trackArenaPosition(burst, target);
  let ticks = 0;
  const poisonTick = () => {
    if (!isActiveCombatSession(sessionId)) {
      burst.remove();
      return;
    }

    const player = playerArenaPoint();
    const dx = (player.x - target.x) / 66;
    const dy = (player.y - target.y) / 56;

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
    else gameSetTimeout(poisonTick, 1000);
  };
  gameSetTimeout(poisonTick, 1000);
}

function throwPoisonBottle(onBreak, sessionId = combatSession) {
  const start = arenaElementPoint(els.enemy, 0.22, 0.4);
  const end = playerArenaPoint();
  const bottle = document.createElement("span");
  bottle.className = "poison-bottle";
  bottle.setAttribute("aria-hidden", "true");
  bottle.style.left = `${start.x}px`;
  bottle.style.top = `${start.y}px`;
  bottle.style.setProperty("--flight-x", `${end.x - start.x}px`);
  bottle.style.setProperty("--flight-y", `${end.y - start.y}px`);
  els.arenaScene.appendChild(bottle);
  trackArenaPosition(bottle, start, false, end);
  gameRequestAnimationFrame(() => {
    if (isActiveCombatSession(sessionId)) bottle.classList.add("flying");
  });

  gameSetTimeout(() => {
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
  if (!arenaRect.width || !arenaRect.height) return;

  const player = arenaElementPoint(els.playerHitbox);
  const enemy = arenaElementPoint(els.enemy);
  const playerCenter = player.x;
  const enemyCenter = enemy.x;
  const direction = enemyCenter >= playerCenter ? 1 : -1;
  const start = arenaElementPoint(els.playerHitbox, direction > 0 ? 0.8 : 0.2, 0.42);
  const end = arenaElementPoint(els.enemy, direction > 0 ? 0.28 : 0.72, 0.4);
  const mainPoints = lightningPoints(start, end);
  const branchStart = mainPoints[Math.floor(mainPoints.length * 0.58)];
  const branchEnd = arenaElementPoint(els.enemy, direction > 0 ? 0.58 : 0.42, 0.57);
  const branchPoints = lightningPoints(branchStart, branchEnd, 6);
  const groundImpact = arenaElementPoint(els.enemy, 0.5, 1);
  groundImpact.y -= 8;
  const groundStart = mainPoints[Math.floor(mainPoints.length * 0.82)];
  const groundPoints = lightningPoints(groundStart, groundImpact, 6);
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
  addBolt(groundPoints);
  els.arenaScene.appendChild(svg);

  const ground = document.createElement("span");
  ground.className = "lightning-ground-strike";
  ground.setAttribute("aria-hidden", "true");
  ground.style.left = `${groundImpact.x}px`;
  ground.style.top = `${groundImpact.y}px`;
  const groundSize = Math.max(96, Math.min(190, arenaRect.width * 0.24));
  ground.style.width = `${groundSize}px`;
  ground.style.height = `${groundSize * 0.48}px`;
  for (let spark = 0; spark < 6; spark += 1) {
    const piece = document.createElement("i");
    piece.style.setProperty("--ground-angle", `${spark * 60}deg`);
    ground.appendChild(piece);
  }
  els.arenaScene.appendChild(ground);

  const storm = document.createElement("span");
  storm.className = "lightning-storm-flash";
  storm.setAttribute("aria-hidden", "true");
  storm.style.setProperty("--storm-x", `${groundImpact.x / arenaRect.width * 100}%`);
  storm.style.setProperty("--storm-y", `${groundImpact.y / arenaRect.height * 100}%`);
  els.arenaScene.appendChild(storm);

  gameSetTimeout(() => {
    svg.remove();
    ground.remove();
    storm.remove();
  }, 660);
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
  els.whirlwind.disabled = disabled || state.whirlwindCooldown > 0;
  els.ability.disabled = disabled || state.abilityCooldown > 0;
}

function isActiveCombatSession(sessionId) {
  return sessionId === combatSession && !state.exploring && !state.gameOver;
}

function resetScientistPhase() {
  state.scientistPhaseTwo = false;
  state.mosasaurusPhaseTwo = false;
  state.newBossPhaseTwo = false;
  newBossAttackCount = 0;
  els.enemy.classList.remove("scientist-phase-two");
  els.enemy.classList.remove("mosasaurus-phase-two");
  els.enemy.classList.remove("new-boss-phase-two");
  els.enemy.classList.remove("yeti-frost-rage");
  els.arena.classList.remove("yeti-frost-rage");
  els.arena.classList.remove("storm-awakens");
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
  gameSetTimeout(() => {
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
  gameSetTimeout(() => {
    if (sessionId !== combatSession) return;
    els.bossPhaseAlert.classList.remove("visible");
    els.bossPhaseAlert.setAttribute("aria-hidden", "true");
  }, 1600);
}

function triggerNewBossPhaseTwo(sessionId) {
  const style = currentBossStyle();
  const attack = newBossAttacks[style];
  if (!isActiveCombatSession(sessionId) || (!(attack && attack.second) && !aquaPhaseAttacks[style]) || state.newBossPhaseTwo
      || state.enemyHp <= 0 || state.enemyHp >= state.enemyMaxHp / 2) return;
  state.newBossPhaseTwo = true;
  newBossAttackCount = 0;
  els.enemy.classList.add("new-boss-phase-two");
  if (style === "titan-of-the-storm") els.arena.classList.add("storm-awakens");
  const phaseNames = {
    "giant-squid": "TENTACLE STRIKE PHASE",
    "great-white-shark": "FEEDING FRENZY",
    "ice-dragon": "FROST STORM",
    "ancient-sloth-king": "JUNGLE FURY",
    "titan-of-the-storm": "THE STORM AWAKENS",
  };
  els.bossPhaseAlert.textContent = phaseNames[style] || `${currentWorld().name} PHASE II`;
  els.bossPhaseAlert.classList.add("visible");
  els.bossPhaseAlert.setAttribute("aria-hidden", "false");
  gameSetTimeout(() => {
    if (sessionId !== combatSession) return;
    els.bossPhaseAlert.classList.remove("visible");
    els.bossPhaseAlert.setAttribute("aria-hidden", "true");
  }, 1600);
}

function triggerYetiFrostRage(sessionId) {
  if (!isActiveCombatSession(sessionId) || currentBossStyle() !== "yeti"
      || els.enemy.classList.contains("yeti-frost-rage")
      || state.enemyHp <= 0 || state.enemyHp >= state.enemyMaxHp / 2) return;
  els.enemy.classList.add("yeti-frost-rage");
  els.arena.classList.add("yeti-frost-rage");
  els.bossPhaseAlert.textContent = "FROST RAGE";
  els.bossPhaseAlert.classList.add("visible");
  els.bossPhaseAlert.setAttribute("aria-hidden", "false");
  gameSetTimeout(() => {
    if (sessionId !== combatSession) return;
    els.bossPhaseAlert.classList.remove("visible");
    els.bossPhaseAlert.setAttribute("aria-hidden", "true");
  }, 1600);
}

function resolveEnemyAttack(poisoned = false, bitten = false, damageMultiplier = 1, floatingTextOverride = "") {
  const enemyDamage = Math.max(4, Math.ceil(6 + state.enemyLevel * 1.5 - state.defense));
  const damage = Math.ceil(enemyDamage * damageMultiplier);
  window.gameAudio.playEffect("hit");
  state.playerHp = Math.max(0, state.playerHp - damage);
  animate(els.player, poisoned ? "poison-hit" : "hit", 340);
  if (!bitten) animate(els.enemy, "attack");
  showImpact(els.player, poisoned ? "poison" : bitten ? "bite" : "damage");
  flashArena(poisoned ? "impact-poison" : bitten ? "impact-bite" : "impact-damage");
  showFloatingText(
    floatingTextOverride || (bitten ? `BITE ${damage}` : `-${damage}`),
    floatingTextOverride ? "#ff684f" : poisoned ? "#b9f66b" : bitten ? "#ffc04a" : "#ff4d67",
  );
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
  els.arenaScene.appendChild(explosion);
  gameSetTimeout(() => explosion.remove(), 650);
}

function rushCobra(onBite, sessionId = combatSession) {
  const startLeft = els.enemy.offsetLeft;
  const startTop = els.enemy.offsetTop;
  const targetLeft = els.player.offsetLeft + (els.player.offsetWidth - els.enemy.offsetWidth) / 2;
  const targetTop = els.player.offsetTop + (els.player.offsetHeight - els.enemy.offsetHeight) / 2;
  els.enemy.parentElement.classList.add("cobra-lunging");
  els.enemy.classList.add("cobra-rushing");

  gameRequestAnimationFrame(() => {
    if (!isActiveCombatSession(sessionId)) return;
    els.enemy.style.left = `${targetLeft}px`;
    els.enemy.style.top = `${targetTop}px`;
  });
  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId)) return;
    animate(els.enemy, "cobra-bite", 360);
    gameSetTimeout(() => {
      if (isActiveCombatSession(sessionId)) onBite();
    }, 150);
  }, 300);
  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId)) return;
    els.enemy.style.left = `${startLeft}px`;
    els.enemy.style.top = `${startTop}px`;
  }, 680);
  gameSetTimeout(() => {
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
  const target = playerArenaPoint();
  const radius = 60;
  const warning = addArenaMarker("missile-warning", target.x, target.y, radius * 2, radius * 2, target);
  animate(els.enemy, "attack");

  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      warning.remove();
      return;
    }
    const player = playerArenaPoint();
    const directHit = Math.hypot(player.x - target.x, player.y - target.y) <= radius;
    warning.remove();
    showMissileExplosion(target.x, target.y);

    if (directHit) {
      resolveEnemyAttack(false, false, 1.5, "DIRECT HIT");
    } else {
      showFloatingText("MISSED", "#ffc857");
      state.busy = false;
      setControlsDisabled(false);
    }
  }, 1000);
}

function playerArenaPoint() {
  return arenaElementPoint(els.playerHitbox);
}

function arenaElementPoint(element, xFraction = 0.5, yFraction = 0.5) {
  const elementRect = element.getBoundingClientRect();
  const sceneRect = els.arenaScene.getBoundingClientRect();
  const scale = Math.max(0.001, sceneRect.width / Math.max(1, els.arena.clientWidth));
  return {
    x: (elementRect.left + elementRect.width * xFraction - sceneRect.left) / scale,
    y: (elementRect.top + elementRect.height * yFraction - sceneRect.top) / scale,
  };
}

function addArenaMarker(className, x, y, width, height = width, point = { x, y }, fullWidth = false) {
  const marker = document.createElement("span");
  marker.className = className;
  marker.setAttribute("aria-hidden", "true");
  marker.style.left = `${x}px`;
  marker.style.top = `${y}px`;
  marker.style.width = `${width}px`;
  marker.style.height = `${height}px`;
  els.arenaWarnings.appendChild(marker);
  trackArenaPosition(marker, point, fullWidth);
  return marker;
}

function finishEnemyResponse(sessionId, message = "DODGED") {
  if (!isActiveCombatSession(sessionId)) return;
  state.busy = false;
  setControlsDisabled(false);
  if (message) showFloatingText(message, "#a9f3ff");
}

function playerInsideAnyTarget(targets) {
  const player = playerArenaPoint();
  return targets.some((target) => Math.hypot(player.x - target.x, player.y - target.y) <= target.radius);
}

function spawnVenomPool(sessionId, point, radius) {
  els.arena.querySelectorAll(".venom-pool").forEach((pool) => pool.remove());
  const target = { x: point.x, y: point.y };
  const pool = addArenaMarker("venom-pool", target.x, target.y, radius * 2, radius * 2, target);
  let ticks = 0;
  const tick = () => {
    if (!pool.isConnected || !isActiveCombatSession(sessionId) || state.enemyHp <= 0) {
      pool.remove();
      return;
    }
    if (playerInsideAnyTarget([{ ...target, radius }])) {
      state.playerHp = Math.max(0, state.playerHp - 4);
      animate(els.player, "poison-hit", 340);
      showImpact(els.player, "poison");
      flashArena("impact-poison");
      showFloatingText("VENOM", "#b9f66b");
      updateUI();
      if (state.playerHp <= 0) {
        endFight(false);
        pool.remove();
        return;
      }
    }
    ticks += 1;
    if (ticks >= 3) pool.remove();
    else gameSetTimeout(tick, 1000);
  };
  gameSetTimeout(tick, 1000);
}

function performNewBossAttack(sessionId, attack, onComplete = null) {
  const arena = els.arena.getBoundingClientRect();
  const player = playerArenaPoint();
  const style = currentBossStyle();
  const markers = [];
  let targets = [];
  let laneY = 0;
  const effectClass = attack.effect ? ` ${attack.effect}-warning` : "";
  if (attack.burrow) els.enemy.classList.add("boss-burrowing");
  if (style === "rattlesnake") els.enemy.classList.add("boss-rattling");
  if (attack.shape === "lane") {
    laneY = Math.max(attack.size / 2, Math.min(arena.height - attack.size / 2, player.y));
    markers.push(addArenaMarker(`new-attack-warning ${style}-warning lane-warning${effectClass}`, arena.width / 2, laneY, arena.width, attack.size, { x: arena.width / 2, y: laneY }, true));
  } else {
    const radius = Math.min(attack.radius, arena.width * 0.18);
    targets = Array.from({ length: attack.count }, (_, index) => {
      const direction = index === 1 ? -1 : index === 2 ? 1 : 0;
      return {
        x: Math.max(radius, Math.min(arena.width - radius, player.x + direction * radius * 1.65)),
        y: Math.max(radius, Math.min(arena.height - radius, player.y + direction * radius * 0.6)),
        radius,
      };
    });
    targets.forEach((target) => markers.push(addArenaMarker(
      `new-attack-warning ${style}-warning${effectClass}`, target.x, target.y, target.radius * 2, target.radius * 2, target,
    )));
  }
  showFloatingText(attack.warningName || attack.name, "#fff1bd");
  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId) || !markers[0].isConnected) {
      markers.forEach((marker) => marker.remove());
      return;
    }
    if (attack.burrow) els.enemy.classList.remove("boss-burrowing");
    if (style === "rattlesnake") els.enemy.classList.remove("boss-rattling");
    markers.forEach((marker) => marker.classList.add("impact"));
    animate(els.enemy, "attack", 360);
    gameSetTimeout(() => {
      if (!isActiveCombatSession(sessionId) || !markers[0].isConnected) {
        markers.forEach((marker) => marker.remove());
        return;
      }
      const current = playerArenaPoint();
      const hit = attack.shape === "lane"
        ? Math.abs(current.y - arenaPositions.get(markers[0]).point.y) <= attack.size / 2 + els.player.offsetHeight * 0.2
        : playerInsideAnyTarget(targets);
      if (attack.venomPool) spawnVenomPool(sessionId, targets[0], targets[0].radius);
      markers.forEach((marker) => marker.remove());
      if (hit) resolveEnemyAttack(false, false, 1, attack.name);
      if (onComplete && isActiveCombatSession(sessionId)) {
        state.busy = true;
        setControlsDisabled(true);
        onComplete();
      } else if (!hit) {
        finishEnemyResponse(sessionId, `${attack.name} DODGED`);
      }
    }, 140);
  }, attack.delay);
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
    const marker = addArenaMarker("bubble-telegraph", target.x, target.y, target.radius * 2, target.radius * 2, target);
    marker.dataset.burstId = burstId;
    return marker;
  });

  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      markers.forEach((marker) => marker.remove());
      return;
    }
    markers.forEach((marker) => marker.classList.replace("bubble-telegraph", "aqua-bubble-zone"));
    let responseResolved = false;
    const resolveResponse = (hit) => {
      if (responseResolved) return;
      responseResolved = true;
      gameClearTimer(monitorId);
      gameClearTimer(expiryId);
      markers.forEach((marker) => marker.remove());
      if (hit) resolveEnemyAttack(false, false, 1, "BUBBLE BURST");
      else finishEnemyResponse(sessionId, "BUBBLE BURST DODGED");
    };
    const monitorId = gameSetInterval(() => {
      if (!isActiveCombatSession(sessionId)) {
        responseResolved = true;
        gameClearTimer(monitorId);
        gameClearTimer(expiryId);
        markers.forEach((marker) => marker.remove());
        return;
      }
      if (playerInsideAnyTarget(targets)) resolveResponse(true);
    }, 70);
    const expiryId = gameSetTimeout(() => resolveResponse(false), 1700);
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
  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      patch.remove();
      return;
    }
    const currentPlayer = playerArenaPoint();
    const target = arenaPositions.get(patch).point;
    const hit = ((currentPlayer.x - target.x) / 95) ** 2 + ((currentPlayer.y - target.y) / 66) ** 2 <= 1;
    patch.classList.remove("warning");
    patch.classList.add("active");
    els.arena.classList.add("ink-clouded");
    if (hit) resolveEnemyAttack(false, false, 1, "INK CLOUD");
    else finishEnemyResponse(sessionId, "INK CLOUD DODGED");
    gameSetTimeout(() => {
      patch.remove();
      if (sessionId === combatSession) els.arena.classList.remove("ink-clouded");
    }, 2600);
  }, 620);
}

function sharkCharge(sessionId, mosasaurus = false) {
  const arenaRect = els.arena.getBoundingClientRect();
  const enemyHeight = els.enemy.offsetHeight;
  const laneHeight = mosasaurus ? Math.max(76, enemyHeight * 0.58) : Math.max(54, enemyHeight * 0.36);
  const laneY = mosasaurus ? arenaRect.height * 0.55 : arenaElementPoint(els.enemy).y;
  const indicator = addArenaMarker(
    mosasaurus ? "mosasaurus-charge-line" : "shark-charge-line",
    arenaRect.width / 2,
    laneY,
    arenaRect.width,
    laneHeight,
    { x: arenaRect.width / 2, y: laneY },
    true,
  );
  animate(els.enemy, "attack", 420);

  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      indicator.remove();
      return;
    }
    els.enemy.classList.add("shark-charging");
    els.enemy.style.left = `${-els.enemy.offsetWidth}px`;
    gameSetTimeout(() => {
      if (!isActiveCombatSession(sessionId)) {
        indicator.remove();
        return;
      }
      const player = playerArenaPoint();
      const hit = Math.abs(player.y - arenaPositions.get(indicator).point.y) <= laneHeight / 2 + els.player.offsetHeight * 0.24;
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
    addArenaMarker("kraken-slam-mark", target.x, target.y, target.radius * 2, target.radius * 2, target));
  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      markers.forEach((marker) => marker.remove());
      return;
    }
    markers.forEach((marker) => marker.classList.add("impact"));
    gameSetTimeout(() => {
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
  const marker = addArenaMarker("mosasaurus-sweep-mark", arenaRect.width / 2, laneY, arenaRect.width, laneHeight, { x: arenaRect.width / 2, y: laneY }, true);
  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId)) {
      marker.remove();
      return;
    }
    marker.classList.add("impact");
    gameSetTimeout(() => {
      if (!isActiveCombatSession(sessionId)) return;
      const currentPlayer = playerArenaPoint();
      const hit = Math.abs(currentPlayer.y - arenaPositions.get(marker).point.y) <= laneHeight / 2 + els.player.offsetHeight * 0.2;
      marker.remove();
      if (hit) resolveEnemyAttack(false, false, 1.5, "TIDAL TAIL SWEEP");
      else finishEnemyResponse(sessionId, "DODGED");
    }, 150);
  }, 620);
}

function enemyTurn() {
  if (state.gameOver) return;
  const sessionId = combatSession;
  const slothFury = currentBossStyle() === "ancient-sloth-king" && state.newBossPhaseTwo;
  const windupDuration = slothFury ? 220 : 430;
  animate(els.enemy, "windup", windupDuration);
  gameSetTimeout(() => {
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
    if (newBossAttacks[aquaStyle]) {
      const attack = newBossAttacks[aquaStyle];
      const useSecond = state.newBossPhaseTwo && attack.second && newBossAttackCount % 2 === 0;
      const useAlternate = attack.alternate && (state.newBossPhaseTwo
        ? Math.floor(newBossAttackCount / 2) % 2 === 1
        : newBossAttackCount % 2 === 1);
      newBossAttackCount += 1;
      shakeArena("medium");
      performNewBossAttack(sessionId, useSecond ? attack.second : useAlternate ? attack.alternate : attack.first);
      return;
    }
    if (state.newBossPhaseTwo && aquaPhaseAttacks[aquaStyle]) {
      const usePhaseAttack = newBossAttackCount % 2 === 0;
      newBossAttackCount += 1;
      shakeArena("medium");
      if (usePhaseAttack && aquaStyle === "great-white-shark") {
        performNewBossAttack(sessionId, aquaPhaseAttacks[aquaStyle], () => {
          gameSetTimeout(() => {
            if (isActiveCombatSession(sessionId)) performNewBossAttack(sessionId, aquaPhaseAttacks[aquaStyle]);
          }, 220);
        });
      } else if (usePhaseAttack) {
        performNewBossAttack(sessionId, aquaPhaseAttacks[aquaStyle]);
      } else if (aquaStyle === "giant-squid") {
        squidInkCloud(sessionId);
      } else {
        sharkCharge(sessionId);
      }
      return;
    }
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
  }, windupDuration);
}

function rollStrikeDamage() {
  let damage = state.attack + Math.floor(Math.random() * 7);
  let critical = false;
  if (Math.random() < state.critChance) {
    damage = Math.round(damage * 1.75);
    critical = true;
  }
  return { damage, critical };
}

function performAttack() {
  if (state.busy || state.gameOver) return;
  const sessionId = combatSession;
  state.busy = true;
  setControlsDisabled(true);

  const { damage, critical } = rollStrikeDamage();
  const text = critical ? `CRIT ${damage}` : `-${damage}`;
  const color = critical ? "#ffc857" : "#56e1ff";

  window.gameAudio.playEffect("slash");
  if (critical) window.gameAudio.playEffect("critical");
  state.enemyHp = Math.max(0, state.enemyHp - damage);
  animate(els.player, "attack");
  animate(els.enemy, critical ? "critical-hit" : "hit", critical ? 420 : 340);
  showSlashTrail(critical);
  showImpact(els.enemy, critical ? "critical" : "hit");
  if (critical) {
    flashArena("impact-critical");
    shakeArena("heavy");
  }
  showFloatingText(text, color);
  updateUI();
  triggerScientistPhaseTwo(sessionId);
  triggerMosasaurusPhaseTwo(sessionId);
  triggerNewBossPhaseTwo(sessionId);
  triggerYetiFrostRage(sessionId);

  if (state.enemyHp <= 0) {
    gameSetTimeout(() => {
      if (isActiveCombatSession(sessionId)) winFight(sessionId);
    }, 420);
  } else {
    enemyTurn();
  }
}

function useWhirlwind() {
  if (state.busy || state.gameOver || state.whirlwindCooldown > 0) return;
  const arenaRect = els.arena.getBoundingClientRect();
  if (!arenaRect.width || !arenaRect.height) return;

  const sessionId = combatSession;
  const radius = Math.hypot(arenaRect.width, arenaRect.height) * 0.72;
  const player = playerArenaPoint();
  const enemy = arenaElementPoint(els.enemy);
  const inRange = Math.hypot(enemy.x - player.x, enemy.y - player.y)
    <= radius + Math.max(els.enemy.offsetWidth, els.enemy.offsetHeight) / 2;

  state.busy = true;
  state.whirlwindCooldown = 6;
  setControlsDisabled(true);
  window.gameAudio.playEffect("whirlwind");
  window.gameAudio.playEffect("wind");
  animate(els.player, "whirlwind", 680);
  showWhirlwindEffect(radius);
  flashArena("impact-whirlwind");
  shakeArena("heavy");
  els.whirlwindCooldown.textContent = state.whirlwindCooldown;
  els.whirlwindCooldown.classList.add("active");

  if (!inRange) {
    showFloatingText("TOO FAR", "#8effe3");
    enemyTurn();
    return;
  }

  const { damage, critical } = rollStrikeDamage();
  state.enemyHp = Math.max(0, state.enemyHp - damage);
  animate(els.enemy, critical ? "critical-hit" : "hit", critical ? 420 : 340);
  showImpact(els.enemy, critical ? "critical" : "whirlwind");
  if (critical) {
    flashArena("impact-critical");
    shakeArena("heavy");
  }
  showFloatingText(
    `WHIRLWIND${critical ? " CRIT" : ""} ${damage}`,
    critical ? "#ffc857" : "#8effe3",
  );
  updateUI();
  triggerScientistPhaseTwo(sessionId);
  triggerMosasaurusPhaseTwo(sessionId);
  triggerNewBossPhaseTwo(sessionId);
  triggerYetiFrostRage(sessionId);

  if (state.enemyHp <= 0) {
    gameSetTimeout(() => {
      if (isActiveCombatSession(sessionId)) winFight(sessionId);
    }, 420);
  } else {
    enemyTurn();
  }
}

function useAbility() {
  if (state.busy || state.gameOver || state.abilityCooldown > 0) return;
  window.gameAudio.playEffect("lightning");
  const sessionId = combatSession;
  state.busy = true;
  setControlsDisabled(true);

  const healAmount = 12 + state.healBonus;
  const healed = Math.min(state.playerMaxHp - state.playerHp, healAmount);
  state.playerHp = Math.min(state.playerMaxHp, state.playerHp + healAmount);
  const damage = 24 + state.level * 3;
  state.enemyHp = Math.max(0, state.enemyHp - damage);
  state.abilityCooldown = 4;
  animate(els.player, "cast-lightning", 520);
  animate(els.enemy, "hit", 340);
  strikeLightning();
  gameSetTimeout(() => {
    if (sessionId === combatSession) window.gameAudio.playEffect("thunder");
  }, 140);
  showImpact(els.enemy, "lightning");
  flashArena("impact-lightning");
  shakeArena("medium");
  showFloatingText(`LIGHTNING ${damage}${healed > 0 ? ` +${Math.ceil(healed)}` : ""}`, "#9af4ff");
  updateUI();
  triggerScientistPhaseTwo(sessionId);
  triggerMosasaurusPhaseTwo(sessionId);
  triggerNewBossPhaseTwo(sessionId);
  triggerYetiFrostRage(sessionId);

  els.cooldown.textContent = state.abilityCooldown;
  els.cooldown.classList.add("active");

  if (state.enemyHp <= 0) {
    gameSetTimeout(() => {
      if (isActiveCombatSession(sessionId)) winFight(sessionId);
    }, 420);
  } else {
    enemyTurn();
  }
}

function cooldownTick() {
  if (state.abilityCooldown > 0) {
    state.abilityCooldown--;
    if (state.abilityCooldown === 0) {
      els.cooldown.classList.remove("active");
    } else {
      els.cooldown.textContent = state.abilityCooldown;
    }
  }
  if (state.whirlwindCooldown > 0) {
    state.whirlwindCooldown--;
    if (state.whirlwindCooldown === 0) {
      els.whirlwindCooldown.classList.remove("active");
    } else {
      els.whirlwindCooldown.textContent = state.whirlwindCooldown;
    }
  }
  if (!state.busy) {
    els.ability.disabled = state.abilityCooldown > 0;
    els.whirlwind.disabled = state.whirlwindCooldown > 0;
  }
}

function winFight(sessionId = combatSession) {
  if (!isActiveCombatSession(sessionId) || rewardedCombatSession === sessionId) return;
  window.gameAudio.playEffect("victory");
  rewardedCombatSession = sessionId;
  state.busy = true;
  state.introActive = true;
  pressedKeys.clear();
  fightJoystickPointer = null;
  fightInput.x = 0;
  fightInput.y = 0;
  els.fightJoystickThumb.style.transform = "translate(0, 0)";
  setControlsDisabled(true);
  clearAquaticEffects();
  shakeArena("heavy");
  flashArena("impact-victory");
  const xpGain = 38 + state.enemyLevel * 12;
  state.xp += xpGain;
  const bossIndex = currentBossIndex();
  const worldBonus = isWorldFinalBoss() ? currentWorld().completionCoinBonus : 0;
  const coinsEarned = bossCoinRewards[bossIndex] + worldBonus;
  const gift = bossIndex === 4 && !profile.clownGiftClaimed && !profile.owned.includes("clown-fish");
  const bossAura = isWorldFinalBoss() ? auras[state.worldIndex] : null;
  const unlockedAura = bossAura && !profile.unlockedAuras.includes(bossAura.id) ? bossAura : null;
  const nextProfile = {
    ...profile,
    coins: profile.coins + coinsEarned,
    owned: gift ? [...profile.owned, "clown-fish"] : [...profile.owned],
    aquaUnlocked: profile.aquaUnlocked || bossIndex === 4,
    wildwoodUnlocked: profile.wildwoodUnlocked || bossIndex === 9,
    arcticUnlocked: profile.arcticUnlocked || bossIndex === 14,
    desertUnlocked: profile.desertUnlocked || bossIndex === 19,
    jungleUnlocked: profile.jungleUnlocked || bossIndex === 24,
    skyUnlocked: profile.skyUnlocked || bossIndex === 29,
    clownGiftClaimed: profile.clownGiftClaimed || bossIndex === 4,
    unlockedAuras: unlockedAura ? [...profile.unlockedAuras, unlockedAura.id] : [...profile.unlockedAuras],
  };
  pendingReward = {
    xp: xpGain, coins: coinsEarned, worldBonus, boss: enemyNames[bossIndex],
    gift, unlockedAura, nextProfile, saved: false,
  };
  pendingReward.saved = saveProfile(nextProfile);
  showFloatingText(
    `${enemyNames[currentBossIndex()]} DEFEATED +${xpGain} XP`,
    "#ffc857",
  );

  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId)) return;
    openVictoryModal();
  }, 650);
}

function openVictoryModal() {
  const bossStyle = enemyStyles[enemyNames.indexOf(pendingReward.boss)];
  const message = newBossVictories[bossStyle];
  const victory = document.querySelector("#victoryModal");
  victory.dataset.boss = message ? bossStyle : "";
  const portrait = document.querySelector("#victoryBossPortrait");
  portrait.hidden = !message;
  portrait.innerHTML = message ? newBossSvg(bossStyle, "victory") : "";
  document.querySelector("#victoryBossMessage").hidden = !message;
  document.querySelector("#victoryBossMessage").textContent = message || "";
  document.querySelector("#victoryBoss").textContent = pendingReward.boss;
  document.querySelector("#victoryXp").textContent = `+${pendingReward.xp}`;
  document.querySelector("#victoryCoins").textContent = `+${pendingReward.coins}`;
  document.querySelector("#victoryWorldBonusRow").hidden = !pendingReward.worldBonus;
  document.querySelector("#victoryWorldBonus").textContent = `+${pendingReward.worldBonus}`;
  document.querySelector("#victoryGift").hidden = !pendingReward.gift;
  updateVictoryAuraMessage();
  document.querySelector("#victoryContinueButton").disabled = !pendingReward.saved;
  document.querySelector("#victoryCollectionButton").disabled = !pendingReward.saved;
  document.querySelector("#victoryCollectionButton").classList.toggle(
    "affordable", pendingReward.saved && hasAffordableCharacter(),
  );
  els.gameShell.inert = true;
  showModal(document.querySelector("#victoryModal"));
}

function updateVictoryAuraMessage() {
  const message = document.querySelector("#victoryAura");
  const aura = pendingReward && pendingReward.saved && pendingReward.unlockedAura;
  message.hidden = !aura;
  message.textContent = aura ? `${aura.name} unlocked!` : "";
}

function continueVictory() {
  if (!pendingReward || !pendingReward.saved) return;
  hideModal(document.querySelector("#victoryModal"));
  pendingReward = null;
  els.gameShell.inert = false;
  state.introActive = false;
  if (!isFinalCampaignBoss() && state.xp >= state.xpNeeded) {
    state.xp -= state.xpNeeded;
    openSkillModal(true, continueAfterVictory);
    return;
  }
  continueAfterVictory();
}

function continueAfterVictory() {
  if (!isWorldFinalBoss()) {
    advanceStop();
    return;
  }
  beginTreasureChamber(() => {
    if (isFinalCampaignBoss()) showFinalWorldCompletion();
    else beginWorldTransition();
  });
}

function treasureRewardFor(kind) {
  const coinReward = treasureCoinRewards[state.worldIndex];
  const completionRewards = isFinalCampaignBoss() || currentWorld().id === "jungle-world";
  if (kind === "coins") return { type: "coins", amount: coinReward, mystery: false };
  if (kind === "skill") {
    return completionRewards
      ? { type: "coins", amount: coinReward * 2, mystery: false, completionFallback: true }
      : { type: "skill", mystery: false };
  }
  if (kind === "mystery") {
    if (completionRewards) {
      return {
        type: "coins",
        amount: coinReward * (Math.random() < 0.5 ? 2 : 3),
        mystery: true,
      };
    }
    if (Math.random() < 0.5) {
      return {
        type: "coins",
        amount: coinReward * 2,
        mystery: true,
      };
    }
    return { type: "skill", mystery: true };
  }
  throw new Error(`Unknown treasure chest reward: ${kind}`);
}

function shuffledTreasureKinds() {
  const kinds = [...treasureChestKinds];
  for (let index = kinds.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [kinds[index], kinds[swapIndex]] = [kinds[swapIndex], kinds[index]];
  }
  return kinds;
}

function beginTreasureChamber(onComplete) {
  const world = currentWorld();
  const chestKinds = shuffledTreasureKinds();
  pendingTreasureChamber = {
    onComplete,
    selected: false,
    selectedChest: null,
    rewards: new Map(els.treasureChests.map((chest, index) => [
      chest,
      treasureRewardFor(chestKinds[index]),
    ])),
    reward: null,
    nextProfile: null,
    saved: false,
    revealComplete: false,
  };
  els.treasureModal.dataset.world = world.id;
  els.treasureWorld.textContent = `${world.name} RELIC VAULT`;
  els.treasurePrompt.textContent = "Pick a chest. Your reward appears first; the others reveal what you missed.";
  els.treasureChests.forEach((chest) => {
    chest.disabled = false;
    chest.classList.remove("chosen", "opened", "opening");
    chest.setAttribute("aria-label", `Closed treasure chest ${chest.dataset.chestNumber}`);
    const result = chest.querySelector(".treasure-chest-result");
    result.hidden = true;
    result.textContent = "";
    result.classList.remove("revealed");
    chest.querySelectorAll(".treasure-spark").forEach((spark) => spark.remove());
  });
  els.treasureReward.hidden = true;
  els.treasureReward.classList.remove("revealed");
  els.treasureRewardKicker.textContent = "";
  els.treasureRewardTitle.textContent = "";
  els.treasureRewardDescription.textContent = "";
  els.treasureContinue.disabled = true;
  state.busy = true;
  state.introActive = true;
  setControlsDisabled(true);
  els.gameShell.inert = true;
  showModal(els.treasureModal);
}

function treasureRewardLabel(reward) {
  return reward.type === "coins" ? `+${reward.amount} COINS` : "SKILL POINT";
}

function updateTreasureRewardDescription(chamber) {
  const reward = chamber.reward;
  if (reward.type !== "coins") {
    els.treasureRewardDescription.textContent = "Choose one upgrade for this run.";
    return;
  }
  if (!chamber.saved) {
    els.treasureRewardDescription.textContent = "This reward is not saved yet. Retry before continuing.";
  } else if (reward.completionFallback) {
    els.treasureRewardDescription.textContent = currentWorld().id === "jungle-world"
      ? "The Jungle finale's bonus is awarded in coins."
      : "With no battles left, the final skill reward becomes coins.";
  } else if (reward.mystery) {
    els.treasureRewardDescription.textContent = "The mystery chest held a generous cache of coins.";
  } else {
    els.treasureRewardDescription.textContent = "The coins have been added to your collection balance.";
  }
}

function celebrateTreasureChest(chest, selected) {
  if (reducedMotion.matches) return;
  const art = chest.querySelector(".treasure-chest-art");
  const particleCount = selected ? 16 : 10;
  for (let index = 0; index < particleCount; index += 1) {
    const angle = (Math.PI * 2 * index) / particleCount;
    const distance = 28 + Math.random() * (selected ? 42 : 30);
    const spark = document.createElement("span");
    spark.className = "treasure-spark";
    spark.style.setProperty("--spark-x", `${Math.round(Math.cos(angle) * distance)}px`);
    spark.style.setProperty("--spark-y", `${Math.round(Math.sin(angle) * distance)}px`);
    spark.style.setProperty("--spark-delay", `${index % 4 * 18}ms`);
    art.append(spark);
    gameSetTimeout(() => spark.remove(), 1100);
  }
}

function revealTreasureChest(chamber, chest, selected) {
  if (pendingTreasureChamber !== chamber) return;
  const reward = chamber.rewards.get(chest);
  const label = treasureRewardLabel(reward);
  const number = chest.dataset.chestNumber;
  const result = chest.querySelector(".treasure-chest-result");
  chest.classList.add("opened");
  chest.setAttribute(
    "aria-label",
    `Treasure chest ${number}, ${selected ? "your reward" : "missed reward"}: ${label}`,
  );
  result.textContent = `${selected ? "YOUR PICK" : "MISSED"} · ${label}`;
  result.hidden = false;
  void result.offsetWidth;
  result.classList.add("revealed");
  celebrateTreasureChest(chest, selected);

  if (!selected) {
    els.treasurePrompt.textContent = `Chest ${number} held ${label}. The other unopened chest is next.`;
  }
}

function revealNextMissedTreasureChest(chamber, remainingChests, index) {
  if (pendingTreasureChamber !== chamber) return;
  if (index >= remainingChests.length) {
    chamber.revealComplete = true;
    els.treasurePrompt.textContent = "All chests are open. The other rewards were not claimed.";
    els.treasureContinue.disabled = !chamber.saved;
    if (chamber.saved) els.treasureContinue.focus({ preventScroll: true });
    return;
  }

  const chest = remainingChests[index];
  chest.classList.add("opening");
  gameSetTimeout(() => {
    if (pendingTreasureChamber !== chamber) return;
    chest.classList.add("opened");
    gameSetTimeout(() => {
      if (pendingTreasureChamber !== chamber) return;
      revealTreasureChest(chamber, chest, false);
      if (index + 1 === remainingChests.length) {
        revealNextMissedTreasureChest(chamber, remainingChests, index + 1);
      } else {
        gameSetTimeout(() => {
          revealNextMissedTreasureChest(chamber, remainingChests, index + 1);
        }, 520);
      }
    }, 420);
  }, 80);
}

function selectTreasureChest(event) {
  const chamber = pendingTreasureChamber;
  if (!chamber || chamber.selected) return;
  const selectedChest = event.currentTarget;
  chamber.selected = true;
  chamber.selectedChest = selectedChest;
  chamber.reward = chamber.rewards.get(selectedChest);
  els.treasureChests.forEach((chest) => {
    chest.disabled = true;
    if (chest === selectedChest) chest.classList.add("chosen", "opening");
  });
  selectedChest.setAttribute("aria-label", `Treasure chest ${selectedChest.dataset.chestNumber}, selected and opening`);
  els.treasurePrompt.textContent = "Your chest is opening. Then the others reveal what you missed.";
  gameSetTimeout(() => {
    if (pendingTreasureChamber === chamber) selectedChest.classList.add("opened");
  }, 80);

  gameSetTimeout(() => {
    if (pendingTreasureChamber !== chamber) return;
    const reward = chamber.reward;
    if (reward.type === "coins") {
      chamber.nextProfile = {
        ...profile,
        coins: profile.coins + reward.amount,
      };
      chamber.saved = saveProfile(chamber.nextProfile);
      els.treasureRewardKicker.textContent = reward.completionFallback
        ? reward.mystery ? "FINAL MYSTERY REWARD" : "FINAL BONUS"
        : reward.mystery ? "MYSTERY REWARD" : "COIN CACHE";
      els.treasureRewardTitle.textContent = `+${reward.amount} COINS`;
    } else {
      chamber.saved = true;
      els.treasureRewardKicker.textContent = reward.mystery ? "MYSTERY REWARD" : "SKILL POINT";
      els.treasureRewardTitle.textContent = "+1 SKILL POINT";
    }
    updateTreasureRewardDescription(chamber);
    els.treasureReward.hidden = false;
    void els.treasureReward.offsetWidth;
    els.treasureReward.classList.add("revealed");
    revealTreasureChest(chamber, selectedChest, true);
    els.treasurePrompt.textContent = `Your reward: ${treasureRewardLabel(reward)}. The other chests are opening.`;
    const remainingChests = els.treasureChests.filter((chest) => chest !== selectedChest);
    gameSetTimeout(() => revealNextMissedTreasureChest(chamber, remainingChests, 0), 520);
  }, 620);
}

function continueFromTreasureChamber() {
  const chamber = pendingTreasureChamber;
  if (!chamber || !chamber.reward || !chamber.saved || !chamber.revealComplete) return;
  pendingTreasureChamber = null;
  hideModal(els.treasureModal);
  els.gameShell.inert = false;
  if (chamber.reward.type === "skill") {
    state.busy = true;
    state.introActive = true;
    setControlsDisabled(true);
    openSkillModal(false, chamber.onComplete);
  } else {
    state.busy = false;
    state.introActive = false;
    setControlsDisabled(false);
    chamber.onComplete();
  }
}

function showFinalWorldCompletion() {
  const sessionId = combatSession;
  const world = currentWorld();
  state.busy = true;
  state.introActive = true;
  state.transitionActive = true;
  setControlsDisabled(true);
  els.worldTransition.className = "world-transition visible world-complete final-world-complete";
  els.worldTransition.dataset.world = world.id;
  els.worldTransitionKicker.textContent = "WORLD COMPLETE";
  els.worldTransitionTitle.textContent = `${world.name} CLEARED`;
  els.worldTransitionSubtitle.textContent = "THE HEAVENS ARE FREE";
  els.worldTransition.setAttribute("aria-hidden", "false");
  gameSetTimeout(() => {
    if (sessionId !== combatSession) return;
    els.worldTransition.classList.remove("visible", "world-complete", "final-world-complete");
    els.worldTransition.setAttribute("aria-hidden", "true");
    state.transitionActive = false;
    state.introActive = false;
    endFight(true);
  }, 1800);
}

function openSkillModal(levelUp = true, onComplete = continueAfterVictory) {
  const skills = [
    { icon: "&#9876;", name: "Force Edge", text: "+6 strike damage", apply: () => { state.attack += 6; } },
    { icon: "&#9829;", name: "Core Armor", text: "+25 max health and defense", apply: () => { state.playerMaxHp += 25; state.playerHp = state.playerMaxHp; state.defense += 2; } },
    { icon: "&#10022;", name: "Critical Eye", text: "+12% critical chance", apply: () => { state.critChance = Math.min(.5, state.critChance + .12); } },
  ];

  const choices = !levelUp && state.critChance >= .5
    ? skills.filter((skill) => skill.name !== "Critical Eye")
    : skills;
  els.skillKicker.textContent = levelUp ? "LEVEL UP" : "BONUS SKILL POINT";
  els.skillTitle.textContent = levelUp ? "Choose a skill" : "Choose your bonus upgrade";
  els.skillOptions.innerHTML = "";
  choices.forEach((skill) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "skill-option";
    button.innerHTML = `<span class="skill-icon">${skill.icon}</span><span class="skill-text"><strong>${skill.name}</strong><span>${skill.text}</span></span>`;
    button.addEventListener("click", () => {
      skill.apply();
      if (levelUp) {
        state.level++;
        state.xpNeeded = Math.round(state.xpNeeded * 1.28);
      }
      hideModal(els.skillModal);
      onComplete();
    });
    els.skillOptions.appendChild(button);
  });

  showModal(els.skillModal);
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
  const completedWorld = currentWorld();
  const nextWorld = worldConfigs[state.worldIndex + 1];
  const sessionId = ++combatSession;
  state.busy = true;
  state.introActive = true;
  state.transitionActive = true;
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
    els.worldTransition.dataset.world = stage === "world-complete" ? completedWorld.id : nextWorld.id;
    els.worldTransitionKicker.textContent = kicker;
    els.worldTransitionTitle.textContent = title;
    els.worldTransitionSubtitle.textContent = subtitle;
    els.worldTransition.setAttribute("aria-hidden", "false");
  };
  showStage("world-complete", "WORLD COMPLETE", `${completedWorld.name} CLEARED`);

  gameSetTimeout(() => {
    if (sessionId !== combatSession) return;
    showStage("world-unlocked", "NEW WORLD UNLOCKED", nextWorld.name);
    gameSetTimeout(() => {
      if (sessionId !== combatSession) return;
      state.worldIndex += 1;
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
      showStage(nextWorld.id === "sky-kingdom" ? "sky-reveal" : nextWorld.id === "jungle-world" ? "jungle-reveal" : "aqua-reveal", "", "", "");
      gameSetTimeout(() => {
        if (sessionId !== combatSession) return;
        els.worldTransition.classList.remove("visible", "world-complete", "world-unlocked", "aqua-reveal", "jungle-reveal", "sky-reveal", "final-world-complete");
        els.worldTransition.setAttribute("aria-hidden", "true");
        els.mapView.classList.remove("world-reveal");
        if (nextWorld.id === "aqua-land") openAquaCharacterSelection();
        else {
          state.transitionActive = false;
          state.introActive = false;
          state.busy = false;
          setControlsDisabled(false);
          els.joystick.focus({ preventScroll: true });
        }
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

function renderBossIntroArt(style, target = els.bossIntroArt, idPrefix = "intro") {
  target.replaceChildren();
  if (newBossArtwork[style]) {
    target.innerHTML = newBossSvg(style, idPrefix);
    return;
  }
  const artClass = style === "deadly-cobra" ? "cobra" : style === "great-white-shark" ? "great-white" : style;
  const source = els.enemy.querySelector(`.${artClass}-art`);
  if (source) {
    const art = source.cloneNode(true);
    const ids = new Map();
    art.querySelectorAll("[id]").forEach((element) => {
      ids.set(element.id, `${idPrefix}-${element.id}`);
      element.id = ids.get(element.id);
    });
    for (const element of [art, ...art.querySelectorAll("*")]) {
      for (const attribute of [...element.attributes]) {
        let value = attribute.value.replace(/url\(#([^)]+)\)/g, (match, id) =>
          ids.has(id) ? `url(#${ids.get(id)})` : match);
        if ((attribute.name === "href" || attribute.name === "xlink:href") && value.startsWith("#")) {
          const id = value.slice(1);
          if (ids.has(id)) value = `#${ids.get(id)}`;
        }
        if (value !== attribute.value) element.setAttribute(attribute.name, value);
      }
    }
    target.append(art);
    return;
  }
  const model = els.enemy.cloneNode(false);
  model.removeAttribute("id");
  model.removeAttribute("style");
  model.classList.add("intro-boss-model");
  for (const selector of [".enemy-horns", ".enemy-body"]) {
    model.append(els.enemy.querySelector(selector).cloneNode(true));
  }
  target.append(model);
}

function startBossIntro() {
  window.gameAudio.playEffect("warning");
  const sessionId = combatSession;
  const fadeDuration = 380;
  const holdDuration = 1100;
  const bossStyle = enemyStyles[state.floor - 1];
  const intro = bossIntroCopy[state.floor - 1];
  clearBossIntroStyle();
  renderBossIntroArt(bossStyle);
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

  gameSetTimeout(() => {
    if (!isActiveCombatSession(sessionId)) return;
    els.bossIntro.classList.remove("visible");
    gameSetTimeout(() => {
      if (!isActiveCombatSession(sessionId)) return;
      els.bossIntro.setAttribute("aria-hidden", "true");
      els.bossIntro.classList.remove("toxic-intro");
      triggerNewBossPhaseTwo(sessionId);
      triggerYetiFrostRage(sessionId);
      state.introActive = false;
      state.busy = false;
      setControlsDisabled(false);
    }, fadeDuration);
  }, fadeDuration + holdDuration);
}

function clearBattleVisuals() {
  els.player.classList.remove("attack", "whirlwind", "hit", "poison-hit", "cast-lightning");
  els.playerHitbox.classList.remove("attack", "whirlwind", "hit", "poison-hit", "cast-lightning");
  els.enemy.classList.remove("attack", "windup", "hit", "critical-hit", "throw-poison", "cobra-rushing", "cobra-bite");
  els.enemy.parentElement.classList.remove("cobra-lunging");
  clearAquaticEffects();
  els.arena.querySelectorAll(".combat-impact, .lightning-overlay, .lightning-ground-strike, .lightning-storm-flash, .slash-trail, .whirlwind-effect, .poison-bottle, .poison-break, .missile-warning, .missile-explosion")
    .forEach((effect) => effect.remove());
  els.arena.classList.remove(
    "impact-damage",
    "impact-critical",
    "impact-whirlwind",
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
}

function exitFight() {
  if (state.exploring || state.gameOver || state.enemyHp <= 0) return;
  combatSession += 1;
  resetScientistPhase();
  state.busy = false;
  state.introActive = false;
  pressedKeys.clear();
  fightJoystickPointer = null;
  fightInput.x = 0;
  fightInput.y = 0;
  clearBattleVisuals();
  resetBattlefield();
  setExploring(true);
  updateUI();
  setControlsDisabled(false);
}

function endFight(won) {
  window.gameAudio.playEffect(won ? "victory" : "defeat");
  state.gameOver = true;
  state.busy = true;
  state.campaignWon = won;
  els.exitFight.disabled = true;
  setControlsDisabled(true);
  clearAquaticEffects();
  els.gameOverTitle.textContent = won ? "Campaign complete!" : "Defeat";
  els.gameOverText.textContent = won
    ? `You defeated the guardians of all ${worldConfigs.length} worlds.`
    : `${enemyNames[currentBossIndex()]} is still standing. Rest up and try again.`;
  els.continueButton.textContent = won ? "PLAY AGAIN" : "TRY AGAIN";
  els.newCampaignButton.hidden = !won;
  els.gameOverModal.classList.add("open");
  els.gameOverModal.setAttribute("aria-hidden", "false");
}

function showNewGameConfirmation(destination) {
  if (destination === "campaign") {
    if (!state.gameOver || !state.campaignWon) return;
    hideModal(els.gameOverModal);
  } else if (destination === "settings") {
    if (!profile) return;
    hideModal(settingsModal);
  } else {
    return;
  }
  pendingNewGameDestination = destination;
  const startingNewGame = destination === "campaign";
  els.newGameConfirmTitle.textContent = startingNewGame ? "Begin a New Game?" : "Reset Game?";
  els.newGameConfirmWarning.textContent = "Warning: this permanently resets your coins, character unlocks, selected character, world unlocks, XP, level, skills, world progress, and Treasure Chamber rewards. Your selected character will reset to Gecko; your player name will be kept. This cannot be undone.";
  els.confirmNewGameButton.textContent = startingNewGame ? "RESET AND START NEW GAME" : "RESET GAME";
  document.querySelector("#confirmationSkipIntro").hidden = destination !== "settings" || !settingsFromIntro;
  els.gameShell.inert = true;
  showModal(els.newGameConfirmModal);
  if (destination === "settings") {
    window.gameAudio.moveControls();
    els.cancelNewGameButton.focus({ preventScroll: true });
  }
}

function cancelNewGameConfirmation() {
  const destination = pendingNewGameDestination;
  const restoreRewardError = pendingNewGameProfile && (
    (pendingReward && !pendingReward.saved)
    || (pendingTreasureChamber && pendingTreasureChamber.nextProfile && !pendingTreasureChamber.saved)
  );
  pendingNewGameDestination = null;
  if (pendingNewGameProfile) {
    pendingNewGameProfile = null;
    document.querySelector("#storageNotice").hidden = true;
  }
  hideModal(els.newGameConfirmModal);
  if (destination === "settings") {
    showSettingsSurface(settingsFromIntro);
    if (restoreRewardError) showStorageError("Your progress could not be saved. Check browser storage and retry.");
    settingsResetGame.focus({ preventScroll: true });
  } else {
    els.gameShell.inert = false;
    showModal(els.gameOverModal);
  }
}

function completeNewGameReset() {
  const destination = pendingNewGameDestination;
  pendingNewGameProfile = null;
  pendingNewGameDestination = null;
  pendingReward = null;
  pendingTreasureChamber = null;
  rewardedCombatSession = -1;
  state.character = profile.selected;
  state.characterName = characterById.get(profile.selected).name;
  hideModal(els.newGameConfirmModal);
  if (destination === "settings") {
    for (const timer of gameTimers) {
      if (timer.callback !== cooldownTick) gameClearTimer(timer);
    }
    if (cinematicScene >= 0) {
      window.clearTimeout(cinematicTimer);
      cinematicTimer = undefined;
      cinematicScene = -1;
      gameIntro.classList.remove("is-paused");
      window.gameAudio.endIntro();
    }
    if (settingsSession.origin) settingsSession.origin.inert = settingsSession.originInert;
    document.querySelectorAll(".modal.open").forEach(hideModal);
    gameIntro.inert = false;
    cinematicSettingsPaused = false;
    cinematicReturnToSettings = false;
    settingsSession = null;
    settingsFromIntro = false;
    settingsButton.hidden = false;
    clearBattleVisuals();
    resetCampaignRun();
    els.gameShell.inert = true;
    showModal(mainMenu);
    window.gameAudio.moveControls();
    resumeGameplay();
  } else {
    els.gameShell.inert = false;
    resetFight();
  }
}

function confirmNewGameReset() {
  if (!profile || !pendingNewGameDestination) return;
  pendingNewGameProfile = {
    ...newProfile(),
    playerName: profile.playerName,
    mapZoom: profile.mapZoom,
    combatZoom: profile.combatZoom,
  };
  if (!saveProfile(pendingNewGameProfile)) return;
  completeNewGameReset();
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

function resetCampaignRun() {
  combatSession += 1;
  resetScientistPhase();
  clearAquaticEffects();
  pendingReward = null;
  pendingTreasureChamber = null;
  rewardedCombatSession = -1;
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
  state.whirlwindCooldown = 0;
  state.busy = false;
  state.introActive = false;
  state.gameOver = false;
  state.campaignWon = false;
  state.transitionActive = false;
  mapPosition.x = 0;
  mapPosition.z = 1.4;
  mapFacing.x = 0;
  mapFacing.z = -1;
  walkTime = 0;
  resetBattlefield();
  els.cooldown.classList.remove("active");
  els.whirlwindCooldown.classList.remove("active");
  els.burnModal.classList.remove("open");
  els.burnModal.setAttribute("aria-hidden", "true");
  els.gameOverModal.classList.remove("open");
  els.gameOverModal.setAttribute("aria-hidden", "true");
  els.newGameConfirmModal.classList.remove("open");
  els.newGameConfirmModal.setAttribute("aria-hidden", "true");
  els.worldTransition.classList.remove("visible", "world-complete", "world-unlocked", "aqua-reveal", "jungle-reveal", "sky-reveal", "final-world-complete");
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
    mapFacing.x = 0;
    mapFacing.z = -1;
    walkTime = 0;
  }
  state.playerHp = state.playerMaxHp;
  state.enemyLevel = state.floor + state.level - 1;
  state.enemyMaxHp = enemyHealthForCurrentStop();
  state.enemyHp = state.enemyMaxHp;
  state.abilityCooldown = 0;
  state.whirlwindCooldown = 0;
  state.busy = false;
  state.gameOver = false;
  state.campaignWon = false;
  state.transitionActive = false;
  state.introActive = false;
  mapPosition.x = 0;
  mapPosition.z = 1.4;
  resetBattlefield();
  els.cooldown.classList.remove("active");
  els.whirlwindCooldown.classList.remove("active");
  els.gameOverModal.classList.remove("open");
  els.gameOverModal.setAttribute("aria-hidden", "true");
  els.worldTransition.classList.remove("visible", "world-complete", "world-unlocked", "aqua-reveal", "jungle-reveal", "sky-reveal", "final-world-complete");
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
els.whirlwind.addEventListener("click", useWhirlwind);
els.ability.addEventListener("click", useAbility);
els.exitFight.addEventListener("click", exitFight);
els.continueButton.addEventListener("click", resetFight);
els.newCampaignButton.addEventListener("click", () => showNewGameConfirmation("campaign"));
els.confirmNewGameButton.addEventListener("click", confirmNewGameReset);
els.cancelNewGameButton.addEventListener("click", cancelNewGameConfirmation);
els.burnRestartButton.addEventListener("click", resetCampaignRun);
els.treasureChests.forEach((chest) => chest.addEventListener("click", selectTreasureChest));
els.treasureContinue.addEventListener("click", continueFromTreasureChamber);
const characterModal = document.querySelector("#characterModal");
const characterOptionsLand = document.querySelector("#characterOptions");
const characterKicker = document.querySelector("#characterKicker");
const characterTitle = document.querySelector("#characterTitle");
const characterSubtitle = document.querySelector("#characterSubtitle");
const mainMenu = document.querySelector("#mainMenu");
const nameModal = document.querySelector("#nameModal");
const collectionModal = document.querySelector("#collectionModal");
const victoryModal = document.querySelector("#victoryModal");
let collectionTab = "characters";
let pendingAuraSelection = null;
const gameIntro = document.querySelector("#gameIntro");
const cinematicStage = document.querySelector("#cinematicStage");
const cinematicLogo = document.querySelector("#cinematicLogo");
const cinematicWorld = document.querySelector("#cinematicWorld");
const cinematicFinal = document.querySelector("#cinematicFinal");
const cinematicClosing = document.querySelector("#cinematicClosing");
const cinematicSkip = document.querySelector("#cinematicSkip");
const settingsButton = document.querySelector("#settingsButton");
const settingsModal = document.querySelector("#settingsModal");
const settingsClose = document.querySelector("#settingsClose");
const settingsWatchIntro = document.querySelector("#settingsWatchIntro");
const settingsResetGame = document.querySelector("#settingsResetGame");
const settingsSkipIntro = document.querySelector("#settingsSkipIntro");
let cinematicScene = -1;
let cinematicTimer;
let cinematicRemaining = 0;
let cinematicStartedAt = 0;
let cinematicAppActive = true;
let cinematicSettingsPaused = false;
let cinematicReturnToSettings = false;
let settingsSession = null;
let settingsFromIntro = false;
createFutureHeroTemplates();
els.gameShell.inert = true;

function finishCinematic() {
  if (cinematicScene < 0) return;
  window.clearTimeout(cinematicTimer);
  cinematicTimer = undefined;
  cinematicScene = -1;
  window.gameAudio.endIntro();
  gameIntro.classList.remove("is-paused");
  hideModal(gameIntro);
  if (cinematicReturnToSettings) {
    cinematicReturnToSettings = false;
    showSettingsSurface(false);
    return;
  }
  mainMenu.classList.add("open");
  mainMenu.setAttribute("aria-hidden", "false");
  window.gameAudio.moveControls();
  const menuFocus = document.querySelector(profile ? "#newGameButton" : "#storageRetry");
  menuFocus.focus({ preventScroll: true });
  gameSetTimeout(() => {
    if (mainMenu.classList.contains("open") && !mainMenu.contains(document.activeElement)) {
      menuFocus.focus({ preventScroll: true });
    }
  }, 200);
}

function scheduleCinematic() {
  if (cinematicScene < 0 || !cinematicAppActive || cinematicSettingsPaused || document.hidden) return;
  cinematicStartedAt = performance.now();
  cinematicTimer = window.setTimeout(() => {
    cinematicTimer = undefined;
    showCinematicScene(cinematicScene + 1);
  }, cinematicRemaining);
}

function showCinematicScene(scene) {
  const finalScene = worldConfigs.length + 1;
  const closingScene = finalScene + 1;
  if (scene > closingScene) {
    finishCinematic();
    return;
  }
  cinematicScene = scene;
  cinematicLogo.hidden = scene !== 0;
  cinematicWorld.hidden = scene < 1 || scene > worldConfigs.length;
  cinematicFinal.hidden = scene !== finalScene;
  cinematicClosing.hidden = scene !== closingScene;
  if (scene >= 1 && scene <= worldConfigs.length) {
    const world = worldConfigs[scene - 1];
    const bossIndex = scene * 5 - 1;
    gameIntro.dataset.world = world.id;
    document.querySelector("#cinematicWorldNumber").textContent = `WORLD ${scene}`;
    document.querySelector("#cinematicWorldName").textContent = world.name;
    document.querySelector("#cinematicBossName").textContent = enemyNames[bossIndex];
    renderBossIntroArt(enemyStyles[bossIndex], document.querySelector("#cinematicBossArt"), "cinematic");
  } else {
    delete gameIntro.dataset.world;
  }
  window.gameAudio.setIntroStage(Math.min(scene, 6));
  cinematicStage.classList.remove("scene-enter");
  cinematicStage.classList.toggle("final-scene", scene === finalScene);
  cinematicStage.classList.toggle("closing-scene", scene === closingScene);
  void cinematicStage.offsetWidth;
  cinematicStage.classList.add("scene-enter");
  cinematicRemaining = scene === finalScene ? 2000 : scene === closingScene ? 1400 : 1050;
  scheduleCinematic();
}

function startCinematic(fromSettings = false) {
  if (cinematicScene >= 0) return;
  if (!fromSettings) hideModal(mainMenu);
  gameIntro.classList.add("open");
  gameIntro.setAttribute("aria-hidden", "false");
  window.gameAudio.moveControls();
  cinematicSkip.focus({ preventScroll: true });
  window.gameAudio.startIntro();
  showCinematicScene(0);
  updateCinematicActivity();
}

function updateCinematicActivity() {
  if (cinematicScene < 0) return;
  gameIntro.classList.toggle("is-paused", !cinematicAppActive || cinematicSettingsPaused || document.hidden);
  if (!cinematicAppActive || cinematicSettingsPaused || document.hidden) {
    if (cinematicTimer !== undefined) {
      window.clearTimeout(cinematicTimer);
      cinematicTimer = undefined;
      cinematicRemaining = Math.max(0, cinematicRemaining - (performance.now() - cinematicStartedAt));
    }
  } else if (cinematicTimer === undefined) {
    scheduleCinematic();
  }
}

function showSettingsSurface(fromIntro) {
  settingsFromIntro = fromIntro;
  settingsWatchIntro.disabled = fromIntro;
  settingsResetGame.disabled = !profile || (settingsSession && settingsSession.origin === els.newGameConfirmModal);
  settingsSkipIntro.hidden = !fromIntro;
  settingsModal.classList.add("open");
  settingsModal.setAttribute("aria-hidden", "false");
  settingsButton.hidden = true;
  window.gameAudio.moveControls();
  document.querySelector("#musicVolume").focus({ preventScroll: true });
}

function openSettings() {
  if (settingsModal.classList.contains("open")) return;
  const fromIntro = cinematicScene >= 0;
  if (!settingsSession) {
    const origin = document.querySelector(".modal.open");
    settingsSession = {
      origin,
      originInert: origin ? origin.inert : false,
      originAria: origin ? origin.getAttribute("aria-hidden") : null,
      shellInert: els.gameShell.inert,
      focus: document.activeElement,
    };
    pauseGameplay();
    els.gameShell.inert = true;
    if (origin) {
      origin.inert = true;
      origin.setAttribute("aria-hidden", "true");
    }
  }
  if (fromIntro) {
    gameIntro.inert = true;
    gameIntro.setAttribute("aria-hidden", "true");
    cinematicSettingsPaused = true;
    updateCinematicActivity();
  }
  showSettingsSurface(fromIntro);
}

function closeSettings() {
  if (!settingsModal.classList.contains("open")) return;
  hideModal(settingsModal);
  settingsButton.hidden = false;
  if (settingsFromIntro) {
    gameIntro.inert = false;
    gameIntro.setAttribute("aria-hidden", "false");
    cinematicSettingsPaused = false;
    updateCinematicActivity();
    if (cinematicReturnToSettings) {
      window.gameAudio.moveControls();
      cinematicSkip.focus({ preventScroll: true });
      return;
    }
  }
  const session = settingsSession;
  settingsSession = null;
  if (session.origin) {
    session.origin.inert = session.originInert;
    if (session.originAria === null) session.origin.removeAttribute("aria-hidden");
    else session.origin.setAttribute("aria-hidden", session.originAria);
  }
  els.gameShell.inert = session.shellInert;
  window.gameAudio.moveControls();
  resumeGameplay();
  if (session.focus && session.focus.isConnected) session.focus.focus({ preventScroll: true });
}

function replayIntroFromSettings() {
  if (cinematicScene >= 0) return;
  hideModal(settingsModal);
  settingsButton.hidden = false;
  cinematicReturnToSettings = true;
  startCinematic(true);
}

cinematicSkip.addEventListener("click", finishCinematic);
settingsButton.addEventListener("click", openSettings);
settingsClose.addEventListener("click", closeSettings);
document.querySelectorAll("[data-combat-zoom]").forEach((button) => {
  button.addEventListener("click", () => setCombatZoom(button.dataset.combatZoom));
});
settingsWatchIntro.addEventListener("click", replayIntroFromSettings);
settingsResetGame.addEventListener("click", () => showNewGameConfirmation("settings"));
settingsSkipIntro.addEventListener("click", () => {
  closeSettings();
  finishCinematic();
});
document.querySelector("#confirmationSkipIntro").addEventListener("click", () => {
  cancelNewGameConfirmation();
  closeSettings();
  finishCinematic();
});
document.addEventListener("visibilitychange", updateCinematicActivity);
window.addEventListener("animalcrushactivitychange", (event) => {
  cinematicAppActive = event.detail;
  updateCinematicActivity();
});

function showModal(modal) {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  gameSetTimeout(() => {
    if (modal.classList.contains("open") && !modal.contains(document.activeElement)) {
      const target = modal === characterModal
        ? modal.querySelector(".character-option:not(:disabled)")
        : modal.querySelector("input, button:not(:disabled)");
      if (target) target.focus({ preventScroll: true });
    }
  }, 200);
}

function hideModal(modal) {
  if (modal.contains(document.activeElement)) document.activeElement.blur();
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

function canPurchase(character) {
  const world = rosterWorlds.find((entry) => entry.id === character.world);
  return world.available && (!world.unlockFlag || profile[world.unlockFlag])
    && !profile.owned.includes(character.id) && profile.coins >= character.cost;
}

function hasAffordableCharacter() {
  return characters.some(canPurchase);
}

function setAuraVisual(element, auraId) {
  const aura = auraById.get(auraId);
  const id = aura ? aura.id : "";
  if (element.dataset.aura === id) return;
  const oldArt = element.querySelector(".aura-art");
  if (oldArt) oldArt.remove();
  element.dataset.aura = id;
  if (aura) {
    element.style.setProperty("--aura-glow", aura.glow);
    element.insertAdjacentHTML("afterbegin", auraSvg(id));
  } else {
    element.style.removeProperty("--aura-glow");
  }
}

function createCharacterCard(character, mode) {
  const world = rosterWorlds.find((entry) => entry.id === character.world);
  const owned = profile.owned.includes(character.id);
  const selected = profile.selected === character.id;
  const affordable = canPurchase(character);
  const button = document.createElement("button");
  button.type = "button";
  button.className = "character-option";
  button.dataset.character = character.id;
  button.classList.toggle("affordable", affordable);
  button.classList.toggle("selected", selected);
  button.disabled = !owned && !affordable;

  const icon = document.createElement("span");
  icon.className = "character-icon aura-visual";
  icon.setAttribute("aria-hidden", "true");
  setAuraVisual(icon, profile.selectedAura);
  icon.append(document.getElementById(`hero-${character.id}`).content.cloneNode(true));
  const name = document.createElement("strong");
  name.textContent = character.name;
  const description = document.createElement("span");
  description.className = "character-description";
  description.textContent = character.description;
  const price = document.createElement("span");
  price.className = "character-price";
  price.textContent = character.cost ? `${character.cost} COINS` : "FREE";
  const status = document.createElement("span");
  status.className = "character-state";
  status.textContent = !world.available ? "COMING SOON"
    : selected ? "SELECTED"
      : owned ? "OWNED"
        : world.unlockFlag && !profile[world.unlockFlag] ? `LOCKED · UNLOCK ${world.name}`
          : affordable ? "LOCKED · UNLOCK" : "LOCKED";
  button.append(icon, name, description, price, status);
  button.addEventListener("click", () => chooseCharacter(character, mode));
  return button;
}

function chooseCharacter(character, mode) {
  const owned = profile.owned.includes(character.id);
  if (!owned && !canPurchase(character)) return;
  const next = {
    ...profile,
    coins: profile.coins - (owned ? 0 : character.cost),
    owned: owned ? [...profile.owned] : [...profile.owned, character.id],
    selected: mode === "collection" && !owned ? profile.selected : character.id,
  };
  if (!saveProfile(next)) return;
  state.character = profile.selected;
  state.characterName = characterById.get(profile.selected).name;
  updateUI();
  if (mode === "collection") {
    document.querySelector("#collectionMessage").textContent = owned
      ? `${character.name} selected.` : `${character.name} unlocked. Select it to play.`;
    renderCollection();
    const updated = collectionModal.querySelector(`[data-character="${character.id}"]`);
    if (updated && !updated.disabled) updated.focus({ preventScroll: true });
    return;
  }
  els.gameShell.inert = false;
  pressedKeys.clear();
  state.transitionActive = false;
  state.introActive = false;
  state.busy = false;
  setExploring(true);
  setControlsDisabled(false);
  els.joystick.focus({ preventScroll: true });
  hideModal(characterModal);
}

function renderCharacterSelection() {
  characterOptionsLand.replaceChildren();
  const available = characters.filter((character) => (
    selectionMode === "aqua" ? character.world === "aqua-land"
      : character.world === "mosswood" || character.world === "aqua-land"
        || profile.owned.includes(character.id)
        || profile[rosterWorlds.find((world) => world.id === character.world).unlockFlag]
  ));
  for (const character of available) {
    characterOptionsLand.append(createCharacterCard(character, "selection"));
  }
}

function openAquaCharacterSelection() {
  selectionMode = "aqua";
  characterModal.classList.add("aqua-selection", "open");
  characterKicker.hidden = true;
  characterTitle.textContent = "CHOOSE YOUR AQUA CHAMPION";
  characterSubtitle.textContent = "Select your hero for Aqua Land";
  characterSubtitle.hidden = false;
  document.querySelector("#characterBackButton").hidden = true;
  renderCharacterSelection();
  els.gameShell.inert = true;
  showModal(characterModal);
}

function renderCollection() {
  const worlds = document.querySelector("#collectionWorlds");
  const auraPanel = document.querySelector("#collectionAuras");
  const scrollContainer = worlds.closest(".character-card");
  const scrollTop = scrollContainer.scrollTop;
  const characterTab = document.querySelector("#charactersTab");
  const auraTab = document.querySelector("#aurasTab");
  const showingCharacters = collectionTab === "characters";
  worlds.hidden = !showingCharacters;
  auraPanel.hidden = showingCharacters;
  for (const [tab, selected] of [[characterTab, showingCharacters], [auraTab, !showingCharacters]]) {
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  }
  if (!showingCharacters) {
    renderAuraCollection(auraPanel);
    scrollContainer.scrollTop = scrollTop;
    return;
  }
  worlds.replaceChildren();
  for (const world of rosterWorlds) {
    const section = document.createElement("section");
    section.className = "collection-world";
    const heading = document.createElement("h2");
    heading.textContent = `${world.name} · ${world.theme}${world.available ? "" : " · COMING SOON"}`;
    const grid = document.createElement("div");
    grid.className = "character-options";
    for (const character of characters.filter((entry) => entry.world === world.id)) {
      grid.append(createCharacterCard(character, "collection"));
    }
    section.append(heading, grid);
    worlds.append(section);
  }
  scrollContainer.scrollTop = scrollTop;
}

function renderAuraCollection(panel) {
  panel.replaceChildren();
  const title = document.createElement("p");
  title.className = "aura-heading";
  title.textContent = `EQUIPPED ON ${characterById.get(profile.selected).name}: ${profile.selectedAura ? auraById.get(profile.selectedAura).name : "NONE"}`;
  const grid = document.createElement("div");
  grid.className = "character-options aura-options";
  for (const aura of [null, ...auras]) {
    const id = aura ? aura.id : "";
    const unlocked = !aura || profile.unlockedAuras.includes(id);
    const selected = profile.selectedAura === (aura ? id : null);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "character-option aura-option";
    button.dataset.auraChoice = id;
    button.disabled = !unlocked;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
    const icon = document.createElement("span");
    icon.className = "character-icon aura-visual";
    icon.setAttribute("aria-hidden", "true");
    setAuraVisual(icon, id);
    icon.append(document.getElementById(`hero-${profile.selected}`).content.cloneNode(true));
    const name = document.createElement("strong");
    name.textContent = aura ? aura.name : "NONE";
    const status = document.createElement("span");
    status.className = "character-state";
    status.textContent = selected ? "EQUIPPED" : unlocked ? "EQUIP" : `LOCKED · DEFEAT ${aura.boss}`;
    button.append(icon, name, status);
    button.addEventListener("click", () => {
      pendingAuraSelection = { id: aura ? id : null };
      applyAuraSelection();
    });
    grid.append(button);
  }
  panel.append(title, grid);
}

function applyAuraSelection() {
  if (!pendingAuraSelection) return;
  const id = pendingAuraSelection.id;
  if (id !== null && !profile.unlockedAuras.includes(id)) {
    showStorageError("This aura is not unlocked and cannot be equipped.");
    return;
  }
  if (!saveProfile({ ...profile, selectedAura: id })) return;
  pendingAuraSelection = null;
  updateUI();
  document.querySelector("#collectionMessage").textContent = id ? `${auraById.get(id).name} equipped.` : "Aura removed.";
  renderCollection();
  const button = collectionModal.querySelector(`[data-aura-choice="${id || ""}"]`);
  if (button) button.focus({ preventScroll: true });
}

function selectCollectionTab(tab) {
  collectionTab = tab;
  document.querySelector("#collectionMessage").textContent = "";
  renderCollection();
}

function openCollection(origin) {
  if (!profile) return;
  if (origin === "map" && (!state.exploring || state.introActive || state.transitionActive || state.gameOver)) return;
  collectionReturn = origin;
  if (origin === "menu") hideModal(mainMenu);
  if (origin === "victory") hideModal(victoryModal);
  if (origin === "map") {
    state.introActive = true;
    pressedKeys.clear();
    joystickPointer = null;
    mapInput.x = 0;
    mapInput.y = 0;
    els.joystickThumb.style.transform = "translate(0, 0)";
    els.gameShell.inert = true;
  }
  collectionTab = "characters";
  document.querySelector("#collectionMessage").textContent = "";
  renderCollection();
  showModal(collectionModal);
}

function closeCollection() {
  if (pendingAuraSelection) {
    pendingAuraSelection = null;
    document.querySelector("#storageNotice").hidden = true;
  }
  hideModal(collectionModal);
  if (collectionReturn === "menu") showModal(mainMenu);
  else if (collectionReturn === "victory") {
    document.querySelector("#victoryCollectionButton").classList.toggle("affordable", hasAffordableCharacter());
    showModal(victoryModal);
  } else {
    state.introActive = false;
    els.gameShell.inert = false;
    pressedKeys.clear();
    els.joystick.focus({ preventScroll: true });
  }
}

document.querySelector("#newGameButton").addEventListener("click", () => {
  if (!profile) return;
  hideModal(mainMenu);
  document.querySelector("#playerNameInput").value = profile.playerName;
  document.querySelector("#nameError").textContent = "";
  showModal(nameModal);
});
document.querySelector("#nameForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const playerName = document.querySelector("#playerNameInput").value.trim();
  if (!playerName) {
    document.querySelector("#nameError").textContent = "Enter a player name.";
    return;
  }
  if (!saveProfile({ ...profile, playerName })) return;
  hideModal(nameModal);
  selectionMode = "start";
  characterModal.classList.remove("aqua-selection");
  characterKicker.hidden = false;
  characterTitle.textContent = "Select an animal";
  characterSubtitle.textContent = "Choose an owned hero or unlock a new one.";
  characterSubtitle.hidden = false;
  document.querySelector("#characterBackButton").hidden = false;
  renderCharacterSelection();
  showModal(characterModal);
});
document.querySelector("#nameBackButton").addEventListener("click", () => {
  hideModal(nameModal);
  showModal(mainMenu);
});
document.querySelector("#characterBackButton").addEventListener("click", () => {
  hideModal(characterModal);
  showModal(nameModal);
});
document.querySelector("#menuCollectionButton").addEventListener("click", () => openCollection("menu"));
document.querySelector("#openCollectionButton").addEventListener("click", () => openCollection("map"));
document.querySelector("#victoryCollectionButton").addEventListener("click", () => openCollection("victory"));
document.querySelector("#victoryContinueButton").addEventListener("click", continueVictory);
document.querySelector("#collectionCloseButton").addEventListener("click", closeCollection);
document.querySelector("#collectionCloseTop").addEventListener("click", closeCollection);
for (const [id, tab] of [["charactersTab", "characters"], ["aurasTab", "auras"]]) {
  const button = document.querySelector(`#${id}`);
  button.addEventListener("click", () => selectCollectionTab(tab));
  button.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? "characters" : event.key === "End" ? "auras"
      : collectionTab === "characters" ? "auras" : "characters";
    selectCollectionTab(next);
    document.querySelector(next === "characters" ? "#charactersTab" : "#aurasTab").focus();
  });
}
document.querySelector("#storageRetry").addEventListener("click", () => {
  if (pendingNewGameProfile) {
    if (saveProfile(pendingNewGameProfile)) completeNewGameReset();
  } else if (pendingAuraSelection) {
    applyAuraSelection();
  } else if (pendingReward && !pendingReward.saved) {
    pendingReward.saved = saveProfile(pendingReward.nextProfile);
    if (pendingReward.saved) {
      updateVictoryAuraMessage();
      document.querySelector("#victoryContinueButton").disabled = false;
      document.querySelector("#victoryCollectionButton").disabled = false;
      document.querySelector("#victoryCollectionButton").classList.toggle("affordable", hasAffordableCharacter());
    }
  } else if (pendingTreasureChamber && !pendingTreasureChamber.saved) {
    pendingTreasureChamber.saved = saveProfile(pendingTreasureChamber.nextProfile);
    updateTreasureRewardDescription(pendingTreasureChamber);
    els.treasureContinue.disabled = !pendingTreasureChamber.saved || !pendingTreasureChamber.revealComplete;
  } else if (!profile) {
    if (loadProfile()) {
      state.character = profile.selected;
      state.characterName = characterById.get(profile.selected).name;
      updateProfileUI();
      updateUI();
      document.querySelector("#newGameButton").disabled = false;
      document.querySelector("#menuCollectionButton").disabled = false;
    }
  } else {
    saveProfile(profile);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && settingsModal.classList.contains("open")) {
    event.preventDefault();
    closeSettings();
    return;
  }
  if (event.key !== "Tab") return;
  const modal = document.querySelector(".settings-modal.open") || document.querySelector("#newGameConfirmModal.open")
    || document.querySelector(".cinematic.open")
    || document.querySelector(".modal.open");
  if (!modal) return;
  const controls = [...modal.querySelectorAll("button:not(:disabled), input:not(:disabled)")]
    .filter((element) => element.offsetParent !== null);
  if (!controls.length) return;
  if (event.shiftKey && (document.activeElement === controls[0] || !modal.contains(document.activeElement))) {
    event.preventDefault();
    controls[controls.length - 1].focus();
  } else if (!event.shiftKey && document.activeElement === controls[controls.length - 1]) {
    event.preventDefault();
    controls[0].focus();
  }
});
els.mapZoomIn.addEventListener("click", () => setMapZoom(mapZoomLevel + mapZoomStep));
els.mapZoomOut.addEventListener("click", () => setMapZoom(mapZoomLevel - mapZoomStep));
els.mapCameraRecenter.addEventListener("click", recenterMapCamera);
els.mapCanvas.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (!state.exploring || !["q", "e", "Home"].includes(key)) return;
  event.preventDefault();
  event.stopPropagation();
  if (key === "Home") recenterMapCamera();
  else setMapCameraYaw(mapCameraYaw + (key === "e" ? 1 : -1) * Math.PI / 36);
});

function mapPinchDistance() {
  const points = Array.from(mapCameraPointers.values());
  if (points.length < 2) return 0;
  return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
}

function resetMapCameraPointers() {
  const pointers = Array.from(mapCameraPointers.keys());
  mapCameraPointers.clear();
  pointers.forEach((pointer) => {
    if (els.mapCanvas.hasPointerCapture(pointer)) els.mapCanvas.releasePointerCapture(pointer);
  });
  if (pinchZoomChanged) saveCameraPreferences();
  pinchZoomChanged = false;
  pinchStartDistance = 0;
  mapLookPointerId = null;
  lastMapTap = null;
}

function beginMapCameraPointer(event) {
  if (!state.exploring || state.gameOver || state.transitionActive || state.introActive) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;
  event.preventDefault();
  mapCameraPointers.set(event.pointerId, {
    x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY,
    startTime: performance.now(), pointerType: event.pointerType, tapEligible: true, dragging: false,
  });
  els.mapCanvas.setPointerCapture(event.pointerId);
  if (mapCameraPointers.size === 1) {
    mapLookPointerId = event.pointerId;
  } else {
    mapLookPointerId = null;
    lastMapTap = null;
    mapCameraPointers.forEach((point) => { point.tapEligible = false; });
    if (mapCameraPointers.size === 2) {
      pinchStartDistance = mapPinchDistance();
      pinchStartZoom = mapZoomLevel;
      pinchZoomChanged = false;
    }
  }
}

function moveMapCameraPointer(event) {
  const previous = mapCameraPointers.get(event.pointerId);
  if (!previous) return;
  const deltaX = event.clientX - previous.x;
  previous.x = event.clientX;
  previous.y = event.clientY;
  if (mapCameraPointers.size >= 2 && pinchStartDistance > 0) {
    const zoomChanged = setMapZoom(pinchStartZoom * mapPinchDistance() / pinchStartDistance, false);
    pinchZoomChanged = pinchZoomChanged || zoomChanged;
  } else if (mapLookPointerId === event.pointerId) {
    if (!previous.dragging && Math.hypot(previous.x - previous.startX, previous.y - previous.startY) > 8) {
      previous.dragging = true;
      previous.tapEligible = false;
      lastMapTap = null;
      setMapCameraYaw(mapCameraYaw + (previous.x - previous.startX) * mapCameraDragSensitivity);
    } else if (previous.dragging) {
      setMapCameraYaw(mapCameraYaw + deltaX * mapCameraDragSensitivity);
    }
  }
}

function endMapCameraPointer(event) {
  const point = mapCameraPointers.get(event.pointerId);
  if (!point) return;
  mapCameraPointers.delete(event.pointerId);
  if (els.mapCanvas.hasPointerCapture(event.pointerId)) {
    els.mapCanvas.releasePointerCapture(event.pointerId);
  }
  const now = performance.now();
  if (event.type === "pointerup" && point.pointerType === "touch" && point.tapEligible
    && now - point.startTime <= 300 && mapCameraPointers.size === 0) {
    if (lastMapTap && now - lastMapTap.time <= 350
      && Math.hypot(point.x - lastMapTap.x, point.y - lastMapTap.y) <= 32) {
      recenterMapCamera();
    } else {
      lastMapTap = { x: point.x, y: point.y, time: now };
    }
  } else {
    lastMapTap = null;
  }
  if (pinchZoomChanged) saveCameraPreferences();
  pinchZoomChanged = false;
  pinchStartDistance = 0;
  mapLookPointerId = null;
  if (mapCameraPointers.size >= 2) {
    pinchStartDistance = mapPinchDistance();
    pinchStartZoom = mapZoomLevel;
  }
}

els.mapCanvas.addEventListener("pointerdown", beginMapCameraPointer);
els.mapCanvas.addEventListener("pointermove", moveMapCameraPointer);
els.mapCanvas.addEventListener("pointerup", endMapCameraPointer);
els.mapCanvas.addEventListener("pointercancel", endMapCameraPointer);
els.mapCanvas.addEventListener("lostpointercapture", endMapCameraPointer);
els.mapCanvas.addEventListener("wheel", (event) => {
  if (!state.exploring || state.gameOver) return;
  event.preventDefault();
  setMapZoom(mapZoomLevel * Math.exp(-event.deltaY * 0.001));
}, { passive: false });

els.joystick.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  if (!state.exploring || state.gameOver || state.transitionActive || state.introActive || joystickPointer !== null) return;
  joystickPointer = event.pointerId;
  els.joystick.setPointerCapture(event.pointerId);
  updateJoystick(event, els.joystick, els.joystickThumb, mapInput);
});
els.joystick.addEventListener("pointermove", (event) => {
  if (event.pointerId === joystickPointer) {
    updateJoystick(event, els.joystick, els.joystickThumb, mapInput);
  }
});
function resetMapJoystick() {
  const pointer = joystickPointer;
  joystickPointer = null;
  if (pointer !== null && els.joystick.hasPointerCapture(pointer)) els.joystick.releasePointerCapture(pointer);
  mapInput.x = 0;
  mapInput.y = 0;
  els.joystickThumb.style.transform = "translate(0, 0)";
}
const releaseJoystick = (event) => {
  if (event.pointerId === joystickPointer) resetMapJoystick();
};
els.joystick.addEventListener("pointerup", releaseJoystick);
els.joystick.addEventListener("pointercancel", releaseJoystick);
els.joystick.addEventListener("lostpointercapture", releaseJoystick);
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
function resetFightJoystick() {
  const pointer = fightJoystickPointer;
  fightJoystickPointer = null;
  if (pointer !== null && els.fightJoystick.hasPointerCapture(pointer)) els.fightJoystick.releasePointerCapture(pointer);
  fightInput.x = 0;
  fightInput.y = 0;
  els.fightJoystickThumb.style.transform = "translate(0, 0)";
}
const releaseFightJoystick = (event) => {
  if (event.pointerId === fightJoystickPointer) resetFightJoystick();
};
els.fightJoystick.addEventListener("pointerup", releaseFightJoystick);
els.fightJoystick.addEventListener("pointercancel", releaseFightJoystick);
els.fightJoystick.addEventListener("lostpointercapture", releaseFightJoystick);
window.addEventListener("keydown", (event) => {
  if (document.querySelector(".modal.open") || document.querySelector("#audioControls").contains(event.target)) return;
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
window.addEventListener("blur", () => {
  pressedKeys.clear();
  resetMapJoystick();
  resetMapCameraPointers();
});
window.addEventListener("resize", () => {
  if (joystickPointer !== null && !els.joystick.hasPointerCapture(joystickPointer)) resetMapJoystick();
  if (fightJoystickPointer !== null && !els.fightJoystick.hasPointerCapture(fightJoystickPointer)) resetFightJoystick();
  if (state.exploring) {
    snapMapCamera();
    resizeMapCanvas();
    drawMap();
  } else {
    const previousPlayerPoint = lastBattlePlayerPoint;
    els.gameShell.classList.add("resizing");
    positionBattleActors();
    if (previousPlayerPoint && lastBattlePlayerPoint) {
      resizeArenaPositions(
        lastBattlePlayerPoint.x - previousPlayerPoint.x,
        lastBattlePlayerPoint.y - previousPlayerPoint.y,
      );
    }
    applyCombatZoom();
    els.gameShell.classList.remove("resizing");
  }
});
gameSetInterval(cooldownTick, 1000);
const profileLoaded = loadProfile();
if (profileLoaded) {
  state.character = profile.selected;
  state.characterName = characterById.get(profile.selected).name;
  updateProfileUI();
} else {
  document.querySelector("#newGameButton").disabled = true;
  document.querySelector("#menuCollectionButton").disabled = true;
}
state.enemyLevel = state.floor;
state.enemyMaxHp = enemyHealthForCurrentStop();
state.enemyHp = state.enemyMaxHp;
updateUI();
els.player.dataset.character = state.character;
setExploring(false);
setControlsDisabled(true);
requestAnimationFrame(updateMapMovement);

startCinematic();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("Could not register the offline service worker.", error);
    });
  });
}
