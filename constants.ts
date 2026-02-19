import { Pokemon, Tile, MapData, StoryScene } from './types';

export const TILE_SIZE = 48;
export const VIEWPORT_WIDTH = 7; 
export const VIEWPORT_HEIGHT = 7; 
export const MOVEMENT_SPEED = 4;
export const ANIMATION_SPEED = 150;

// Tiles definition
// 0=Grass, 1=Path, 2=Water, 3=Wall, 4=Flower, 5=Door, 6=Floor, 7=Rug, 8=Stairs, 9=PC/Table
export const TILES: Record<number, Tile> = {
  0: { type: 'GRASS', walkable: true, encounterRate: 0.15, sprite: '🌱', color: '#4ade80' },
  1: { type: 'PATH', walkable: true, encounterRate: 0, sprite: '🟫', color: '#d6d3d1' },
  2: { type: 'WATER', walkable: false, encounterRate: 0, sprite: '🌊', color: '#3b82f6' },
  3: { type: 'WALL', walkable: false, encounterRate: 0, sprite: '🌲', color: '#166534' },
  4: { type: 'FLOWER', walkable: true, encounterRate: 0.25, sprite: '🌸', color: '#f472b6' },
  5: { type: 'DOOR', walkable: true, encounterRate: 0, sprite: '🚪', color: '#78350f' },
  6: { type: 'FLOOR', walkable: true, encounterRate: 0, sprite: '🟫', color: '#f59e0b' },
  7: { type: 'RUG', walkable: true, encounterRate: 0, sprite: '🟥', color: '#ef4444' },
  8: { type: 'STAIRS', walkable: true, encounterRate: 0, sprite: '≣', color: '#a8a29e' },
  9: { type: 'TABLE', walkable: false, encounterRate: 0, sprite: '📺', color: '#78716c' }, // Using TV sprite for generic furniture
  10: { type: 'TABLE', walkable: false, encounterRate: 0, sprite: '🖥️', color: '#78716c' }, // PC
  11: { type: 'TABLE', walkable: false, encounterRate: 0, sprite: '⬜', color: '#e5e5e5' }, // White Lab Table
  12: { type: 'TREE', walkable: false, encounterRate: 0, sprite: '🌳', color: '#15803d' },
  13: { type: 'FENCE', walkable: false, encounterRate: 0, sprite: '🚧', color: '#a8a29e' },
  14: { type: 'SAND', walkable: true, encounterRate: 0.1, sprite: '🏖️', color: '#fde047' },
  15: { type: 'BOOKSHELF', walkable: false, encounterRate: 0, sprite: '📚', color: '#92400e' },
  16: { type: 'SIGN', walkable: false, encounterRate: 0, sprite: '🪧', color: '#a8a29e' },
  17: { type: 'BUILDING', walkable: false, encounterRate: 0, sprite: '🧱', color: '#9ca3af' },
};

// --- MAP LAYOUTS ---

const BEDROOM_LAYOUT = [
  [3,3,3,3,3,3,3,3],
  [3,15,6,6,8,15,3,3], // Bookshelf, Floor, Stairs, Bookshelf
  [3,10,7,7,6,6,3,3], // PC
  [3,6,7,7,6,6,3,3],
  [3,6,6,6,6,6,3,3],
  [3,3,3,3,3,3,3,3],
  [3,3,3,3,3,3,3,3],
];

const LIVING_ROOM_LAYOUT = [
  [3,3,3,3,3,3,3,3],
  [3,9,6,6,6,8,15,3], // TV, Stairs up, Bookshelf
  [3,6,6,7,7,6,3,3],
  [3,6,6,7,7,6,3,3],
  [3,6,6,6,6,6,3,3],
  [3,3,3,5,3,3,3,3], // Door out
  [0,0,0,1,0,0,0,0],
];

