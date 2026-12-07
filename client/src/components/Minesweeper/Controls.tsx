import React from "react";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useIsMobile } from "../../hooks/use-is-mobile";
import { useSettings, ArtStyle } from "../../lib/stores/useSettings";
import { useDatagen } from "../../lib/stores/useDatagen";
import Timer from "./Timer";

const Controls: React.FC = () => {
  const { 
    resetGame, 
    flagsPlaced, 
    totalMines, 
    gameStatus,
    isFlagMode,
    toggleFlagMode,
    bossFightActive,
    difficulty
  } = useMinesweeper();
  
  const { artStyle, datagen } = useSettings();
  const { disabledControls, flaggingDisabledUntil } = useDatagen();
  const flaggingBlocked = datagen && ((flaggingDisabledUntil ?? 0) > Date.now());
  const flagControlsBlocked = datagen && (disabledControls || flaggingBlocked);
  const isMobile = useIsMobile();
  const isClassic = artStyle.includes("classic");

  // Get container styling based on art style
  const getContainerStyle = () => {
    switch (artStyle) {
      case "modern":
        return "bg-gray-100 p-2 rounded";
      case "classic":
        return "bg-[#c0c0c0] p-2 border-t-2 border-l-2 border-white border-r-2 border-b-2 border-gray-600";
      case "google":
        return "bg-gray-100 p-2 rounded";
      case "mlg":
        return "bg-black p-2 rounded border border-yellow-400";
      case "spokenfor":
      case "spokenfor-inverted":
        return "bg-pink-50 p-2 rounded border border-pink-200";
      case "nullscapes":
      case "nullscapes-inverted":
        return "bg-[#0a0f1a] p-2 rounded border border-[#1a1f2a]";
      default:
        return "bg-gray-100 p-2 rounded";
    }
  };

  // Get counter styling based on art style
  const getCounterStyle = () => {
    switch (artStyle) {
      case "modern":
        return "flex items-center space-x-1 bg-black text-white px-2 py-1 rounded";
      case "classic":
        return "flex items-center justify-center bg-black text-red-600 px-2 py-1 border-2 border-gray-600";
      case "google":
        return "flex items-center space-x-1 bg-[#202124] text-white px-2 py-1 rounded-md";
      case "mlg":
        return "flex items-center space-x-1 bg-black text-yellow-400 px-2 py-1 border border-yellow-400 rounded font-bold";
      case "spokenfor":
      case "spokenfor-inverted":
        return "flex items-center space-x-1 bg-pink-600 text-white px-2 py-1 border border-pink-400 rounded";
      case "nullscapes":
      case "nullscapes-inverted":
        return "flex items-center space-x-1 bg-[#151a25] text-white px-2 py-1 border border-[#1a1f2a] rounded shadow-[0_0_10px_rgba(255,255,255,0.1)]";
      default:
        return "flex items-center space-x-1 bg-black text-white px-2 py-1 rounded";
    }
  };

  // Get reset button styling based on art style
  const getResetButtonStyle = () => {
    // Extract base style for inverted styles
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] as ArtStyle 
      : artStyle;
      
    switch (baseStyle) {
      case "modern":
        return "bg-gray-200 hover:bg-gray-300 active:bg-gray-400 rounded-full p-2 transition-colors";
      case "classic":
        return "classic-reset-button hover:bg-[#d0d0d0] active:bg-[#b0b0b0]";
      case "google":
        return "bg-gray-200 hover:bg-gray-300 active:bg-gray-400 rounded-full p-2 transition-colors";
      case "oneshot":
        return "bg-black hover:bg-gray-900 active:bg-gray-800 rounded-full p-2 transition-colors border-2 border-purple-600";
      case "mlg":
        return "bg-transparent hover:bg-red-700 active:bg-red-800 rounded transition-colors";
      case "spokenfor":
        return "bg-pink-100 hover:bg-pink-200 active:bg-pink-300 rounded-full p-2 transition-colors border-2 border-pink-300";
      case "nullscapes":
        return "bg-[#0a0f1a] hover:bg-[#1a1f2a] active:bg-[#252a35] rounded-full p-2 transition-colors border-2 border-[#1a1f2a] shadow-[0_0_15px_rgba(255,255,255,0.05)]";
      default:
        return "bg-gray-200 hover:bg-gray-300 active:bg-gray-400 rounded-full p-2 transition-colors";
    }
  };

  // Render the restart button icon
  const renderRestartIcon = () => {
    // Extract base style for inverted styles
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] as ArtStyle 
      : artStyle;

    // Nullscapes - Shattered Moon
    if (baseStyle === "nullscapes") {
      return (
        <div className="w-6 h-6 flex items-center justify-center relative">
          <div className="absolute w-5 h-5 bg-white rounded-full opacity-80 blur-[1px]"></div>
          {/* Shatter lines */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-[1px] bg-black/40 rotate-45 transform"></div>
            <div className="w-full h-[1px] bg-black/40 -rotate-12 transform"></div>
            <div className="w-[1px] h-full bg-black/40 rotate-[30deg] transform"></div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-black/20 rounded-full"></div>
        </div>
      );
    }
    // Classic Windows XP smiley faces
    if (baseStyle === "classic") {
      const expression = gameStatus === "lost" ? "dead" : gameStatus === "won" ? "cool" : "happy";
      return <div className="classic-face" data-classic-face data-expression={expression} aria-label={`Game ${gameStatus}`} />;
    }
    
    // ONESHOT style - lightbulb that turns into a pancake emoji on win
    if (baseStyle === "oneshot") {
      if (gameStatus === "won") {
        return (
          // Pancake emoji for win state
          <div className="w-6 h-6 flex items-center justify-center">
            <div className="text-xl">🥞</div>
          </div>
        );
      } else if (gameStatus === "lost") {
        return (
          // Turned off lightbulb - simple version
          <div className="w-6 h-6 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-gray-600">
              <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z" />
              <path d="M10 20h4v2h-4v-2z" />
            </svg>
          </div>
        );
      } else {
        return (
          // Normal lightbulb - simple version
          <div className="w-6 h-6 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-yellow-400">
              <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z" />
              <path d="M10 20h4v2h-4v-2z" />
            </svg>
          </div>
        );
      }
    }
    
    // MLG style - YouTube subscribe button
    if (baseStyle === "mlg") {
      return (
        <div className="flex items-center space-x-1 bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-white text-xs font-bold">
          <span>SUBSCRIBE</span>
        </div>
      );
    }
    
    // Modern style icons (default)
    if (gameStatus === "won") {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-green-600">
          <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path>
          <path d="m9 12 2 2 4-4"></path>
        </svg>
      );
    } else if (gameStatus === "lost") {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-red-600">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="15" y1="9" x2="9" y2="15"></line>
          <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
      );
    } else {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
          <circle cx="12" cy="12" r="10"></circle>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
      );
    }
  };

  return (
    <div className={`flex items-center justify-between ${isClassic ? "classic-control-strip" : getContainerStyle()} mb-2`}>
      <div className="flex items-center space-x-2">
        {/* Mine counter */}
        <div className={getCounterStyle()}>
          {artStyle !== "classic" && (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
              <line x1="4" y1="22" x2="4" y2="15"></line>
            </svg>
          )}
           <span className={`${isClassic ? "classic-digital" : "font-mono font-bold"}`}>
             {isClassic
               ? String(bossFightActive ? Math.floor(Math.random() * 999) : difficulty.name === "Endless" ? flagsPlaced : (totalMines - flagsPlaced)).padStart(3, "0").slice(-3)
               : (bossFightActive ? Math.floor(Math.random() * 999) : difficulty.name === "Endless" ? flagsPlaced : (totalMines - flagsPlaced))}
          </span>
        </div>
        
        {/* Flag mode indicator for desktop */}
         {!isMobile && !isClassic && (
          <button
            className={`hidden sm:flex items-center space-x-1 px-2 py-1 rounded transition-colors text-sm ${
              isFlagMode 
                ? "bg-red-500 text-white" 
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            } ${flagControlsBlocked ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => {
              if (!flagControlsBlocked) {
                toggleFlagMode();
              }
            }}
            disabled={flagControlsBlocked}
            title={isFlagMode ? "Switch to dig mode" : "Switch to flag mode"}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
              <line x1="4" y1="22" x2="4" y2="15"></line>
            </svg>
            <span>{isFlagMode ? "Flag Mode" : "Dig Mode"}</span>
          </button>
        )}
      </div>

      {/* Restart button with style based on theme */}
      <button
        className={`${getResetButtonStyle()} ${datagen && disabledControls ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={() => {
          if (!datagen || !disabledControls) {
            resetGame();
          }
        }}
        disabled={datagen && disabledControls}
        aria-label="Reset game"
      >
        {renderRestartIcon()}
      </button>

      {/* Timer */}
      <Timer />
    </div>
  );
};

export default Controls;
