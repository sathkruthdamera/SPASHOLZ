
import React from 'react';

interface BossApproachingScreenProps {
  level: number;
}

const BossApproachingScreen: React.FC<BossApproachingScreenProps> = ({ level }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-black bg-opacity-85 p-8 text-center backdrop-blur-md">
      <h2 className="text-5xl md:text-6xl font-bold text-red-500 mb-8 animate-pulse" style={{ textShadow: '0 0 15px #ef4444, 0 0 25px #ef4444' }}>
        !!! BOSS INBOUND !!!
      </h2>
      <p className="text-2xl md:text-3xl text-orange-400 mb-4">
        Level {level} - Elite Enemy Commander Detected!
      </p>
      <p className="text-xl text-gray-300">
        Prepare for combat! Maximum firepower authorized.
      </p>
       <div className="mt-10">
        <svg className="animate-spin h-10 w-10 text-red-400 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    </div>
  );
};

export default BossApproachingScreen;
