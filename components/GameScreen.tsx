
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Player, Enemy, Projectile, GameObject, Pickup, PowerUpType, Explosion, ProjectileType } from '../types';
import {
  GAME_WIDTH, GAME_HEIGHT, PLAYER_WIDTH, PLAYER_HEIGHT, PLAYER_SPEED, PLAYER_INITIAL_HEALTH,
  PLAYER_PROJECTILE_SPEED, PLAYER_PROJECTILE_DAMAGE, PLAYER_FIRE_RATE, PLAYER_SHIP_IMAGE,
  PLAYER_PROJECTILE_IMAGE,
  ENEMY_WIDTH, ENEMY_HEIGHT, ENEMY_SPAWN_INTERVAL, ENEMY_BASE_SPEED, 
  ENEMY_BASIC_SHIP_IMAGE, ENEMY_SHOOTER_SHIP_IMAGE,
  ENEMY_PROJECTILE_SPEED, ENEMY_PROJECTILE_DAMAGE, ENEMY_PROJECTILE_IMAGE,
  ENEMY_SHOOT_CHANCE_PER_FRAME, PROJECTILE_WIDTH, PROJECTILE_HEIGHT, ENEMY_BASE_HEALTH,
  ENEMY_BASIC_POINTS, ENEMY_SHOOTER_POINTS, ENEMY_FAST_POINTS,
  NORMAL_LEVEL_ENEMY_QUOTA, BOSS_IMAGES, BOSS_BASE_HEALTH, BOSS_POINTS,
  BOSS_WIDTH, BOSS_HEIGHT, BOSS_FIRE_RATE, BOSS_PROJECTILE_DAMAGE, BOSS_PROJECTILE_SPEED,
  BOSS_LEVEL_INTERVAL,
  SHIELD_PICKUP_IMAGE, TORPEDO_PICKUP_IMAGE, PICKUP_WIDTH, PICKUP_HEIGHT, PICKUP_DROP_CHANCE,
  PICKUP_SPEED, SHIELD_HEALTH_BONUS, INITIAL_TORPEDO_COUNT, TORPEDO_DAMAGE, TORPEDO_SPEED, TORPEDO_FIRE_KEY,
  TORPEDO_PROJECTILE_WIDTH, TORPEDO_PROJECTILE_HEIGHT,
  EXPLOSION_ENEMY_DEATH_IMAGE, EXPLOSION_PLAYER_DEATH_IMAGE, EXPLOSION_PROJECTILE_IMPACT_PLAYER_IMAGE,
  EXPLOSION_PROJECTILE_IMPACT_ENEMY_IMAGE, EXPLOSION_TORPEDO_IMPACT_IMAGE, EXPLOSION_DURATION,
  EXPLOSION_ENEMY_DEATH_SIZE, EXPLOSION_PLAYER_DEATH_SIZE, EXPLOSION_IMPACT_SIZE, EXPLOSION_TORPEDO_SIZE
} from '../constants';

// const ENEMY_FAST_STYLE = "bg-green-500 border-2 border-green-300 shadow-lg shadow-green-500/70 rounded-b-md transform -skew-x-12";
// const BOSS_PROJECTILE_STYLE = "bg-orange-500 border-2 border-orange-300 shadow-xl shadow-orange-500/70 rounded-full";

interface GameScreenProps {
  currentLevel: number;
  isBossLevel: boolean;
  initialScore: number;
  onGameOver: (score: number, reason: string) => void;
  onLevelComplete: (score: number) => void;
}

