
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Star } from '../types';
import { NUM_STARS as DEFAULT_NUM_STARS } from '../constants';

interface StarFieldProps {
  numStars?: number;
  gameWidth: number;
  gameHeight: number;
}

const StarField: React.FC<StarFieldProps> = ({ numStars = DEFAULT_NUM_STARS, gameWidth, gameHeight }) => {
  const [stars, setStars] = useState<Star[]>([]);
  const animationFrameIdRef = useRef<number | undefined>(undefined);

  const initializeStars = useCallback(() => {
    const newStarsArray: Star[] = [];
    for (let i = 0; i < numStars; i++) {
      const newStarItem: Star = {
        id: `star-${i}-${Date.now()}${Math.random()}`,
        x: Math.random() * gameWidth,
        y: Math.random() * gameHeight,
        size: Math.random() * 1.5 + 0.5, 
        opacity: Math.random() * 0.6 + 0.2, 
        speed: Math.random() * 0.8 + 0.1, 
      };
      newStarsArray.push(newStarItem);
    }
    setStars(newStarsArray);
  }, [numStars, gameWidth, gameHeight]);

  useEffect(() => {
    initializeStars();
  }, [initializeStars]);

  useEffect(() => {
    const update = () => {
      setStars(prevStars =>
        prevStars.map(star => {
          let newY = star.y + star.speed;
          if (newY > gameHeight) {
            return { ...star, y: 0, x: Math.random() * gameWidth, opacity: Math.random() * 0.6 + 0.2, speed: Math.random() * 0.8 + 0.1 };
          }
          return { ...star, y: newY };
        })
      );
      animationFrameIdRef.current = requestAnimationFrame(update);
    };

    animationFrameIdRef.current = requestAnimationFrame(update);
    return () => {
      if (animationFrameIdRef.current !== undefined) {
        cancelAnimationFrame(animationFrameIdRef.current);
      }
    };
  }, [gameWidth, gameHeight]); // Rerun if game dimensions change (though constants here)

  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden"
      style={{ width: `${gameWidth}px`, height: `${gameHeight}px` }}
    >
      {stars.map(star => (
        <div
          key={star.id}
          className="absolute bg-gray-400 rounded-full"
          style={{
            left: `${star.x}px`,
            top: `${star.y}px`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
            transform: 'translateZ(0)', // Performance hint
          }}
        />
      ))}
    </div>
  );
};

export default React.memo(StarField);
