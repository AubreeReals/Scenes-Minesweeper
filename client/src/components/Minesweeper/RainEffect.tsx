import React, { useEffect, useState } from "react";

interface RainDrop {
  id: number;
  x: number;
  y: number;
  delay: number;
  duration: number;
  rotation: number;
  direction: 'left' | 'right' | 'straight';
}

interface WaterRipple {
  id: number;
  x: number;
  y: number;
  delay: number;
}

const RainEffect: React.FC = () => {
  const [rainDrops, setRainDrops] = useState<RainDrop[]>([]);
  const [waterRipples, setWaterRipples] = useState<WaterRipple[]>([]);

  useEffect(() => {
    // Generate rain drops with different angles
    const drops: RainDrop[] = [];
    for (let i = 0; i < 120; i++) {
      const direction = Math.random() < 0.7 ? 'straight' : (Math.random() < 0.5 ? 'left' : 'right');
      let rotation = 0;
      
      if (direction === 'left') {
        rotation = -15 - (Math.random() * 10); // -15 to -25 degrees
      } else if (direction === 'right') {
        rotation = 15 + (Math.random() * 10); // 15 to 25 degrees
      }

      drops.push({
        id: i,
        x: Math.random() * 100, // Random x position (0-100%)
        y: -10, // Start above screen
        delay: Math.random() * 3, // Random delay (0-3s)
        duration: 1.5 + Math.random() * 2, // Random duration (1.5-3.5s)
        rotation,
        direction,
      });
    }
    setRainDrops(drops);

    // Generate water ripples
    const ripples: WaterRipple[] = [];
    for (let i = 0; i < 15; i++) {
      ripples.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 8, // Random delay up to 8s
      });
    }
    setWaterRipples(ripples);
  }, []);

  // Color: white with a hint of blue
  const rainColor = 'rgba(230, 240, 255, 0.7)';
  const rippleColor = 'rgba(230, 240, 255, 0.5)';

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Rain drops */}
      {rainDrops.map((drop) => (
        <div
          key={drop.id}
          className="absolute w-0.5 h-8"
          style={{
            left: `${drop.x}%`,
            top: '-20px',
            transform: `rotate(${drop.rotation}deg)`,
            animationDelay: `${drop.delay}s`,
            animationDuration: `${drop.duration}s`,
            animationName: drop.direction === 'straight' ? 'rainfall-straight' : 
                          drop.direction === 'left' ? 'rainfall-left' : 'rainfall-right',
            animationIterationCount: 'infinite',
            animationTimingFunction: 'linear',
            backgroundColor: rainColor,
          }}
        />
      ))}
      
      {/* Water ripples - concentric circles like throwing a rock into water */}
      {waterRipples.map((ripple) => (
        <div
          key={`ripple-${ripple.id}`}
          className="absolute"
          style={{
            left: `${ripple.x}%`,
            top: `${ripple.y}%`,
            transform: 'translate(-50%, -50%)',
            animationDelay: `${ripple.delay}s`,
            animationDuration: '1.2s',
            animationName: 'water-ripple-container',
            animationIterationCount: 'infinite',
            animationTimingFunction: 'ease-out',
          }}
        >
          {/* Inner circle */}
          <div
            className="absolute rounded-full"
            style={{
              width: '10px',
              height: '10px',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              border: `1.5px solid ${rippleColor}`,
              animationName: 'water-ripple-1',
              animationDuration: '1.2s',
              animationIterationCount: 'infinite',
              animationTimingFunction: 'ease-out',
              animationDelay: `${ripple.delay}s`,
            }}
          />
          {/* Middle circle */}
          <div
            className="absolute rounded-full"
            style={{
              width: '10px',
              height: '10px',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              border: `1.5px solid ${rippleColor}`,
              animationName: 'water-ripple-2',
              animationDuration: '1.2s',
              animationIterationCount: 'infinite',
              animationTimingFunction: 'ease-out',
              animationDelay: `${ripple.delay}s`,
            }}
          />
          {/* Outer circle */}
          <div
            className="absolute rounded-full"
            style={{
              width: '10px',
              height: '10px',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              border: `1.5px solid ${rippleColor}`,
              animationName: 'water-ripple-3',
              animationDuration: '1.2s',
              animationIterationCount: 'infinite',
              animationTimingFunction: 'ease-out',
              animationDelay: `${ripple.delay}s`,
            }}
          />
        </div>
      ))}
    </div>
  );
};

export default RainEffect;