
import React from 'react';

interface GameOverScreenProps {
  score: number;
  onRestart: () => void;
  analysis: string;
  reason: string;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, onRestart, analysis, reason }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-black bg-opacity-80 p-8 text-center backdrop-blur-sm">
      <h1 className="text-5xl md:text-6xl font-bold text-red-500 mb-4" style={{ textShadow: '0 0 10px #ef4444, 0 0 15px #ef4444' }}>
        MISSION FAILED
      </h1>
      <p className="text-lg text-gray-400 mb-6">(Reason: {reason})</p>
      <p className="text-3xl text-yellow-400 mb-6">Final Score: <span className="font-bold">{score}</span></p>
      
      <div className="text-md md:text-lg text-gray-300 mb-10 p-6 border-2 border-red-700 rounded-lg bg-gray-800 bg-opacity-70 max-w-lg italic leading-relaxed shadow-xl">
        <h3 className="text-xl font-semibold text-orange-400 mb-2 not-italic">Galactic Chronicler's Log:</h3>
        <p>{analysis}</p>
      </div>
      
      <button
        onClick={onRestart}
        className="px-10 py-5 bg-gradient-to-br from-purple-600 to-pink-700 hover:from-purple-500 hover:to-pink-600 text-white font-bold text-xl md:text-2xl rounded-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200 ease-in-out border-2 border-purple-400 focus:outline-none focus:ring-4 focus:ring-purple-600 active:scale-95"
      >
        RELAUNCH MISSION
      </button>
    </div>
  );
};

export default GameOverScreen;
