# Animal Crush — Game Design Document

**Version:** 2.0  
**Status:** As-built design reference  
**Last reviewed:** 2026-12-10

This document describes the implemented game in this workspace. It is the source of truth for campaign flow, combat, presentation, and current build boundaries.

## 1. High concept

**Animal Crush** is a portrait-oriented, mobile-friendly action game. Choose an animal hero, travel through the burning Mosswood and underwater Aqua Land, and defeat ten bosses. Combat combines direct attacks, blocking, Lightning, movement, and fixed cover. XP earned from victories unlocks one of three upgrades at a time.

The campaign is a single continuous run with two sequential worlds:

1. **Mosswood:** Robot, Mad Scientist, Deadly Cobra, Scorpion, and King Devil.
2. **Aqua Land:** Clown King, Giant Squid, Great White Shark, Kraken, and Mosasaurus.

Defeating King Devil completes Mosswood and automatically unlocks Aqua Land. Defeating Mosasaurus completes the campaign.

## 2. World progression and game flow

| World | Encounter | Region / objective |
|---|---|---|
| Mosswood | Robot Guardian | First gate |
| Mosswood | Mad Scientist | Second gate |
| Mosswood | Deadly Cobra | Third gate |
| Mosswood | Scorpion | Fourth gate |
| Mosswood | King Devil | Rift finale |
| Aqua Land | Clown King | Coral Kingdom |
| Aqua Land | Giant Squid | Ink Depths |
| Aqua Land | Great White Shark | Shark Waters |
| Aqua Land | Kraken | Kraken Temple |
| Aqua Land | Mosasaurus | Abyss Trench finale |

Each world has four gates followed by a final portal. Reaching the active objective near the centre of the trail automatically begins its fight; there is no interaction button. After a non-final victory, the player returns to the trail near the cleared gate and continues forward. The active gate remains clear, the next gate can be seen farther away, and later objectives fade with distance. Each world's final portal becomes prominent when it is active.

The worlds use the same path scale and forward movement bounds. Their gates are visual encounter markers, not collision barriers. Decorations are visual-only and do not obstruct movement. Mosswood's existing trees, rocks, and crates retain their original movement and burn behaviour.

### Mosswood

Mosswood is a burning forest trail. Its Canvas scene retains the burnt forest silhouettes, horizon fire glow, existing objective beacons, and four themed gates. Subtle regional palette shifts and airborne embers distinguish the route without changing the burning-forest setting. Visual-only remains tell each boss's story: robot scraps and a signal post, a broken cage and experiment equipment, a fallen banner and snake shrine, scorpion spikes and bones, and rune stones near the rift. The four gates use larger mechanical, laboratory, cobra-hood and scorpion-claw details.

The final King Devil rift is larger than a regular gate, glows with hellfire, and gains ancient rune details. A warning appears as the player approaches the active final rift.

### Aqua Land

Aqua Land is a separate Canvas-rendered underwater campaign. The regional palette descends from bright turquoise reef water to near-black abyssal blue:

- **Coral Kingdom:** bright reef colours, coral clusters, seaweed, shells, and anemones.
- **Ink Depths:** darker purple water, tentacle ruins, anchors, and treasure.
- **Shark Waters:** open dark water, shipwrecks, skeletons, and broken submarine parts.
- **Kraken Temple:** deep blue water, coral-covered statues, ancient ruins, and giant shells.
- **Abyss Trench:** the darkest palette, bones, and abyssal ruins.

Subtle water-light rays, a small number of fish silhouettes, and a few lightweight bubbles add underwater atmosphere. The scene uses the existing Canvas map renderer and bounded visual effects rather than a particle simulation.

The Aqua gates have distinct region silhouettes and accents: a coral arch and crown for the Clown King, a purple tentacle arch for the Giant Squid, a shark-jaw entrance for the Great White Shark, and a rune-lit stone gate wrapped in tentacles for the Kraken. The final Mosasaurus portal is the largest portal in the game and uses blue-black energy and marine runes.

## 3. Player characters

At the start of a page session, the player chooses one of:

- Gecko
- Giraffe
- Tiger
- Wolf
- Bear

