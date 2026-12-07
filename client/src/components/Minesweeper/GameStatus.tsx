import React, { useEffect, useRef, useState } from "react";
// Note: timeRemaining / timeLimitEnabled moved to Timer.tsx for the countdown display
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useSettings } from "../../lib/stores/useSettings";

const GameStatus: React.FC = () => {
  const { gameStatus, difficulty, livesLeft } = useMinesweeper();
  const { tripleChance, artStyle } = useSettings();

  // Triple Chance: flash a "💔" burst over the heart that was just lost.
  // We detect the loss by diffing livesLeft rather than hooking into the
  // click handler directly, so it fires no matter which input path (mouse,
  // touch, timing modifier, etc.) caused the mine hit.
  const prevLivesRef = useRef(livesLeft);
  const [explodingIndex, setExplodingIndex] = useState<number | null>(null);
  useEffect(() => {
    if (tripleChance && livesLeft < prevLivesRef.current) {
      const lostIndex = livesLeft; // heart at this index just went dark
      setExplodingIndex(lostIndex);
      const t = setTimeout(() => setExplodingIndex(null), 600);
      prevLivesRef.current = livesLeft;
      return () => clearTimeout(t);
    }
    prevLivesRef.current = livesLeft;
  }, [livesLeft, tripleChance]);

  let statusMessage = "";
  let statusClass = "";

  switch (gameStatus) {
    case "ready":
      statusMessage = "Click to start";
      statusClass = artStyle.includes('nullscapes') ? "text-[#333333]" : "text-blue-600";
      break;
    case "playing":
      statusMessage = "Game in progress";
      statusClass = artStyle.includes('nullscapes') ? "text-[#333333]" : "text-green-600";
      break;
    case "won":
      statusMessage = "You won! 🎉";
      statusClass = artStyle.includes('nullscapes') ? "text-[#333333] font-bold" : "text-green-600 font-bold";
      break;
    case "lost":
      statusMessage = "Game over! 💥";
      statusClass = artStyle.includes('nullscapes') ? "text-[#333333] font-bold" : "text-red-600 font-bold";
      break;
  }

  // Create heart emojis for remaining lives when triple chance is enabled
  const renderLives = () => {
    if (!tripleChance || gameStatus === "won" || gameStatus === "lost") {
      return null;
    }
    
    // Use ❤️ for remaining lives and 🖤 for lost lives
    return (
      <div className="ml-2 flex items-center">
        {Array.from({ length: 3 }).map((_, i) => (
          <span key={i} className="relative text-lg">
            {i < livesLeft ? "❤️" : "🖤"}
            {explodingIndex === i && (
              <span className="absolute inset-0 flex items-center justify-center text-xl animate-ping pointer-events-none">
                💔
              </span>
            )}
          </span>
        ))}
      </div>
    );
  };
  
  return (
    <div className="flex items-center">
      <div>
        <span className={`text-xs block ${artStyle.includes('nullscapes') ? 'text-[#333333]' : 'text-gray-600'}`}>
          {difficulty.name} - {difficulty.rows}x{difficulty.cols}
        </span>
        <span className={`text-sm ${statusClass}`}>{statusMessage}</span>
      </div>
      {renderLives()}
    </div>
  );
};

export default GameStatus;
