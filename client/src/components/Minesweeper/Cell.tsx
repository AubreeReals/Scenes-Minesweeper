import React, { useState, useEffect, useMemo } from "react";
import { CellState, useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useSettings, ArtStyle } from "../../lib/stores/useSettings";
import { useDatagen } from "../../lib/stores/useDatagen";

interface CellProps {
  cell: CellState;
  onClick: () => void;
  onRightClick: (e: React.MouseEvent) => void;
  onMouseEnter?: () => void;
  onTouchStart?: (e: React.TouchEvent) => void;
  onTouchMove?: (e: React.TouchEvent) => void;
  onTouchEnd?: (e: React.TouchEvent) => void;
  // Precomputed by Board (once per board state, not per cell per render).
  // Present only when the "Show Mine Probability" modifier is on and this
  // cell is unrevealed/unflagged.
  probability?: number;
}

const Cell: React.FC<CellProps> = ({ cell, onClick, onRightClick, onMouseEnter, onTouchStart, onTouchMove, onTouchEnd, probability }) => {
  const { artStyle, showAllMines, showMineProbability, tripleChance, coveredTracks, maybeYouRememberItWrong, theInfluence, datagen } = useSettings();
  const { gameStatus, hitMinePositions, visibleArea, bossPosition, protectiveMines, fakeFlagPositions, bossFlashingCells, influenceActive } = useMinesweeper();
  const { timeHasComeActive, techGlowTiles, removeTechGlowTile, incrementShockCount, setFlaggingDisabledUntil, flaggingDisabledUntil } = useDatagen();
  const [showHitmarker, setShowHitmarker] = useState(false);

  // Handle touch events for mobile. These pass raw coordinates/preventDefault
  // up to the Board, which decides tap vs. long-press vs. scroll.
  const handleTouchStart = (e: React.TouchEvent) => {
    if (onTouchStart) onTouchStart(e);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (onTouchMove) onTouchMove(e);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (onTouchEnd) onTouchEnd(e);
  };

  // Weathergirl splash variant memoized at the top level to avoid hook violation
  const weathergirlSplashVariant = useMemo(() => {
    const rand = Math.random();
    if (rand > 0.85) { // 15% chance for weird shapes
      const shapeType = Math.random() > 0.5 ? 'oval' : 'irregular';
      const scaleX = 0.8 + Math.random() * 0.7; // 0.8 to 1.5
      const scaleY = 0.8 + Math.random() * 0.7;
      const rotate = Math.floor(Math.random() * 360);
      const borderRadius = shapeType === 'oval' ? '50%' : `${40 + Math.random() * 20}% ${30 + Math.random() * 30}% ${50 + Math.random() * 20}% ${40 + Math.random() * 30}%`;
      
      return {
        style: {
          transform: `scale(${scaleX}, ${scaleY}) rotate(${rotate}deg)`,
          borderRadius: borderRadius,
          opacity: 0.6 + Math.random() * 0.4
        }
      };
    }
    return null; // Standard splash
  }, []);
  
  // Parsed once per cell.id change and reused everywhere below instead of
  // re-splitting/re-parsing the same string repeatedly across the render.
  const [cellRow, cellCol] = useMemo(() => cell.id.split('-').map(Number), [cell.id]);

  const isBossCell = bossPosition && cell.id === `${bossPosition.row}-${bossPosition.col}`;
  const isProtectiveMine = protectiveMines.includes(cell.id);
  const isFakeFlag = fakeFlagPositions.includes(cell.id);
  const isFlashing = (bossFlashingCells.current && cell.id === `${bossFlashingCells.current.row}-${bossFlashingCells.current.col}`) ||
                     (bossFlashingCells.target && cell.id === `${bossFlashingCells.target.row}-${bossFlashingCells.target.col}`);
  
  // Check if this cell is a hit mine (for triple chance feature)
  const isHitMine = tripleChance && hitMinePositions.includes(cell.id);
  
  // Check if number should be visible based on covered tracks and influence
  const shouldShowNumber = () => {
    // If influence is active and timer is 0, show "?" instead
    if (theInfluence && influenceActive && cell.isRevealed && cell.adjacentMines > 0) {
      return false; // Will be replaced with "?"
    }
    
    if (!coveredTracks) return true; // Always show if covered tracks is disabled
    if (!cell.isRevealed) return false; // Never show number on unrevealed cells
    if (!cell.adjacentMines || cell.adjacentMines === 0) return true; // Always show empty cells
    
    // If covered tracks is enabled, only show number if it's in the visible area
    if (visibleArea) {
      const { centerRow, centerCol } = visibleArea;
      return Math.abs(cellRow - centerRow) <= 1 && Math.abs(cellCol - centerCol) <= 1;
    }
    
    return false; // Hide number if covered tracks is on and not in visible area
  };
  
  // Datagen's Technology Control: 5 tiles glow faintly; touching one shocks
  // the player instead of performing the normal reveal/flag action.
  const isTechGlowTile = datagen && techGlowTiles.includes(cell.id);
  const triggerShock = () => {
    removeTechGlowTile(cell.id);
    const count = incrementShockCount();
    setFlaggingDisabledUntil(Date.now() + 5000);
    if (count >= 3) {
      useMinesweeper.getState().loseLife();
    }
  };

  // Handle MLG hitmarker effect
  const handleCellClick = () => {
    // Protective mines are Nine's lethal perimeter. Keep this guard here as
    // well as in the store because touch interactions can bypass onClick.
    if (isProtectiveMine) {
      useMinesweeper.getState().loseLife();
      return;
    }
    // Clicking Nine is a counter mechanic only when his perimeter is
    // incomplete; the store performs that eligibility check.
    if (isBossCell) {
      useMinesweeper.getState().triggerNineEscape();
      return;
    }
    // Don't allow clicks on a mine
    // that's already been "spent" via Triple Chance (it must behave like a
    // permanently revealed mine, not a free re-clickable tile).
    if (isHitMine) {
      return;
    }

    if (isTechGlowTile) {
      triggerShock();
      return;
    }
    
    if (artStyle === 'mlg' || artStyle === 'mlg-inverted') {
      setShowHitmarker(true);
      setTimeout(() => setShowHitmarker(false), 500);
    }
    onClick();
  };

  const handleCellRightClick = (e: React.MouseEvent) => {
    if (isProtectiveMine || isBossCell || isHitMine) {
      e.preventDefault();
      return;
    }
    if (datagen && flaggingDisabledUntil && flaggingDisabledUntil > Date.now()) {
      e.preventDefault();
      return;
    }
    if (isTechGlowTile) {
      e.preventDefault();
      triggerShock();
      return;
    }
    onRightClick(e);
  };
  
  // Render cell content based on art style
  const getCellContent = () => {
    // Check for base style when using inverted styles
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] as ArtStyle 
      : artStyle;
    
    // Nine's body is visible on its occupied tile regardless of the tile's
    // underlying reveal state.
    if (isBossCell) {
      return getNineBossContent(baseStyle);
    }
    
    // Protective mines are rendered even when the underlying board cell is
    // not an actual mine; they are a separate boss hazard.
    if (isProtectiveMine) {
      return getNineMineContent(baseStyle);
    }

    // Fake flags are not actual board flags, so render them explicitly
    // instead of relying on the normal isFlagged branch.
    if (isFakeFlag && !cell.isRevealed) {
      return getNineFakeFlagContent(baseStyle);
    }
    
    // If showAllMines is enabled, hint at hidden mines using each art
    // style's own iconography (dimmed/outlined) instead of one universal
    // red "!" — that clashed visually across every theme and looked out of
    // place. The cell is still fully clickable; this is just a preview hint.
    if (showAllMines && cell.hasMine && !cell.isRevealed && !cell.isFlagged) {
      return getShowAllMinesIndicator(baseStyle);
    }

    // Datagen's "The Time Has Come": every revealed number becomes "?" for
    // the duration, regardless of art style.
    if (datagen && timeHasComeActive && cell.isRevealed && !cell.hasMine && cell.adjacentMines > 0) {
      return (
        <div className="flex items-center justify-center h-full font-bold text-black">
          ?
        </div>
      );
    }
      
    switch (baseStyle) {
      case "modern":
        return getModernCellContent();
      case "classic":
        return getClassicCellContent();
      case "google":
        return getGoogleCellContent();
      case "oneshot":
        return getOneshotCellContent();
      case "mlg":
        return getMlgCellContent();
      case "weathergirl":
        return getWeathergirlCellContent(weathergirlSplashVariant);
      case "spokenfor":
        return getSpokenforCellContent();
      case "skatingrease":
        return getSkatingreaseCellContent();
      case "nullscapes":
        return getNullscapesCellContent();
      default:
        return getModernCellContent();
    }
  };
  
  // "Show All Mines" ghost hint, styled per art theme instead of one
  // universal red "!". Kept visually distinct from a real revealed mine
  // (low opacity / outline-only / no glow) so it reads as a preview hint.
  const getShowAllMinesIndicator = (baseStyle: ArtStyle) => {
    switch (baseStyle) {
      case "classic":
        return (
          <div className="flex items-center justify-center h-full opacity-35 grayscale">
            <div className="text-sm font-bold">💣</div>
          </div>
        );
      case "google": {
        const colors = ['border-red-500', 'border-blue-500', 'border-yellow-500', 'border-green-500', 'border-purple-500', 'border-pink-500'];
        const colorClass = colors[(cellRow + cellCol) % colors.length];
        return (
          <div className="flex items-center justify-center h-full">
            <div className={`w-4 h-4 rounded-full border-2 ${colorClass} opacity-45`}></div>
          </div>
        );
      }
      case "oneshot":
        return (
          <div className="flex items-center justify-center h-full opacity-30">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-yellow-300">
              <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1.3.5 2.6 1.5 3.5.8.8 1.3 1.5 1.5 2.5" />
              <path d="M9 18h6" />
              <path d="M10 22h4" />
            </svg>
          </div>
        );
      case "mlg":
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-yellow-400 font-bold text-lg opacity-30">▲</div>
          </div>
        );
      case "weathergirl":
        return (
          <div className="flex items-center justify-center h-full opacity-35">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-blue-600">
              <path d="M22 12a10.01 10.01 0 0 0-20 0c0 0 2-2 10-2s10 2 10 2z"/>
              <path d="M12 12v8a2 2 0 0 0 4 0"/>
              <path d="M12 12v8a2 2 0 0 1-4 0"/>
            </svg>
          </div>
        );
      case "spokenfor":
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-pink-300 font-bold text-lg opacity-35">★</div>
          </div>
        );
      case "skatingrease":
        return (
          <div className="flex items-center justify-center h-full">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-[#ff1493] opacity-30">
              <circle cx="12" cy="12" r="10"></circle>
              <circle cx="12" cy="12" r="3"></circle>
              <line x1="12" y1="2" x2="12" y2="22"></line>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
              <line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line>
            </svg>
          </div>
        );
      case "nullscapes":
        return (
          <div className="flex items-center justify-center h-full">
            <div className="w-3 h-3 bg-white rounded-full opacity-25"></div>
          </div>
        );
      case "modern":
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2.5" className="w-4 h-4 text-red-600 opacity-40">
              <circle cx="12" cy="12" r="10"></circle>
              <circle cx="12" cy="12" r="3"></circle>
              <line x1="12" y1="2" x2="12" y2="22"></line>
              <line x1="2" y1="12" x2="22" y2="12"></line>
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
              <line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line>
            </svg>
          </div>
        );
    }
  };

  // Modern style (current style)
  const getModernCellContent = () => {
    if (cell.isFlagged) {
      if (isHitMine) {
        // Show a special marker for hit mines in triple chance mode
        return (
          <div className="flex items-center justify-center h-full">
            <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
          </div>
        );
      }
      
      // Fake flag - darker color
      if (isFakeFlag) {
        return (
          <div className="flex items-center justify-center h-full">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-red-800 opacity-70">
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
              <line x1="4" y1="22" x2="4" y2="15"></line>
            </svg>
          </div>
        );
      }
      
      // Show flag
      return (
        <div className="flex items-center justify-center h-full">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-red-600">
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
            <line x1="4" y1="22" x2="4" y2="15"></line>
          </svg>
        </div>
      );
    }
    
    if (!cell.isRevealed) {
      // Unrevealed cell
      return null;
    }
    
    if (cell.hasMine) {
      // Show mine
      return (
        <div className="flex items-center justify-center h-full">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-black">
            <circle cx="12" cy="12" r="10"></circle>
            <circle cx="12" cy="12" r="3"></circle>
            <line x1="12" y1="2" x2="12" y2="22"></line>
            <line x1="2" y1="12" x2="22" y2="12"></line>
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
            <line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line>
          </svg>
        </div>
      );
    }
    
    // Show "?" when influence is active and timer is 0
    if (theInfluence && influenceActive && cell.adjacentMines > 0) {
      return (
        <div className="flex items-center justify-center h-full font-bold text-gray-500">
          ?
        </div>
      );
    }
    
    if (cell.adjacentMines > 0 && shouldShowNumber()) {
      // Show number
      const colors = [
        'text-blue-600',      // 1
        'text-green-600',     // 2
        'text-red-600',       // 3
        'text-purple-800',    // 4
        'text-red-800',       // 5
        'text-teal-600',      // 6
        'text-black',         // 7
        'text-gray-600',      // 8
        'text-purple-600'     // 9 (boss)
      ];
      
      return (
        <div className={`flex items-center justify-center h-full font-bold ${cell.adjacentMines === 9 ? colors[8] : colors[cell.adjacentMines - 1]}`}>
          {cell.adjacentMines}
        </div>
      );
    }
    
    // Empty revealed cell
    return null;
  };

  const getNineBossContent = (baseStyle: ArtStyle) => {
    const styles: Record<string, React.CSSProperties> = {
      modern: { color: "#7c3aed", fontFamily: "system-ui, sans-serif", fontWeight: 950, textShadow: "0 0 5px rgba(124,58,237,.8)" },
      classic: { color: "#000080", fontFamily: "Courier, monospace", fontWeight: 900, imageRendering: "pixelated" },
      google: { color: "#4285F4", fontFamily: "Google Sans, Arial, sans-serif", fontWeight: 800, textShadow: "0 1px 1px rgba(0,0,0,.2)" },
      oneshot: { color: "#facc15", fontFamily: "monospace", fontWeight: 900, textShadow: "0 0 5px rgba(250,204,21,.85)" },
      mlg: { color: "#facc15", fontFamily: "Impact, Arial Black, sans-serif", fontWeight: 900, textShadow: "2px 2px 0 #000" },
      weathergirl: { color: "#2D40C2", fontFamily: "Arial, sans-serif", fontWeight: 800 },
      spokenfor: { color: "#ec4899", fontFamily: '"Comic Sans MS", "Marker Felt", cursive', fontWeight: 900, textShadow: "1px 1px 2px rgba(0,0,0,.3)" },
      skatingrease: { color: "#ff1493", fontFamily: "Arial, sans-serif", fontWeight: 900, textShadow: "0 0 8px #ff1493" },
      nullscapes: { color: "#fff", fontFamily: "monospace", fontWeight: 800, textShadow: "0 0 8px rgba(255,255,255,.9)" },
    };
    return (
      <div className="flex items-center justify-center h-full">
        <span className="text-2xl" style={styles[baseStyle] || styles.modern}>9</span>
      </div>
    );
  };

  // Nine's perimeter uses the exact mine language of the active art style,
  // rather than a separate red warning icon.
  const getNineMineContent = (baseStyle: ArtStyle) => {
    switch (baseStyle) {
      case "classic":
        return <div className="flex items-center justify-center h-full text-sm font-bold">💣</div>;
      case "google": {
        const colors = ["#ef4444", "#4285F4", "#FBBC05", "#34A853", "#a855f7", "#ec4899"];
        return (
          <div className="flex items-center justify-center h-full">
            <div className="w-5 h-5 rounded-full shadow-lg flex items-center justify-center" style={{ backgroundColor: colors[(cellRow + cellCol) % colors.length] }}>
              <div className="w-1 h-1 rounded-full bg-white/60" />
            </div>
          </div>
        );
      }
      case "oneshot":
        return (
          <div className="flex items-center justify-center h-full">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-black">
              <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" fill="white" />
              <line x1="12" y1="2" x2="12" y2="22" stroke="white" strokeWidth="1.5" />
              <line x1="2" y1="12" x2="22" y2="12" stroke="white" strokeWidth="1.5" />
              <line x1="5" y1="5" x2="19" y2="19" stroke="white" strokeWidth="1.5" />
              <line x1="19" y1="5" x2="5" y2="19" stroke="white" strokeWidth="1.5" />
            </svg>
          </div>
        );
      case "mlg":
        return <div className="flex items-center justify-center h-full bg-black"><div className="text-yellow-400 font-bold text-lg">▲</div></div>;
      case "weathergirl":
        return (
          <div className="flex items-center justify-center h-full">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-blue-600">
              <path d="M22 12a10.01 10.01 0 0 0-20 0c0 0 2-2 10-2s10 2 10 2z" />
              <path d="M12 12v8a2 2 0 0 0 4 0" /><path d="M12 12v8a2 2 0 0 1-4 0" />
            </svg>
          </div>
        );
      case "spokenfor":
        return <div className="flex items-center justify-center h-full"><div className="text-pink-300 font-bold text-lg">★</div></div>;
      case "skatingrease":
        return (
          <div className="flex items-center justify-center h-full">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-[#ff1493]">
              <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" />
              <line x1="12" y1="2" x2="12" y2="22" /><line x1="2" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /><line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
            </svg>
          </div>
        );
      case "nullscapes":
        return <div className="flex items-center justify-center h-full"><div className="w-4 h-4 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,.9)] animate-pulse" /></div>;
      case "modern":
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-black">
              <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" />
              <line x1="12" y1="2" x2="12" y2="22" /><line x1="2" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /><line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
            </svg>
          </div>
        );
    }
  };

  // Fake flags intentionally share the same silhouette/content as the
  // player's flag, then apply only a subtle darkening filter.
  const getNineFakeFlagContent = (baseStyle: ArtStyle) => {
    const darker = { filter: "brightness(.68) saturate(.82)" };
    switch (baseStyle) {
      case "classic":
        return <div className="flex items-center justify-center h-full text-sm font-bold" style={darker}>🚩</div>;
      case "google":
        return (
          <div className="flex items-center justify-center h-full" style={darker}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-red-600"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" /></svg>
          </div>
        );
      case "oneshot":
        return (
          <div className="flex items-center justify-center h-full animate-pulse" style={darker}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="yellow" stroke="orange" strokeWidth="2" className="w-5 h-5 drop-shadow-[0_0_3px_rgba(255,255,0,.8)]"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1.3.5 2.6 1.5 3.5.8.8 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" /></svg>
          </div>
        );
      case "mlg":
        return <div className="flex items-center justify-center h-full" style={darker}><div className="text-red-500 font-bold text-xs">FLAG</div></div>;
      case "weathergirl":
        return <div className="flex items-center justify-center h-full" style={darker}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-blue-400"><path d="M22 12a10.01 10.01 0 0 0-20 0c0 0 2-2 10-2s10 2 10 2z" /><path d="M12 12v8a2 2 0 0 0 4 0" /><path d="M12 12v8a2 2 0 0 1-4 0" /></svg></div>;
      case "spokenfor":
        return <div className="flex items-center justify-center h-full" style={darker}><div className="text-pink-300 font-bold text-lg">★</div></div>;
      case "skatingrease":
        return <div className="flex items-center justify-center h-full" style={{ ...darker, color: flagStarColor }}><div className="text-2xl font-bold" style={{ color: flagStarColor, textShadow: `0 0 10px ${flagStarColor}` }}>★</div></div>;
      case "nullscapes":
        return <div className="flex items-center justify-center h-full" style={darker}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-white drop-shadow-[0_0_8px_rgba(255,255,255,.8)]"><path d="M5 3v18M5 3 Q 15 7, 5 11" /></svg></div>;
      case "modern":
      default:
        return <div className="flex items-center justify-center h-full" style={darker}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-red-600"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" /></svg></div>;
    }
  };
  
  // Classic Windows Minesweeper style
  const getClassicCellContent = () => {
    if (cell.isFlagged) {
      return (
        <div className="flex items-center justify-center h-full">
          <span className="classic-flag" aria-label="Flagged mine" />
        </div>
      );
    }
    
    if (!cell.isRevealed) {
      return null;
    }
    
    if (cell.hasMine) {
      return (
        <div className="flex items-center justify-center h-full">
          <span className="classic-mine-mark" aria-label="Mine">✹</span>
        </div>
      );
    }
    
    if (cell.adjacentMines > 0 && shouldShowNumber()) {
      // Windows classic colors
      const classicColors = [
        '#0000ff', '#008000', '#ff0000', '#000080',
        '#800000', '#008080', '#000000', '#808080',
      ];
      
      // Return pixelated numbers
      return (
        <div 
          className="flex items-center justify-center h-full font-bold"
          style={{ 
            color: classicColors[cell.adjacentMines - 1],
            fontFamily: 'Arial Black, Arial, sans-serif',
            fontSize: '14px',
            fontWeight: 900,
            imageRendering: 'pixelated',
            textShadow: '0px 0px 0px'
          }}
        >
          {cell.adjacentMines}
        </div>
      );
    }
    
    return null;
  };
  
  // Google Minesweeper style
  const getGoogleCellContent = () => {
    const isGoogle = artStyle.includes('google');
    const isWon = gameStatus === 'won';
    const isLost = gameStatus === 'lost';

    if (cell.isFlagged) {
      if (isWon) {
        // Victory animation: flowers bloom where flags were
        return (
          <div className="flex items-center justify-center h-full animate-bounce">
            <span className="text-xl">🌸</span>
          </div>
        );
      }
      return (
        <div className="flex items-center justify-center h-full animate-in fade-in zoom-in duration-300">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-red-600">
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" fill="currentColor"></path>
            <line x1="4" y1="22" x2="4" y2="15"></line>
          </svg>
        </div>
      );
    }
    
    if (!cell.isRevealed) {
      return null;
    }
    
    if (cell.hasMine) {
      // Colorful mines for Google style
      const colors = ['bg-red-500', 'bg-blue-500', 'bg-yellow-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500'];
      const colorClass = colors[(cellRow + cellCol) % colors.length];

      return (
        <div className="flex items-center justify-center h-full scale-110 relative">
          <div className={`w-5 h-5 rounded-full ${colorClass} shadow-lg flex items-center justify-center animate-in zoom-in duration-500`}>
            <div className="w-1 h-1 bg-white rounded-full opacity-50 -mt-1 -ml-1"></div>
          </div>
          {isLost && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="animate-ping absolute h-8 w-8 rounded-full bg-white opacity-20"></div>
            </div>
          )}
        </div>
      );
    }
    
    if (cell.adjacentMines > 0 && shouldShowNumber()) {
      const googleColors = [
        'text-[#4285F4]',      // 1 (Blue)
        'text-[#34A853]',      // 2 (Green)
        'text-[#EA4335]',      // 3 (Red)
        'text-[#FBBC05]',      // 4 (Yellow)
        'text-purple-500',    // 5
        'text-teal-500',      // 6
        'text-pink-500',      // 7
        'text-indigo-500'     // 8
      ];
      
      return (
        <div className={`flex items-center justify-center h-full font-bold text-lg ${googleColors[cell.adjacentMines - 1]} animate-in fade-in duration-300`}>
          {cell.adjacentMines}
        </div>
      );
    }
    
    // Empty revealed cell in Google style (Water effect on win)
    if (isWon && !cell.hasMine && !cell.isFlagged) {
       return (
         <div className="w-full h-full bg-[#4285F4] transition-colors duration-1000 opacity-50"></div>
       );
    }

    return null;
  };
  
  // ONESHOT style
  const getOneshotCellContent = () => {
    const isLost = gameStatus === 'lost';

    if (cell.isFlagged) {
      return (
        <div className="flex items-center justify-center h-full">
          {isLost ? (
            <div className="relative w-5 h-5 animate-in fade-out duration-1000 zoom-out fill-mode-forwards">
              {/* Shattering lightbulb fragments */}
              <div className="absolute inset-0 text-yellow-500 font-bold opacity-30 select-none">✧</div>
              <div className="absolute top-0 left-0 text-yellow-200 text-[8px] animate-out slide-out-to-top-left-5">✨</div>
              <div className="absolute bottom-0 right-0 text-yellow-200 text-[8px] animate-out slide-out-to-bottom-right-5">✨</div>
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                className="w-4 h-4 text-yellow-200/50"
              >
                <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1.3.5 2.6 1.5 3.5.8.8 1.3 1.5 1.5 2.5" />
                <path d="M9 18h6" />
                <path d="M10 22h4" />
              </svg>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full animate-pulse">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 24 24" 
                fill="yellow" 
                stroke="orange" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                className="w-5 h-5 drop-shadow-[0_0_3px_rgba(255,255,0,0.8)]"
              >
                <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1.3.5 2.6 1.5 3.5.8.8 1.3 1.5 1.5 2.5" />
                <path d="M9 18h6" />
                <path d="M10 22h4" />
              </svg>
            </div>
          )}
        </div>
      );
    }
    
    if (!cell.isRevealed) {
      return null;
    }
    
    if (cell.hasMine) {
      // Standard bomb icon for ONESHOT style to avoid the bug
      return (
        <div className="flex items-center justify-center h-full">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill="currentColor" 
            className="w-5 h-5 text-black"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <circle cx="12" cy="12" r="3" fill="white"></circle>
            <line x1="12" y1="2" x2="12" y2="22" stroke="white" strokeWidth="1.5"></line>
            <line x1="2" y1="12" x2="22" y2="12" stroke="white" strokeWidth="1.5"></line>
            <line x1="5" y1="5" x2="19" y2="19" stroke="white" strokeWidth="1.5"></line>
            <line x1="19" y1="5" x2="5" y2="19" stroke="white" strokeWidth="1.5"></line>
          </svg>
        </div>
      );
    }
    
    if (cell.adjacentMines > 0 && shouldShowNumber()) {
      // Improved contrast for number colors in ONESHOT
      const oneshotColors = [
        'text-white',         // 1
        'text-white',         // 2
        'text-white',         // 3
        'text-white',         // 4
        'text-white',         // 5
        'text-white',         // 6
        'text-white',         // 7
        'text-white'          // 8
      ];
      
      return (
        <div 
          className={`flex items-center justify-center h-full font-bold ${oneshotColors[cell.adjacentMines - 1]}`}
          style={{ 
            fontFamily: 'monospace',
            fontSize: '14px', // Slightly larger
            fontWeight: 'bold',
            imageRendering: 'pixelated',
            textShadow: '1px 1px 2px rgba(0,0,0,0.8)' // Add shadow for better readability
          }}
        >
          {cell.adjacentMines}
        </div>
      );
    }
    
    return null;
  };
  
  // MLG style (2013 YouTube theme)
  const getMlgCellContent = () => {
    if (cell.isFlagged) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-red-500 font-bold text-xs">FLAG</div>
        </div>
      );
    }
    
    if (!cell.isRevealed) {
      // YouTube video thumbnail with play button
      return (
        <div className="flex flex-col items-center justify-center h-full w-full bg-black relative">
          {/* Video thumbnail background */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black opacity-80"></div>
          
          {/* Play button */}
          <div className="relative z-10 w-6 h-6 bg-red-600 rounded flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="white" className="w-3 h-3 ml-0.5">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </div>
          
          {/* Video duration in corner */}
          <div className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white text-xs px-1 rounded">
            0:{Math.floor(Math.random() * 60).toString().padStart(2, '0')}
          </div>
        </div>
      );
    }
    
    if (cell.hasMine) {
      // Illuminati triangle for mines
      return (
        <div className="flex items-center justify-center h-full bg-black">
          <div className="text-yellow-400 font-bold text-lg">▲</div>
        </div>
      );
    }
    
    if (cell.adjacentMines > 0 && shouldShowNumber()) {
      // YouTube-style view count numbers
      return (
        <div className="flex flex-col items-center justify-center h-full w-full bg-white text-black text-xs font-bold">
          <div>{cell.adjacentMines}</div>
          <div className="text-xs text-gray-600">views</div>
        </div>
      );
    }
    
    // Empty revealed cell shows as a watched video (white background)
    return (
      <div className="flex items-center justify-center h-full w-full bg-white">
        <div className="text-xs text-gray-500">✓</div>
      </div>
    );
  };

  // Weathergirl style 
  const getWeathergirlCellContent = (splashVariant: any) => {
    if (cell.isFlagged) {
      // Blue umbrella icon
      return (
        <div className="flex items-center justify-center h-full">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-blue-400">
            <path d="M22 12a10.01 10.01 0 0 0-20 0c0 0 2-2 10-2s10 2 10 2z"/>
            <path d="M12 12v8a2 2 0 0 0 4 0"/>
            <path d="M12 12v8a2 2 0 0 1-4 0"/>
          </svg>
        </div>
      );
    }
    
    if (!cell.isRevealed) {
      return null;
    }
    
    if (cell.hasMine) {
      // Blue umbrella for mines
      return (
        <div className="flex items-center justify-center h-full">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-blue-600">
            <path d="M22 12a10.01 10.01 0 0 0-20 0c0 0 2-2 10-2s10 2 10 2z"/>
            <path d="M12 12v8a2 2 0 0 0 4 0"/>
            <path d="M12 12v8a2 2 0 0 1-4 0"/>
          </svg>
        </div>
      );
    }
    
    if (cell.adjacentMines > 0 && shouldShowNumber()) {
      // Numbers get progressively more blue toward #2D40C2 as they get higher
      const weathergirlColors = [
        'text-[#8BA3D0]',      // 1 - light blue starting point
        'text-[#7A96CA]',      // 2 - slightly toward #2D40C2
        'text-[#6989C4]',      // 3 - more toward #2D40C2
        'text-[#587CBE]',      // 4 - getting closer
        'text-[#476FB8]',      // 5 - closer to target
        'text-[#3662B2]',      // 6 - very close
        'text-[#3057AC]',      // 7 - almost there
        'text-[#2D40C2]'       // 8 - exact target color #2D40C2
      ];
      
      return (
        <div className="relative flex items-center justify-center h-full">
          {/* Splash effect background */}
          <div 
            className="absolute inset-0 bg-[#A0C4FF] opacity-40 rounded-full scale-90"
            style={splashVariant?.style}
          ></div>
          <div className={`relative z-10 font-bold ${weathergirlColors[cell.adjacentMines - 1]}`}>
            {cell.adjacentMines}
          </div>
        </div>
      );
    }
    
    // Empty cell splash
    return (
      <div className="flex items-center justify-center h-full">
        <div 
          className="w-4 h-4 bg-[#A0C4FF] opacity-30 rounded-full"
          style={splashVariant?.style}
        ></div>
      </div>
    );
  };

  const getNullscapesCellContent = () => {
    const isRevealed = cell.isRevealed;

    if (cell.isFlagged) {
      return (
        <div className="flex items-center justify-center h-full">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]"
          >
            <path d="M5 3v18M5 3 Q 15 7, 5 11" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
        </div>
      );
    }

    if (!isRevealed) {
      return null;
    }

    if (cell.hasMine) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="w-4 h-4 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.9)] animate-pulse"></div>
        </div>
      );
    }

    if (cell.adjacentMines > 0 && shouldShowNumber()) {
      return (
        <div className="flex items-center justify-center h-full font-bold text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]">
          {cell.adjacentMines}
        </div>
      );
    }

    return null;
  };

  // Spoken For style (Rhythm Heaven inspired)
  const getSpokenforCellContent = () => {
    if (cell.isFlagged) {
      if (isHitMine) {
        // Show a special marker for hit mines in triple chance mode
        return (
          <div className="flex items-center justify-center h-full">
            <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
          </div>
        );
      }
      
      // Light pink star for flags
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-pink-300 font-bold text-lg">★</div>
        </div>
      );
    }
    
    if (!cell.isRevealed) {
      // Unrevealed cell - styling handled by cell background
      return null;
    }
    
    if (cell.hasMine) {
      // Light pink star for mines
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-pink-300 font-bold text-lg">★</div>
        </div>
      );
    }
    
    if (cell.adjacentMines > 0 && shouldShowNumber()) {
      // Red-to-pink gradient colors (1=red, 8=light pink)
      const spokenforColors = [
        'text-red-600',        // 1 - red
        'text-red-500',        // 2 - slightly lighter red
        'text-rose-500',       // 3 - rose red
        'text-rose-400',       // 4 - lighter rose
        'text-pink-500',       // 5 - pink
        'text-pink-400',       // 6 - lighter pink
        'text-pink-300',       // 7 - light pink
        'text-pink-200'        // 8 - very light pink
      ];
      
      return (
        <div 
          className={`flex items-center justify-center h-full font-bold ${spokenforColors[cell.adjacentMines - 1]}`}
          style={{
            fontFamily: '"Comic Sans MS", "Marker Felt", "Chalkboard SE", cursive',
            fontSize: '16px',
            fontWeight: '900',
            textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
            transform: 'scale(1.1)'
          }}
        >
          {cell.adjacentMines}
        </div>
      );
    }
    
    return null;
  };
  
  // Random flag color for skatingrease (neon green or neon pink)
  const flagStarColor = useMemo(() => {
    return Math.random() > 0.5 ? '#00ff00' : '#ff1493';
  }, [cell.id]);
  
  // Skatingrease style (MySpace/Roblox ARG inspired)
  const getSkatingreaseCellContent = () => {
    if (cell.isFlagged) {
      return (
        <div className="flex items-center justify-center h-full">
          <div 
            className="text-2xl font-bold"
            style={{
              color: flagStarColor,
              textShadow: `0 0 10px ${flagStarColor}`
            }}
          >
            ★
          </div>
        </div>
      );
    }
    
    if (!cell.isRevealed) {
      return null;
    }
    
    if (cell.hasMine) {
      return (
        <div className="flex items-center justify-center h-full">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-[#ff1493]">
            <circle cx="12" cy="12" r="10"></circle>
            <circle cx="12" cy="12" r="3"></circle>
            <line x1="12" y1="2" x2="12" y2="22"></line>
            <line x1="2" y1="12" x2="22" y2="12"></line>
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
            <line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line>
          </svg>
        </div>
      );
    }
    
    if (cell.adjacentMines > 0 && shouldShowNumber()) {
      // White to neon pink gradient (1=white, 8=neon pink)
      const skatingreaseColors = [
        'text-[#FFFFFF]',      // 1 - pure white
        'text-[#FFE6F2]',      // 2 - very light pink
        'text-[#FFCCE5]',      // 3 - light pink
        'text-[#FFB3D9]',      // 4 - lighter medium pink
        'text-[#FF99CC]',      // 5 - medium pink
        'text-[#FF66B3]',      // 6 - darker medium pink
        'text-[#FF3399]',      // 7 - deep pink
        'text-[#FF1493]'       // 8 - neon pink (DeepPink)
      ];
      
      return (
        <div 
          className={`flex items-center justify-center h-full font-bold ${skatingreaseColors[cell.adjacentMines - 1]}`}
          style={{
            fontFamily: 'Arial, sans-serif',
            fontSize: '16px',
            fontWeight: 'bold',
            textShadow: `0 0 5px ${cell.adjacentMines >= 6 ? '#ff1493' : 'rgba(255,255,255,0.5)'}`
          }}
        >
          {cell.adjacentMines}
        </div>
      );
    }
    
    return null;
  };
  
  // Determine cell background based on state and style
  const getCellBackground = () => {
    // Extract base style for inverted styles
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] as ArtStyle 
      : artStyle;
    
    // Check if this is an inverted style
    const isInverted = artStyle.includes("-inverted") || artStyle === "inverted";
    
    let backgroundClass = "";
    
    switch (baseStyle) {
      case "modern":
        backgroundClass = getModernBackground();
        break;
      case "classic":
        backgroundClass = getClassicBackground();
        break;
      case "google":
        backgroundClass = getGoogleBackground();
        break;
      case "oneshot":
        backgroundClass = getOneshotBackground();
        break;
      case "mlg":
        backgroundClass = getMlgBackground();
        break;
      case "weathergirl":
        backgroundClass = getWeathergirlBackground();
        break;
      case "spokenfor":
        backgroundClass = getSpokenforBackground();
        break;
      case "skatingrease":
        backgroundClass = getSkatingreaseBackground();
        break;
      case "nullscapes":
        backgroundClass = getNullscapesBackground();
        break;
      default:
        backgroundClass = getModernBackground();
    }
    
    // Apply inversion to the background colors for inverted styles
    if (isInverted) {
      // Invert the background colors by swapping light/dark
      if (backgroundClass.includes("bg-white")) {
        backgroundClass = backgroundClass.replace("bg-white", "bg-black");
      } else if (backgroundClass.includes("bg-black")) {
        backgroundClass = backgroundClass.replace("bg-black", "bg-white");
      } else if (backgroundClass.includes("bg-gray-100")) {
        backgroundClass = backgroundClass.replace("bg-gray-100", "bg-gray-900");
      } else if (backgroundClass.includes("bg-gray-200")) {
        backgroundClass = backgroundClass.replace("bg-gray-200", "bg-gray-800");
      } else if (backgroundClass.includes("bg-[#c0c0c0]")) {
        backgroundClass = backgroundClass.replace("bg-[#c0c0c0]", "bg-[#3f3f3f]");
      } else if (backgroundClass.includes("bg-[#d0d0d0]")) {
        backgroundClass = backgroundClass.replace("bg-[#d0d0d0]", "bg-[#2f2f2f]");
      }
    }
    
    return backgroundClass;
  };
  
  const getModernBackground = () => {
    if (!cell.isRevealed) {
      return "bg-gray-200 hover:bg-gray-300 active:bg-gray-400";
    }
    
    if (cell.hasMine) {
      return "bg-red-200";
    }
    
    return "bg-gray-100";
  };
  
  const getClassicBackground = () => {
    if (!cell.isRevealed) {
      return "bg-[#c0c0c0] hover:bg-[#d0d0d0] active:bg-[#a0a0a0]";
    }
    
    if (cell.hasMine) {
      return "bg-[#ff0000]";
    }
    
    return "bg-[#c0c0c0]";
  };
  
  const getGoogleBackground = () => {
    // Checkerboard pattern derived from the memoized row/col
    const isAlternateSquare = (cellRow + cellCol) % 2 === 0;
    
    if (!cell.isRevealed) {
      // Implement checkerboard pattern with specific color codes
      return isAlternateSquare
        ? "bg-[#9DD930] hover:bg-[#8DC920] active:bg-[#7DB910]" // Bright green #9DD930
        : "bg-[#95D322] hover:bg-[#85C312] active:bg-[#75B302]"; // Darker green #95D322
    }
    
    if (cell.hasMine) {
      return "bg-red-400";
    }
    
    // Sand/Water color for revealed cells - turns into water when game is won
    if (gameStatus === "won") {
      // Sea blue checkerboard when won
      return isAlternateSquare
        ? "bg-blue-400" // Light sea blue
        : "bg-blue-500"; // Darker sea blue
    } else {
      // Sand checkerboard normally
      return isAlternateSquare
        ? "bg-amber-100" // Light sand
        : "bg-amber-200"; // Darker sand
    }
  };
  
  // ONESHOT style (purple checkerboard with dark background)
  const getOneshotBackground = () => {
    if (!cell.isRevealed) {
      // Implement checkerboard pattern (alternating purple squares)
      const isAlternateSquare = (cellRow + cellCol) % 2 === 0;
      
      return isAlternateSquare
        ? "bg-purple-700 hover:bg-purple-800 active:bg-purple-900" // Dark purple
        : "bg-purple-800 hover:bg-purple-900 active:bg-purple-950"; // Darker purple
    }
    
    if (cell.hasMine) {
      return "bg-orange-500"; // Orange for mines (when game is lost)
    }
    
    // Black for revealed cells with purple border added in the border style
    return "bg-black";
  };
  
  const getMlgBackground = () => {
    if (!cell.isRevealed) {
      return "bg-black hover:bg-gray-900 active:bg-gray-800";
    }
    
    if (cell.hasMine) {
      return "bg-black";
    }
    
    return "bg-white";
  };

  const getWeathergirlBackground = () => {
    if (!cell.isRevealed) {
      // Unclicked tiles - #738ec3
      return "bg-[#738ec3] hover:bg-[#6380b3] active:bg-[#5372a3]";
    }
    
    if (cell.hasMine) {
      // Mine background
      return "bg-[#a2b3c0]";
    }
    
    // Clicked tiles - #a2b3c0 
    return "bg-[#a2b3c0]";
  };

  const getSpokenforBackground = () => {
    if (!cell.isRevealed) {
      // Pink unclicked tiles
      return "bg-pink-200 hover:bg-pink-300 active:bg-pink-400";
    }
    
    if (cell.hasMine) {
      // Light pink background for mines
      return "bg-pink-100";
    }
    
    // White/light pink for revealed cells
    return "bg-pink-50";
  };
  
  const getSkatingreaseBackground = () => {
    if (!cell.isRevealed) {
      // Black unrevealed tiles
      return "bg-black hover:bg-gray-900 active:bg-gray-800";
    }
    
    if (cell.hasMine) {
      // Black background for mines
      return "bg-black";
    }
    
    // Black for revealed cells
    return "bg-black";
  };
  
  const getNullscapesBackground = () => {
    if (!cell.isRevealed) {
      return "bg-[#05080f] hover:bg-[#101520] active:bg-[#1a1f2a]";
    }
    
    if (cell.hasMine) {
      return "bg-[#252a35]";
    }
    
    return "bg-[#1a1f2a]";
  };
  
  // Use a consistently sized cell for all difficulties
  const getCellSize = () => {
    // Size is now managed at the Board level through explicit sizing
    return "w-full h-full aspect-square";
  };
  
  // Get border styles based on art style
  const getBorderStyles = () => {
    // Extract base style for inverted styles
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] as ArtStyle 
      : artStyle;
    
    // Get game status for conditional styling
    const { gameStatus } = useMinesweeper();
    
    switch (baseStyle) {
      case "modern":
        return "border border-gray-300";
      case "classic":
        return cell.isRevealed 
          ? "border border-[#808080]"
          : "border-t-2 border-l-2 border-white border-r-2 border-b-2 border-[#808080]";
      case "google":
        return "rounded-md border border-gray-400";
      case "oneshot":
        // Yellow borders for ONESHOT theme when game is won, otherwise purple
        if (gameStatus === "won") {
          return cell.isRevealed
            ? "border border-yellow-400"
            : "border-2 border-yellow-500";
        } else if (gameStatus === "lost" && cell.hasMine && cell.isRevealed) {
          // When game is lost and mine is revealed (lightbulb is "off")
          return "border border-gray-600";
        } else {
          return cell.isRevealed
            ? "border border-purple-500"
            : "border-2 border-purple-600";
        }
      case "mlg":
        return "border border-gray-300";
      case "weathergirl":
        return "border border-[#4D5F7A]";
      case "spokenfor":
        return "border border-pink-300";
      case "skatingrease":
        return "border-2 border-[#00ff00]";
      default:
        return "border border-gray-300";
    }
  };
  
  // Probability is precomputed once per board state by Board.tsx (see
  // calculateAllMineProbabilities) and passed down as a prop, so this is
  // just a formatting step rather than a recalculation per cell.
  const renderProbability = () => {
    if (showMineProbability && !cell.isRevealed && !cell.isFlagged && probability !== undefined) {
      const percentText = `${Math.min(100, Math.round(probability * 1000) / 10)}%`;
      return (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-white font-bold">
          <span className="mine-probability px-1 py-0.5 rounded bg-black bg-opacity-70">
            {percentText}
          </span>
        </div>
      );
    }
    return null;
  };

  // Render MLG hitmarker effect
  const renderHitmarker = () => {
    if (!showHitmarker || (artStyle !== 'mlg' && artStyle !== 'mlg-inverted')) {
      return null;
    }
    
    return (
      <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
        <div className="hitmarker-animation">
          <div className="text-red-500 font-bold text-2xl animate-ping">+</div>
        </div>
      </div>
    );
  };
  
  return (
    <div
      data-cell
      data-cell-id={cell.id}
      data-row={cellRow}
      data-col={cellCol}
      className={`${getCellSize()} touch-manipulation flex items-center justify-center select-none cursor-pointer relative ${getBorderStyles()} ${getCellBackground()} ${isFlashing ? 'animate-pulse bg-yellow-300' : ''} ${isTechGlowTile ? 'animate-pulse' : ''}`}
      style={isTechGlowTile ? { boxShadow: '0 0 5px 2px rgba(80,170,255,0.35)', outline: '1px solid rgba(80,170,255,0.35)', outlineOffset: '1px' } : undefined}
      onClick={handleCellClick}
      onContextMenu={handleCellRightClick}
      onMouseEnter={onMouseEnter}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {getCellContent()}
      {renderProbability()}
      {renderHitmarker()}
      
      {/* Show hit mine indicator if applicable */}
      {isHitMine && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-red-600 font-bold text-lg">💥</div>
        </div>
      )}
    </div>
  );
};

export default Cell;
