# Animal Crush — Game Design Document

**Version:** 5.14<br>
**Status:** As-built design reference  
**Last reviewed:** 2026-12-12

This document describes the implemented game in this workspace. It is the source of truth for campaign flow, combat, presentation, and current build boundaries.

## 1. High concept

**Animal Crush** is a landscape-first mobile action game with portrait support. Enter a player name, choose an animal hero, travel through seven worlds, and defeat 35 bosses. Combat combines direct attacks, Whirlwind, Lightning, and movement. XP earned from victories unlocks one of three upgrades at a time; coins unlock cosmetic heroes.

The campaign is a single continuous run with seven sequential worlds:

1. **Devil's Playground:** Robot, Mad Scientist, Deadly Cobra, Scorpion, and King Devil.
2. **Aqua Land:** Clown King, Giant Squid, Great White Shark, Kraken, and Mosasaurus.
3. **Wildwood:** Giant Owl, Deer King, Alpha Wolf, Woodland Guardian, and Forest Titan.
4. **Arctic Realm:** Emperor Penguin, Giant Seal, Snow Fox Spirit, Yeti, and Ice Dragon.
5. **Desert Kingdom:** Giant Camel, Rattlesnake, Sand Scorpion, Pharaoh Guardian, and Sand Wyrm.
6. **Jungle World:** Monkey King, Ancient Crocodile, Shadow Panther, Gorilla Titan, and Ancient Sloth King.
7. **Sky Kingdom:** Aetherwing, Tempest Horn, Zephyr Serpent, Solar Phoenix, and Titan of the Storm.

Defeating King Devil unlocks Aqua Land, where the player chooses an Aqua Champion before exploring. Each subsequent world unlocks on its predecessor's final-boss victory. Ancient Sloth King unlocks Sky Kingdom; defeating Titan of the Storm completes the campaign.

## 2. World progression and game flow

| World | Encounter | Region / objective |
|---|---|---|
| Devil's Playground | Robot Guardian | First gate |
| Devil's Playground | Mad Scientist | Second gate |
| Devil's Playground | Deadly Cobra | Third gate |
| Devil's Playground | Scorpion | Fourth gate |
| Devil's Playground | King Devil | Rift finale |
| Aqua Land | Clown King | Coral Kingdom |
| Aqua Land | Giant Squid | Ink Depths |
| Aqua Land | Great White Shark | Shark Waters |
| Aqua Land | Kraken | Kraken Temple |
| Aqua Land | Mosasaurus | Abyss Trench finale |
| Wildwood | Giant Owl | Owl Woods |
| Wildwood | Deer King | Deer Grove |
| Wildwood | Alpha Wolf | Wolf Territory |
| Wildwood | Woodland Guardian | Ancient Thicket |
| Wildwood | Forest Titan | Titan Glade finale |
| Arctic Realm | Emperor Penguin | Penguin Coast |
| Arctic Realm | Giant Seal | Seal Bay |
| Arctic Realm | Snow Fox Spirit | Fox Pass |
| Arctic Realm | Yeti | Frozen Stronghold |
| Arctic Realm | Ice Dragon | Glacier Peak finale |
| Desert Kingdom | Giant Camel | Camel Crossing |
| Desert Kingdom | Rattlesnake | Serpent Dunes |
| Desert Kingdom | Sand Scorpion | Scorpion Pit |
| Desert Kingdom | Pharaoh Guardian | Pharaoh Temple |
| Desert Kingdom | Sand Wyrm | Great Desert finale |
| Jungle World | Monkey King | Monkey Canopy |
| Jungle World | Ancient Crocodile | Crocodile River |
| Jungle World | Shadow Panther | Shadow Jungle |
| Jungle World | Gorilla Titan | Gorilla Valley |
| Jungle World | Ancient Sloth King | Lost Temple finale |
| Sky Kingdom | Aetherwing | Cloud Meadows |
| Sky Kingdom | Tempest Horn | Storm Highlands |
| Sky Kingdom | Zephyr Serpent | Celestial Reefs |
| Sky Kingdom | Solar Phoenix | Sunspire Sanctuary |
| Sky Kingdom | Titan of the Storm | Crown of Heaven finale |

Each world has four gates followed by a final portal. Reaching the active objective near the centre of the trail automatically begins its fight; there is no interaction button. After a non-final victory, the player returns to the trail near the cleared gate and continues forward. Cleared gates and the active objective are visible; later objectives stay hidden until active. The final portal becomes prominent when it is active.

The worlds share the same route scale and objective spacing, with world-specific winding bends and themed landmarks separating objectives. Their gates are visual encounter markers, not collision barriers. Decorations are visual-only and do not obstruct movement. Trees, rocks, and crates in Devil's Playground remain solid; burning trees cause defeat on contact.

Atmosphere uses a small number of translucent, organically contoured layers. Atmospheric layers sit behind objectives and hazards; landmarks remain decorative and are depth-sorted with the scenery. No additional particle simulation is used. Selected arena backgrounds use similarly soft ambient gradients without changing combat warnings.

Exploration scenery in all seven worlds uses fixed world positions and the same camera projection as the trail. Large landmarks are placed away from the route, with world-specific terrain, settlements, monuments and remnants of older infrastructure between the trail and the distant scenery. Their shaded faces change with bounded camera rotation rather than panning independently. Each world has a single persistent principal landmark that can be viewed from every region by looking toward it; it need not remain in the centered view on narrow screens. Smaller features use irregular world positions instead of repeating beside each objective. Scenery meshes are prebuilt and off-screen groups are culled before their faces are drawn. Some existing decorations remain stylized 2D artwork. Sky gradients, light, haze, and weather remain atmospheric overlays. Aqua Land's fish move within the world and stop moving when reduced motion is enabled. Background scenery, including old roads and bridges, is decorative: it introduces no alternate routes, collisions or additional particle systems.

The exploration route meets a low-poly terrain surface rather than sitting over a single flat plane. Slopes, ridges and depressions are fixed in world space, with the existing trail retained at its original height and positions. Devil's Playground has a crater and lava channel; Aqua Land has stepped underwater shelves; Wildwood has rolling valleys; Arctic Realm has glacial ridges; Desert Kingdom has dunes and a canyon; Jungle World has raised terrain and a river; and Sky Kingdom's cloud route crosses floating landforms. These landforms are visual only and do not alter movement, encounters, hazards or progression.