Character choice changes the hero's name and appearance. Illustrated selection cards and combat artwork use the same animal designs, while the map uses matching Canvas artwork with character-specific idle movement. Gecko is lively, Giraffe graceful, Tiger confident, Wolf alert, and Bear sturdy. Combat art breathes, blinks and moves its head, tail and ears as appropriate; Gecko tilts its head and Giraffe sways its neck. Strikes swing the arms and recoil, blocks raise a guard, and Lightning lifts both arms into a brief visual charge before the bolt. Tiger has a wide swipe, Wolf leans into attacks, and Bear has a heavy strike with a decorative ground ripple. Lightning damage and combat timing remain immediate and unchanged. All characters share the same gameplay statistics and abilities. The choice remains selected through a restart or replay but is not saved across a page reload.

## 4. Exploration and controls

The player moves along each forward-facing trail, steers around scenery, and automatically enters the current encounter on reaching its gate or portal. Movement works with the touch joystick or WASD/arrow keys. Burning trees in Mosswood still cause a burn defeat; path-side ground fire is visual only.

In combat, the touch joystick or keyboard moves the player around the arena. Five fixed cover objects can block enemy attacks and also obstruct player movement. Strike and Lightning do not require the player to approach the enemy. The **EXIT** button leaves an active fight and returns the player to the same encounter with current HP, enemy HP, XP, upgrades, and cooldown preserved.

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
| Lightning cooldown | 0 seconds |

### Player actions

- **Strike:** attack plus a random 0–6 damage. A critical hit has the current critical chance and deals 1.75× rolled damage, rounded to the nearest integer.
- **Block:** reduces the next landed attack to one quarter damage, rounded up. Cover completely blocks an attack when the cover check succeeds.
- **Lightning:** deals `24 + 3 × player level` damage and heals up to 12 HP (plus any healing upgrade), capped at maximum health. Cooldown is four seconds.

Only one player action can be resolving at a time. Enemy special attacks show a warning or wind-up while the player can still move to dodge; attack controls remain locked during the response.

### Enemy damage, XP, and health

The standard enemy damage formula is:

`max(4, ceil(6 + 1.5 × enemy level − player defense))`

Block reduces that result to one quarter, rounded up. Mosasaurus's phase-two Tail Sweep uses 1.5× standard damage before Block.

Enemy level is `floor + player level − 1`. Victories award `38 + 12 × enemy level` XP. For non-final encounters, maximum health is `58 + 22 × floor`. Each world's final boss instead uses `180 + 10 × enemy level`.

At player level 1, the Mosswood boss health values are 80, 102, 124, 146, and 230. Aqua Land gate bosses start at 190, 212, 234, and 256; the final Mosasaurus starts at 280.

### Cover and movement

Five fixed objects are arranged in each combat arena. Cover is checked when an enemy attack resolves, not when it starts, so moving behind cover during a telegraph can avoid a hit. Aqua attacks that use a marked area or charge lane check the player's position at impact instead.

## 6. Boss roster, attacks, and presentation

Every boss encounter begins with a centered **WARNING** introduction that fades in, holds briefly, and fades out. Player movement and combat actions are locked during the sequence; the exit control remains available. Boss-specific accent colours and subtitle copy are defined in the game.

| Boss | Introduction subtitle | Distinct behaviour |
|---|---|---|
| Robot Guardian | — | Standard attacks; may use a telegraphed missile barrage. |
| Mad Scientist | Master of Toxic Experiments | Throws poison bottles; enters Phase 2 below half health and increases bottle frequency. |
| Deadly Cobra | Guardian of Mosswood | Rushes toward the player and bites before returning to its starting position. |
| Scorpion | The Desert Executioner | Standard telegraphed attacks. |
| King Devil | Ruler of Mosswood · World 1 Final Boss | Standard telegraphed attacks; Mosswood finale. |
| Clown King | Ruler of the Coral Realm | Bubble Burst marks several circles; bubbles detonate after a warning and remain hazardous briefly. |
| Giant Squid | Terror of the Depths | Ink Cloud marks a target area, then darkens the arena and hits players still inside at impact. |
| Great White Shark | Hunter of the Open Sea | Shark Charge sweeps across a marked horizontal lane. |
| Kraken | Ancient Lord of Tentacles | Tentacle Slam marks two impact circles before striking. |
| Mosasaurus | King of the Abyss | Abyssal Charge; below half health, enters Phase II and can use a stronger Tidal Tail Sweep. |

The Scientist's poison bottle deals its normal hit and leaves a positional cloud. The cloud lasts four seconds in Phase 1 or six seconds in Phase 2 and deals 5 HP per second while the player's centre is inside it.

