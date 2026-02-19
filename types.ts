export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface Position {
  x: number;
  y: number;
}

export interface Move {
  name: string;
  power: number;
  type: string;
  accuracy: number;
}

export interface Pokemon {
  id: string;
  name: string;
  sprite: string; // Emoji or URL
  hp: number;
  maxHp: number;
  level: number;
  moves: Move[];
  type: string;
  exp: number;
  maxExp: number;
}

export interface Tile {
  type: 'GRASS' | 'PATH' | 'WATER' | 'WALL' | 'FLOWER' | 'DOOR' | 'FLOOR' | 'RUG' | 'STAIRS' | 'PC' | 'TABLE' | 'TREE' | 'FENCE' | 'SAND' | 'BOOKSHELF' | 'SIGN' | 'BUILDING';
  walkable: boolean;
  encounterRate: number; // 0 to 1
  sprite: string;
  color: string;
}

export enum GameMode {
  ROAMING = 'ROAMING',
  BATTLE = 'BATTLE',
  DIALOG = 'DIALOG',
  MENU = 'MENU',
  POKEDEX = 'POKEDEX',
  PARTY = 'PARTY',
  TRANSITION = 'TRANSITION',
}

export interface PokedexEntry {
  id: string; // Using name as ID for simplicity in this version
  name: string;
  sprite: string;
  type: string;
  description: string;
  seenCount: number;
  caughtCount: number;
}

export interface LogEntry {
  text: string;
  type: 'info' | 'damage' | 'effect';
}

export interface Warp {
  x: number;
  y: number;
  targetMapId: string;
  targetX: number;
  targetY: number;
}

export interface NPC {
  id: string;
  name: string;
  sprite: string;
  x: number;
  y: number;
  direction: Direction;
  dialogueId?: string; // If interacting triggers a specific dialogue
  color?: string; // For custom character rendering
}

export interface MapData {
  id: string;
  name: string;
  layout: number[][];
  warps: Warp[];
  npcs: NPC[];
}

// Story Types
export interface Choice {
  text: string;
  nextSceneId: string;
  effect?: 'HEAL' | 'GIVE_POKEMON';
}

export interface DialogueLine {
  speaker: string;
  text: string;
  expression?: 'happy' | 'sad' | 'angry' | 'neutral';
}

export interface StoryScene {
  id: string;
  lines: DialogueLine[];
  choices?: Choice[];
  nextSceneId?: string;
  triggerBattle?: boolean;
  questUpdate?: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
}

export type Inventory = Record<string, number>;