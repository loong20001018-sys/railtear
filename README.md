# RAILTEAR — rip up live rail behind your crane-locomotive to lay frontier track ahead: towns you sever go dark, syndicate trains that chase you derail in the gap · 4 regions, 14 landmarks, 12 contracts, 6 supply towns, 5 relay vaults

**Rip live rail; lay frontier track; maroon town.**

Drive a heavy yellow crane-locomotive across a continuous rust-steppe freight frontier. Tear up live rail behind you into an onboard iron stack, then swing it forward to lay frontier track toward isolated Relay Vaults. A live BFS connectivity solver tracks depot power across the entire network: severing a supply town's final link cuts its power (cold stacks, dark windows, pulsing red **MAROONED** tag, rising distress flare, escalating Syndicate bounty). Two red Syndicate chase trains hunt you along the rails — tear the track right ahead of their charge and watch them plunge into the gap in a shower of sparks. Dismount on foot at linked Relay Vaults to throw their brass switchgear breakers and bring the frontier relay grid online.

## How to Play

1. **Drive & Salvage Iron (`W/S`, `A/D`, `Q`)**: Drive along the rail network. Press `Q` to tear a live rail segment behind your crane-locomotive into your iron stack (`+1 Iron`). Watch the left schematic map: green lines carry Ironworks Depot power, red lines are severed.
2. **Lay Frontier Track (`Mouse` or `A/D`, `E`)**: Aim toward an unlinked Relay Vault (cyan dashed route preview) and press `E` to spend 1 iron and lay a fresh segment ahead.
3. **Derail Syndicate Chasers**: Two crimson Syndicate locomotives patrol and pursue you on the rail graph. Rip an edge along their oncoming path so they slam into the torn gap and derail (`+300` score, bounty relief).
4. **Dismount & Power Relay Vaults (`F`, `WASD`, `E`)**: Once live Depot track reaches a Relay Vault, press `F` to step off the cab catwalk on foot, walk to the brass breaker box, and press `E` (or `Space`) to throw the switch and light the vault's green signal spire.
5. **Win Arc**: Bring all **5 Relay Vaults** online (or 4 vaults + 9 completed contracts) before Syndicate bounty & town unrest hit 100%.

### Local Run

```bash
node serve.ts
# Open http://localhost:8080
```

## Controls

| Mode | Key / Input | Action |
| --- | --- | --- |
| Cab (Vehicle) | `W` / `S` or `↑` / `↓` | Throttle forward / brake & reverse along rail |
| Cab (Vehicle) | `A` / `D` or `←` / `→` | Choose branch at junctions / steer lay heading |
| Cab (Vehicle) | `Mouse` | Aim frontier track lay direction |
| Cab (Vehicle) | `Q` | Rip rear rail segment into onboard iron stack (`+1 Iron`) |
| Cab (Vehicle) | `E` | Lay frontier rail segment ahead (`-1 Iron`) |
| Both | `F` | Dismount on foot / board locomotive |
| On Foot | `W A S D` | Walk across the steppe |
| On Foot | `E` or `Space` | Flip brass vault breaker when next to a linked Relay Vault |
| UI | `M` | Toggle expanded schematic rail map & contract selector |
| UI | `H` or `?` | Toggle field manual / help overlay |
| UI | `P` or `Esc` | Pause / close overlay |
| UI | `N` | Toggle WebAudio synth sound effects |

## Frontier World Content

### 4 Steppe Regions

| # | Region | Visual Palette & Terrain |
| --- | --- | --- |
| 1 | **Ochre Salt Flat** | Bleached gypsum crust, pale ochre pans, glaring alkaline horizon |
| 2 | **Rust Mesa** | Terracotta iron-oxide plateaus, warm ochre dust, Depot heartland |
| 3 | **Ash-Grey Badlands** | Charcoal shale ridges, slate dust, basalt crags |
| 4 | **Teal-Mineral Basin** | Oxidized verdigris copper shelves, mineral flats, frontier ore |

### 14 Named Landmarks (6 Supply Towns · 5 Relay Vaults · 3 Chokepoint Viaducts)

| # | Landmark | Category | Region | Silhouette |
| --- | --- | --- | --- | --- |
| 1 | **Ironworks Depot** | Supply Town (Depot Hub) | Rust Mesa | Twin smelter chimneys & yard crane |
| 2 | **Brinewell** | Supply Town | Ochre Salt Flat | Evaporator silos & brine derrick |
| 3 | **Kiln Bend** | Supply Town | Rust Mesa | Domed brick kilns & slag cone |
| 4 | **Cinder Crossing** | Supply Town | Rust Mesa | Steel water tower & twin grain silos |
| 5 | **Soot Tipple** | Supply Town | Ash-Grey Badlands | Coal tipple & crane graveyard |
| 6 | **Coppergate** | Supply Town | Teal-Mineral Basin | Ore concentrator & mineral tanks |
| 7 | **Relay Vault #1 — Salt Monolith** | Relay Vault | Ochre Salt Flat | Faceted alkali monolith & brass switchgear |
| 8 | **Relay Vault #2 — Red Butte Vault** | Relay Vault | Rust Mesa | Armored concrete cupola & dual spires |
| 9 | **Relay Vault #3 — Basalt Switch** | Relay Vault | Ash-Grey Badlands | Riveted basalt bunker & capacitor masts |
| 10 | **Relay Vault #4 — Ore Monolith** | Relay Vault | Teal-Mineral Basin | Towering iron-ore monolith & breaker box |
| 11 | **Relay Vault #5 — Alkali Crown** | Relay Vault | Teal-Mineral Basin | Frontier step-vault & twin capacitor spires |
| 12 | **Salt Viaduct** | Chokepoint Viaduct | Ochre Salt Flat | Arched stone-and-steel trestle over Salt Rift |
| 13 | **Rust Gorge Trestle** | Chokepoint Viaduct | Rust Mesa | Cantilevered steel truss over Rust Gorge |
| 14 | **Verdigris Span** | Chokepoint Viaduct | Teal-Mineral Basin | Plate-girder span over Alkali Gulch |