const GameScreen: React.FC<GameScreenProps> = ({
  currentLevel, isBossLevel, initialScore, onGameOver, onLevelComplete
}) => {
  const [player, setPlayer] = useState<Player>({
    id: 'player', x: GAME_WIDTH / 2 - PLAYER_WIDTH / 2, y: GAME_HEIGHT - PLAYER_HEIGHT - 20,
    width: PLAYER_WIDTH, height: PLAYER_HEIGHT, health: PLAYER_INITIAL_HEALTH, score: initialScore,
    isShieldActive: false, shieldHealth: 0, torpedoes: INITIAL_TORPEDO_COUNT, // Start with initial torpedoes
  });
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [explosions, setExplosions] = useState<Explosion[]>([]);
  const [keysPressed, setKeysPressed] = useState<Record<string, boolean>>({});
  const [lastPlayerShotTime, setLastPlayerShotTime] = useState(0);
  const [lastTorpedoShotTime, setLastTorpedoShotTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  
  const [enemiesSpawnedThisLevel, setEnemiesSpawnedThisLevel] = useState(0);
  const [enemiesDefeatedThisLevel, setEnemiesDefeatedThisLevel] = useState(0);

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const gameLoopRef = useRef<number | null>(null);
  const enemySpawnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const laserSoundRef = useRef<HTMLAudioElement | null>(null);
  // const torpedoSoundRef = useRef<HTMLAudioElement | null>(null);
  // const explosionSoundRef = useRef<HTMLAudioElement | null>(null);
  // const pickupSoundRef = useRef<HTMLAudioElement | null>(null);


  const spawnBoss = useCallback(() => {
    const bossIndex = Math.max(0, (Math.floor(currentLevel / BOSS_LEVEL_INTERVAL) - 1) % BOSS_IMAGES.length);
    const bossImage = BOSS_IMAGES[bossIndex];
    const bossHealth = BOSS_BASE_HEALTH + (currentLevel * 25); // Scale boss health
    const newBoss: Enemy = {
      id: `boss-${currentLevel}`,
      x: GAME_WIDTH / 2 - BOSS_WIDTH / 2,
      y: 50,
      width: BOSS_WIDTH,
      height: BOSS_HEIGHT,
      type: 'boss',
      health: bossHealth,
      maxHealth: bossHealth,
      points: BOSS_POINTS + (currentLevel * 100),
      imagePath: bossImage,
      lastActionTime: Date.now(),
      vx: ENEMY_BASE_SPEED * 0.4, // Boss specific speed
    };
    setEnemies([newBoss]);
  }, [currentLevel]);

  useEffect(() => {
    laserSoundRef.current = new Audio('/sounds/laser.mp3'); 
    if (laserSoundRef.current) laserSoundRef.current.volume = 0.15;
    // Initialize other sounds here if added

    setPlayer(p => ({ 
        ...p, 
        health: PLAYER_INITIAL_HEALTH, // Reset health fully
        score: initialScore, 
        torpedoes: INITIAL_TORPEDO_COUNT, // Reset torpedoes
        isShieldActive: false, // Reset shield
        shieldHealth: 0,
        x: GAME_WIDTH / 2 - PLAYER_WIDTH / 2, // Reset position
        y: GAME_HEIGHT - PLAYER_HEIGHT - 20 
    }));
    setEnemies([]);
    setProjectiles([]);
    setPickups([]);
    setExplosions([]);
    setKeysPressed({}); // Clear pressed keys

    if (isBossLevel) {
      spawnBoss();
      setEnemiesSpawnedThisLevel(0); // Not relevant for boss levels
      setEnemiesDefeatedThisLevel(0);
    } else {
      setEnemiesSpawnedThisLevel(0); 
      setEnemiesDefeatedThisLevel(0); 
    }
  }, [currentLevel, isBossLevel, initialScore, spawnBoss]); 


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setIsPaused(prev => !prev);
      }
      else if (!isPaused) {
        e.preventDefault();
        setKeysPressed(prev => ({ ...prev, [e.key.toLowerCase()]: true }));
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
       if (e.key.toLowerCase() !== 'p') {
        e.preventDefault();
        setKeysPressed(prev => ({ ...prev, [e.key.toLowerCase()]: false }));
       }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isPaused]);

  const playLaserSound = useCallback(() => {
    if (laserSoundRef.current) {
      laserSoundRef.current.currentTime = 0;
      laserSoundRef.current.play().catch(console.warn);
    }
  }, []);

  const createExplosion = useCallback((x: number, y: number, size: number, imagePath: string, duration = EXPLOSION_DURATION) => {
    setExplosions(prev => [...prev, {
      id: `expl-${Date.now()}-${Math.random()}`, x, y, // Use provided x,y directly
      width: size, height: size, imagePath, createdAt: Date.now(), duration,
      rotation: Math.random() * 360
    }]);
  }, []); // Empty dependency array as setExplosions is stable and constants are used
  
  const checkCollision = (obj1: GameObject, obj2: GameObject): boolean => (
    obj1.x < obj2.x + obj2.width && obj1.x + obj1.width > obj2.x &&
    obj1.y < obj2.y + obj2.height && obj1.y + obj1.height > obj2.y
  );

  const gameLoop = useCallback(() => {
    if (isPaused) {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
      return;
    }
    const currentTime = Date.now();

    // Player Movement
    let newPlayerX = player.x, newPlayerY = player.y;
    if (keysPressed['arrowleft'] || keysPressed['a']) newPlayerX -= PLAYER_SPEED;
    if (keysPressed['arrowright'] || keysPressed['d']) newPlayerX += PLAYER_SPEED;
    if (keysPressed['arrowup'] || keysPressed['w']) newPlayerY -= PLAYER_SPEED;
    if (keysPressed['arrowdown'] || keysPressed['s']) newPlayerY += PLAYER_SPEED;
    newPlayerX = Math.max(0, Math.min(GAME_WIDTH - player.width, newPlayerX));
    newPlayerY = Math.max(0, Math.min(GAME_HEIGHT - player.height, newPlayerY));
    
    // Player Shooting
    if (keysPressed[' '] && currentTime - lastPlayerShotTime > PLAYER_FIRE_RATE) {
      setProjectiles(prev => [
        ...prev, {
          id: `p-${currentTime}`, x: newPlayerX + player.width / 2 - PROJECTILE_WIDTH / 2,
          y: newPlayerY, width: PROJECTILE_WIDTH, height: PROJECTILE_HEIGHT,
          projectileType: 'player', vy: -PLAYER_PROJECTILE_SPEED, damage: PLAYER_PROJECTILE_DAMAGE,
        }]);
      setLastPlayerShotTime(currentTime);
      playLaserSound();
    }

    // Player Torpedo
    if (keysPressed[TORPEDO_FIRE_KEY] && (player.torpedoes ?? 0) > 0 && currentTime - lastTorpedoShotTime > PLAYER_FIRE_RATE * 2.5) { // Slower torpedo fire rate
      setProjectiles(prev => [
        ...prev, {
          id: `t-${currentTime}`, x: newPlayerX + player.width / 2 - TORPEDO_PROJECTILE_WIDTH / 2,
          y: newPlayerY, width: TORPEDO_PROJECTILE_WIDTH, height: TORPEDO_PROJECTILE_HEIGHT,
          projectileType: 'torpedo', vy: -TORPEDO_SPEED, damage: TORPEDO_DAMAGE,
        }]);
      setPlayer(p => ({ ...p, torpedoes: (p.torpedoes ?? 0) - 1 }));
      setLastTorpedoShotTime(currentTime);
      // playTorpedoSound(); 
    }
    setPlayer(p => ({ ...p, x: newPlayerX, y: newPlayerY }));


    // Projectile Movement & Filtering
    setProjectiles(prev => prev
      .map(proj => ({ ...proj, y: proj.y + proj.vy, x: proj.x + (proj.vx || 0) }))
      .filter(proj => proj.y > -proj.height && proj.y < GAME_HEIGHT && proj.x > -proj.width && proj.x < GAME_WIDTH)
    );
    
    // Enemy Movement & Shooting
    setEnemies(prevEnemies => prevEnemies.map(enemy => {
      let newEx = enemy.x;
      let newEy = enemy.y;

      if (enemy.type === 'boss') {
        if(enemy.vx) newEx += enemy.vx;
        // Boss boundary check and direction reversal
        if (newEx <= 0 && (enemy.vx || 0) < 0) { // Moving left and hit left wall
            enemy.vx = Math.abs(enemy.vx || ENEMY_BASE_SPEED * 0.4);
            newEx = 0;
        } else if (newEx + enemy.width >= GAME_WIDTH && (enemy.vx || 0) > 0) { // Moving right and hit right wall
            enemy.vx = -Math.abs(enemy.vx || ENEMY_BASE_SPEED * 0.4);
            newEx = GAME_WIDTH - enemy.width;
        }

        if (currentTime - (enemy.lastActionTime || 0) > BOSS_FIRE_RATE * (1 - currentLevel * 0.02)) { // Boss fires faster on higher levels slightly
          // Multi-shot pattern for boss
          const angles = [-0.4, -0.2, 0, 0.2, 0.4]; // Wider spread
          angles.forEach(angle => {
             setProjectiles(projs => [...projs, {
                id: `b-proj-${currentTime}-${Math.random()}-${angle}`,
                x: enemy.x + enemy.width / 2 - PROJECTILE_WIDTH / 2, y: enemy.y + enemy.height,
                width: PROJECTILE_WIDTH * 1.3, height: PROJECTILE_HEIGHT * 1.3, 
                projectileType: 'enemy',
                vy: BOSS_PROJECTILE_SPEED * 0.9, // Slightly slower boss projectiles for balance
                vx: angle * (BOSS_PROJECTILE_SPEED * 0.8),
                damage: BOSS_PROJECTILE_DAMAGE + currentLevel, // Damage scales slightly
             }]);
          });
          enemy.lastActionTime = currentTime;
        }
      } else { // Regular enemies
        newEy += (enemy.type === 'fast') ? (ENEMY_BASE_SPEED * 1.8) : ENEMY_BASE_SPEED;
        if (enemy.type === 'shooter' && Math.random() < ENEMY_SHOOT_CHANCE_PER_FRAME * (1 + currentLevel * 0.05) ) { // Shoots more often on higher levels
          setProjectiles(projs => [...projs, {
            id: `e-proj-${currentTime}-${Math.random()}`,
            x: enemy.x + enemy.width / 2 - PROJECTILE_WIDTH / 2, y: enemy.y + enemy.height,
            width: PROJECTILE_WIDTH, height: PROJECTILE_HEIGHT, projectileType: 'enemy',
            vy: ENEMY_PROJECTILE_SPEED, damage: ENEMY_PROJECTILE_DAMAGE,
          }]);
        }
      }
      return { ...enemy, x: newEx, y: newEy };
    }).filter(enemy => enemy.y < GAME_HEIGHT + enemy.height && enemy.y > -ENEMY_HEIGHT * (enemy.type === 'boss' ? 3 : 1) )); // Boss can go off-screen a bit more


    // Pickup Movement & Filtering
    setPickups(prev => prev
      .map(p => ({ ...p, y: p.y + PICKUP_SPEED }))
      .filter(p => p.y < GAME_HEIGHT + p.height)
    );

    // Explosion Filtering
    setExplosions(prev => prev.filter(ex => currentTime - ex.createdAt < ex.duration));

    // Collision Detection
    let newPlayerHealth = player.health;
    let newScore = player.score;
    let newShieldHealth = player.shieldHealth ?? 0;
    let newIsShieldActive = player.isShieldActive ?? false;
    let newPlayerTorpedoes = player.torpedoes ?? 0;

    const projectilesToRemove = new Set<string>();
    const enemiesToRemove = new Set<string>();
    const pickupsToRemove = new Set<string>();
    let defeatedThisFrameCount = 0;

    // 1. Projectile vs Enemy collisions
    projectiles.forEach(proj => {
      if (projectilesToRemove.has(proj.id)) return;

      if (proj.projectileType === 'player' || proj.projectileType === 'torpedo') {
        enemies.forEach(enemy => {
          if (enemiesToRemove.has(enemy.id)) return;

          if (checkCollision(proj, enemy)) {
            projectilesToRemove.add(proj.id);
            const explosionImg = proj.projectileType === 'torpedo' ? EXPLOSION_TORPEDO_IMPACT_IMAGE : EXPLOSION_PROJECTILE_IMPACT_PLAYER_IMAGE;
            const explosionSize = proj.projectileType === 'torpedo' ? EXPLOSION_TORPEDO_SIZE : EXPLOSION_IMPACT_SIZE;
            createExplosion(proj.x + proj.width/2 - explosionSize/2, proj.y + proj.height/2 - explosionSize/2, explosionSize, explosionImg);

            let enemyCurrentHealth = enemy.health - proj.damage;
            setEnemies(prev => prev.map(e => e.id === enemy.id ? { ...e, health: enemyCurrentHealth } : e));

            if (enemyCurrentHealth <= 0) {
              enemiesToRemove.add(enemy.id);
              newScore += enemy.points;
              if (!isBossLevel) defeatedThisFrameCount++;
              createExplosion(enemy.x + enemy.width/2 - EXPLOSION_ENEMY_DEATH_SIZE/2, enemy.y + enemy.height/2 - EXPLOSION_ENEMY_DEATH_SIZE/2, EXPLOSION_ENEMY_DEATH_SIZE, EXPLOSION_ENEMY_DEATH_IMAGE);

              if (Math.random() < PICKUP_DROP_CHANCE) {
                const pickupType = Math.random() < 0.6 ? PowerUpType.Shield : PowerUpType.Torpedo; // Slightly more shields
                const pickupImage = pickupType === PowerUpType.Shield ? SHIELD_PICKUP_IMAGE : TORPEDO_PICKUP_IMAGE;
                setPickups(prev => [...prev, {
                  id: `pickup-${Date.now()}-${Math.random()}`,
                  x: enemy.x + enemy.width / 2 - PICKUP_WIDTH / 2,
                  y: enemy.y + enemy.height / 2 - PICKUP_HEIGHT / 2,
                  width: PICKUP_WIDTH,
                  height: PICKUP_HEIGHT,
                  type: pickupType,
                  imagePath: pickupImage,
                }]);
              }
            }
          }
        });
      }
      // 2. Projectile (enemy) vs Player collisions
      else if (proj.projectileType === 'enemy') {
        if (checkCollision(proj, player)) {
          projectilesToRemove.add(proj.id);
          createExplosion(proj.x + proj.width/2 - EXPLOSION_IMPACT_SIZE/2, proj.y + proj.height/2 - EXPLOSION_IMPACT_SIZE/2, EXPLOSION_IMPACT_SIZE, EXPLOSION_PROJECTILE_IMPACT_ENEMY_IMAGE);

          if (newIsShieldActive && newShieldHealth > 0) {
            newShieldHealth -= proj.damage;
            if (newShieldHealth <= 0) {
              const spilloverDamage = Math.abs(newShieldHealth); // Damage that broke the shield
              newIsShieldActive = false;
              newShieldHealth = 0;
              newPlayerHealth -= spilloverDamage; // Apply spillover
            }
          } else {
            newPlayerHealth -= proj.damage;
          }
        }
      }
    });

    // 3. Enemy vs Player collisions
    enemies.forEach(enemy => {
      if (enemiesToRemove.has(enemy.id)) return; // Already marked for removal (e.g. by projectile)
      if (checkCollision(enemy, player)) {
        if (!enemiesToRemove.has(enemy.id)) { // Only process if not already handled
             createExplosion(enemy.x + enemy.width/2 - EXPLOSION_ENEMY_DEATH_SIZE/2, enemy.y + enemy.height/2 - EXPLOSION_ENEMY_DEATH_SIZE/2, EXPLOSION_ENEMY_DEATH_SIZE, EXPLOSION_ENEMY_DEATH_IMAGE);
             enemiesToRemove.add(enemy.id); // Enemy is destroyed on collision
        }
        
        const collisionDamage = enemy.type === 'boss' ? PLAYER_INITIAL_HEALTH / 3 : (enemy.health > 0 ? enemy.health / 2 : ENEMY_BASE_HEALTH) ; 

        if (newIsShieldActive && newShieldHealth > 0) {
          newShieldHealth -= collisionDamage; 
          if (newShieldHealth <= 0) {
            const spilloverDamage = Math.abs(newShieldHealth);
            newIsShieldActive = false;
            newShieldHealth = 0;
            newPlayerHealth -= spilloverDamage;
          }
        } else {
          newPlayerHealth -= collisionDamage;
        }
      }
    });

    // 4. Pickup vs Player collisions
    pickups.forEach(pickup => {
      if (pickupsToRemove.has(pickup.id)) return;
      if (checkCollision(pickup, player)) {
        pickupsToRemove.add(pickup.id);
        if (pickup.type === PowerUpType.Shield) {
          newIsShieldActive = true;
          newShieldHealth = Math.min(PLAYER_INITIAL_HEALTH, (player.shieldHealth || 0) + SHIELD_HEALTH_BONUS); 
        } else if (pickup.type === PowerUpType.Torpedo) {
          newPlayerTorpedoes = (player.torpedoes || 0) + INITIAL_TORPEDO_COUNT;
        }
        // playPickupSound();
      }
    });
    
    // Update player state
    setPlayer(p => ({
      ...p,
      health: Math.max(0, newPlayerHealth), 
      score: newScore,
      isShieldActive: newIsShieldActive,
      shieldHealth: Math.max(0, newShieldHealth),
      torpedoes: newPlayerTorpedoes,
    }));

    // Filter out removed entities
    setProjectiles(prev => prev.filter(p => !projectilesToRemove.has(p.id)));
    setEnemies(prev => prev.filter(e => !enemiesToRemove.has(e.id)));
    setPickups(prev => prev.filter(p => !pickupsToRemove.has(p.id)));

    // Update defeated enemies count for the level (only if not boss level)
    if (defeatedThisFrameCount > 0 && !isBossLevel) {
      setEnemiesDefeatedThisLevel(prev => prev + defeatedThisFrameCount);
    }
    
    // Game Over Check
    if (newPlayerHealth <= 0) {
      createExplosion(player.x + player.width/2 - EXPLOSION_PLAYER_DEATH_SIZE/2, player.y + player.height/2 - EXPLOSION_PLAYER_DEATH_SIZE/2, EXPLOSION_PLAYER_DEATH_SIZE, EXPLOSION_PLAYER_DEATH_IMAGE);
      onGameOver(newScore, "Player ship destroyed");
      if (gameLoopRef.current !== null) {
        cancelAnimationFrame(gameLoopRef.current);
      }
      return; 
    }

    // Level Complete Check
    const remainingEnemies = enemies.filter(e => !enemiesToRemove.has(e.id));
    if (isBossLevel) {
      const bossDefeated = !remainingEnemies.some(e => e.type === 'boss');
      if (enemies.length > 0 && bossDefeated && remainingEnemies.length === 0) { 
         onLevelComplete(newScore);
         if (gameLoopRef.current !== null) {
           cancelAnimationFrame(gameLoopRef.current);
         }
         return; 
      }
    } else {
      // Check if enough enemies defeated AND all spawned enemies are cleared
      if (enemiesDefeatedThisLevel >= NORMAL_LEVEL_ENEMY_QUOTA && 
          enemiesSpawnedThisLevel >= NORMAL_LEVEL_ENEMY_QUOTA && 
          remainingEnemies.length === 0) {
         onLevelComplete(newScore);
         if (gameLoopRef.current !== null) {
           cancelAnimationFrame(gameLoopRef.current);
         }
         return;
      }
    }
    
    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [
    player, keysPressed, lastPlayerShotTime, lastTorpedoShotTime, projectiles, enemies, pickups, isPaused,
    onGameOver, onLevelComplete, playLaserSound, createExplosion, isBossLevel, 
    enemiesDefeatedThisLevel, enemiesSpawnedThisLevel, 
    currentLevel, 
  ]);

  // Enemy Spawning Logic (for non-boss levels)
  useEffect(() => {
    if (isBossLevel || isPaused || enemiesSpawnedThisLevel >= NORMAL_LEVEL_ENEMY_QUOTA) {
      if (enemySpawnTimerRef.current !== null) {
        clearTimeout(enemySpawnTimerRef.current);
      }
      return;
    }

    const spawnEnemy = () => {
      // Check again to prevent over-spawning if state updates slowly
      if (enemiesSpawnedThisLevel >= NORMAL_LEVEL_ENEMY_QUOTA || enemies.length >= 8) { // Limit max on screen slightly higher
        return;
      }

      const enemyTypeRoll = Math.random();
      let newEnemyType: 'basic' | 'shooter' | 'fast';
      let enemyImage: string;
      let enemyHealth = ENEMY_BASE_HEALTH + currentLevel * 2.5; // Slightly more health scaling
      let enemyPoints: number;

      if (enemyTypeRoll < 0.45) { 
        newEnemyType = 'basic';
        enemyImage = ENEMY_BASIC_SHIP_IMAGE;
        enemyPoints = ENEMY_BASIC_POINTS;
      } else if (enemyTypeRoll < 0.80) { 
        newEnemyType = 'shooter';
        enemyImage = ENEMY_SHOOTER_SHIP_IMAGE;
        enemyHealth *= 1.25;
        enemyPoints = ENEMY_SHOOTER_POINTS;
      } else { 
        newEnemyType = 'fast';
        enemyImage = ENEMY_BASIC_SHIP_IMAGE; // Can use a distinct image for fast type
        enemyHealth *= 0.85;
        enemyPoints = ENEMY_FAST_POINTS;
      }
      
      setEnemies(prev => [...prev, {
        id: `enemy-${Date.now()}-${Math.random()}`,
        x: Math.random() * (GAME_WIDTH - ENEMY_WIDTH),
        y: -ENEMY_HEIGHT,
        width: ENEMY_WIDTH,
        height: ENEMY_HEIGHT,
        type: newEnemyType,
        health: enemyHealth,
        maxHealth: enemyHealth,
        points: enemyPoints + currentLevel * 5, // Points scale slightly
        imagePath: enemyImage,
      }]);
      setEnemiesSpawnedThisLevel(prev => prev + 1);
    };

    // Only set a new timeout if we are still under quota
    if (enemiesSpawnedThisLevel < NORMAL_LEVEL_ENEMY_QUOTA) {
        enemySpawnTimerRef.current = setTimeout(spawnEnemy, ENEMY_SPAWN_INTERVAL / (1 + currentLevel * 0.12)); 
    }
    
    return () => {
      if (enemySpawnTimerRef.current !== null) {
        clearTimeout(enemySpawnTimerRef.current);
      }
    };
  }, [enemies, enemiesSpawnedThisLevel, isBossLevel, isPaused, currentLevel, NORMAL_LEVEL_ENEMY_QUOTA]);

  // Main game loop starter
  useEffect(() => {
    if (!isPaused) { 
        gameLoopRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (gameLoopRef.current !== null) {
        cancelAnimationFrame(gameLoopRef.current);
      }
      // This clearTimeout might be redundant if the enemy spawner useEffect already cleared it,
      // but it's safe to call it again.
      if (enemySpawnTimerRef.current !== null) {
        clearTimeout(enemySpawnTimerRef.current);
      }
    };
  }, [gameLoop, isPaused]); 

  // Pause overlay and cursor handling
  useEffect(() => {
    const gameArea = gameAreaRef.current;
    if (gameArea) {
      if (isPaused) {
        gameArea.classList.remove('game-cursor-none');
      } else {
        gameArea.classList.add('game-cursor-none');
        gameArea.focus(); // Try to keep focus for key events
      }
    }
  }, [isPaused]);

  const getProjectileImage = (type: ProjectileType) => {
    switch (type) {
      case 'player': return PLAYER_PROJECTILE_IMAGE;
      case 'enemy': return ENEMY_PROJECTILE_IMAGE;
      case 'torpedo': return PLAYER_PROJECTILE_IMAGE; // Could be TORPEDO_PROJECTILE_IMAGE if you have one
      default: return ''; // Should not happen
    }
  };


  return (
    <div 
        ref={gameAreaRef} 
        className="relative w-full h-full overflow-hidden game-cursor-none focus:outline-none"
        style={{ imageRendering: 'pixelated' }} 
        tabIndex={-1} // Make div focusable for keyboard events
    >
      {/* Player */}
      <div
        className="absolute"
        style={{
          left: player.x, top: player.y, width: player.width, height: player.height,
          backgroundImage: `url(${PLAYER_SHIP_IMAGE})`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat',
        }}
        aria-label="Player Ship"
      >
        {player.isShieldActive && player.shieldHealth && player.shieldHealth > 0 && (
          <div 
            className="absolute -inset-1.5 border-2 border-cyan-400 rounded-full animate-pulse opacity-75 pointer-events-none"
            style={{boxShadow: '0 0 10px #22d3ee, 0 0 15px #22d3ee'}}
            aria-hidden="true"
          />
        )}
      </div>

      {/* Enemies */}
      {enemies.map(enemy => (
        <div key={enemy.id} className="absolute" style={{ left: enemy.x, top: enemy.y, width: enemy.width, height: enemy.height }}>
          <img 
            src={enemy.imagePath || (enemy.type === 'shooter' ? ENEMY_SHOOTER_SHIP_IMAGE : ENEMY_BASIC_SHIP_IMAGE)} 
            alt={`Enemy ship type ${enemy.type}`} 
            className="w-full h-full object-contain" // Use object-contain for better aspect ratio
          />
          {/* Boss Health Bar */}
          {enemy.type === 'boss' && typeof enemy.maxHealth === 'number' && enemy.maxHealth > 0 && (
            <div className="absolute -top-3.5 left-0 w-full h-2.5 bg-gray-700 rounded overflow-hidden border border-red-700 pointer-events-none">
              <div
                className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-200 ease-linear"
                style={{ width: `${Math.max(0,(enemy.health / enemy.maxHealth)) * 100}%` }}
                aria-label={`Boss health: ${Math.round((enemy.health / enemy.maxHealth) * 100)}%`}
              ></div>
            </div>
          )}
           {/* Regular Enemy Health Bar (Optional, can be too cluttered) */}
           {/* {enemy.type !== 'boss' && typeof enemy.maxHealth === 'number' && enemy.health < enemy.maxHealth && (
            <div className="absolute -bottom-2 left-0 w-full h-1 bg-gray-600 rounded">
              <div
                className="h-full bg-red-400"
                style={{ width: `${(enemy.health / enemy.maxHealth) * 100}%` }}
              ></div>
            </div>
          )} */}
        </div>
      ))}

      {/* Projectiles */}
      {projectiles.map(proj => (
        <div
          key={proj.id}
          className="absolute"
          aria-hidden="true" // Decorative
          style={{
            left: proj.x, top: proj.y,
            width: proj.projectileType === 'torpedo' ? TORPEDO_PROJECTILE_WIDTH : PROJECTILE_WIDTH,
            height: proj.projectileType === 'torpedo' ? TORPEDO_PROJECTILE_HEIGHT : PROJECTILE_HEIGHT,
            backgroundImage: `url(${getProjectileImage(proj.projectileType)})`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            transform: proj.projectileType === 'enemy' ? 'rotate(180deg)' : 'none',
          }}
        />
      ))}

      {/* Pickups */}
      {pickups.map(pickup => (
         <img 
          key={pickup.id} 
          src={pickup.imagePath} 
          alt={`${pickup.type} power-up`} 
          className="absolute animate-bounce" // Changed to bounce for more attention
          style={{ left: pickup.x, top: pickup.y, width: pickup.width, height: pickup.height }}
        />
      ))}

      {/* Explosions */}
      {explosions.map(exp => (
        <div
          key={exp.id}
          className="absolute bg-contain bg-no-repeat bg-center pointer-events-none"
          aria-hidden="true" // Decorative
          style={{
            left: exp.x, top: exp.y, width: exp.width, height: exp.height,
            backgroundImage: `url(${exp.imagePath})`,
            transform: `rotate(${exp.rotation || 0}deg) scale(${1 + (Date.now() - exp.createdAt) / exp.duration * 0.3})`, 
            opacity: Math.max(0, 1 - (Date.now() - exp.createdAt) / exp.duration),
          }}
        />
      ))}

      {/* HUD */}
      <div className="absolute top-3 left-3 text-sm sm:text-base text-lime-300 p-2 bg-black bg-opacity-60 rounded-md font-orbitron shadow-lg z-20">
        <p>Score: <span className="text-white">{player.score}</span></p>
        <p>Health: <span className={player.health < PLAYER_INITIAL_HEALTH / 3 ? "text-red-500 animate-pulse" : "text-white"}>{player.health}</span></p>
        {player.isShieldActive && typeof player.shieldHealth === 'number' && player.shieldHealth > 0 && <p>Shield: <span className="text-cyan-300">{player.shieldHealth}</span></p>}
        <p>Torpedoes: <span className="text-orange-400">{player.torpedoes || 0}</span></p>
        <p>Level: <span className="text-white">{currentLevel}</span></p>
      </div>

      {/* Pause Screen */}
      {isPaused && (
        <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center z-50 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <h2 id="pause-title" className="text-5xl font-orbitron text-yellow-400 mb-8 animate-pulse">PAUSED</h2>
          <p className="text-xl text-gray-300">Press 'P' to Resume</p>
        </div>
      )}
    </div>
  );
};

export default GameScreen;
