import React, { useRef, useEffect, useState, useMemo } from "react";
import Cell from "./Cell";
import FlagToggle from "./FlagToggle";
import BossFightMenu from "./BossFightMenu";
import TrueBossFightMenu from "./TrueBossFightMenu";
import InfluenceMenu from "./InfluenceMenu";
import InfluenceEffects from "./InfluenceEffects";
import NineBossEffects from "./NineBossEffects";
import TimingBar from "./TimingBar";
import { GamblersFuryCoin } from "./GamblersFuryCoin";
// @ts-ignore
import NullscapesEffects from "./NullscapesEffects";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useDatagen } from "../../lib/stores/useDatagen";
import { useSettings } from "../../lib/stores/useSettings";
import { calculateAllMineProbabilities } from "../../lib/helpers/minesweeperUtils";
import { publicAssetUrl } from "@/lib/utils";

const Board: React.FC = () => {
  const { 
    board, 
    handleCellClick, 
    handleCellRightClick, 
    isFlagMode, 
    toggleFlagMode,
    difficulty,
    totalMines,
    bossMenuShown,
    closeBossMenu,
    bossFightActive,
    influenceTimer,
    influenceMenuShown,
    closeInfluenceMenu,
    influenceActive,
    gameStatus,
    trueBossMenuShown,
    closeTrueBossMenu,
    loseLife,
    updateVisibleArea,
  } = useMinesweeper();
  
  const { artStyle, criticalHit, theInfluence, soundtrackPlaying, timingModifier, showMineProbability, coveredTracks } = useSettings();

  // Computed once per board state change (not per cell per render) — see
  // calculateAllMineProbabilities for why this needs the whole board and
  // total mine count together to be accurate.
  const mineProbabilities = useMemo(() => {
    if (!showMineProbability) return null;
    return calculateAllMineProbabilities(board, totalMines);
  }, [board, totalMines, showMineProbability]);
  const [containerWidth, setContainerWidth] = useState(0);
  // Critical Hit: track where the last click landed so we can place the
  // floating crit image at the cursor instead of center-screen.
  const [critEffect, setCritEffect] = useState<{ x: number; y: number; key: number } | null>(null);
  const lastClickPos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const boardRef = useRef<HTMLDivElement>(null);

  // Calculate appropriate cell size based on board dimensions and container width
  useEffect(() => {
    if (boardRef.current) {
      const resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
          setContainerWidth(entry.contentRect.width);
        }
      });
      
      resizeObserver.observe(boardRef.current);
      return () => resizeObserver.disconnect();
    }
  }, []);

  // Prevent context menu on right-click for the board
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  // Critical Hit: on any reveal click (including blank/empty tiles), attempt
  // to reveal all 4 cardinal neighbours in a + shape. Mines ARE included —
  // crit hit is risky. Only flagged cells (player-protected) are skipped.
  // The visual always fires whenever the crit is triggered.
  const checkCriticalHit = (row: number, col: number) => {
    if (!criticalHit) return;
    const state = useMinesweeper.getState();
    if (state.gameStatus !== 'playing') return;

    const cardinals = [
      { row: row - 1, col },
      { row: row + 1, col },
      { row, col: col - 1 },
      { row, col: col + 1 },
    ];

    // Attempt to reveal every cardinal that isn't flagged and hasn't been
    // revealed yet. Mines are NOT filtered — hitting one ends the game.
    for (const { row: nr, col: nc } of cardinals) {
      const nb = state.board[nr]?.[nc];
      if (nb && !nb.isFlagged && !nb.isRevealed) {
        handleCellClick(nr, nc);
      }
    }

    // Show the floating crithit image every time crit fires.
    const { x, y } = lastClickPos.current;
    setCritEffect({ x, y, key: Date.now() });
    setTimeout(() => setCritEffect(null), 1400);
  };

  // Handle cell click with respect to flag mode
  const handleCellInteraction = (rowIndex: number, colIndex: number) => {
    if (timingModifier && (gameStatus === 'ready' || gameStatus === 'playing')) {
      const timingBarElement = document.querySelector('[data-timing-bar-container]');
      if (timingBarElement) {
        const checkEvent = new CustomEvent('check-timing', {
          detail: { 
            callback: (success: boolean) => {
              if (success) {
                // Successful timing hit: if the cell is a mine, the player
                // survives — perfect timing deflects the mine. Only reveal
                // safe cells normally.
                const cell = board[rowIndex]?.[colIndex];
                const wouldHitMine = cell && cell.hasMine && !cell.isFlagged && !cell.isRevealed;
                if (!wouldHitMine) {
                  executeCellInteraction(rowIndex, colIndex, isFlagMode);
                  if (coveredTracks) updateVisibleArea(rowIndex, colIndex);
                  checkCriticalHit(rowIndex, colIndex);
                }
              } else {
                loseLife();
              }
            }
          }
        });
        timingBarElement.dispatchEvent(checkEvent);
      }
      return;
    }
    
    executeCellInteraction(rowIndex, colIndex, isFlagMode);
    if (coveredTracks) updateVisibleArea(rowIndex, colIndex);
    // Crit only fires on reveal clicks, not flag toggles.
    if (!isFlagMode) checkCriticalHit(rowIndex, colIndex);
  };

  // Covered Tracks: update the visible area when hovering (PC only)
  const handleCellHover = (rowIndex: number, colIndex: number) => {
    if (coveredTracks && (gameStatus === 'ready' || gameStatus === 'playing')) {
      updateVisibleArea(rowIndex, colIndex);
    }
    if (useSettings.getState().datagen) {
      useDatagen.getState().notifyCellHover();
    }
  };

  const executeCellInteraction = (rowIndex: number, colIndex: number, isRightClick: boolean) => {
    // Face reaction for cell interaction - ONLY for classic style
    const baseStyle = artStyle.replace('-inverted', '');
    if (baseStyle === 'classic') {
      const resetButton = document.querySelector('[aria-label="Reset game"]');
      if (resetButton && (gameStatus === 'ready' || gameStatus === 'playing')) {
        const face = resetButton.querySelector('[data-classic-face]');
        if (face) {
          const originalExpression = face.getAttribute('data-expression') || 'happy';
          face.setAttribute('data-expression', 'surprised');
          setTimeout(() => {
            const currentStatus = useMinesweeper.getState().gameStatus;
            if (currentStatus === 'ready' || currentStatus === 'playing') {
              face.setAttribute('data-expression', originalExpression);
            }
          }, 200);
        }
      }
    }

    if (isRightClick) {
      handleCellRightClick(rowIndex, colIndex);
    } else {
      // Small vibration for mobile feedback if supported
      if ('vibrate' in navigator) {
        navigator.vibrate(10);
      }
      handleCellClick(rowIndex, colIndex);
    }
  };
  
  // Touch gesture state lives in a ref (not React state) so tracking
  // finger movement never triggers re-renders while the user is touching.
  const touchStateRef = useRef<{
    timeout: NodeJS.Timeout | null;
    startX: number;
    startY: number;
    moved: boolean;
    longPressFired: boolean;
  } | null>(null);

  const LONG_PRESS_MS = 500;
  const TOUCH_MOVE_THRESHOLD_PX = 10;

  const handleTouchStart = (rowIndex: number, colIndex: number, e: React.TouchEvent) => {
    const touch = e.touches[0];
    const timeout = setTimeout(() => {
      if (touchStateRef.current) {
        touchStateRef.current.longPressFired = true;
        touchStateRef.current.timeout = null;
      }
      // Long press to flag on mobile
      handleCellRightClick(rowIndex, colIndex);
      if ('vibrate' in navigator) {
        navigator.vibrate(50);
      }
    }, LONG_PRESS_MS);

    touchStateRef.current = {
      timeout,
      startX: touch.clientX,
      startY: touch.clientY,
      moved: false,
      longPressFired: false,
    };
  };

  // Cancel the long-press flag timer as soon as the finger moves enough
  // to be a scroll/drag gesture, instead of only clearing it on touchend.
  // This is what previously let a scroll on a large board accidentally
  // place a flag on the cell the gesture started on.
  const handleTouchMove = (e: React.TouchEvent) => {
    const state = touchStateRef.current;
    if (!state || state.moved) return;

    const touch = e.touches[0];
    const dx = touch.clientX - state.startX;
    const dy = touch.clientY - state.startY;

    if (Math.hypot(dx, dy) > TOUCH_MOVE_THRESHOLD_PX) {
      state.moved = true;
      if (state.timeout) {
        clearTimeout(state.timeout);
        state.timeout = null;
      }
    }
  };

  const handleTouchEnd = (rowIndex: number, colIndex: number, e: React.TouchEvent) => {
    const state = touchStateRef.current;
    if (!state) return;

    if (state.timeout) {
      clearTimeout(state.timeout);
      state.timeout = null;
    }

    // A clean tap: finger didn't move and the long-press flag never fired.
    // Act on it immediately instead of waiting for the browser's delayed
    // synthetic "click" event, which is what made mobile taps feel slow.
    if (!state.moved && !state.longPressFired) {
      e.preventDefault();
      handleCellInteraction(rowIndex, colIndex);
    }

    touchStateRef.current = null;
  };
  // Get board style based on art style
  const getBoardStyles = () => {
    if (artStyle.includes("classic")) {
      return "gap-0 bg-[#808080] border-4 border-[#808080] p-0";
    }
    switch (artStyle) {
      case "modern":
        return "gap-px bg-gray-300 border-2 border-gray-400 p-px rounded";
      case "google":
      case "google-inverted":
        const isWon = gameStatus === 'won';
        return `gap-0 ${isWon ? 'bg-[#4285F4]' : 'bg-[#303134]'} border-none p-0 rounded-md overflow-hidden transition-colors duration-1000`;
      case "weathergirl":
      case "weathergirl-inverted":
        return "gap-px bg-[#4D5F7A] border-2 border-[#4D5F7A] p-px rounded";
      case "spokenfor":
      case "spokenfor-inverted":
        return "gap-px bg-pink-200 border-2 border-pink-300 p-px rounded";
      case "skatingrease":
        return "gap-px bg-black border-4 border-[#00ff00] p-px rounded";
      case "nullscapes":
      case "nullscapes-inverted":
        return "gap-px bg-[#05080f] border-2 border-[#1a1f2a] p-px rounded";
      default:
        return "gap-px bg-gray-300 border-2 border-gray-400 p-px rounded";
    }
  };

  // Calculate grid sizing to maintain consistent cell sizes
  const getGridStyles = () => {
    const colCount = board[0]?.length || 1;
    const rowCount = board.length;
    
    // Expert board is 16x30
    const isCustomLarge = rowCount > 16 || colCount > 30;
    
    // Calculate optimal cell size based on available width
    let cellSize = 30; // default cell size in pixels
    
    if (containerWidth > 0) {
      // Set optimal size based on container width to keep consistent cell size
      const gapSize = artStyle.includes("google") || artStyle.includes("classic") ? 0 : 1;
      const availableSpace = containerWidth - (colCount * gapSize) - (artStyle.includes("google") || artStyle.includes("classic") ? 10 : 10);
      const calculatedSize = Math.floor(availableSpace / colCount);
      
      // If it's a large custom board, we don't want to shrink cells to fit the screen
      // Instead, we use a fixed comfortable size and let the container scroll
      if (isCustomLarge) {
        cellSize = 30; 
      } else {
        const minimum = artStyle.includes("classic") ? 22 : 24;
        const maximum = artStyle.includes("classic") ? 26 : 34;
        cellSize = Math.max(minimum, Math.min(calculatedSize, maximum));
      }
    }
    
    return {
      display: "grid",
      gridTemplateColumns: `repeat(${colCount}, ${cellSize}px)`,
    };
  };

  const isCustomLarge = board.length > 16 || (board[0]?.length || 0) > 30;

  return (
    <div 
      className="select-none relative flex flex-col items-center" 
      onContextMenu={handleContextMenu}
      onMouseDown={(e) => { lastClickPos.current = { x: e.clientX, y: e.clientY }; }}
    >
      <div 
        className={`${isCustomLarge ? 'max-w-[1000px] max-h-[600px] overflow-auto border-2 border-gray-500 rounded-lg shadow-inner bg-gray-200/20' : ''}`}
      >
        <div 
          ref={boardRef}
          data-board
          data-board-grid
          className={`${getBoardStyles()} inline-block ${difficulty.name === 'Endless' ? 'max-h-[600px] overflow-auto' : ''} relative`}
          style={getGridStyles()}
        >
          {board.map((row, rowIndex) => (
            <React.Fragment key={`row-${rowIndex}`}>
              {row.map((cell, colIndex) => (
                <Cell
                  key={`cell-${rowIndex}-${colIndex}`}
                  cell={cell}
                  probability={mineProbabilities?.get(cell.id)}
                  onClick={() => handleCellInteraction(rowIndex, colIndex)}
                  onRightClick={(e) => {
                    e.preventDefault();
                    handleCellRightClick(rowIndex, colIndex);
                  }}
                  onMouseEnter={() => handleCellHover(rowIndex, colIndex)}
                  onTouchStart={(e) => handleTouchStart(rowIndex, colIndex, e)}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={(e) => handleTouchEnd(rowIndex, colIndex, e)}
                />
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Flag toggle button for mobile and classic style */}
      <FlagToggle isFlagMode={isFlagMode} toggleFlagMode={toggleFlagMode} />
      
      <GamblersFuryCoin />
      
      {/* Boss Fight Menu */}
      <BossFightMenu isOpen={bossMenuShown} onClose={closeBossMenu} />
      
      {/* True Boss Fight Menu */}
      <TrueBossFightMenu isOpen={trueBossMenuShown} onClose={closeTrueBossMenu} />
      
      {/* Influence Menu */}
      <InfluenceMenu isOpen={influenceMenuShown} onClose={closeInfluenceMenu} />
      
      {/* Influence Effects */}
      <InfluenceEffects />
      
      {/* Nullscapes Effects */}
      {artStyle.includes('nullscapes') && <NullscapesEffects />}
      
      {/* Boss Fight Music */}
      {bossFightActive && !soundtrackPlaying && (
        <iframe
          className="hidden"
          src="https://www.youtube.com/embed/ggsrzYVkCnE?autoplay=1"
          allow="autoplay"
        />
      )}

      {/* Nine's recoded telegraphs, protection field, core marker, and HUD */}
      <NineBossEffects />
      
      {/* Influence timer display removed — handled by InfluenceEffects eclipse bar */}
      
      {/* Critical Hit — floats up from where the player clicked */}
      {critEffect && (
        <div
          key={critEffect.key}
          className="fixed pointer-events-none z-[150]"
          style={{
            left: critEffect.x,
            top: critEffect.y,
            transform: 'translate(-50%, -50%)',
            animation: 'critFloat 1.4s ease-out forwards',
          }}
        >
          <img
            src={publicAssetUrl("/crithit.png")}
            alt="Critical Hit!"
            className="w-24 h-auto"
            style={{ filter: 'drop-shadow(0 0 8px rgba(255,200,0,0.8))' }}
          />
        </div>
      )}

      {/* Timing Bar Modifier Visual */}
      {timingModifier && (gameStatus === 'ready' || gameStatus === 'playing') && (
        <div data-timing-bar-container className="mt-4 relative z-[110]">
          <TimingBar 
            isActive={true} 
            onAttempt={() => {}} 
          />
        </div>
      )}
      
      <style>{`
        @keyframes critFloat {
          0%   { transform: translate(-50%, -50%) scale(0.6); opacity: 1; }
          20%  { transform: translate(-50%, -90px)  scale(1.1); opacity: 1; }
          80%  { transform: translate(-50%, -180px) scale(0.9); opacity: 0.7; }
          100% { transform: translate(-50%, -230px) scale(0.7); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default Board;
