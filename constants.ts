// Game Area
export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;

// Player
export const PLAYER_WIDTH = 50; // Adjusted for new sprite
export const PLAYER_HEIGHT = 50; // Adjusted for new sprite
export const PLAYER_SHIP_IMAGE = '/images/player_icon.png'; 
export const PLAYER_SPEED = 10;
export const PLAYER_INITIAL_HEALTH = 100;
export const PLAYER_PROJECTILE_SPEED = 15;
export const PLAYER_PROJECTILE_DAMAGE = 10;
export const PLAYER_FIRE_RATE = 150; // milliseconds
export const PLAYER_PROJECTILE_IMAGE = '/images/player_laser.png';

// Enemy
export const ENEMY_WIDTH = 50; 
export const ENEMY_HEIGHT = 50; 
export const ENEMY_BASIC_SHIP_IMAGE = '/images/enemy_icon.png';
export const ENEMY_SHOOTER_SHIP_IMAGE = '/images/enemy_icon_multi.png';
export const ENEMY_SPAWN_INTERVAL = 1200; 
export const ENEMY_BASE_SPEED = 1.5;
export const ENEMY_PROJECTILE_SPEED = 7;
export const ENEMY_PROJECTILE_DAMAGE = 10;
export const ENEMY_PROJECTILE_IMAGE = '/images/enemy_laser.png';
export const ENEMY_SHOOT_CHANCE_PER_FRAME = 0.005; 
export const ENEMY_BASE_HEALTH = 10;
export const ENEMY_BASIC_POINTS = 50;
export const ENEMY_SHOOTER_POINTS = 75;
export const ENEMY_FAST_POINTS = 100;

// Projectiles
export const PROJECTILE_WIDTH = 8;
export const PROJECTILE_HEIGHT = 24;
export const TORPEDO_PROJECTILE_WIDTH = 12;
export const TORPEDO_PROJECTILE_HEIGHT = 30;


// Stars
export const NUM_STARS = 120;

// Gemini Model Names
export const GEMINI_TEXT_MODEL = 'gemini-2.5-flash-preview-04-17';

// Level and Boss Constants
export const BOSS_LEVEL_INTERVAL = 3; 
export const NORMAL_LEVEL_ENEMY_QUOTA = 15; 

export const BOSS_WIDTH = 120;
export const BOSS_HEIGHT = 120; 
export const BOSS_BASE_HEALTH = 300; 
export const BOSS_POINTS = 1000;     
export const BOSS_PROJECTILE_SPEED = 8;
export const BOSS_PROJECTILE_DAMAGE = 15;
export const BOSS_FIRE_RATE = 800; 

export const BOSS_IMAGES = [
  '/images/boss_trump.jpg',
  '/images/boss_musk.jpg',
  '/images/boss_hawking.jpg',
  '/images/boss_hitler.jpg',
  '/images/boss_pope.jpg',
  '/images/boss_mohanlal.jpg',
];

export const LEVEL_TRANSITION_DELAY = 3000;

// Pickups
export const SHIELD_PICKUP_IMAGE = '/images/shield_icon.png';
export const TORPEDO_PICKUP_IMAGE = '/images/torpedo_icon.png';
export const PICKUP_WIDTH = 30;
export const PICKUP_HEIGHT = 30;
export const PICKUP_DROP_CHANCE = 0.2; // 20% chance
export const PICKUP_SPEED = 1.5;
export const SHIELD_HEALTH_BONUS = 50; // Shield provides 50 extra HP
export const INITIAL_TORPEDO_COUNT = 3;
export const TORPEDO_DAMAGE = 60; // Torpedoes are powerful
export const TORPEDO_SPEED = 10;
export const TORPEDO_FIRE_KEY = 'x'; // Press 'X' to fire torpedo

// Explosions
export const EXPLOSION_ENEMY_DEATH_IMAGE = '/images/explosion_red_dot.png';
export const EXPLOSION_PLAYER_DEATH_IMAGE = '/images/explosion_green_ring.png';
export const EXPLOSION_PROJECTILE_IMPACT_PLAYER_IMAGE = '/images/explosion_green_dot.png'; // Player projectile hits enemy
export const EXPLOSION_PROJECTILE_IMPACT_ENEMY_IMAGE = '/images/explosion_red_dot.png';   // Enemy projectile hits player
export const EXPLOSION_TORPEDO_IMPACT_IMAGE = '/images/explosion_green_ring.png'; // Torpedo impact
export const EXPLOSION_DURATION = 300; // ms
export const EXPLOSION_ENEMY_DEATH_SIZE = 50;
export const EXPLOSION_PLAYER_DEATH_SIZE = 100;
export const EXPLOSION_IMPACT_SIZE = 30;
export const EXPLOSION_TORPEDO_SIZE = 70;

// Background Images
// Ensure these files exist in your `public/images/` folder.
// Rename your image files to match these exact names.

export const APP_WIDE_BACKGROUND_IMAGE = '/images/planet5.jpg'; // General background for the entire page (e.g., a large captivating space battle scene).

// This image is used for the game area (800x600 box) during menu states (Start Screen, Mission Briefing, Game Over, etc.)
// User expectation: "the space station in a purple nebula" (e.g., your Everspace-like image).
export const MENU_AREA_BACKGROUND_IMAGE = '/images/menu_background.jpg'; 

// These images cycle as backgrounds for the game area (800x600 box) when actively PLAYING a level.
export const LEVEL_SPECIFIC_BACKGROUND_IMAGES = [
  // User expectation for level_background_1: "spaceship near asteroids and planet, explosion".
  '/images/level_background_1.jpg', 
  // User expectation for level_background_2: "large space battle with many ships and planet".
  '/images/level_background_2.jpg', 
  // User expectation for level_background_3: "comic book style X-wings in battle".
  '/images/level_background_3.jpg', 
  // User expectation for level_background_4: If you have a fourth distinct image for level cycling.
  // Could be another general space scene or reuse/variation if fewer than 4 unique level backgrounds are available.
  '/images/level_background_4.jpg', 
];