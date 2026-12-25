// Authoritative tables: 4 regions, 14 landmarks (6 towns, 5 vaults, 3 viaducts), 12 contracts, chasms, initial rail graph.

export const REGIONS = [
  {
    id: 'salt_flat', name: 'Ochre Salt Flat', subtitle: 'Alkali crust & bleached evaporator pans',
    bounds: { x0: 0, y0: 0, x1: 1420, y1: 2200 },
    palette: {
      skyTop: '#3e546b', skyMid: '#be8b54', skyLow: '#f2cf8d', sun: '#fff2c2',
      mesaFar: '#9c7852', mesaNear: '#7d5b3a', groundTop: '#d7be8e', groundBot: '#b89862',
      patchA: '#e5d4ae', patchB: '#a58450', mapFill: 'rgba(215, 190, 142, 0.16)', mapStroke: '#d7be8e',
    },
  },
  {
    id: 'rust_mesa', name: 'Rust Mesa', subtitle: 'Iron-oxide plateaus & depot heartland',
    bounds: { x0: 1420, y0: 940, x1: 2940, y1: 2200 },
    palette: {
      skyTop: '#2f394d', skyMid: '#b55e36', skyLow: '#ebb26c', sun: '#ffe6a3',
      mesaFar: '#8c4932', mesaNear: '#663120', groundTop: '#b96c45', groundBot: '#8b4628',
      patchA: '#cf8253', patchB: '#74371d', mapFill: 'rgba(185, 108, 69, 0.17)', mapStroke: '#cf8253',
    },
  },
  {
    id: 'ash_badlands', name: 'Ash-Grey Badlands', subtitle: 'Charcoal shale ridges & basalt crags',
    bounds: { x0: 1420, y0: 0, x1: 2940, y1: 940 },
    palette: {
      skyTop: '#242b36', skyMid: '#686e75', skyLow: '#c2b097', sun: '#f7ddb5',
      mesaFar: '#535961', mesaNear: '#3b4047', groundTop: '#7a7b78', groundBot: '#565856',
      patchA: '#92918b', patchB: '#44474a', mapFill: 'rgba(130, 134, 140, 0.18)', mapStroke: '#9ba2ab',
    },
  },
  {
    id: 'mineral_basin', name: 'Teal-Mineral Basin', subtitle: 'Oxidized copper shelves & frontier ore',
    bounds: { x0: 2940, y0: 0, x1: 4600, y1: 2200 },
    palette: {
      skyTop: '#1d3b45', skyMid: '#4f8580', skyLow: '#d9be8b', sun: '#f5e8ba',
      mesaFar: '#396163', mesaNear: '#274447', groundTop: '#648f87', groundBot: '#426661',
      patchA: '#7fb0a4', patchB: '#33524f', mapFill: 'rgba(84, 150, 142, 0.18)', mapStroke: '#58b3a8',
    },
  },
];

