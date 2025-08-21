
export enum GameState {
  START_SCREEN,
  LOADING_MISSION,
  SHOWING_MISSION,
  LEVEL_CLEARED,
  BOSS_APPROACHING,
  PLAYING,
  GAME_OVER_LOADING_ANALYSIS,
  GAME_OVER_SHOWING_ANALYSIS,
}

export type LevelType = 'normal' | 'boss';

export interface GameObject {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Player extends GameObject {
  health: number;
  score: number;
  isShieldActive?: boolean;
  shieldHealth?: number;
  torpedoes?: number;
}

export interface Enemy extends GameObject {
  type: 'basic' | 'shooter' | 'fast' | 'boss';
  health: number;
  maxHealth?: number; 
  points: number;
  vx?: number; 
  vy?: number; 
  lastActionTime?: number;
  imagePath?: string;
}

export interface Boss extends Enemy {
  // Boss-specific properties can be added here
}

export type ProjectileType = 'player' | 'enemy' | 'torpedo';

export interface Projectile extends GameObject {
  projectileType: ProjectileType;
  vy: number;
  vx?: number;
  damage: number;
}

export interface Star {
  id: string;
  x: number;
  y: number;
  size: number;
  opacity: number;
  speed: number;
}

export enum PowerUpType {
  Shield = 'shield',
  Torpedo = 'torpedo',
}

export interface Pickup extends GameObject {
  type: PowerUpType;
  imagePath: string;
}

export interface Explosion extends GameObject {
  imagePath: string;
  createdAt: number;
  duration: number;
  rotation?: number;
}
