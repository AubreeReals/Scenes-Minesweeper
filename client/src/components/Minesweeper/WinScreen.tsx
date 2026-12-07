import { useMinesweeper } from "@/lib/stores/useMinesweeper";
import { useSettings } from "@/lib/stores/useSettings";
import { calculateTotalMultiplier, MODIFIERS } from "@/lib/constants/modifiers";
import { publicAssetUrl } from "@/lib/utils";

export function WinScreen() {
  const { gameStatus, difficulty, flagsPlaced, startTime, endTime, board, resetGame, resultScreenHidden, hideResultScreen } = useMinesweeper();
  const { 
    artStyle,
    doubleMines, 
    halfMines, 
    tripleChance, 
    godMode,
    timeLimitEnabled,
    maybeYouRememberItWrong,
    coveredTracks,
    safeFirstClick,
    showAllMines,
    autoRestart,
    showMineProbability,
    finalFight,
    trueFinalFight,
    criticalHit,
    skeleton,
    datagen,
    gamblersFury,
    howUnfortunate,
    theInfluence,
    disableCloseRestart
  } = useSettings();

  if (gameStatus !== "won" || resultScreenHidden) return null;

  const calculateModifierMultiplier = (): number => {
    // If any score-disabling modifier is on, return 0
    if (showAllMines || showMineProbability || godMode) {
      return 0;
    }
    
    const settings = useSettings.getState();
    return calculateTotalMultiplier(settings);
  };

  const calculateScore = (): number => {
    const multiplier = calculateModifierMultiplier();
    
    // If multiplier is 0, score is disabled
    if (multiplier === 0) {
      return 0;
    }
    
    let baseScore = 0;
    
    // Special case: True Final Fight has fixed score of 12500
    if (trueFinalFight) {
      return 12500;
    }
    
    // Special case: Final Fight has fixed base score of 8500
    if (finalFight) {
      baseScore = 8500;
    } else {
      switch (difficulty.name) {
        case "Beginner":
          baseScore = 500;
          break;
        case "Intermediate":
          baseScore = 1250;
          break;
        case "Expert":
          baseScore = 2500;
          break;
        case "Randomizer":
        case "Custom":
          const width = board[0].length;
          const height = board.length;
          baseScore = (width + height) * 100;
          break;
        default:
          baseScore = 0;
      }
    }
    
    return Math.ceil(baseScore * multiplier);
  };

  const formatTime = (): string => {
    if (!startTime || !endTime) return "00:00";
    const seconds = Math.floor((endTime - startTime) / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getActiveModifiers = (): string[] => {
    const modifiers: string[] = [];
    const settings = useSettings.getState();
    if (settings.godMode) modifiers.push("God Mode");
    if (settings.doubleMines) modifiers.push("Double Mines");
    if (settings.halfMines) modifiers.push("Half Mines");
    if (settings.tripleChance) modifiers.push("Triple Chance");
    if (settings.timeLimitEnabled) modifiers.push("Time Limit");
    if (settings.maybeYouRememberItWrong) modifiers.push("Maybe You Remember It Wrong");
    if (settings.coveredTracks) modifiers.push("Covered Tracks");
    if (!settings.safeFirstClick) modifiers.push("No Safe First Click");
    if (settings.finalFight) modifiers.push("Final Fight");
    if (settings.datagen) modifiers.push("fdatagen.dll");
    if (settings.theInfluence) modifiers.push("The Influence");
    if (settings.howUnfortunate) modifiers.push("How Unfortunate!");
    if (settings.gamblersFury) modifiers.push("Gambler's Fury");
    if (settings.criticalHit) modifiers.push("Critical Hit");
    if (settings.showAllMines) modifiers.push("Show All Mines");
    if (settings.showMineProbability) modifiers.push("Mine Probability");
    if (settings.autoRestart) modifiers.push("Auto Restart");
    if (settings.skeleton) modifiers.push("1/1000 Skeleton");
    if (settings.badApple) modifiers.push("1/100,000 Bad Apple");
    if (settings.reisenFumo) modifiers.push("Reisen Fumo");
    if (settings.trueFinalFight) modifiers.push("True Final Fight");
    if (settings.timingModifier) modifiers.push("Timing Bar");
    return modifiers;
  };

  const getArtStyleName = (): string => {
    const styleMap: Record<string, string> = {
      "modern": "Modern Style",
      "classic": "Classic Style",
      "google": "Google Style",
      "oneshot": "ONESHOT Style",
      "mlg": "MLG Style",
      "weathergirl": "weathergirl",
      "spokenfor": "Spoken For",
      "nullscapes": "Nullscapes",
      "modern-inverted": "Modern Style (Inverted)",
      "classic-inverted": "Classic Style (Inverted)",
      "google-inverted": "Google Style (Inverted)",
      "oneshot-inverted": "ONESHOT Style (Inverted)",
      "mlg-inverted": "MLG Style (Inverted)",
      "weathergirl-inverted": "weathergirl (Inverted)",
      "spokenfor-inverted": "Spoken For (Inverted)",
    };
    return styleMap[artStyle] || artStyle;
  };

  const renderArtStyleIcon = () => {
    const baseStyle = artStyle.replace('-inverted', '');
    const iconSize = "h-20 w-20";
    
    switch(baseStyle) {
      case "modern":
        return (
          <div className={`${iconSize} bg-gray-200 border-2 border-gray-300 rounded-lg flex items-center justify-center`}>
            <div className="h-6 w-6 bg-blue-600 rounded-full"></div>
          </div>
        );
      case "classic":
        return (
          <div className={`${iconSize} bg-[#c0c0c0] border-t-4 border-l-4 border-white border-r-4 border-b-4 border-gray-600 flex items-center justify-center`}>
            <div className="text-4xl">🙂</div>
          </div>
        );
      case "google":
        return (
          <div className={`${iconSize} bg-white border-2 border-gray-300 rounded-md shadow-md flex flex-col p-2 justify-center`}>
            <div className="h-2 w-full bg-blue-600 rounded-sm mb-2"></div>
            <div className="h-2 w-3/4 bg-green-600 rounded-sm mb-2"></div>
            <div className="h-2 w-1/2 bg-gray-400 rounded-sm"></div>
          </div>
        );
      case "oneshot":
        return (
          <div className={`${iconSize} bg-black border-4 border-purple-600 rounded-lg flex items-center justify-center`}>
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 24 24" 
              className="h-12 w-12 text-yellow-400"
              fill="currentColor"
            >
              <path d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z" />
              <path d="M10 20h4v2h-4v-2z" />
            </svg>
          </div>
        );
      case "mlg":
        return (
          <div className={`${iconSize} bg-black border-2 border-gray-700 rounded-md flex flex-col`}>
            <div className="h-12 w-full bg-gradient-to-br from-gray-800 to-black relative flex items-center justify-center">
              <div className="w-6 h-6 bg-red-600 rounded flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="white" className="w-3 h-3">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
            </div>
            <div className="h-8 w-full bg-black flex items-center justify-center">
              <div className="text-white text-sm font-bold">MLG</div>
            </div>
          </div>
        );
      case "weathergirl":
        return (
          <div className={`${iconSize} bg-[#738ec3] border-2 border-[#4D5F7A] rounded-lg flex items-center justify-center`}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 text-blue-300">
              <path d="M22 12a10.01 10.01 0 0 0-20 0c0 0 2-2 10-2s10 2 10 2z"/>
              <path d="M12 12v8a2 2 0 0 0 4 0"/>
              <path d="M12 12v8a2 2 0 0 1-4 0"/>
            </svg>
          </div>
        );
      case "spokenfor":
        return (
          <div className={`${iconSize} bg-pink-100 border-2 border-pink-300 rounded-lg flex items-center justify-center overflow-hidden`}>
            <img 
              src={publicAssetUrl("/spokenfor-icon.png")}
              alt="Spoken For icon" 
              className="h-16 w-16 object-cover"
            />
          </div>
        );
      case "nullscapes":
        return (
          <div className={`${iconSize} bg-[#0a0f1a] border-2 border-[#1a1f2a] rounded-lg flex items-center justify-center overflow-hidden`}>
            <img 
              src={publicAssetUrl("/assets/nullscapes_bg.png")}
              alt="Nullscapes icon" 
              className="h-16 w-16 object-cover"
            />
          </div>
        );
      default:
        return (
          <div className={`${iconSize} bg-gray-200 border-2 border-gray-300 rounded-lg flex items-center justify-center`}>
            <div className="h-6 w-6 bg-blue-600 rounded-full"></div>
          </div>
        );
    }
  };

  const getStyleClasses = () => {
    const baseStyle = artStyle.replace('-inverted', '');
    
    switch (baseStyle) {
      case "classic":
        return {
          container: "bg-gray-200 border-4 border-gray-400 shadow-[inset_2px_2px_0_white,inset_-2px_-2px_0_#808080]",
          header: "bg-blue-700 text-white font-bold text-2xl border-b-2 border-gray-400",
          text: "text-black font-['MS_Sans_Serif',sans-serif]",
          label: "text-black font-bold",
          value: "text-black",
          button: "bg-gray-200 border-2 border-gray-400 shadow-[inset_1px_1px_0_white,inset_-1px_-1px_0_#808080] hover:shadow-[inset_-1px_-1px_0_white,inset_1px_1px_0_#808080] active:shadow-[inset_-1px_-1px_0_white,inset_1px_1px_0_#808080] text-black font-bold px-6 py-2"
        };
      
      case "oneshot":
        return {
          container: "bg-[#1a1a2e] border-4 border-[#ffcc00] shadow-2xl",
          header: "bg-[#ffcc00] text-[#1a1a2e] font-bold text-2xl border-b-4 border-[#ffa500]",
          text: "text-[#ffcc00] font-mono",
          label: "text-[#ffa500] font-bold",
          value: "text-[#ffcc00]",
          button: "bg-[#ffcc00] hover:bg-[#ffa500] text-[#1a1a2e] font-bold px-6 py-2 rounded border-2 border-[#ffa500]"
        };
      
      case "mlg":
        return {
          container: "bg-black border-4 border-green-500 shadow-[0_0_20px_rgba(0,255,0,0.5)]",
          header: "bg-green-500 text-black font-bold text-2xl border-b-4 border-yellow-400",
          text: "text-green-400 font-mono",
          label: "text-yellow-400 font-bold",
          value: "text-green-400",
          button: "bg-green-500 hover:bg-green-600 text-black font-bold px-6 py-2 rounded border-2 border-yellow-400"
        };
      
      case "weathergirl":
        return {
          container: "bg-gradient-to-b from-blue-200 to-blue-100 border-4 border-blue-400 shadow-lg",
          header: "bg-blue-500 text-white font-bold text-2xl border-b-4 border-blue-600",
          text: "text-blue-900",
          label: "text-blue-700 font-bold",
          value: "text-blue-900",
          button: "bg-blue-500 hover:bg-blue-600 text-white font-bold px-6 py-2 rounded border-2 border-blue-700"
        };
      
      case "spokenfor":
        return {
          container: "bg-pink-100 border-4 border-pink-300 shadow-lg",
          header: "bg-pink-400 text-red-700 font-bold text-2xl border-b-4 border-pink-500",
          text: "text-red-600",
          label: "text-red-700 font-bold",
          value: "text-red-600",
          button: "bg-pink-400 hover:bg-pink-500 text-red-700 font-bold px-6 py-2 rounded border-2 border-pink-500"
        };
      
      case "google":
        return {
          container: "bg-white border-2 border-gray-300 shadow-lg rounded-lg",
          header: "bg-blue-600 text-white font-medium text-2xl border-b-2 border-gray-300 rounded-t-lg",
          text: "text-gray-800",
          label: "text-gray-700 font-medium",
          value: "text-gray-900",
          button: "bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded"
        };
      
      case "nullscapes":
        return {
          container: "bg-[#0a0f1a] border-2 border-[#1a1f2a] shadow-2xl rounded-lg",
          header: "bg-[#1a1f2a] text-gray-400 font-bold text-2xl border-b-2 border-gray-800 rounded-t-lg",
          text: "text-gray-300",
          label: "text-gray-500 font-bold",
          value: "text-gray-300",
          button: "bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold px-6 py-2 rounded"
        };
      
      default:
        return {
          container: "bg-white border-2 border-gray-300 shadow-2xl rounded-xl",
          header: "bg-gradient-to-r from-green-500 to-green-600 text-white font-bold text-2xl border-b-2 border-gray-300 rounded-t-xl",
          text: "text-gray-800",
          label: "text-gray-700 font-semibold",
          value: "text-gray-900",
          button: "bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors"
        };
    }
  };

  const activeModifiers = getActiveModifiers();
  const multiplier = calculateModifierMultiplier();
  const score = calculateScore();
  const time = formatTime();
  const styles = getStyleClasses();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className={`relative w-full max-w-2xl mx-4 ${styles.container}`}>
        <div className={`p-4 ${styles.header}`}>
          You win!
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className={styles.text}>
                <div className={styles.label}>Difficulty: <span className={`${styles.value} font-normal`}>{difficulty.name}</span></div>
              </div>

              <div className={styles.text}>
                <div className={styles.label}>Art Style: <span className={`${styles.value} font-normal`}>{getArtStyleName()}</span></div>
              </div>

              <div className={styles.text}>
                <div className={styles.label}>Modifiers:</div>
                <div className="ml-4 mt-2 space-y-1">
                  {activeModifiers.length > 0 ? (
                    activeModifiers.map((modifier, idx) => (
                      <div key={idx} className={styles.value}>
                        {idx + 1}. {modifier}
                      </div>
                    ))
                  ) : (
                    <div className={styles.value}>1. N/A</div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              {renderArtStyleIcon()}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-6 items-end">
            <div className="space-y-2">
              <div className={styles.text}>
                <div className={styles.label}>Time: <span className={`${styles.value} font-normal`}>{time}</span></div>
              </div>

              <div className={styles.text}>
                <div className={styles.label}>Flags Placed: <span className={`${styles.value} font-normal`}>{flagsPlaced}</span></div>
              </div>

              <div className={styles.text}>
                <div className={styles.label}>Score: <span className={`${styles.value} font-normal text-xl`}>{score === 0 && multiplier === 0 ? "Disabled" : score}</span></div>
              </div>
              
              {multiplier !== 1.0 && (
                <div className={styles.text}>
                  <div className={styles.label}>Multiplier: <span className={`${styles.value} font-normal`}>{multiplier.toFixed(2)}x</span></div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={disableCloseRestart ? hideResultScreen : resetGame}
                className={styles.button}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