### 12 Contracts

| ID | Contract | Objective | Reward |
| --- | --- | --- | --- |
| `c01` | **Salvage Starter Iron** | Rip 3 live rail segments into your iron stack | +200 score, +2 iron |
| `c02` | **Link Relay Vault #1** | Lay rail to Salt Monolith & flip its brass breaker | +400 score, +3 iron |
| `c03` | **Trap a Syndicate Runner** | Derail a red Syndicate chase train in a torn gap | +350 score, +2 iron |
| `c04` | **Bridge Salt Viaduct** | Drive or lay fresh rail across Salt Viaduct | +250 score, +2 iron |
| `c05` | **Link Relay Vault #2** | Extend track to Red Butte Vault & flip breaker | +400 score, +3 iron |
| `c06` | **Spare Brinewell** | Hold 6+ stacked iron while keeping Brinewell linked | +300 score, +1 iron |
| `c07` | **Link Relay Vault #3** | Reach Basalt Switch in Ash-Grey Badlands & power it | +450 score, +3 iron |
| `c08` | **Double Derailment** | Wreck Syndicate chase trains in torn gaps twice | +400 score, +3 iron |
| `c09` | **Link Relay Vault #4** | Lay track east to Ore Monolith & throw breaker | +500 score, +4 iron |
| `c10` | **Deliver Frontier Iron** | Pull into Coppergate with 7+ iron while linked | +350 score, +2 iron |
| `c11` | **Restore a Marooned Town** | Reconnect any previously marooned supply town | +450 score, +3 iron |
| `c12` | **Link Relay Vault #5** | Push rail to Alkali Crown at the far eastern basin | +600 score, +4 iron |

## File Map

- `game/index.html` — 1280×480 canvas shell & module boot
- `game/src/core/config.js` — viewport, physics, palette, HUD layout constants
- `game/src/core/rng.js` — seeded Mulberry32 PRNG & spatial hashing
- `game/src/core/input.js` — keyboard, pointer world-aim, and HUD button hit-testing
- `game/src/core/loop.js` — fixed-timestep 60 Hz simulation loop
- `game/src/data/frontierData.js` — 4 regions, 14 landmarks, 12 contracts, chasms, initial rail network
- `game/src/world/railGraph.js` — mutable rail graph (rip/lay/snap/torn gaps/Dijkstra)
- `game/src/world/connectivity.js` — live BFS supply solver from Ironworks Depot
- `game/src/world/frontierMap.js` — region lookup, 2.5D oblique projection, mesas & terrain patches
- `game/src/sim/locomotive.js` — crane-locomotive rail driving, branching, crane swing animation
- `game/src/sim/engineer.js` — on-foot movement, vault breaker flipping, re-boarding
- `game/src/sim/syndicateAI.js` — 2 Syndicate chase trains, patrol/chase pathing, gap derailment
- `game/src/sim/contracts.js` — 12-contract evaluation, progress formatting, win/loss rules
- `game/src/sim/gameState.js` — unified game state, actions, particles, camera, scoring
- `game/src/audio/synth.js` — WebAudio procedural SFX (chug, rip, lay, derail, vault hum, flare)
- `game/src/render/particles.js` — sparks, steam, town smoke, red distress flares, debris
- `game/src/render/landmarks.js` — 14 custom silhouettes, diegetic labels, MAROONED/ONLINE badges
- `game/src/render/trains.js` — large yellow crane-locomotive, Syndicate trains & wrecks, engineer
- `game/src/render/worldView.js` — panoramic steppe sky, mesas, chasms, thick rails, cyan route
- `game/src/render/schematicMap.js` — live left-docked inset & expanded full-screen topology map
- `game/src/render/hud.js` — telemetry bar, task card, controls strip, start/help/pause/end overlays
- `game/src/capture/shots.js` — deterministic `?shot=cover|crossing|vault|map` staging presets
- `game/src/main.js` — runtime entry point & screenshot handshake
- `tools/verify.mjs` — headless Node verification suite for graph, BFS, derailment, contracts & shots

<!-- badges -->

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/loong20001018-sys/railtear/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/loong20001018-sys/railtear/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