### Devil's Playground

Devil's Playground is a burning forest trail. Its Canvas scene retains the warm horizon, existing objective beacons, and four themed gates. Subtle regional palette shifts and airborne embers distinguish the route without changing the burning-forest setting. Visual-only remains tell each boss's story: robot scraps and a signal post, a broken cage and experiment equipment, a fallen banner and snake shrine, scorpion spikes and bones, and rune stones near the rift. The four gates use larger mechanical, laboratory, cobra-hood and scorpion-claw details.

A persistent, lava-streaked volcano anchors the distant horizon across regions. A lava basin, shaded volcanic slopes, ruined towers and charred trees extend the burning landscape beyond the trail. A burnt settlement, mining hoist, broken bridge, horned monuments and old road suggest a once-inhabited land damaged by the volcano.

Workers once lived near the mines and processed lava in furnaces and vats. Burnt quarters, damaged outlying homes and broken roads link the industrial sites to the volcano and ruined fortifications.

The final King Devil rift is larger than a regular gate, glows with hellfire, and gains ancient rune details. A warning appears as the player approaches the active final rift.

### Aqua Land

Aqua Land is a separate Canvas-rendered underwater campaign. The regional palette descends from bright turquoise reef water to near-black abyssal blue:

- **Coral Kingdom:** bright reef colours, coral clusters, seaweed, shells, and anemones.
- **Ink Depths:** darker purple water, tentacle ruins, anchors, and treasure.
- **Shark Waters:** open dark water, shipwrecks, skeletons, and broken submarine parts.
- **Kraken Temple:** deep blue water, coral-covered statues, ancient ruins, and giant shells.
- **Abyss Trench:** the darkest palette, bones, and abyssal ruins.

Soft water-light rays, a distant submerged temple, a broad ocean shelf, coloured reefs and shipwrecks, underwater haze, a small number of fish silhouettes, and a few lightweight bubbles add underwater atmosphere. A coral-coloured settlement, wreck, causeway, bridge and weathered monuments suggest the remains of an underwater civilization. The temple remains in the same world location across regions. The scene uses the existing Canvas map renderer and bounded visual effects rather than a particle simulation.

Reef dwellers built districts and harbor facilities connected to the temple by stone roads. Roofless homes and a damaged harbor suggest an older civilization whose structures have fallen into ruin beneath the water.

The Aqua gates have distinct region silhouettes and accents: a coral arch and crown for the Clown King, a purple tentacle arch for the Giant Squid, a shark-jaw entrance for the Great White Shark, and a rune-lit stone gate wrapped in tentacles for the Kraken. The final Mosasaurus portal uses blue-black energy and marine runes.

### Wildwood

Wildwood is an enchanted forest of great trees, a broad woodland valley, receding shaded canopies and distant ruins, woodland mist, glowing mushrooms, roots, stone ruins and circles, green light, and fireflies. A woodland settlement, watermill, old bridge, monuments and ruined colonnade give the forest a history beyond the trail. A great tree remains a recognizable landmark across regions. Its four gates use owl wings and lanterns, antlers and runes, wolf heads and claw marks, and living roots. The Forest Titan rift is a large rune-lit stone portal.

Druid communities left woodland homes, camps and a stone circle along old forest roads; damaged outlying homes suggest the forest has reclaimed parts of their settlements.

### Arctic Realm

Arctic Realm uses a broad ice field, frozen water, shaded glaciers and caves, a distant frozen castle, statues, ruins, drifting snow, soft snow clouds, frost haze, and northern lights. A snowbound settlement, stranded ship, ice bridge and weathered monuments hint at former travellers and inhabitants. The castle stays fixed across regions. The four gates use ice crystals, frozen waves, spirit markings, and fortress banners. Ice Dragon's rift is a large blue-white portal framed by ice.

Shelters, sleds, outposts and scattered settlements evoke travellers who crossed the ice; damaged homes and a frozen ship mark places they left behind.

### Desert Kingdom

Desert Kingdom uses a broad sand sea, layered sunlit dunes, a prominent distant pyramid and outlying ruins, palms, statues, drifting sand, and soft dust haze. An outlying settlement, aqueduct, old road, bridge and ruined monuments suggest a civilization that once connected these places. The pyramid stays fixed across regions. Its gates use oasis details, snake forms, scorpion claws, and a golden temple arch. The Sand Wyrm rift is a large swirling desert portal.

Caravan shelters, a well and an oasis district stand along the old roads, while roofless homes and fortifications suggest settlements overtaken by the desert.

### Jungle World

Jungle World is an ancient, overgrown civilization rendered with a river valley, layered canopy, a persistent distant stepped temple, shaded waterfalls, humid mist, enormous trees, hanging vines and fruit, dense foliage, mossy ruins, stone guardians, golden relics, and warm shafts of mysterious light. A raised woodland settlement, bridge, old road, worksite and carved monuments connect that civilization to the surrounding forest. Its five regional palettes move from a bright green canopy through a river, a shadowed jungle, and ruined valleys into the gold-lit Lost Temple. Decorative scenery is visual-only and does not change movement or collision.

Raised villages and old roads connect communities to a stepped ceremonial site and the distant temple. Broken buildings and lost-city fragments suggest the jungle has grown back around them.

The four gates have distinct motifs: a vine-wrapped Monkey King arch with fruit and lanterns; Crocodile River's stone jaws and waterline; Shadow Jungle's cat statues and glowing eyes; and Gorilla Valley's stone fists and carved runes. The Ancient Sloth King rift is a giant ruined temple with monumental columns, golden energy, and ancient markings.

Arena themes are distinct for each fight: the Monkey King faces the player among canopy bridges and tropical light; the Ancient Crocodile fights beside a wet, mossy river; the Shadow Panther hunts in near-darkness with glowing eyes in the foliage; the Gorilla Titan stands among massive stone ruins; and the Ancient Sloth King guards a dramatic lost temple framed by giant statues and golden energy.

### Sky Kingdom