// 14 named landmarks: 6 supply towns + 5 relay vaults + 3 chokepoint viaducts
export const LANDMARKS = [
  // 6 Supply Towns
  { id: 'ironworks_depot', name: 'Ironworks Depot', kind: 'town', isDepot: true, region: 'rust_mesa', x: 1800, y: 1280, silhouette: 'smelter', subtitle: 'Central Rail Hub' },
  { id: 'brinewell', name: 'Brinewell', kind: 'town', isDepot: false, region: 'salt_flat', x: 940, y: 1400, silhouette: 'salt_silos', subtitle: 'Evaporator Town' },
  { id: 'kiln_bend', name: 'Kiln Bend', kind: 'town', isDepot: false, region: 'rust_mesa', x: 1760, y: 1880, silhouette: 'kiln_yard', subtitle: 'Smelter Spur' },
  { id: 'cinder_crossing', name: 'Cinder Crossing', kind: 'town', isDepot: false, region: 'rust_mesa', x: 2480, y: 1250, silhouette: 'water_silos', subtitle: 'Mid-Steppe Switchyard' },
  { id: 'soot_tipple', name: 'Soot Tipple', kind: 'town', isDepot: false, region: 'ash_badlands', x: 2260, y: 500, silhouette: 'crane_graveyard', subtitle: 'Shale Coal Tipple' },
  { id: 'coppergate', name: 'Coppergate', kind: 'town', isDepot: false, region: 'mineral_basin', x: 3580, y: 1800, silhouette: 'ore_crusher', subtitle: 'Concentrator Town' },

  // 5 Relay Vaults (isolated at start)
  { id: 'vault_1', name: 'Relay Vault #1 — Salt Monolith', shortName: 'Vault #1 · Salt Monolith', kind: 'vault', vaultNumber: 1, region: 'salt_flat', x: 680, y: 780, silhouette: 'salt_monolith', subtitle: 'West Alkali Vault' },
  { id: 'vault_2', name: 'Relay Vault #2 — Red Butte Vault', shortName: 'Vault #2 · Red Butte', kind: 'vault', vaultNumber: 2, region: 'rust_mesa', x: 2260, y: 2040, silhouette: 'butte_cupola', subtitle: 'South Mesa Vault' },
  { id: 'vault_3', name: 'Relay Vault #3 — Basalt Switch', shortName: 'Vault #3 · Basalt Switch', kind: 'vault', vaultNumber: 3, region: 'ash_badlands', x: 2740, y: 420, silhouette: 'basalt_bunker', subtitle: 'North Crag Vault' },
  { id: 'vault_4', name: 'Relay Vault #4 — Ore Monolith', shortName: 'Vault #4 · Ore Monolith', kind: 'vault', vaultNumber: 4, region: 'mineral_basin', x: 3220, y: 1260, silhouette: 'ore_monolith', subtitle: 'Frontier Ore Vault' },
  { id: 'vault_5', name: 'Relay Vault #5 — Alkali Crown', shortName: 'Vault #5 · Alkali Crown', kind: 'vault', vaultNumber: 5, region: 'mineral_basin', x: 4120, y: 1180, silhouette: 'alkali_crown', subtitle: 'Far Basin Vault' },

  // 3 Chokepoint Viaducts
  { id: 'salt_viaduct', name: 'Salt Viaduct', kind: 'viaduct', region: 'salt_flat', x: 1340, y: 1340, spanHalf: 135, silhouette: 'viaduct_arch', subtitle: 'Salt Rift Span' },
  { id: 'rust_trestle', name: 'Rust Gorge Trestle', kind: 'viaduct', region: 'rust_mesa', x: 2060, y: 960, spanHalf: 120, silhouette: 'viaduct_truss', subtitle: 'North Gorge Span' },
  { id: 'verdigris_span', name: 'Verdigris Span', kind: 'viaduct', region: 'mineral_basin', x: 3040, y: 860, spanHalf: 120, silhouette: 'viaduct_girder', subtitle: 'Alkali Gulch Bridge' },
];

export const CONTRACTS = [
  { id: 'c01', title: 'Salvage Starter Iron', desc: 'Rip 3 live rail segments into your iron stack.', type: 'rip_count', target: 3, rewardScore: 200, rewardIron: 2, targetLandmark: 'cinder_crossing' },
  { id: 'c02', title: 'Link Relay Vault #1', desc: 'Lay track to Salt Monolith and flip its brass breaker.', type: 'vault_online', vaultId: 'vault_1', rewardScore: 400, rewardIron: 3, targetLandmark: 'vault_1' },
  { id: 'c03', title: 'Trap a Syndicate Runner', desc: 'Derail a red Syndicate chase train inside a torn rail gap.', type: 'derail_count', target: 1, rewardScore: 350, rewardIron: 2, targetLandmark: 'cinder_crossing' },
  { id: 'c04', title: 'Bridge Salt Viaduct', desc: 'Drive or lay fresh rail across Salt Viaduct into the flats.', type: 'visit_landmark', landmarkId: 'salt_viaduct', rewardScore: 250, rewardIron: 2, targetLandmark: 'salt_viaduct' },
  { id: 'c05', title: 'Link Relay Vault #2', desc: 'Extend track south to Red Butte Vault and flip breaker.', type: 'vault_online', vaultId: 'vault_2', rewardScore: 400, rewardIron: 3, targetLandmark: 'vault_2' },
  { id: 'c06', title: 'Spare Brinewell', desc: 'Hold 6+ stacked iron rails while keeping Brinewell linked.', type: 'town_linked_iron', townId: 'brinewell', iron: 6, rewardScore: 300, rewardIron: 1, targetLandmark: 'brinewell' },
  { id: 'c07', title: 'Link Relay Vault #3', desc: 'Reach Basalt Switch in Ash-Grey Badlands and power it up.', type: 'vault_online', vaultId: 'vault_3', rewardScore: 450, rewardIron: 3, targetLandmark: 'vault_3' },
  { id: 'c08', title: 'Double Derailment', desc: 'Wreck Syndicate chase trains in torn gaps twice.', type: 'derail_count', target: 2, rewardScore: 400, rewardIron: 3, targetLandmark: 'rust_trestle' },
  { id: 'c09', title: 'Link Relay Vault #4', desc: 'Lay track east to Ore Monolith and throw the brass breaker.', type: 'vault_online', vaultId: 'vault_4', rewardScore: 500, rewardIron: 4, targetLandmark: 'vault_4' },
  { id: 'c10', title: 'Deliver Frontier Iron', desc: 'Pull into Coppergate carrying 7+ iron while it stays linked.', type: 'deliver_iron', townId: 'coppergate', iron: 7, rewardScore: 350, rewardIron: 2, targetLandmark: 'coppergate' },
  { id: 'c11', title: 'Restore a Marooned Town', desc: 'Reconnect any previously marooned supply town to Depot.', type: 'relink_town', target: 1, rewardScore: 450, rewardIron: 3, targetLandmark: 'cinder_crossing' },
  { id: 'c12', title: 'Link Relay Vault #5', desc: 'Push rail to Alkali Crown at the far Teal-Mineral frontier.', type: 'vault_online', vaultId: 'vault_5', rewardScore: 600, rewardIron: 4, targetLandmark: 'vault_5' },
];

