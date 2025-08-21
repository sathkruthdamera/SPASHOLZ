
import React from 'react';

interface StartScreenProps {
  onStart: () => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  const title = "SPASHOLZ"; // Updated game title

  return (
    <div className="flex flex-col items-center justify-center h-full bg-black bg-opacity-60 p-8 text-center backdrop-blur-sm">
      <h1 
        className="text-6xl md:text-7xl font-orbitron font-extrabold mb-2 tracking-wider uppercase"
        style={{ 
          textShadow: 
            '0 0 5px #ffffff, ' +        // Brightest white core
            '0 0 10px #ffffff, ' +       // Slightly larger white core
            '0 0 20px #f0f8ff, ' +    // AliceBlue - very light, almost white blueish
            '0 0 35px #e6f7ff, ' +    // Light cyan/blueish (custom)
            '0 0 50px #d1f0ff, ' +    // Softer cyan/blueish (custom)
            '0 0 70px #b8e9ff, ' +    // Fainter cyan/blueish (custom)
            '1px 1px 2px rgba(0,0,0,0.6)' // Subtle dark drop shadow for depth
        }}
      >
        {title.split('').map((char, index) => (
          <span key={index} className="text-white"> {/* All letters are white */}
            {char}
          </span>
        ))}
      </h1>
      <p className="text-lg md:text-xl text-pink-400 mb-10 animate-pulse font-orbitron uppercase" style={{textShadow: '0 0 5px #f472b6'}}>
        GE
        <span style={{ color: 'white', textShadow: '0 0 6px #fff, 0 0 10px #f9a8d4, 0 0 15px #f472b6, 0 0 20px #f472b6', display: 'inline-block' }}>
          M
        </span>
        INI'S EXODUS
      </p>
      <button
        onClick={onStart}
        className="px-10 py-5 bg-gradient-to-br from-green-500 to-teal-600 hover:from-green-400 hover:to-teal-500 text-white font-bold text-xl md:text-2xl rounded-lg shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200 ease-in-out border-2 border-green-300 focus:outline-none focus:ring-4 focus:ring-green-600 active:scale-95 font-orbitron"
      >
        PUNCH IN
      </button>
      <div className="mt-16 text-sm text-gray-400 space-y-1">
        <p className="font-semibold text-gray-300">CONTROLS:</p>
        <p><span className="text-teal-400">ARROW KEYS / WASD</span> - Maneuver Ship</p>
        <p><span className="text-teal-400">SPACEBAR</span> - Fire Lasers</p>
        <p><span className="text-teal-400">X</span> - Fire Torpedoes</p>
        <p><span className="text-teal-400">P</span> - Pause/Resume Game</p>
      </div>
    </div>
  );
};

export default StartScreen;