Above the clouds, a winding cloud bridge passes broad cloud banks, shaded floating islands, a persistent distant sky temple, ruins, cloud gardens, rainbow waterfalls, distant airships, sunlight, storm clouds and lightning towers. Floating homes, a dockside hoist, a bridge and monumental ruins suggest a wider network of inhabited islands. Five regional palettes progress from bright meadows through stormy highlands, celestial reefs and a golden sanctuary to the storm-dark Crown of Heaven. Scenery is decorative and existing movement and encounter triggers are unchanged.

Island communities built homes, docking platforms and sky bridges for travel between settlements. A docked vessel and damaged outlying districts suggest a once-busier network beyond the player's route.

Aetherwing's gate has wings and cloud pillars; Tempest Horn's has great horns and lightning crystals; Zephyr Serpent's has curling sky-serpent forms and runes; Solar Phoenix's has golden flames and celestial light. The Titan rift is Sky Kingdom's largest portal, a huge vortex framed by floating ruins and lightning.

Each arena has its own presentation: clouds for Aetherwing, a stormy peak for Tempest Horn, floating ruins for Zephyr Serpent, sunlight and temple columns for Solar Phoenix, and a vast lightning vortex for Titan of the Storm.

## 3. Player characters

The main menu opens a new game or the permanent **CHARACTER COLLECTION**. Starting a game asks for a player name (up to 24 characters) and a character; the saved name and selection are restored on later visits. The name appears in the header and combat HUD alongside the hero's name.

The collection is also accessible during exploration and from victory screens. Cards show the hero's portrait, description, price, and **OWNED**, **LOCKED**, or **SELECTED** state. Affordable locked heroes are highlighted. Purchasing deducts coins and adds ownership; selecting an owned hero equips it. Any owned hero can be selected in any world. The starting choice may also purchase an affordable hero from an unlocked world.

### Aura collection

The collection has **CHARACTERS** and **AURAS** tabs. Each aura card previews its effect on the selected character and identifies its unlocking boss. Selecting an unlocked aura equips it; **NONE** removes the effect. The equipped aura appears in character previews, on the exploration map, and in combat. Auras are cosmetic only and do not affect statistics, hitboxes, controls, combat, or progression.

Each aura has a recognizable world-themed silhouette: Inferno has flames, embers, fire glow, and stylized heat shimmer; Ocean has waves, bubbles, and water shimmer; Nature has leaves, fireflies, and green magic; Frost has ice crystals, snowflakes, and mist; Desert has sand streams, dust, and heat shimmer; Jungle has vines, ancient glyphs, and green-gold sparks; and Storm has a large storm cloud, lightning arcs, and electrical sparks. The effects use lightweight SVG layers in combat and previews and cached SVG sprites on the map. Reduced-motion preferences keep the effects visible but stop their animation.

| Final portal boss | Aura |
|---|---|
| King Devil | Inferno Aura |
| Mosasaurus | Ocean Aura |
| Forest Titan | Nature Aura |
| Ice Dragon | Frost Aura |
| Sand Wyrm | Desert Aura |
| Ancient Sloth King | Jungle Aura |
| Titan of the Storm | Storm Aura |

The victory screen announces a newly unlocked aura after the reward is saved. Repeated victories do not grant duplicates or repeat the unlock message. Aura unlocks and the equipped aura persist with the profile; **PLAY AGAIN** retains them, while confirmed **NEW GAME** and **RESET GAME** clear them. For older profiles, the first six auras are restored from their corresponding recorded next-world unlocks. Older profiles do not record Titan's defeat, so Storm Aura requires a new victory over Titan.

### Devil's Playground roster

| Character | Cost | Description |
|---|---:|---|
| Gecko | Free | A lively little adventurer. |
| Giraffe | 100 | A graceful guardian with a big heart. |
| Wolf | 150 | A loyal and watchful companion. |
| Bear | 200 | A sturdy friend with a gentle spirit. |
| Tiger | 250 | A confident champion with bold stripes. |

### Aqua Land roster

The Aqua roster becomes purchasable permanently after King Devil's defeat. On the first such victory, Clown Fish joins the collection as a one-time free gift, so an Aqua Champion is always available when the world transition finishes. Its normal listed price is 300 coins.

| Champion | Cost | Description |
|---|---:|---|
| Clown Fish | 300 | Small but fearless. |
| Sea Turtle | 350 | Ancient guardian of the reef. |
| Dolphin | 400 | Hero of the waves. |
| Octopus | 450 | Master of the deep. |
| Shark Pup | 500 | Future king of the ocean. |

### Wildwood, Arctic Realm, and Desert Kingdom rosters

Each roster becomes permanently purchasable after the previous world's final boss is defeated. Existing Wildwood milestones remain valid. There is no mandatory selection when entering these worlds.

| World / theme | Character | Cost | Description |
|---|---|---:|---|
| Wildwood / Enchanted Forest | Owl | 550 | A wise watcher of moonlit woods. |
| Wildwood / Enchanted Forest | Deer | 600 | A gentle spirit with a brave heart. |
| Wildwood / Enchanted Forest | Raccoon | 650 | A clever explorer with curious paws. |
| Wildwood / Enchanted Forest | Beaver | 700 | A cheerful builder of forest dreams. |
| Wildwood / Enchanted Forest | Hedgehog | 750 | A little hero with a prickly coat. |
| Arctic Realm / Frozen Arctic Kingdom | Penguin | 800 | A cheerful traveler on icy shores. |
| Arctic Realm / Frozen Arctic Kingdom | Seal | 850 | A playful friend of the frozen sea. |
| Arctic Realm / Frozen Arctic Kingdom | Snow Fox | 900 | A nimble wanderer in fresh snow. |
| Arctic Realm / Frozen Arctic Kingdom | Polar Bear | 950 | A steadfast guardian of the ice. |
| Arctic Realm / Frozen Arctic Kingdom | Reindeer | 1000 | A warm-hearted guide through winter. |
| Desert Kingdom / Ancient Desert Empire | Camel | 1050 | A patient traveler of endless dunes. |
| Desert Kingdom / Ancient Desert Empire | Horned Lizard | 1100 | A spiky little desert defender. |
| Desert Kingdom / Ancient Desert Empire | Fennec Fox | 1150 | A bright-eyed listener of the sands. |
| Desert Kingdom / Ancient Desert Empire | Desert Scorpion | 1200 | A brave sentinel of ancient ruins. |
| Desert Kingdom / Ancient Desert Empire | Rattlesnake | 1250 | A spirited guardian of desert trails. |

