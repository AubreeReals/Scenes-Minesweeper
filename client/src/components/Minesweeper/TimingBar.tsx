import React, { useState, useEffect, useRef } from "react";

interface TimingBarProps {
  onAttempt: (success: boolean) => void;
  isActive: boolean;
}

const TimingBar: React.FC<TimingBarProps> = ({ onAttempt, isActive }) => {
  const [position, setPosition] = useState(0);
  const [showHit, setShowHit] = useState(false);
  const requestRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const duration = 1800; // Slower sweep (was 1000ms) so it's actually readable
  const redBarCenterPercent = 50; // Middle of the bar

  const animate = (time: number) => {
    if (!startTimeRef.current) startTimeRef.current = time;
    const elapsed = time - startTimeRef.current;
    const progress = (elapsed % duration) / duration;
    setPosition(progress * 100);
    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (isActive) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      startTimeRef.current = undefined;
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isActive]);

  // Attach global listener for custom check event
  useEffect(() => {
    const handleCheck = (e: any) => {
      const { callback } = e.detail;

      const blackBarHalfWidthPercent = 1.5;
      const redBarHalfWidthPercent = 1;
      // "Pity" window: the actual hit detection is deliberately more
      // forgiving than what's drawn on screen, since a pixel-perfect visual
      // match feels unfair with animation frame jitter/input latency.
      const pityWidthPercent = 4;
      const success = Math.abs(position - redBarCenterPercent) <= (blackBarHalfWidthPercent + redBarHalfWidthPercent + pityWidthPercent);

      if (success) {
        setShowHit(true);
        setTimeout(() => setShowHit(false), 400);
      }

      callback(success);
    };

    const container = document.querySelector('[data-timing-bar-container]');
    if (container) {
      container.addEventListener('check-timing', handleCheck);
    }
    
    return () => {
      if (container) {
        container.removeEventListener('check-timing', handleCheck);
      }
    };
  }, [position]);

  const handleInteraction = (e?: React.MouseEvent | KeyboardEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    // With constant running, direct clicks on bar are ignored or could trigger logic
  };

  // Attach global click/keypress listener for timing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        handleInteraction(e);
      }
    };
    
    if (isActive) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isActive, position]);

  return (
    <div 
      className={`mt-6 mb-4 w-64 h-8 border-2 relative cursor-pointer transition-colors duration-150 ${showHit ? 'bg-green-300 border-green-600' : 'bg-white border-black'}`}
      onClick={handleInteraction}
    >
      {/* Red Target Line */}
      <div 
        className="absolute h-10 w-1 bg-red-600 top-1/2 -translate-y-1/2 z-10"
        style={{ left: `${redBarCenterPercent}%`, marginLeft: '-2px' }}
      />
      
      {/* Black Moving Bar */}
      <div 
        className="absolute h-8 w-4 bg-black top-0"
        style={{ left: `${position}%`, marginLeft: '-8px' }}
      />

      {/* Success flash */}
      {showHit && (
        <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
          <span className="text-green-800 font-extrabold text-sm animate-ping">HIT!</span>
        </div>
      )}
      
      <div className="absolute -bottom-6 left-0 right-0 text-center text-xs font-bold text-gray-600">
        TIME YOUR CLICK!
      </div>
    </div>
  );
};

export default TimingBar;