export const CHASMS = [
  { id: 'salt_rift', viaductId: 'salt_viaduct', x: 1340, y: 1340, width: 220, tilt: 0.12 },
  { id: 'rust_gorge', viaductId: 'rust_trestle', x: 2060, y: 960, width: 190, tilt: -0.18 },
  { id: 'alkali_gulch', viaductId: 'verdigris_span', x: 3040, y: 860, width: 190, tilt: 0.16 },
];

export const JUNCTION_NODES = [
  { id: 'j_viaduct_east', x: 1560, y: 1315 }, { id: 'j_viaduct_west', x: 1140, y: 1370 },
  { id: 'j_salt_west', x: 720, y: 1340 }, { id: 'j_kiln_north', x: 1780, y: 1580 },
  { id: 'j_kiln_west', x: 1460, y: 1900 }, { id: 'j_trestle_south', x: 1930, y: 1120 },
  { id: 'j_soot_south', x: 2160, y: 720 }, { id: 'j_ash_east', x: 2660, y: 640 },
  { id: 'j_basin_north', x: 2990, y: 1030 }, { id: 'j_central_east', x: 2140, y: 1265 },
  { id: 'j_east_spur', x: 2800, y: 1260 }, { id: 'j_copper_nw', x: 3080, y: 1520 },
  { id: 'j_copper_mid', x: 3330, y: 1680 }, { id: 'j_mesa_se', x: 2380, y: 1850 },
  { id: 'j_copper_sw', x: 2980, y: 1825 },
];

export const INITIAL_EDGES = [
  ['ironworks_depot', 'j_viaduct_east'], ['j_viaduct_east', 'salt_viaduct'], ['salt_viaduct', 'j_viaduct_west'],
  ['j_viaduct_west', 'brinewell'], ['brinewell', 'j_salt_west'],
  ['ironworks_depot', 'j_kiln_north'], ['j_kiln_north', 'kiln_bend'], ['kiln_bend', 'j_kiln_west'],
  ['ironworks_depot', 'j_central_east'], ['j_central_east', 'cinder_crossing'], ['cinder_crossing', 'j_east_spur'],
  ['ironworks_depot', 'j_trestle_south'], ['j_trestle_south', 'rust_trestle'], ['rust_trestle', 'j_soot_south'],
  ['j_soot_south', 'soot_tipple'], ['soot_tipple', 'j_ash_east'], ['j_ash_east', 'verdigris_span'],
  ['verdigris_span', 'j_basin_north'], ['j_basin_north', 'j_east_spur'],
  ['j_east_spur', 'j_copper_nw'], ['j_copper_nw', 'j_copper_mid'], ['j_copper_mid', 'coppergate'],
  ['kiln_bend', 'j_mesa_se'], ['j_mesa_se', 'j_copper_sw'], ['j_copper_sw', 'coppergate'],
];

export const LANDMARK_BY_ID = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));
export const REGION_BY_ID = Object.fromEntries(REGIONS.map((r) => [r.id, r]));
export const SUPPLY_TOWNS = LANDMARKS.filter((l) => l.kind === 'town');
export const RELAY_VAULTS = LANDMARKS.filter((l) => l.kind === 'vault');
export const VIADUCTS = LANDMARKS.filter((l) => l.kind === 'viaduct');
