
import React from 'react';

interface MissionBriefingScreenProps {
  briefing: string;
  onProceed: () => void;
}

const MissionBriefingScreen: React.FC<MissionBriefingScreenProps> = ({ briefing, onProceed }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-black bg-opacity-75 p-8 text-center backdrop-blur-sm">
      <h2 className="text-3xl md:text-4xl font-bold text-orange-400 mb-6" style={{ textShadow: '0 0 8px #fb923c' }}>
        MISSION BRIEFING
      </h2>
      <div className="text-md md:text-lg text-gray-300 mb-10 p-6 border border-orange-500 rounded-md bg-gray-800 bg-opacity-60 max-w-lg italic leading-relaxed shadow-lg">
        <p>{briefing}</p>
      </div>
      <button
        onClick={onProceed}
        className="px-8 py-4 bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold text-xl md:text-2xl rounded-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200 ease-in-out border-2 border-blue-300 focus:outline-none focus:ring-4 focus:ring-blue-600 active:scale-95"
      >
        ENGAGE!
      </button>
    </div>
  );
};

export default MissionBriefingScreen;