### Jungle World roster

The Jungle World collection becomes permanently purchasable after Desert Kingdom's final boss unlocks the world.

| Character | Cost | Description |
|---|---:|---|
| Monkey | 1300 | A nimble explorer of the high canopy. |
| Parrot | 1350 | A bright-feathered friend of the ruins. |
| Crocodile | 1400 | A patient guardian of ancient waters. |
| Panther | 1450 | A quiet traveler of the shadow jungle. |
| Gorilla | 1500 | A mighty protector of the valley. |

### Sky Kingdom roster

The Sky Kingdom collection becomes permanently purchasable after Ancient Sloth King is defeated. These characters remain cosmetic-only.

| Character | Cost | Description |
|---|---:|---|
| Hawk | 1600 | A keen-eyed cloud explorer. |
| Falcon | 1650 | A swift friend of the open sky. |
| Mountain Goat | 1700 | A sure-footed mountain climber. |
| Phoenix Chick | 1750 | A little spark of celestial sunshine. |
| Flying Squirrel | 1800 | A playful glider among the clouds. |

Character choice changes the hero's name and appearance. Illustrated selection cards and combat artwork use the same animal designs, while the map uses matching Canvas artwork with character-specific idle movement. Gecko is lively, Giraffe graceful, Tiger confident, Wolf alert, and Bear sturdy. Combat art breathes, blinks and moves its head, tail and ears as appropriate; Gecko tilts its head and Giraffe sways its neck. Strike is a fast direct lunge and slash with bright trails, sparks and a brief enemy recoil; critical hits add a larger gold burst. Whirlwind spins every playable hero through a wind-charged circular attack with dust and shockwaves. Lightning builds energy around the hero before branching storm bolts hit the ground at the target. Tiger has a wide Strike swipe, Wolf leans into attacks, and Bear has a heavy Strike with a decorative ground ripple.

The Aqua Champion cards feature large underwater portraits and flavour text. Clown Fish moves its fins and tail, Dolphin swims with its tail, Sea Turtle breathes and moves its flippers, Octopus moves its tentacles and eyes, and Shark Pup has a confident silhouette and moving tail. Their arena and map artwork has matching idle movement; each uses a creature-appropriate cosmetic strike. Wildwood, Arctic, Desert, and Jungle heroes each have species-specific body, head, limb, and tail silhouettes in their shared selection, arena, and map artwork: for example, Penguin has flippers and a broad body, Seal has a streamlined body, Camel has a long neck and humps, and Crocodile has a long snout and tail. These cosmetic shapes do not change collision or controls. Lightning damage and combat timing remain immediate and unchanged. All characters share the same gameplay statistics and abilities, with no damage, health, XP or speed bonuses.

## 4. Exploration and controls

The player moves along each winding trail and automatically enters the current encounter on reaching its gate or portal. Forward movement follows the route; while moving forward without meaningful sideways input, the player gently drifts toward its centre. The drift is suspended when it could cross a solid obstacle or burning tree, and deliberate sideways steering remains under player control. Contrasting trail edges help show the route, while the camera follows smoothly and snaps to the player when exploration resumes or the view resizes. Movement uses the touch joystick or WASD/arrow keys. The exploration joystick has a small dead zone and finer control near its centre; full deflection retains full speed. Moving diagonally into a rock or crate allows sliding along it when space is clear.

The exploration camera supports zoom from 0.7× to 1.4×, using the mouse wheel, two-finger pinch, or the on-screen **-** and **+** controls. Dragging the world view rotates the camera horizontally around the player by up to 45° in either direction; it does not change movement, world coordinates, or encounter triggers. Every world projects its distant scenery through this camera. With the world view focused, **Q** and **E** also rotate the view; **Home** recenters it. The on-screen **RECENTER** button or a double-tap on the world view immediately restores the normal follow angle and retains the selected zoom. Pinch zoom is separate from looking, and map controls respect mobile safe areas.

In Devil's Playground, ground rings mark solid obstacles: warm rings show the burning-tree contact zone and pale rings mark rocks and crates. A trail hint explains that burning trees cause defeat while path-side ground fire is visual only. Tree contact still causes an immediate burn defeat, and sliding cannot push the player into a tree.

In combat, the touch joystick or keyboard moves the player around the arena. Strike and Lightning do not require the player to approach the enemy. Whirlwind hits enemies inside a broad circular radius centered on the player; moving nearer improves its reliability. The **EXIT** button leaves an active fight and returns the player to the same encounter with current HP, enemy HP, XP, upgrades, and cooldowns preserved.

Combat zoom has three presets in **SETTINGS**: **Near**, **Normal**, and **Far**. They scale the arena scene and warning effects together while leaving the HUD and controls readable. Near zoom is clamped for the viewport; combat has no free panning. Actor positions, movement, collision checks, and encounter logic remain in unscaled arena coordinates, and boss telegraphs remain visible at every preset.

## 5. Combat rules

### Starting statistics

| Statistic | Starting value |
|---|---:|
| Player level | 1 |
| Health | 100 / 100 |
| Strike attack | 18 |
| Defense | 4 |
| Critical chance | 12% |
| Combat XP | 0 / 100 |
| Whirlwind cooldown | 0 seconds |
| Lightning cooldown | 0 seconds |

### Player actions

- **Strike:** attack plus a random 0–6 damage. A critical hit has the current critical chance and deals 1.75× rolled damage, rounded to the nearest integer.
- **Whirlwind:** a fast spin that hits every enemy within 72% of the arena diagonal from the player, plus half the target's largest dimension. Each target receives one Strike-equivalent damage roll, including the normal critical chance and multiplier. Cooldown is six seconds. The current encounter has one boss target; a Whirlwind outside range deals no damage but still uses the turn and cooldown.
- **Lightning:** deals `24 + 3 × player level` damage and heals up to 12 HP, capped at maximum health. Cooldown is four seconds.

Strike uses a quick lunge, arm swing, sharp slash sound, bright trails, sparks, a short enemy recoil, and a bright impact flash. Critical hits are deliberately stronger than normal hits: they use more sparks, a larger gold burst, a stronger enemy reaction, and a heavier arena shake. Whirlwind is the most visually expressive regular attack, with a rapid full-character spin, layered wind sound, teal streaks, dust, expanding circular shockwaves, and a strong arena pulse; its six-second cooldown is unchanged. Lightning retains its damage, healing, and four-second cooldown while adding a visible charge ring, larger branching storm bolts, a ground strike, a blue storm flash, and a delayed thunder sound. Attack visuals are layered beneath boss warning markers and danger zones so they remain readable. The buttons remain in the existing mobile control row; reduced-motion preferences keep the effects visible while stopping their animation.

