// Tuning constants, logical viewport, palette, and HUD geometry for RAILTEAR.

export const VIEW = {
  width: 1280,
  height: 480,
  horizonY: 162,
  groundPivotY: 332,
  yScale: 0.52,
};

export const WORLD = {
  width: 4600,
  height: 2200,
  marginX: 160,
  marginY: 140,
};

export const STEP = 1 / 60;

export const LOCO = {
  maxSpeed: 215,
  accel: 340,
  brake: 460,
  drag: 160,
  startIron: 5,
  maxIron: 16,
  ripRange: 230,
  layLength: 170,
  layMinLength: 85,
  snapRadius: 92,
  craneDuration: 0.55,
};

export const ENGINEER = {
  speed: 145,
  boardRange: 105,
  interactRange: 120,
};

export const SYNDICATE = {
  speed: 132,
  chaseSpeed: 162,
  derailDuration: 18,
  catchRange: 54,
  bountyPerMaroonedPerSec: 0.42,
  bountyOnRip: 4,
  bountyOnCatch: 35,
  bountyOnDerailRelief: -10,
  maxBounty: 100,
};

export const SCORE = {
  vaultLinked: 500,
  contractDone: 250,
  syndicateDerail: 300,
  townSparedBonus: 150,
  townReconnected: 200,
  ironBonus: 20,
};

export const PALETTE = {
  backdrop: '#121010',
  panelBg: 'rgba(17, 19, 23, 0.90)',
  panelBgSolid: '#14171c',
  panelBorder: '#c99748',
  panelSubtle: '#3b414d',
  text: '#f4ecd8',
  textMuted: '#b7b0a0',
  amber: '#f0b840',
  locoYellow: '#f2b729',
  locoShade: '#b87d14',
  locoTrim: '#23262c',
  syndicateRed: '#d93829',
  syndicateDark: '#6e1610',
  liveGreen: '#3de07a',
  maroonRed: '#ff4238',
  routeCyan: '#35e8ff',
  sparkGold: '#ffae2b',
  sparkHot: '#fff1b8',
  railSteel: '#272b30',
  railTop: '#cfd8e3',
  tieWood: '#4d3524',
  ballast: '#c7b497',
};

export const FONT = {
  ui: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
};

export const INSET_RECT = { x: 14, y: 56, w: 218, h: 138 };
export const TASK_CARD_RECT = { x: 974, y: 56, w: 292, h: 92 };
export const FULL_MAP_RECT = { x: 34, y: 46, w: 1212, h: 394 };

export const SCREEN = {
  TITLE: 'title',
  PLAY: 'play',
  PAUSED: 'paused',
  HELP: 'help',
  OVER: 'over',
};

export const BEST_KEY = 'railtear.best.v1';