const TOWN_LAYOUT = [
  [12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],
  [12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],
  [12,17,17,5,17,17,12,0,0,0,0,0,0,0,12,12,12,12,12,12], // House Entrance (3,2)
  [12,4,4,1,4,4,12,0,0,0,0,0,0,0,12,12,12,12,12,12],
  [12,4,4,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,12], // Main Path
  [12,4,4,1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,12],
  [12,12,12,1,12,12,0,0,1,0,0,0,0,0,0,0,0,0,1,12],
  [12,11,11,5,11,12,0,0,1,0,0,0,0,0,0,0,0,0,1,12], // Lab Entrance (3,7)
  [12,11,11,11,11,12,0,0,1,0,0,0,0,0,0,0,0,0,1,12],
  [12,12,12,1,12,12,0,0,1,0,0,0,0,0,0,0,0,0,1,12],
  [12,0,0,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,1,12],
  [12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,12],
  [12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,12],
  [12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,12],
  [12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,1,12,12], // Route 1 Exit (17,14)
  [12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,1,12,12],
];

const LAB_LAYOUT = [
  [3,3,3,3,3,3,3,3,3],
  [3,15,11,11,11,11,11,15,3],
  [3,6,6,6,6,6,6,6,3],
  [3,6,6,11,11,6,6,6,3],
  [3,6,6,11,11,6,6,6,3],
  [3,6,6,6,6,6,6,6,3],
  [3,3,3,5,3,3,3,3,3],
  [0,0,0,1,0,0,0,0,0],
];

const ROUTE_1_LAYOUT = [
  [12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],
  [12,12,12,12,12,12,12,12,12,12,12,12,12,1,12], // From Town (13,1)
  [12,0,0,0,0,0,0,0,0,0,0,0,0,1,12],
  [12,0,0,1,1,1,1,1,1,1,1,1,1,1,12],
  [12,0,0,1,0,0,0,0,0,0,0,0,0,0,12],
  [12,0,0,1,0,0,0,0,0,0,0,0,0,0,12],
  [12,0,0,1,1,1,1,0,0,0,0,0,0,0,12],
  [12,0,0,0,0,0,1,0,0,0,0,0,0,0,12],
  [12,0,4,4,0,0,1,1,1,1,0,0,0,0,12],
  [12,0,4,4,0,0,0,0,0,1,0,0,0,0,12],
  [12,0,0,0,0,0,0,0,0,1,0,0,0,0,12],
  [12,0,0,0,12,12,12,0,0,1,1,1,1,1,12],
  [12,0,0,0,12,2,12,0,0,0,0,0,0,1,12],
  [12,0,0,0,12,12,12,0,0,0,0,0,0,1,12], // To Route 2 (13, 14)
  [12,12,12,12,12,12,12,12,12,12,12,12,12,1,12],
];

const ROUTE_2_LAYOUT = [
  [12,12,12,12,12,12,12,12,12,12,12,12,12,1,12], // From Route 1 (13,0)
  [12,12,12,12,12,12,12,12,12,12,12,12,12,1,12],
  [12,0,0,0,0,0,0,0,0,0,0,0,0,1,12],
  [12,0,12,12,12,0,0,0,0,0,0,0,0,1,12],
  [12,0,12,4,12,0,0,1,1,1,1,1,1,1,12],
  [12,0,12,4,12,0,0,1,0,0,0,0,0,0,12],
  [12,0,0,0,0,0,0,1,0,0,0,0,0,0,12],
  [12,1,1,1,1,1,1,1,0,0,0,0,0,0,12],
  [12,1,0,0,0,0,0,0,0,0,0,0,0,0,12],
  [12,1,1,1,1,1,1,1,1,1,1,1,1,1,12], // To Route 3 (13,9)
  [12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],
];

const ROUTE_3_LAYOUT = [
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
  [3,1,1,1,1,1,1,1,1,1,1,1,1,1,3], // From Route 2 (1,1)
  [3,1,3,3,3,3,3,3,3,3,3,3,3,1,3],
  [3,1,3,0,0,0,0,0,0,0,0,0,3,1,3],
  [3,1,3,0,0,0,0,0,0,0,0,0,3,1,3],
  [3,1,1,1,1,1,1,1,1,1,1,1,3,1,3],
  [3,3,3,3,3,3,3,3,3,3,3,1,3,1,3],
  [3,0,0,0,0,0,0,0,0,0,0,1,3,1,3],
  [3,0,0,0,0,0,0,0,0,0,0,1,1,1,3], // To Route 4 (13,8)
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
];