Only one player action can be resolving at a time. Enemy special attacks show a warning or wind-up while the player can still move to dodge; attack controls remain locked during the response.

### Enemy damage, XP, and health

The standard enemy damage formula is:

`max(4, ceil(6 + 1.5 × enemy level − player defense))`

Mosasaurus's phase-two Tail Sweep uses 1.5× standard damage.

Enemy level is `floor + player level − 1`. Victories award `38 + 12 × enemy level` XP. For non-final encounters, maximum health is `58 + 22 × floor`. Each world's final boss instead uses `180 + 10 × enemy level`.

At player level 1, the Devil's Playground boss health values are 80, 102, 124, 146, and 230. Aqua Land gate bosses start at 190, 212, 234, and 256; the final Mosasaurus starts at 280.

### Movement and attacks

Marked areas and charge lanes check the player's position at impact. Combat arenas do not currently contain cover objects or cover collision.

## 6. Boss roster, attacks, and presentation

Every boss encounter begins with a **WARNING** introduction that fades in, holds briefly, and fades out. Landscape introductions pair the title and subtitle with boss artwork; portrait uses the centered presentation. Player movement and combat actions are locked during the sequence; the exit control remains available. Boss-specific accent colours and subtitle copy are defined in the game.

| Boss | Introduction subtitle | Distinct behaviour |
|---|---|---|
| Robot Guardian | — | Standard attacks; may use a telegraphed missile barrage. |
| Mad Scientist | Master of Toxic Experiments | Throws poison bottles; enters Phase 2 below half health and increases bottle frequency. |
| Deadly Cobra | Guardian of Devil's Playground | Rushes toward the player and bites before returning to its starting position. |
| Scorpion | The Desert Executioner | Standard telegraphed attacks. |
| King Devil | Ruler of Devil's Playground · World 1 Final Boss | Standard telegraphed attacks; Devil's Playground finale. |
| Clown King | Ruler of the Coral Realm | Bubble Burst marks several circles; bubbles detonate after a warning and remain hazardous briefly. |
| Giant Squid | Terror of the Depths | Ink Cloud marks a target area, then darkens the arena and hits players still inside at impact. Below half health, the Tentacle Strike phase alternates three marked strikes with Ink Cloud. |
| Great White Shark | Hunter of the Open Sea | Shark Charge sweeps across a marked horizontal lane. Below half health, Feeding Frenzy alternates two separately marked, rapid charges with the original Shark Charge. |
| Kraken | Ancient Lord of Tentacles | Tentacle Slam marks two impact circles before striking. |
| Mosasaurus | King of the Abyss | Abyssal Charge; below half health, enters Phase II and can use a stronger Tidal Tail Sweep. |
| Giant Owl | Watcher of the Woods | Feather Storm marks three impact areas. |
| Deer King | Lord of the Grove | Nature Charge marks a lane. |
| Alpha Wolf | Pack Leader | Predator Rush marks a lane. |
| Woodland Guardian | Guardian of Roots | Root Slam marks two impact areas. |
| Forest Titan | Ancient Heart of Wildwood | Titan Slam; below half health, alternates with Forest Fury, which marks three areas. |
| Emperor Penguin | Ruler of the Frozen Coast | Ice Slide marks a lane. |
| Giant Seal | Master of the Bay | Snow Wave marks a lane. |
| Snow Fox Spirit | Guardian of Winter | Spirit Dash marks two areas. |
| Yeti | Terror of the Frozen Wilds | Glacier Smash marks one impact area. Below half health, Frost Rage changes presentation only. |
| Ice Dragon | Ancient Frostlord | Alternates lane-marking Frost Breath with three-zone Icefall. Below half health, Frost Storm marks three areas between those attacks. |
| Giant Camel | Beast of the Dunes | Alternates two-zone Sand Spit with a lane-marking Stampede. |
| Rattlesnake | Venom of the Sands | Rattle Warning precedes Poison Strike or Venom Pool. The pool persists for three seconds and deals 4 HP per second inside it; only one pool remains at a time. |
| Sand Scorpion | Executioner of the Desert | Alternates a burrowing strike with a three-zone Stinger Barrage. |
| Pharaoh Guardian | Keeper of the Lost Empire | Curse Blast marks an impact area. |
| Sand Wyrm | Ancient Ruler of the Dunes | Burrow Strike; below half health, alternates with the lane-marking Sandstorm Fury. |
| Monkey King | Ruler of the Canopy | Banana Barrage marks multiple impact zones; falling bananas strike after the warning. |
| Ancient Crocodile | Terror of the River | River Charge rapidly sweeps a marked lane. |
| Shadow Panther | Hunter of the Darkness | Shadow Dash is a fast, teleport-like strike across a marked lane. |
| Gorilla Titan | King of the Valley | Ground Smash creates multiple marked shockwave zones. |
| Ancient Sloth King | The Sleeping Guardian | Earth Shaker/Titan Slam is a massive delayed impact. Below half health, Jungle Fury begins: the guardian accelerates and attacks more aggressively with faster windups and repeated multi-zone strikes. |
| Aetherwing | Guardian of the Clouds | Thunder Dive marks a lane. |
| Tempest Horn | Breaker of Mountains | Storm Charge marks a wide lane. |
| Zephyr Serpent | Ruler of the Endless Sky | Hurricane Strike marks three areas. |
| Solar Phoenix | The Eternal Flame | Solar Flare marks two areas. |
| Titan of the Storm | King of the Sky Kingdom | Storm Smash marks one large area. Below half health, **THE STORM AWAKENS** alternates three-zone Skyfall Tempest with Storm Smash. |

Jungle boss silhouettes reinforce their roles: Monkey King wears a jungle crown and tribal decorations and has a large tail; Ancient Crocodile has huge jaws, ancient scales, and river moss; Shadow Panther is dark and stealthy with glowing eyes; Gorilla Titan is a huge muscular figure in stone armor; Ancient Sloth King is an enormous vine-covered sloth in mossy rune armor with glowing eyes.

