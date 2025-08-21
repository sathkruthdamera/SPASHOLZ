
        import React, { useState, useCallback, useEffect } from 'react';
        import { GameState, LevelType } from './types';
        import StartScreen from './components/StartScreen';
        import GameScreen from './components/GameScreen';
        import GameOverScreen from './components/GameOverScreen';
        import StarField from './components/StarField';
        import LoadingSpinner from './components/LoadingSpinner';
        import MissionBriefingScreen from './components/MissionBriefingScreen';
        import LevelClearedScreen from './components/LevelClearedScreen'; 
        import BossApproachingScreen from './components/BossApproachingScreen'; 
        import { generateMissionBriefing, generateGameOverAnalysis } from './services/geminiService';
        import { 
          GAME_WIDTH, GAME_HEIGHT, BOSS_LEVEL_INTERVAL, LEVEL_TRANSITION_DELAY,
          APP_WIDE_BACKGROUND_IMAGE, MENU_AREA_BACKGROUND_IMAGE, LEVEL_SPECIFIC_BACKGROUND_IMAGES
        } from './constants';
        
        const App: React.FC = () => {
          const [gameState, setGameState] = useState<GameState>(GameState.START_SCREEN);
          const [score, setScore] = useState(0);
          const [currentLevel, setCurrentLevel] = useState(1);
          const [generatedText, setGeneratedText] = useState<string | null>(null);
          const [gameOverReason, setGameOverReason] = useState<string>("Unknown");
        
          const isBossLevelNow = (level: number) => level % BOSS_LEVEL_INTERVAL === 0;
        
          const handleStartGameRequest = useCallback(async () => {
            setCurrentLevel(1);
            setScore(0);
            setGameState(GameState.LOADING_MISSION);
            try {
              const briefing = await generateMissionBriefing(
                "a classic top-down space shooter game where the player defends the galaxy against alien invaders.",
                1,
                isBossLevelNow(1)
              );
              setGeneratedText(briefing);
              setGameState(GameState.SHOWING_MISSION);
            } catch (error) {
              console.error("Failed to get mission briefing for level 1:", error);
              setGeneratedText("Default Mission: Hostiles detected in Sector Alpha. Your objective: neutralize all threats. Good luck, pilot!");
              setGameState(GameState.SHOWING_MISSION);
            }
          }, []);
        
          const handleProceedToGame = useCallback(() => {
            if (isBossLevelNow(currentLevel)) {
              setGameState(GameState.BOSS_APPROACHING);
            } else {
              setGameState(GameState.PLAYING);
            }
          }, [currentLevel]);
        
          useEffect(() => {
            let timer: NodeJS.Timeout;
            if (gameState === GameState.LEVEL_CLEARED || gameState === GameState.BOSS_APPROACHING) {
              timer = setTimeout(() => {
                if (gameState === GameState.LEVEL_CLEARED) {
                  setGameState(GameState.LOADING_MISSION);
                  // Fetch next mission briefing
                  (async () => {
                    try {
                      const briefing = await generateMissionBriefing(
                        "the player is advancing to the next challenge.",
                        currentLevel, // This is the *next* level number
                        isBossLevelNow(currentLevel)
                      );
                      setGeneratedText(briefing);
                    } catch (error) {
                      console.error(`Failed to get mission briefing for level ${currentLevel}:`, error);
                      setGeneratedText(`Mission Update: Prepare for operations in Sector ${currentLevel}. Hostile presence expected.`);
                    } finally {
                       setGameState(GameState.SHOWING_MISSION);
                    }
                  })();
                } else if (gameState === GameState.BOSS_APPROACHING) {
                  setGameState(GameState.PLAYING);
                }
              }, LEVEL_TRANSITION_DELAY);
            }
            return () => clearTimeout(timer);
          }, [gameState, currentLevel]);
        
        
          const handleLevelComplete = useCallback((finalScore: number) => {
            setScore(finalScore);
            setCurrentLevel(prevLevel => prevLevel + 1);
            setGameState(GameState.LEVEL_CLEARED);
          }, []);
        
        
          const handleGameOver = useCallback(async (finalScore: number, reason: string) => {
            setScore(finalScore);
            setGameOverReason(reason);
            setGameState(GameState.GAME_OVER_LOADING_ANALYSIS);
            try {
              const analysis = await generateGameOverAnalysis(finalScore, reason, currentLevel);
              setGeneratedText(analysis);
            } catch (err) { 
              console.error("Failed to get game over analysis:", err);
              setGeneratedText(`Game Over. Your final score: ${finalScore}. You reached Level ${currentLevel}. Reason: ${reason}`);
            } finally {
              setGameState(GameState.GAME_OVER_SHOWING_ANALYSIS);
            }
          }, [currentLevel]);
        
          const handleRestart = useCallback(() => {
            setGeneratedText(null);
            setCurrentLevel(1);
            setScore(0);
            setGameState(GameState.START_SCREEN);
          }, []);
        
          const renderContent = () => {
            switch (gameState) {
              case GameState.START_SCREEN:
                return <StartScreen onStart={handleStartGameRequest} />;
              case GameState.LOADING_MISSION:
                return (
                  <div className="flex flex-col items-center justify-center h-full text-white">
                    <LoadingSpinner />
                    <p className="mt-4 text-xl">Receiving Mission Transmission (Level {currentLevel})...</p>
                  </div>
                );
              case GameState.SHOWING_MISSION:
                return <MissionBriefingScreen briefing={generatedText || "Loading..."} onProceed={handleProceedToGame} />;
              case GameState.LEVEL_CLEARED:
                return <LevelClearedScreen levelCleared={currentLevel -1} nextLevel={currentLevel} isNextBoss={isBossLevelNow(currentLevel)} />;
              case GameState.BOSS_APPROACHING:
                return <BossApproachingScreen level={currentLevel} />;
              case GameState.PLAYING:
                return <GameScreen
                          key={currentLevel} 
                          currentLevel={currentLevel}
                          isBossLevel={isBossLevelNow(currentLevel)}
                          initialScore={score}
                          onGameOver={handleGameOver}
                          onLevelComplete={handleLevelComplete}
                        />;
              case GameState.GAME_OVER_LOADING_ANALYSIS:
                return (
                  <div className="flex flex-col items-center justify-center h-full text-white">
                    <LoadingSpinner />
                    <p className="mt-4 text-xl">Compiling After Action Report...</p>
                  </div>
                );
              case GameState.GAME_OVER_SHOWING_ANALYSIS:
                return <GameOverScreen score={score} onRestart={handleRestart} analysis={generatedText || `Score: ${score}`} reason={gameOverReason} />;
              default:
                return <StartScreen onStart={handleStartGameRequest} />;
            }
          };
        
          let gameAreaBackground = MENU_AREA_BACKGROUND_IMAGE;
          if (gameState === GameState.PLAYING) {
            const bgIndex = (currentLevel - 1) % LEVEL_SPECIFIC_BACKGROUND_IMAGES.length;
            gameAreaBackground = LEVEL_SPECIFIC_BACKGROUND_IMAGES[bgIndex];
          }
        
          const isApiKeyMissing = typeof process === 'undefined' || 
                                  typeof process.env === 'undefined' || 
                                  !process.env.API_KEY;
        
          return (
            <div 
              className="flex flex-col items-center justify-center min-h-screen text-white relative overflow-hidden font-mono select-none"
              style={{
                backgroundImage: `url(${APP_WIDE_BACKGROUND_IMAGE})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                backgroundAttachment: 'fixed'
              }}
            >
              <div
                className="relative border-4 border-purple-600 shadow-2xl shadow-purple-600/70 overflow-hidden" // Added overflow-hidden
                style={{ 
                  width: `${GAME_WIDTH}px`, 
                  height: `${GAME_HEIGHT}px`,
                  backgroundImage: `url(${gameAreaBackground})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }}
              >
                <StarField numStars={100} gameWidth={GAME_WIDTH} gameHeight={GAME_HEIGHT} />
                <div className="absolute inset-0 z-10">
                   {renderContent()}
                </div>
              </div>
              <footer className="absolute bottom-2 text-xs text-gray-300 bg-black bg-opacity-50 px-2 py-1 rounded">
                SPASHOLZ &copy; 2024 - Level: {currentLevel} - Score: {score}
              </footer>
               { isApiKeyMissing && (
                <div className="absolute top-2 left-2 bg-red-600 text-white p-2 rounded text-xs z-50">
                  Warning: API_KEY not set or inaccessible. AI features will use fallbacks.
                </div>
              )}
            </div>
          );
        };
        
        export default App;
        