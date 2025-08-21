
import React from 'react';

interface LevelClearedScreenProps {
  levelCleared: number;
  nextLevel: number;
  isNextBoss: boolean;
}

const LevelClearedScreen: React.FC<LevelClearedScreenProps> = ({ levelCleared, nextLevel, isNextBoss }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-black bg-opacity-75 p-8 text-center backdrop-blur-sm">
      <h2 className="text-4xl md:text-5xl font-bold text-green-400 mb-6" style={{ textShadow: '0 0 10px #4ade80' }}>
        LEVEL {levelCleared} CLEARED!
      </h2>
      <p className="text-xl md:text-2xl text-gray-300 mb-4">
        Prepare for Level {nextLevel}.
      </p>
      {isNextBoss && (
        <p className="text-2xl md:text-3xl text-yellow-400 animate-pulse font-semibold">
          WARNING: High-Priority Target Approaching!
        </p>
      )}
      <p className="mt-8 text-lg text-gray-400">Loading next mission parameters...</p>
    </div>
  );
};

export default LevelClearedScreen;