The Scientist's poison bottle deals its normal hit and leaves a positional cloud. The cloud lasts four seconds in Phase 1 or six seconds in Phase 2 and deals 5 HP per second while the player's centre is inside it.

King Devil's enlarged inline SVG has a broad wingspan, larger crown and shoulder armour, glowing eyes, moving wings and an idle float. Hellfire surrounds him in a darkened arena, and a distinct introduction announces the Devil's Playground finale. These effects do not change his combat hitbox. Mosasaurus keeps its established size but has an armored, spined silhouette, a massive toothed jaw, glowing eye, and ancient marine runes. Its abyssal introduction and arena feature deep-water light and currents; in Phase II its runes and spines blaze and its glow intensifies. Its breathing body and moving tail remain decorative. Aqua bosses and later bosses have distinct SVG artwork and idle animations. Later bosses also have themed arena colours, warnings, attack effects, introductions, and victory messages; the final bosses of Wildwood, Arctic Realm, Desert Kingdom, Jungle World, and Sky Kingdom use enlarged artwork and a Phase II alert. The Sloth King is visibly the largest Jungle boss and slow in Phase 1; below half health its Jungle Fury alert, faster animation, shorter windup, and multi-zone attacks signal the sudden escalation. Marked attacks use the standard enemy damage formula, and their marks are removed on exit, defeat, or transition. Existing world arenas retain their established motifs.

Giant Squid's enlarged glowing eye, moving tentacles, and ink aura intensify in its Tentacle Strike phase. Great White Shark has scars, an aggressive brow, and a moving wake that quickens in Feeding Frenzy. Ice Dragon's broad wings and ice crystals brighten and grow during Frost Storm. Giant Camel wears ancient armor and a jeweled treasure saddle; Rattlesnake has a flared hood, venom-lit fangs, and a rattling tail; Sand Scorpion has enlarged claws, a glowing stinger, and a visible burrow. Their themed arena layers and illustrated introductions reinforce these identities in both orientations. These artwork and atmosphere effects do not change their combat geometry or timing.

Yeti is a broad-shouldered, white-furred arctic monster with huge clawed hands, ice armor, crystal growths, glowing blue eyes, drifting snow, and icy breath. The Frozen Stronghold arena has blue-white lighting, icy ground, and a snowstorm. Below 50% health, **FROST RAGE** intensifies the storm, eyes, breath, and crystals without changing Glacier Smash or any combat mechanics. The illustrated warning appears in both orientations; the enlarged artwork does not alter the combat hitbox. The playable Polar Bear remains a separate character.

Sky Kingdom's guardians include a lightning-winged eagle, an armored ram with storm horns, a flying serpent and a radiant phoenix. Titan of the Storm is a towering living storm with a crown, ancient armor, lightning and a rotating vortex, not an animal. When **THE STORM AWAKENS**, its arena darkens, the storm intensifies, its glow brightens and the vortex grows. The Titan's enlarged artwork does not change combat geometry.

Critical hits trigger a light screen shake, special boss attacks a medium shake, and boss defeats a heavy shake. Damage and victory also use brief arena flashes. Effect layers are CSS/canvas based and use reduced-motion overrides.

## 7. Progression and upgrades

### Coins and victories

Each boss victory awards coins in addition to XP. The following are base rewards per victory, including victories on replay; the world-completion bonuses listed below are added separately:

| Boss | Coins | Boss | Coins |
|---|---:|---|---:|
| Robot | 50 | Clown King | 125 |
| Mad Scientist | 75 | Giant Squid | 150 |
| Deadly Cobra | 100 | Great White Shark | 175 |
| Scorpion | 125 | Kraken | 200 |
| King Devil | 150 | Mosasaurus | 250 |

World completion bonuses are added to each final-boss victory reward, including on replay. Devil's Playground adds 100 coins and Aqua Land adds 300 coins, making their final-boss totals 250 and 550 coins respectively. The remaining worlds' base rewards and bonuses are:

| World | Boss rewards in encounter order | Completion bonus | World total |
|---|---|---:|---:|
| Wildwood | 350, 400, 450, 500, 600 | 600 | 2,900 |
| Arctic Realm | 550, 600, 650, 700, 750 | 800 | 4,050 |
| Desert Kingdom | 750, 850, 950, 1,050, 1,150 | 1,000 | 5,750 |
| Jungle World | 1,000, 1,100, 1,200, 1,300, 1,600 | 2,200 | 8,400 |
| Sky Kingdom | 1,200, 1,300, 1,400, 1,500, 1,800 | 2,400 | 9,600 |

The full campaign awards 32,500 coins. The 33 paid heroes cost 31,400 coins, excluding Gecko and the one-time Clown Fish gift. This keeps the complete roster earnable over one full campaign; replayed encounters continue to fund additional or earlier purchases.

The **VICTORY** screen displays XP earned and total coins earned with a `+` prefix, plus the current balance, and offers **UNLOCK CHARACTER** and **CONTINUE**. On a world-final victory, it also shows the completion bonus separately and marks it as included in the coin total. The first button opens the collection and returns to the same victory screen. After continuing, the existing upgrade choice, next encounter, world transition, or campaign-completion flow follows. Each victory and its bonus are credited together once; storage failures are displayed and the reward must be saved before continuing.

### Interworld Treasure Chamber

After every world-final boss, the player enters a themed Treasure Chamber before the next-world transition or campaign-completion screen. The chamber uses the completed world's palette and motif, including sky-blue light and gold for Sky Kingdom. The three closed chests look identical; their coin, skill-point, and Mystery rewards are shuffled among the chest positions for each visit:

| Reward option | Reward |
|---|---|
| **COINS** | 150, 200, 250, 300, 350, 400, or 450 coins by world order. |
| **SKILL POINT** | One immediate choice from the existing upgrade list. It does not add a level or change XP. In Jungle World and the final Sky chamber, it becomes a coin bonus worth twice the world's coin-cache amount. |
| **MYSTERY** | A 50% chance of twice that world's coin-cache amount, otherwise one skill-point choice. In Jungle World and the final Sky chamber, it awards two or three times the coin-cache amount. |