const ROUTE_4_LAYOUT = [
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
  [3,1,1,1,1,1,1,1,1,1,1,1,1,1,3], // From Route 3 (13,1)
  [3,1,6,6,6,6,6,6,6,6,6,6,6,1,3], // Cave floor
  [3,1,6,3,3,3,6,3,3,3,6,3,6,1,3],
  [3,1,6,3,6,6,6,6,6,3,6,3,6,1,3],
  [3,1,6,3,6,3,3,3,6,3,6,3,6,1,3],
  [3,1,6,6,6,6,6,6,6,6,6,6,6,1,3],
  [3,1,1,1,1,1,1,1,1,1,1,1,1,1,3], // To Route 5 (1,7)
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
];

const ROUTE_5_LAYOUT = [
  [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
  [2,1,1,1,1,1,1,1,1,1,1,1,1,1,2], // From Route 4 (13,1)
  [2,1,2,2,2,2,2,2,2,2,2,2,2,1,2], // Bridge
  [2,1,2,2,2,2,2,2,2,2,2,2,2,1,2],
  [2,1,2,2,2,2,2,2,2,2,2,2,2,1,2],
  [2,1,2,2,2,2,2,2,2,2,2,2,2,1,2],
  [2,1,1,1,1,1,1,1,1,1,1,1,1,1,2], // To Route 6 (1,6)
  [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
];

const ROUTE_6_LAYOUT = [
  [12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],
  [12,1,1,1,1,1,1,1,1,1,1,1,1,1,12], // From Route 5 (13,1)
  [12,1,4,4,4,4,4,4,4,4,4,4,4,1,12], // Flower field
  [12,1,4,4,4,4,4,4,4,4,4,4,4,1,12],
  [12,1,4,4,4,4,4,4,4,4,4,4,4,1,12],
  [12,1,4,4,4,4,4,4,4,4,4,4,4,1,12],
  [12,1,1,1,1,1,1,1,1,1,1,1,1,1,12], // To Route 7 (1,6)
  [12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],
];

const ROUTE_7_LAYOUT = [
  [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
  [2,14,14,14,14,14,14,14,14,14,14,14,14,14,2], // Beach (Sand)
  [2,14,1,1,1,1,1,1,1,1,1,1,1,14,2], // From Route 6 (1,2)
  [2,14,1,14,14,14,14,14,14,14,1,14,2],
  [2,14,1,14,2,2,2,2,2,14,1,14,2],
  [2,14,1,14,2,2,2,2,2,14,1,14,2],
  [2,14,1,1,1,1,1,1,1,1,1,14,2], // To Route 8 (11,6)
  [2,2,2,2,2,2,2,2,2,2,2,2,2,2,2],
];

const ROUTE_8_LAYOUT = [
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
  [3,1,1,1,1,1,1,1,1,1,1,1,1,1,3], // From Route 7 (1,1)
  [3,1,3,3,3,3,3,3,3,3,3,3,3,1,3], // Mountain path
  [3,1,8,8,8,8,8,8,8,8,8,8,8,1,3],
  [3,1,3,3,3,3,3,3,3,3,3,3,3,1,3],
  [3,1,1,1,1,1,1,1,1,1,1,1,1,1,3],
  [3,3,3,3,3,3,3,3,3,3,3,3,3,1,3], // To Route 9 (13,6)
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
];

const ROUTE_9_LAYOUT = [
  [12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],
  [12,1,1,1,1,1,1,1,1,1,1,1,1,1,12], // From Route 8 (1,1)
  [12,1,12,12,12,12,12,12,12,12,12,12,12,1,12], // Maze
  [12,1,1,1,1,1,1,1,1,1,1,1,1,1,12],
  [12,12,12,12,12,12,12,12,12,12,12,12,1,12],
  [12,1,1,1,1,1,1,1,1,1,1,1,1,1,12],
  [12,1,12,12,12,12,12,12,12,12,12,12,12,12,12],
  [12,1,1,1,1,1,1,1,1,1,1,1,1,1,12], // To Route 10 (13,7)
  [12,12,12,12,12,12,12,12,12,12,12,12,12,12,12],
];

const ROUTE_10_LAYOUT = [
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
  [3,7,7,7,7,7,7,7,7,7,7,7,7,7,3], // Red Carpet / Victory Road
  [3,7,3,3,3,3,3,3,3,3,3,3,3,7,3],
  [3,7,3,17,17,17,17,17,17,17,3,7,3], // League Building
  [3,7,3,17,17,17,5,17,17,17,3,7,3],
  [3,7,3,3,3,3,3,1,3,3,3,3,3,7,3],
  [3,7,7,7,7,7,7,1,7,7,7,7,7,7,3],
  [3,3,3,3,3,3,3,1,3,3,3,3,3,3,3], // From Route 9 (7,7)
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
];

export const MAPS: Record<string, MapData> = {
  'bedroom': {
    id: 'bedroom',
    name: 'Harold\'s Room',
    layout: BEDROOM_LAYOUT,
    warps: [
      { x: 4, y: 1, targetMapId: 'living_room', targetX: 5, targetY: 1 } // Stairs down
    ],
    npcs: []
  },
  'living_room': {
    id: 'living_room',
    name: 'Living Room',
    layout: LIVING_ROOM_LAYOUT,
    warps: [
      { x: 5, y: 1, targetMapId: 'bedroom', targetX: 4, targetY: 1 }, // Stairs up
      { x: 3, y: 5, targetMapId: 'town', targetX: 3, targetY: 3 } // Door out
    ],
    npcs: [
      { id: 'mom', name: 'Mom', sprite: '👩', x: 2, y: 2, direction: 'RIGHT', dialogueId: 'mom_default', color: '#f472b6' },
      { id: 'areli', name: 'Areli', sprite: '👧', x: 4, y: 3, direction: 'LEFT', dialogueId: 'areli_waiting', color: '#60a5fa' }
    ]
  },
  'town': {
    id: 'town',
    name: 'Lanaja Town',
    layout: TOWN_LAYOUT,
    warps: [
      { x: 3, y: 2, targetMapId: 'living_room', targetX: 3, targetY: 5 }, // House
      { x: 3, y: 7, targetMapId: 'lab', targetX: 3, targetY: 6 }, // Lab
      { x: 17, y: 14, targetMapId: 'route1', targetX: 13, targetY: 2 } // Route 1
    ],
    npcs: [
      { id: 'fat_guy', name: 'Neighbor', sprite: '👨', x: 8, y: 4, direction: 'DOWN', dialogueId: 'science_guy', color: '#34d399' },
      { id: 'old_man', name: 'Elder', sprite: '👴', x: 6, y: 8, direction: 'RIGHT', dialogueId: 'town_elder', color: '#a8a29e' },
      { id: 'youngster', name: 'Youngster', sprite: '🧢', x: 15, y: 12, direction: 'LEFT', dialogueId: 'route_warning', color: '#fbbf24' },
      { id: 'girl', name: 'Girl', sprite: '👧', x: 10, y: 3, direction: 'DOWN', dialogueId: 'flower_girl', color: '#f472b6' }
    ]
  },
  'lab': {
    id: 'lab',
    name: 'Prof. Jorjan\'s Lab',
    layout: LAB_LAYOUT,
    warps: [
      { x: 3, y: 6, targetMapId: 'town', targetX: 3, targetY: 9 } // Exit to Town (3,9)
    ],
    npcs: [
      { id: 'prof', name: 'Prof. Jorjan', sprite: '👨‍🔬', x: 3, y: 1, direction: 'DOWN', dialogueId: 'prof_intro', color: '#e5e7eb' }
    ]
  },
  'route1': {
    id: 'route1',
    name: 'Route 1',
    layout: ROUTE_1_LAYOUT,
    warps: [
      { x: 13, y: 1, targetMapId: 'town', targetX: 17, targetY: 13 }, // Back to Town
      { x: 13, y: 14, targetMapId: 'route2', targetX: 13, targetY: 0 } // To Route 2
    ],
    npcs: []
  },
  'route2': {
    id: 'route2', name: 'Route 2 (Forest)', layout: ROUTE_2_LAYOUT,
    warps: [{ x: 13, y: 0, targetMapId: 'route1', targetX: 13, targetY: 13 }, { x: 13, y: 9, targetMapId: 'route3', targetX: 1, targetY: 1 }],
    npcs: [{ id: 'bug_catcher', name: 'Bug Catcher', sprite: '👦', x: 5, y: 4, direction: 'RIGHT', dialogueId: 'bug_catcher_intro', color: '#a3e635' }]
  },
  'route3': {
    id: 'route3', name: 'Route 3 (Rocky)', layout: ROUTE_3_LAYOUT,
    warps: [{ x: 1, y: 1, targetMapId: 'route2', targetX: 13, targetY: 8 }, { x: 13, y: 8, targetMapId: 'route4', targetX: 13, targetY: 1 }],
    npcs: []
  },
  'route4': {
    id: 'route4', name: 'Route 4 (Cave)', layout: ROUTE_4_LAYOUT,
    warps: [{ x: 13, y: 1, targetMapId: 'route3', targetX: 13, targetY: 7 }, { x: 1, y: 7, targetMapId: 'route5', targetX: 1, targetY: 1 }],
    npcs: [{ id: 'hiker', name: 'Hiker', sprite: '🧗', x: 7, y: 4, direction: 'DOWN', dialogueId: 'hiker_cave', color: '#92400e' }]
  },
  'route5': {
    id: 'route5', name: 'Route 5 (Bridge)', layout: ROUTE_5_LAYOUT,
    warps: [{ x: 1, y: 1, targetMapId: 'route4', targetX: 1, targetY: 6 }, { x: 1, y: 6, targetMapId: 'route6', targetX: 13, targetY: 1 }],
    npcs: []
  },
  'route6': {
    id: 'route6', name: 'Route 6 (Meadow)', layout: ROUTE_6_LAYOUT,
    warps: [{ x: 13, y: 1, targetMapId: 'route5', targetX: 1, targetY: 5 }, { x: 1, y: 6, targetMapId: 'route7', targetX: 1, targetY: 2 }],
    npcs: [{ id: 'lass', name: 'Lass', sprite: '👧', x: 7, y: 3, direction: 'DOWN', dialogueId: 'lass_flowers', color: '#f9a8d4' }]
  },
  'route7': {
    id: 'route7', name: 'Route 7 (Coast)', layout: ROUTE_7_LAYOUT,
    warps: [{ x: 1, y: 2, targetMapId: 'route6', targetX: 1, targetY: 5 }, { x: 11, y: 6, targetMapId: 'route8', targetX: 1, targetY: 1 }],
    npcs: []
  },
  'route8': {
    id: 'route8', name: 'Route 8 (Mountain)', layout: ROUTE_8_LAYOUT,
    warps: [{ x: 1, y: 1, targetMapId: 'route7', targetX: 11, targetY: 5 }, { x: 13, y: 6, targetMapId: 'route9', targetX: 1, targetY: 1 }],
    npcs: []
  },
  'route9': {
    id: 'route9', name: 'Route 9 (Maze)', layout: ROUTE_9_LAYOUT,
    warps: [{ x: 1, y: 1, targetMapId: 'route8', targetX: 13, targetY: 5 }, { x: 13, y: 7, targetMapId: 'route10', targetX: 7, targetY: 7 }],
    npcs: []
  },
  'route10': {
    id: 'route10', name: 'Route 10 (Victory)', layout: ROUTE_10_LAYOUT,
    warps: [{ x: 7, y: 7, targetMapId: 'route9', targetX: 13, targetY: 6 }],
    npcs: [{ id: 'champion', name: 'Champion', sprite: '👑', x: 7, y: 4, direction: 'DOWN', dialogueId: 'champion_intro', color: '#ef4444' }]
  }
};

// --- STORY & DIALOGUE ---

export const STORY_SCENES: Record<string, StoryScene> = {
  // Intro Sequence
  'intro_01': {
    id: 'intro_01',
    lines: [
      { speaker: 'Mom', text: 'Harold! Harold Lanaja! Gising na, tanghali na oh!', expression: 'happy' },
      { speaker: 'Mom', text: 'Areli Jean is waiting downstairs. Excited na yun pumunta kay Prof Jorjan.', expression: 'neutral' }
    ],
    choices: [
      { text: '5 minutes pa...', nextSceneId: 'intro_01_lazy' },
      { text: 'Opo, babangon na!', nextSceneId: 'intro_02' }
    ]
  },
  'intro_01_lazy': {
    id: 'intro_01_lazy',
    lines: [
      { speaker: 'Mom', text: 'Hay naku, ang tigas ng ulo. Bahala ka, mauubusan ka ng Pokemon!', expression: 'angry' }
    ],
    nextSceneId: 'intro_02'
  },
  'intro_02': {
    id: 'intro_02',
    lines: [
      { speaker: 'System', text: 'You quickly dressed and went downstairs.', expression: 'neutral' }
    ],
    questUpdate: 'Go downstairs to meet Areli.'
  },
  
  // Living Room Interactions
  'areli_waiting': {
    id: 'areli_waiting',
    lines: [
      { speaker: 'Areli', text: 'Finally! Ang bagal mo naman, Kuya Harold! You move like a Slowpoke.', expression: 'happy' },
      { speaker: 'Harold', text: 'Relax lang. Hindi naman tatakbo yung lab, di ba?', expression: 'neutral' },
      { speaker: 'Areli', text: 'No, but I want the best pick! Prof Jorjan said he has new rare imports today.', expression: 'happy' },
      { speaker: 'Areli', text: 'Mauuna na ako! Catch me if you can!', expression: 'happy' }
    ],
    questUpdate: 'Go to Prof. Jorjan\'s Lab.'
  },
  'mom_default': {
    id: 'mom_default',
    lines: [
      { speaker: 'Mom', text: 'Ingat kayo ni Areli ha? Don\'t forget to change your underwear!', expression: 'happy' }
    ]
  },

  // Lab Interaction
  'prof_intro': {
    id: 'prof_intro',
    lines: [
      { speaker: 'Prof. Jorjan', text: 'Welcome, Harold! Good timing.', expression: 'happy' },
      { speaker: 'Prof. Jorjan', text: 'Areli is already asking about the starters. Grabe, hyper.', expression: 'neutral' },
      { speaker: 'Areli', text: 'Prof, tama na ang science talk! Can we pick our partners na?', expression: 'happy' },
      { speaker: 'Prof. Jorjan', text: 'Okay, okay. Harold, choose your partner.', expression: 'neutral' }
    ],
    choices: [
      { text: 'Pikachu (Electric)', nextSceneId: 'pick_pikachu', effect: 'GIVE_POKEMON' },
      { text: 'Charmander (Fire)', nextSceneId: 'pick_charmander', effect: 'GIVE_POKEMON' }
    ]
  },
  'pick_pikachu': {
    id: 'pick_pikachu',
    lines: [
       { speaker: 'Prof. Jorjan', text: 'Excellent choice! Pikachu is full of energy.', expression: 'happy' },
       { speaker: 'Areli', text: 'Then I\'ll pick something strong against it! Strategy tawag dyan, Kuya!', expression: 'happy' }
    ],
    nextSceneId: 'rival_battle_start'
  },
  'pick_charmander': {
    id: 'pick_charmander',
    lines: [
       { speaker: 'Prof. Jorjan', text: 'Ah, Charmander. A fiery spirit!', expression: 'happy' },
       { speaker: 'Areli', text: 'Then I\'ll pick Squirtle! Basa ka dyan, Kuya!', expression: 'happy' }
    ],
    nextSceneId: 'rival_battle_start'
  },
  'rival_battle_start': {
    id: 'rival_battle_start',
    lines: [
      { speaker: 'Areli', text: 'Kuya Harold, let\'s test them out! Battle tayo, ngayon na!', expression: 'happy' }
    ],
    triggerBattle: true
  },
  'science_guy': {
    id: 'science_guy',
    lines: [
      { speaker: 'Neighbor', text: 'Science is amazing! You can now store Pokémon in the PC.', expression: 'happy' },
      { speaker: 'Neighbor', text: 'The road ahead is long. Route 1 leads to the great forest.', expression: 'neutral' }
    ],
    questUpdate: 'Explore Route 1 and beyond.'
  },
  'town_elder': {
    id: 'town_elder',
    lines: [
      { speaker: 'Elder', text: 'Lanaja Town used to be much smaller. Prof. Jorjan put us on the map!', expression: 'happy' },
      { speaker: 'Elder', text: 'Respect the wild Pokémon, and they will respect you.', expression: 'neutral' }
    ]
  },
  'route_warning': {
    id: 'route_warning',
    lines: [
      { speaker: 'Youngster', text: 'Hey! Are you going to Route 1?', expression: 'neutral' },
      { speaker: 'Youngster', text: 'I heard there are strong Pidgeys there. Be careful!', expression: 'angry' }
    ]
  },
  'flower_girl': {
    id: 'flower_girl',
    lines: [
      { speaker: 'Girl', text: 'The flowers here smell so nice!', expression: 'happy' },
      { speaker: 'Girl', text: 'I wish I had a Grass-type Pokémon to help them grow.', expression: 'neutral' }
    ]
  },
  'bug_catcher_intro': {
    id: 'bug_catcher_intro',
    lines: [
      { speaker: 'Bug Catcher', text: 'I saw a Caterpie! Did you see it?', expression: 'happy' }
    ]
  },
  'hiker_cave': {
    id: 'hiker_cave',
    lines: [
      { speaker: 'Hiker', text: 'This cave connects the mountains. Watch out for Zubats!', expression: 'neutral' }
    ]
  },
  'lass_flowers': {
    id: 'lass_flowers',
    lines: [
      { speaker: 'Lass', text: 'These flowers are so pretty! My Pokemon loves them.', expression: 'happy' }
    ]
  },
  'champion_intro': {
    id: 'champion_intro',
    lines: [
      { speaker: 'Champion', text: 'Welcome to the League! You have traveled far.', expression: 'happy' },
      { speaker: 'Champion', text: 'Are you ready to challenge me?', expression: 'neutral' }
    ],
    choices: [
      { text: 'Yes!', nextSceneId: 'champion_battle' },
      { text: 'Not yet.', nextSceneId: 'champion_wait' }
    ]
  },
  'champion_wait': {
    id: 'champion_wait',
    lines: [{ speaker: 'Champion', text: 'Prepare yourself then.', expression: 'neutral' }]
  },
  'champion_battle': {
    id: 'champion_battle',
    lines: [{ speaker: 'Champion', text: 'Let us begin!', expression: 'happy' }],
    triggerBattle: true
  }
};

export const INITIAL_PLAYER_POKEMON: Pokemon = {
  id: 'starter-0',
  name: 'Unknown',
  sprite: '❓',
  hp: 20,
  maxHp: 20,
  level: 5,
  type: 'Normal',
  exp: 0,
  maxExp: 100,
  moves: []
};

export const WILD_POKEMON_TEMPLATES: Partial<Pokemon>[] = [
  { name: 'Ratata', sprite: '🐀', type: 'Normal' },
  { name: 'Pidgey', sprite: '🐦', type: 'Flying' },
  { name: 'Caterpie', sprite: '🐛', type: 'Bug' },
];

// Audio Assets (Placeholders - Replace with real URLs)
export const BGM_TRACKS = {
  'town': 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/25.ogg', // Placeholder: Pikachu Cry
  'route': 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/1.ogg', // Placeholder: Bulbasaur Cry
  'battle': 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/4.ogg', // Placeholder: Charmander Cry
  'victory': 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/7.ogg', // Placeholder: Squirtle Cry
  'bedroom': 'https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/133.ogg', // Placeholder: Eevee Cry
};

export const MAP_BGM: Record<string, string> = {
  'bedroom': 'bedroom',
  'town': 'town',
  'lab': 'town',
  'route1': 'route',
  'route2': 'route',
  'route3': 'route',
  'route4': 'route', // Cave
  'route5': 'route',
  'route6': 'route',
  'route7': 'route',
  'route8': 'route',
  'route9': 'route',
  'route10': 'route', // Victory Road
};