King Devil's enlarged inline SVG has a broad wingspan, larger crown and shoulder armour, glowing eyes, moving wings and an idle float. Hellfire surrounds him in a darkened arena, and a distinct introduction announces the Mosswood finale. These effects do not change his combat hitbox. Mosasaurus remains the overall campaign's final boss, rendered as a large inline SVG with a breathing body, moving tail, and glowing eyes. Other Aqua bosses have distinct inline SVG artwork and lightweight idle animations. Both worlds' arenas have boss-specific colour treatments. Mosswood arenas add noninteractive mechanical, laboratory, shrine, scorched-stone and rift motifs; the Mosasaurus arena adds abyss lighting and a subtle water-distortion effect.

Critical hits trigger a light screen shake, special boss attacks a medium shake, and boss defeats a heavy shake. Damage and victory also use brief arena flashes. Effect layers are CSS/canvas based and use reduced-motion overrides.

## 7. Progression and upgrades

The player earns XP from combat victories. The starting level-up threshold is 100 XP and grows by a factor of 1.28, rounded to the nearest integer. When a non-final victory reaches the threshold, one threshold is subtracted and the player selects one upgrade:

| Upgrade | Effect |
|---|---|
| **Force Edge** | Adds 6 damage to Strike; repeatable. |
| **Core Armor** | Adds 25 maximum HP, restores HP to the new maximum, and adds 2 defense; repeatable. |
| **Critical Eye** | Adds 12 percentage points of critical chance, capped at 50%. |

Only one upgrade choice is presented per victory, even if XP remains above a later threshold. Final campaign completion ends the run rather than offering an additional level-up.

After each non-final encounter, the player recovers 40% of maximum health, rounded up and capped at maximum HP. The Mosswood-to-Aqua Land transition also applies the same recovery. XP, level, upgrades, and Lightning cooldown carry into Aqua Land.

### World transition

After King Devil is defeated (and any pending level-up is selected), the game displays **WORLD COMPLETE / MOSSWOOD CLEARED**, followed by **NEW WORLD UNLOCKED / AQUA LAND**. A brief flash and fade reveal the underwater map. The transition locks movement and combat inputs and clears temporary combat effects.

## 8. Failure, restart, and completion

- **Combat defeat:** **TRY AGAIN** restores player and current enemy health, clears cooldown, and retries the current encounter. Level, XP, and upgrades remain.
- **Burn defeat:** restarts the campaign and resets progression to the beginning. Character choice remains selected.
- **Campaign completion:** defeating Mosasaurus displays **Campaign complete!** and **PLAY AGAIN**. Replay resets to Mosswood and restores starting progression values; the selected character remains selected.

## 9. User interface

The persistent header shows the Animal Crush branding, player level, and the **EXIT** control during combat. The world HUD shows the current world, region (in Aqua Land), boss/gate progress, movement hint, and exploration joystick.

The fight HUD shows the player and enemy names, levels, health, XP, combat movement joystick, five cover objects, Strike, Block, and Lightning controls, cooldown, and floating combat feedback. Boss intros, level-up, character selection, defeat/retry, burn defeat, and campaign completion are presented as overlays or modals.

## 10. Art, rendering, and performance

Mosswood and Aqua Land use the existing Canvas map renderer. Player selection and combat use reusable inline SVG artwork; map characters use Canvas artwork. Aqua boss art is inline SVG, with CSS for arena themes, idle animation, attack markers, flashes, and transitions. Decorative animation respects reduced-motion preferences and does not change player collision geometry. Decorations never participate in movement or collision. The game caps Canvas pixel ratio at 2 and limits atmospheric effects to lightweight gradients, silhouettes, and a small set of CSS elements.

The mobile layout uses touch-safe controls, safe-area spacing, a portrait-first game shell, and responsive sizing. Reduced-motion preferences shorten or stop nonessential animation.

## 11. Save behaviour and build boundaries

Campaign state, selected character, XP, level, upgrades, and encounter progress are held in memory only. Reloading the page returns to character selection and starts a fresh run. The service worker caches application files; it does not persist player progression.

There is no audio/music system, score or leaderboard, currency, inventory, equipment screen, stage select, branching campaign, or character-specific gameplay bonus.

## 12. Source references

- [app.js](./app.js) — game state, combat, movement, rendering, XP, upgrades, and encounter flow.
- [index.html](./index.html) — interface structure and inline player and boss illustrations.
- [styles.css](./styles.css) — layout, boss art, world/arena themes, and effects.
- [sw.js](./sw.js) — cached web assets and service-worker lifecycle.