Before selection, all three chests are closed, visually identical, and have no reward labels. The player chooses one chest; it opens first and reveals the only reward they receive. The other two chests then open automatically in sequence, revealing the rewards missed without granting them. Outcomes, including Mystery results, are fixed when the chamber opens and cannot be rerolled. Each reveal uses a reward animation and celebratory spark effects. A skill-point choice applies one of the existing run-only upgrades; Critical Eye is omitted from this bonus choice when critical chance is already capped. Coin rewards are added to the saved profile before the player may continue; a failed save keeps the selected reward pending and exposes the existing retry flow. Skill-point upgrades follow the normal run-only save boundary and are not added to the persistent profile.

The 32,500-coin campaign total above excludes optional chamber rewards. Choosing the coin reward at all seven completions adds 2,100 coins. Jungle's former final-chamber coin outcomes remain unchanged.

### XP and upgrades

The player earns XP from combat victories. The starting level-up threshold is 100 XP and grows by a factor of 1.28, rounded to the nearest integer. When any victory except the final campaign boss reaches the threshold, one threshold is subtracted and the player selects one upgrade:

| Upgrade | Effect |
|---|---|
| **Force Edge** | Adds 6 damage to Strike; repeatable. |
| **Core Armor** | Adds 25 maximum HP, restores HP to the new maximum, and adds 2 defense; repeatable. |
| **Critical Eye** | Adds 12 percentage points of critical chance, capped at 50%. |

Only one upgrade choice is presented per victory, even if XP remains above a later threshold. Final campaign completion ends the run rather than offering an additional level-up.

After each non-final encounter, the player recovers 40% of maximum health, rounded up and capped at maximum HP. Each world transition applies the same recovery. XP, level, upgrades, and both ability cooldowns carry forward; the cooldowns continue ticking during transitions.

### World transition

After each world-final victory, the player continues and selects any pending level-up, then chooses one chest in that world's Treasure Chamber. The chosen reward is revealed, then both unchosen chests open automatically and reveal the missed rewards before the player can continue. The game displays **WORLD COMPLETE / [WORLD] CLEARED**, followed by **NEW WORLD UNLOCKED / [NEXT WORLD]**, then reveals the destination. The sequence is Devil's Playground → Aqua Land → Wildwood → Arctic Realm → Desert Kingdom → Jungle World → Sky Kingdom. Ancient Sloth King's victory unlocks the Sky roster and transitions to Sky Kingdom after its chamber; Titan's victory leads to the Sky completion screen and campaign completion.

The first King Devil victory also grants the one-time Clown Fish gift. After the Aqua reveal, **CHOOSE YOUR AQUA CHAMPION / Select your hero for Aqua Land** keeps movement and combat locked until an owned or affordable Aqua Champion is selected. Later transitions resume exploration without a mandatory character choice. Temporary combat effects are cleared at every transition.

## 8. Failure, restart, and completion

- **Combat defeat:** **TRY AGAIN** restores player and current enemy health, clears both ability cooldowns, and retries the current encounter. Level, XP, and upgrades remain.
- **Burn defeat:** **RESTART** resets the run and returns to the beginning of Devil's Playground. The saved profile, including coins, unlocks, and selected character, remains intact.
- **Campaign completion:** defeating Titan of the Storm displays **Campaign complete!**, **PLAY AGAIN**, and **NEW GAME**. **PLAY AGAIN** restarts at Devil's Playground with starting run stats while retaining the current saved coins, character unlocks, selected character, and world unlocks. **NEW GAME** opens a warning and requires confirmation; confirming resets coins, owned characters (back to Gecko), selected character, world unlocks, XP, level, skills, world progress, and Treasure Chamber rewards, then starts at Devil's Playground as Gecko. The player name is retained. Cancelling leaves the completed campaign and all saved data unchanged; if the reset cannot be saved, it stays pending for retry and does not start the new campaign.
- **Settings reset:** **RESET GAME** is available only in Settings and opens a warning and confirmation. Confirming resets saved and in-memory progress to the default Gecko profile, retains the player name and returns to the main menu. Audio preferences are stored separately and remain intact. Cancelling returns to Settings without changing progress. A failed save stays pending for retry and does not apply the reset.

## 9. User interface

The main menu offers **NEW GAME** and **CHARACTER COLLECTION**. **WATCH INTRO** and **RESET GAME** are available in Settings; reset confirmation explains which progress will be erased and that the player name is retained.

On every game launch or page reload, a roughly 11.8-second cinematic reveals the Animal Crush logo, then Devil's Playground and King Devil, Aqua Land and Mosasaurus, Wildwood and Forest Titan, Arctic Realm and Ice Dragon, Desert Kingdom and Sand Wyrm, Jungle World and Ancient Sloth King, and Sky Kingdom and Titan of the Storm. SVG boss art, animated titles, and lightweight themed atmosphere lead into the four messages **Choose Your Animal**, **Defeat The Guardians**, **Unlock New Worlds**, and **Become the Champion**, followed by a closing Animal Crush title and the main menu. The subtle **Designed by Harris & Hamish** credit remains at the bottom throughout. **TAP TO SKIP** is available immediately throughout, including from Settings; **WATCH INTRO** replays the sequence from Settings. Reduced-motion settings suppress decorative animation, and the sequence pauses while the app is backgrounded or Settings is open.

The synthesized, offline Animal Crush theme adds layers as the worlds appear and fades into the background music used in the menu and gameplay. Sound effects include a sharp Strike slash, separate critical-hit accent, layered Whirlwind wind/spin, Lightning crackle with a delayed low thunder impact, boss warnings, victories, and defeats. Every cue uses the existing sound-effects volume and mute controls. A top-right **SETTINGS** button opens a modal with independent music and sound-effects volume sliders, a mute toggle, **WATCH INTRO**, **RESET GAME**, and **CLOSE**. Music defaults to 35%, sound effects to 70%, and mute to off. Settings pauses exploration, combat, cooldowns, encounter timers, and gameplay animation; closing it resumes the previous screen. Replaying the intro from Settings keeps gameplay paused and returns to Settings afterward. During an intro the replay option is disabled and **TAP TO SKIP** remains available. Audio preferences are saved separately from the profile and apply to both music tracks and all effects. If a browser blocks automatic sound, visuals continue and **TAP FOR SOUND** starts audio after a gesture; replay can start audio with its Settings tap. Backgrounding pauses music, and platform volume and silent-mode settings also apply.

The persistent header shows the Animal Crush branding, player name, coin balance, player level, collection access during exploration, and the **EXIT** control during combat. The world HUD shows the current world, region where applicable, boss/gate progress, movement hint, and exploration joystick.

The fight HUD shows the player and hero names, enemy name, levels, health, XP, combat movement joystick, Strike, Whirlwind, and Lightning controls, separate ability cooldown indicators, and floating combat feedback. In landscape it also shows the selected hero portrait and current world and region. Menu, naming, collection, victory, boss intros, level-up, character selection, treasure chamber, reset confirmation, defeat/retry, burn defeat, and campaign completion are presented as overlays or modals. Coin balance also appears in the menu, character selection, collection, victory, treasure reward, and world-transition screens.

## 10. Art, rendering, and performance

All worlds use the existing Canvas map renderer. Player selection and combat use reusable SVG artwork; map characters use Canvas artwork. Boss art is SVG, with CSS for arena themes, idle animation, attack markers, flashes, and transitions. Decorative animation respects reduced-motion preferences and does not change player collision geometry. Decorative scenery does not participate in movement or collision; the existing Devil's Playground trees, rocks, and crates are solid. The game caps Canvas pixel ratio at 2 and limits atmospheric effects to lightweight gradients, silhouettes, and a small set of CSS elements.

The mobile layout supports both orientations and recommends landscape. On landscape phones and tablets, the world view and arena fill the space beneath a compact world and region header; combat controls and XP overlay the arena, and health bars remain visible. The landscape map uses a wider camera framing without changing world coordinates or encounter triggers. Map zoom controls remain clear of the movement joystick, and combat zoom presets do not cover the arena HUD. Character selection and the world-grouped collection use scrollable wide-screen grids with persistent headings and coin balances. Dialogs reserve space for the Settings button so it does not cover their content or controls. Victory rewards, world transitions, and illustrated boss introductions use the available width. Touch controls and overlays respect device safe areas. Portrait remains available as a fallback. Rotation preserves the current game and screen state; active joystick input continues while its pointer remains captured and stops safely if the platform cancels it. Reduced-motion preferences shorten or stop nonessential animation.

Combat artwork and its movement box scale together according to the actual arena width and height: the factor is the smaller of width / 500 and height / 430, clamped to 0.68–1. At 500 × 430 CSS pixels or larger, existing character and boss sizes are unchanged; smaller arenas gain movement room while retaining each boss's relative size, including Titan's final-boss presence. Portrait combat reserves at least 300 px of arena height (220 px at short viewport heights); landscape uses the space below the header and can be shorter on extremely small windows. The scale floor preserves readability, so it cannot guarantee dodge room at arbitrarily small dimensions. Combat zoom remains a separate player preference.

## 11. Save behaviour and build boundaries

Player name, coins (including saved Treasure Chamber coin rewards), owned characters, selected character, aura unlocks and selection, the Aqua, Wildwood, Arctic, Desert, Jungle, and Sky milestones, and the one-time gift status are stored in a versioned local-storage profile. Map zoom and combat zoom preferences are also stored in the profile and carry forward through **NEW GAME** and **RESET GAME**. Older profiles migrate to the default map zoom and **Normal** combat zoom without losing existing data. Existing profiles without newer world milestones load those milestones locked, preserving all other data. Older profiles do not record Ancient Sloth King's defeat, so Sky unlocks after defeating him in a new run. Aura migration uses recorded milestones as described above; new profiles start with no aura equipped or unlocked. A confirmed **NEW GAME** or **RESET GAME** replaces this profile with the default profile while carrying forward the player name and camera preferences; the reset must save successfully before it is applied. These reset actions overwrite the game's profile entry and leave unrelated origin storage untouched. Audio preferences are stored separately and survive game resets. The intro plays on every launch regardless of the saved profile or any legacy intro-seen marker; existing markers are left untouched. Treasure Chamber skill-point upgrades use the existing run-only skill system and add no profile fields. Gecko is owned by default. Storage is local to the browser origin or app installation; clearing site/app data removes the profile, and separate installations do not share it. Invalid or unavailable profile storage produces an explicit error and retry; unsaved purchases and rewards are not reported as successful. Audio settings storage errors are also reported; invalid or unavailable saved settings fall back to the defaults.

Campaign state, XP, level, upgrades, and encounter progress remain in memory only. Reloading plays the intro and returns to the main menu for a fresh run; the saved profile and selected character remain. The service worker caches application files, not campaign progress.

The web game is a standalone-capable PWA. The repository's Pages workflow publishes the root game assets under the project path when GitHub Pages is enabled; the separate `pwa-deploy` package mirrors those assets. The Android WebView asset bundle also mirrors the runtime files and must be rebuilt into an APK to distribute changes. Keep both deployment copies synchronized with the root app, audio, styles, HTML, and service worker, and bump the service-worker cache version and changed versioned asset URLs when releasing changed assets. A scoped service-worker cache stores the application shell and icons for offline reopening after a successful online installation. Cache cleanup is restricted to this game's deployment scope; browser storage eviction may still remove offline files and profiles. The manifest supplies standard and padded maskable icons, and the page supplies an Apple touch icon for iPhone and iPad home screens. HTTPS is required for installation and service-worker support outside localhost. Home-screen and browser installations can have separate storage.

There is no score or leaderboard, equipment screen, stage select, branching campaign, or character-specific gameplay bonus.

## 12. Source references

- [app.js](./app.js) — game state, combat, movement, rendering, XP, upgrades, and encounter flow.
- [audio.js](./audio.js) — synthesized music and effects, audio preferences, and platform activity handling.
- [index.html](./index.html) — interface structure and inline player and boss illustrations.
- [styles.css](./styles.css) — layout, boss art, world/arena themes, and effects.
- [sw.js](./sw.js) — cached web assets and service-worker lifecycle.
- [android/app/src/main/java/com/animalcrush/game/MainActivity.java](./android/app/src/main/java/com/animalcrush/game/MainActivity.java) — Android WebView and lifecycle integration.
- [android/README.md](./android/README.md) — Android build and installation instructions.
- [pwa-deploy/README.txt](./pwa-deploy/README.txt) — Pages deployment and mobile installation instructions.
