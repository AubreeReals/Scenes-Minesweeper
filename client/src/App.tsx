import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { useEffect, useState, useMemo } from "react";
import { useAudio } from "./lib/stores/useAudio";
import { useIsMobile } from "./hooks/use-is-mobile";
import "@fontsource/inter";

// Import components for Minesweeper
import Board from "./components/Minesweeper/Board";
import Controls from "./components/Minesweeper/Controls";
import DifficultySelector from "./components/Minesweeper/DifficultySelector";
import GameStatus from "./components/Minesweeper/GameStatus";
import SettingsMenu from "./components/Minesweeper/SettingsMenu";
import SettingsBackdrop from "./components/Minesweeper/SettingsBackdrop";
import ClassicTitleBar from "./components/Minesweeper/ClassicTitleBar";
import ClassicDesktop from "./components/Minesweeper/ClassicDesktop";
import OneshotAudio from "./components/Minesweeper/OneshotAudio";
import MlgAudio from "./components/Minesweeper/MlgAudio";
import WeathergirlAudio from "./components/Minesweeper/WeathergirlAudio";
import SpokenForAudio from "./components/Minesweeper/SpokenForAudio";
import WeathergirlLyrics from "./components/Minesweeper/WeathergirlLyrics";
import RainEffect from "./components/Minesweeper/RainEffect";
import NowPlayingManager from "./components/Minesweeper/NowPlayingPopup";
import AchievementNotification from "./components/Minesweeper/AchievementNotification";
import SkeletonJumpscare from "./components/Minesweeper/SkeletonJumpscare";
import BadAppleEffect from "./components/Minesweeper/BadAppleEffect";
import Datagen from "./components/Minesweeper/Datagen";
import DatagenPopups from "./components/Minesweeper/DatagenPopups";
import DatagenEffects from "./components/Minesweeper/DatagenEffects";
import DatagenAudio from "./components/Minesweeper/DatagenAudio";
import DatagenIntroMenu from "./components/Minesweeper/DatagenIntroMenu";
import DatagenCutscene from "./components/Minesweeper/DatagenCutscene";
import SkatingreaseFallingStars from "./components/Minesweeper/SkatingreaseFallingStars";
import { SkatingreaseProfile } from "./components/Minesweeper/SkatingreaseProfile";
import { SkatingreaseBlog } from "./components/Minesweeper/SkatingreaseBlog";
import { WinScreen } from "./components/Minesweeper/WinScreen";
import { LoseScreen } from "./components/Minesweeper/LoseScreen";
import { HowUnfortunateOverlay } from "./components/Minesweeper/HowUnfortunateOverlay";
import { ReisenFumo } from "./components/Minesweeper/ReisenFumo";
import TrueBoss from "./components/Minesweeper/TrueBoss";
import TrueBossAudio from "./components/Minesweeper/TrueBossAudio";
import { calculateTotalMultiplier } from "./lib/constants/modifiers";
import { useMinesweeper } from "./lib/stores/useMinesweeper";
import { useSettings } from "./lib/stores/useSettings";
import { useAchievements } from "./lib/stores/useAchievements";
import { useDatagen } from "./lib/stores/useDatagen";
import Influence from "./components/Minesweeper/Influence";
import InfluenceCutscene from "./components/Minesweeper/InfluenceCutscene";
import InfluenceIntroMenu from "./components/Minesweeper/InfluenceIntroMenu";
import InfluenceAudio from "./components/Minesweeper/InfluenceAudio";
import { useInfluence } from "./lib/stores/useInfluence";
import { publicAssetUrl } from "./lib/utils";

function App() {
  const { setHitSound, setSuccessSound, backgroundMusic, setBackgroundMusic, setCurrentSong } = useAudio();
  const { gameStatus } = useMinesweeper();
  const { 
    artStyle, 
    datagen,
    doubleMines,
    halfMines,
    tripleChance,
    timeLimitEnabled,
    maybeYouRememberItWrong,
    coveredTracks,
    showAllMines,
    showMineProbability,
    godMode,
    criticalHit,
    theInfluence,
    finalFight
  } = useSettings();

  useEffect(() => {
    const baseStyle = artStyle.replace('-inverted', '');
    if (baseStyle === 'nullscapes') {
      if (!backgroundMusic || !backgroundMusic.src.includes('nullscapes_music.mp3')) {
        if (backgroundMusic) {
          backgroundMusic.pause();
        }
        const audio = new Audio(publicAssetUrl("/assets/nullscapes_music.mp3"));
        audio.loop = true;
        audio.play().catch(e => console.log("Music play prevented:", e));
        setBackgroundMusic(audio, { title: "Flow", creator: "Creo" });
      }
    } else {
      // If we're coming from nullscapes, we might want to stop it
      if (backgroundMusic && backgroundMusic.src.includes('nullscapes_music.mp3')) {
        backgroundMusic.pause();
        // Reset or let other themes take over
      }
    }
  }, [artStyle, setBackgroundMusic, backgroundMusic]);
    const { unlockedAchievements, achievementsOpen, toggleAchievements, closeAchievements, isAchievementUnlocked, notificationQueue, showNotification, dismissNotification, unlockAchievement } = useAchievements();
  const { setShowLossScreen, phase: datagenPhase, setPhase: setDatagenPhase } = useDatagen();
  const { phase: influencePhase, setPhase: setInfluencePhase } = useInfluence();
  const isMobile = useIsMobile();
  
  // Track if classic tab has been closed
  const [classicTabClosed, setClassicTabClosed] = useState(false);

  useEffect(() => {
    if (gameStatus === 'lost' && datagen) {
      setShowLossScreen(true);
    }
  }, [gameStatus, datagen, setShowLossScreen]);
  
  // Reset classic tab closed state when art style changes
  useEffect(() => {
    if (!artStyle.includes('classic')) {
      setClassicTabClosed(false);
    }
  }, [artStyle]);
  
  // Handle classic tab close
  const handleClassicTabClose = () => {
    if (classicTabClosed) return;
    setClassicTabClosed(true);
    unlockAchievement('literally_why');
  };

  // Stage overlay animation for Spoken For style (toggles every minute)
  const [isStageOverlayActive, setIsStageOverlayActive] = useState(false);

  // Initialize sound effects
  useEffect(() => {
    // Load game sounds
    const hitSoundElement = new Audio(publicAssetUrl("/sounds/hit.mp3"));
    const successSoundElement = new Audio(publicAssetUrl("/sounds/success.mp3"));

    setHitSound(hitSoundElement);
    setSuccessSound(successSoundElement);
  }, [setHitSound, setSuccessSound]);

  // Stage overlay animation timer for Spoken For style
  useEffect(() => {
    // Extract base style when using inverted styles
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] 
      : artStyle;
      
    if (baseStyle !== "spokenfor") {
      setIsStageOverlayActive(false);
      return;
    }

    // Toggle stage overlay every 60 seconds (1 minute)
    const interval = setInterval(() => {
      setIsStageOverlayActive(prev => !prev);
    }, 60000);

    return () => clearInterval(interval);
  }, [artStyle]);

  // Get container styles based on art style
  const getContainerBackground = () => {
    // Extract base style when using inverted styles
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] 
      : artStyle;
    
    // Base color (before inversion if applicable)
    let bgColor = "";
    
    switch (baseStyle) {
      case "modern":
        bgColor = "bg-white";
        break;
      case "classic":
        bgColor = "bg-[#c0c0c0]";
        break;
      case "google":
        bgColor = "bg-white";
        break;
      case "oneshot":
        bgColor = "bg-black";
        break;
      case "mlg":
        bgColor = "bg-white";
        break;
      case "weathergirl":
        bgColor = "bg-[#4D5F7A]";
        break;
      case "spokenfor":
        bgColor = "bg-pink-100";
        break;
      case "skatingrease":
        bgColor = "bg-black";
        break;
      case "nullscapes":
        bgColor = "bg-[#0a0f1a]";
        break;
      default:
        bgColor = "bg-white";
    }
    
    return bgColor;
  };
  
  const getContainerStyles = () => {
    // Extract base style when using inverted styles
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] 
      : artStyle;
    
    switch (baseStyle) {
      case "modern":
        return "p-4 rounded-lg shadow-md";
      case "classic":
        return "classic-game-window";
      case "google":
        return "p-4 rounded-lg shadow-md";
      case "oneshot":
        return "p-4 rounded-lg shadow-md border-2 border-purple-600";
      case "mlg":
        return "p-4 rounded-lg shadow-md border border-gray-300";
      case "weathergirl":
        return "p-4 rounded-lg shadow-md border-2 border-[#4D5F7A]";
      case "spokenfor":
        return "p-4 rounded-lg shadow-md border-2 border-pink-300";
      case "skatingrease":
        return "border-4 border-[#00ff00] shadow-2xl";
      case "nullscapes":
        return "p-4 rounded-lg shadow-2xl border-2 border-[#1a1f2a]";
      default:
        return "p-4 rounded-lg shadow-md";
    }
  }
  
  const getPageBackground = () => {
    // Extract base style when using inverted styles
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] 
      : artStyle;
    
    // Choose background based on style
    switch (baseStyle) {
      case "google":
        return "bg-[#202124]";
      case "classic":
        return "bg-[#008080]";
      case "oneshot":
        return "bg-black oneshot-bg"; // Dark background with particles for ONESHOT
      case "mlg":
        return "bg-gray-100"; // Light background for YouTube-style interface
      case "weathergirl":
      case "spokenfor":
        return "bg-cover bg-center bg-no-repeat";
      case "skatingrease":
        return "bg-black"; // Pure black background for skatingrease
      case "nullscapes":
        return "bg-[#050a14]";
      default:
        return "bg-gray-100"; // Default light background
    }
  };

  const getPageBackgroundStyle = () => {
    const baseStyle = artStyle.includes("-inverted")
      ? artStyle.split("-inverted")[0]
      : artStyle;

    switch (baseStyle) {
      case "weathergirl":
        return {
          backgroundImage: `url("${publicAssetUrl("/assets/weathergirl_bg.png")}")`,
        };
      case "spokenfor":
        return {
          backgroundImage: `url("${publicAssetUrl("/spokenfor-bg.png")}")`,
        };
      default:
        return {};
    }
  };
  
  // Create ONESHOT particles for the dark background
  const OneshotParticles = () => {
    // Only show particles for ONESHOT theme
    if (!artStyle.includes("oneshot")) return null;
    
    // Generate random particles
    const particles = [];
    for (let i = 0; i < 15; i++) {
      const style = {
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 5}s`,
        animationDuration: `${5 + Math.random() * 10}s`
      };
      particles.push(
        <div 
          key={i} 
          className="oneshot-particle" 
          style={style}
        />
      );
    }
    
    return <>{particles}</>;
  };

  // Create stage background overlay for Spoken For style  
  const SpokenForStageOverlay = () => {
    // Extract base style when using inverted styles
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] 
      : artStyle;
      
    // Only show stage overlay for Spoken For theme when active
    if (baseStyle !== "spokenfor" || !isStageOverlayActive) return null;
    
    return (
      <div 
        className="fixed inset-0 pointer-events-none z-10 transition-opacity duration-1000"
        style={{
          backgroundImage: `url("${publicAssetUrl("/spokenfor-stage.png")}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          opacity: 0.8
        }}
      />
    );
  };

  // Create background stars for Skatingrease style
  const SkatingreaseBackgroundStars = () => {
    if (artStyle !== "skatingrease") return null;
    
    const starsAndDots = useMemo(() => {
      const stars = [];
      const dots = [];
      
      for (let i = 0; i < 25; i++) {
        const isGreen = Math.random() > 0.5;
        const size = 1 + Math.random() * 2;
        stars.push({
          id: `star-${i}`,
          left: Math.random() * 100,
          top: Math.random() * 100,
          size,
          color: isGreen ? '#00ff00' : '#ff1493',
          rotation: Math.random() * 360
        });
      }
      
      for (let i = 0; i < 15; i++) {
        const isGreen = Math.random() > 0.5;
        dots.push({
          id: `dot-${i}`,
          left: Math.random() * 100,
          top: Math.random() * 100,
          color: isGreen ? '#00ff00' : '#ff1493'
        });
      }
      
      return { stars, dots };
    }, []);
    
    return (
      <div className="fixed inset-0 pointer-events-none z-0">
        {starsAndDots.stars.map((star) => (
          <div
            key={star.id}
            className="absolute"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              fontSize: `${star.size}rem`,
              color: star.color,
              transform: `rotate(${star.rotation}deg)`,
              textShadow: `0 0 10px ${star.color}`
            }}
          >
            ★
          </div>
        ))}
        {starsAndDots.dots.map((dot) => (
          <div
            key={dot.id}
            className="absolute w-2 h-2 rounded-full"
            style={{
              left: `${dot.left}%`,
              top: `${dot.top}%`,
              backgroundColor: dot.color,
              boxShadow: `0 0 8px ${dot.color}`
            }}
          />
        ))}
      </div>
    );
  };

  // Calculate score multiplier
  const scoreMultiplier = calculateTotalMultiplier(useSettings.getState());
  
  // Check if style is inverted
  const isInverted = artStyle.includes("-inverted") || artStyle === "inverted";
  
  // Google Search UI components
  const GoogleSearchUI = () => {
    const baseStyle = artStyle.includes("-inverted") ? artStyle.split("-inverted")[0] : artStyle;
    if (baseStyle !== "google") return null;

    return (
      <div className="fixed inset-0 pointer-events-none z-0 overflow-auto py-4 px-8 hidden md:block">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center space-x-8 mb-8">
            <div className="text-white text-2xl font-medium">
              <span className="text-[#4285F4]">G</span>
              <span className="text-[#EA4335]">o</span>
              <span className="text-[#FBBC05]">o</span>
              <span className="text-[#4285F4]">g</span>
              <span className="text-[#34A853]">l</span>
              <span className="text-[#EA4335]">e</span>
            </div>
            <div className="flex-1 max-w-2xl h-11 bg-[#303134] rounded-full border border-[#5f6368] px-5 flex items-center">
              <span className="text-white">minesweeper</span>
              <div className="ml-auto flex items-center space-x-3">
                <svg focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 text-[#9aa0a6]"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path></svg>
                <div className="w-px h-5 bg-[#5f6368]"></div>
                <svg focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 text-[#4285f4]"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"></path></svg>
              </div>
            </div>
          </div>

          {/* Search Tabs */}
          <div className="flex items-center space-x-6 text-[#9aa0a6] text-sm border-b border-[#3c4043] pb-3 mb-6">
            <div className="text-[#8ab4f8] border-b-2 border-[#8ab4f8] pb-3 flex items-center space-x-1">
              <svg focusable="false" viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M10 2v2h12v2H10V4H2v14h2v-2h12v-2H4V8h18v14H2V8h2v10h16V8h-2V6h2V4h-2V2z"></path></svg>
              <span>All</span>
            </div>
            <span>Images</span>
            <span>Videos</span>
            <span>News</span>
            <span>Maps</span>
            <span>More</span>
          </div>

          {/* Results Count */}
          <div className="text-[#9aa0a6] text-sm mb-6">
            About 12,400,000 results (0.42 seconds) 
          </div>

          {/* Main Card */}
          <div className="w-full max-w-[652px] bg-[#303134] rounded-xl border border-[#3c4043] p-4 mb-8">
             <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="text-white font-medium">Minesweeper</div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-[#9aa0a6] cursor-pointer hover:text-white transition-colors">
                    <svg focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92c0-1.61-1.31-2.92-2.92-2.92z"></path></svg>
                  </div>
                  <div className="text-[#9aa0a6] cursor-pointer hover:text-white transition-colors">
                    <svg focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"></path></svg>
                  </div>
                </div>
             </div>
             {/* The game will be rendered here by the main App logic */}
             <div className="min-h-[400px]"></div>
          </div>

          {/* Search Result Snippet */}
          <div className="max-w-2xl">
            <div className="text-sm text-[#bdc1c6] mb-1">https://www.google.com › search › minesweeper</div>
            <div className="text-xl text-[#8ab4f8] mb-1 cursor-pointer hover:underline">Minesweeper - Google Search</div>
            <div className="text-sm text-[#bdc1c6]">Play the classic game of Minesweeper directly in Google Search. Clear the board without hitting any mines!</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <QueryClientProvider client={queryClient}>
      
      <div className={isInverted ? 'invert' : ''}>
        <div className={`min-h-screen ${influencePhase === 'active' ? '' : getPageBackground()} p-4 flex flex-col items-center justify-center relative`} style={{ ...(artStyle === "skatingrease" ? { fontFamily: 'Arial, sans-serif' } : {}), ...(influencePhase === 'active' ? {} : getPageBackgroundStyle()) }}>
          {/* Influence: starry background sits behind all game content */}
          {influencePhase === 'active' && (
            <div style={{ position: 'absolute', inset: 0, zIndex: -1, background: '#000000', overflow: 'hidden', pointerEvents: 'none' }}>
              {Array.from({ length: 120 }, (_, i) => ({
                id: i,
                x: (i * 137.508) % 100,
                y: (i * 97.3) % 100,
                size: 0.5 + (i % 3) * 0.6,
                opacity: 0.3 + (i % 7) * 0.1,
                delay: (i % 30) * 0.1,
              })).map(s => (
                <div
                  key={s.id}
                  style={{
                    position: 'absolute',
                    left: `${s.x}%`,
                    top: `${s.y}%`,
                    width: s.size,
                    height: s.size,
                    borderRadius: '50%',
                    background: '#ffffff',
                    opacity: s.opacity,
                    animation: `influenceTwinkle ${2 + s.delay}s ease-in-out ${s.delay}s infinite`,
                  }}
                />
              ))}
              <style>{`
                @keyframes influenceTwinkle {
                  0%, 100% { opacity: inherit; }
                  50% { opacity: 0.1; }
                }
              `}</style>
            </div>
          )}
          {/* Google Search UI */}
          <GoogleSearchUI />

          {artStyle.includes("classic") && (
            <ClassicDesktop onFocusGame={() => setClassicTabClosed(false)} />
          )}
          
          {/* ONESHOT floating particles */}
          <OneshotParticles />
          
          {/* Spoken For stage overlay animation */}
          <SpokenForStageOverlay />
          
          {/* Skatingrease background stars and dots */}
          <SkatingreaseBackgroundStars />
          
          {/* Skatingrease falling stars */}
          {artStyle === "skatingrease" && <SkatingreaseFallingStars />}
          
          {/* Credit text - placing it outside the invert container to ensure consistent appearance */}
          
          {/* Skatingrease profile sidebar */}
          {artStyle === "skatingrease" && (
            <div className="fixed left-0 top-0 h-screen z-20">
              <SkatingreaseProfile />
            </div>
          )}
          
          {/* Skatingrease blog sidebar */}
          {artStyle === "skatingrease" && (
            <div className="fixed right-0 top-0 h-screen z-20">
              <SkatingreaseBlog />
            </div>
          )}
          
          <main className={`w-full ${artStyle.includes("classic") ? "max-w-none" : artStyle === "skatingrease" ? "max-w-md" : "max-w-4xl"} flex flex-col items-center relative z-10`}>
            {!artStyle.includes("classic") && scoreMultiplier !== 1.0 && (
              <div className="text-center mb-2">
                <span className={`text-sm font-semibold ${
                  artStyle.includes("oneshot") ? "text-yellow-400" : ""
                } ${
                  artStyle.includes("mlg") ? "text-green-400" : ""
                } ${
                  artStyle.includes("weathergirl") ? "text-blue-300" : ""
                } ${
                  artStyle.includes("spokenfor") ? "text-pink-500" : ""
                } ${
                  artStyle === "skatingrease" ? "text-[#00ff00]" : "text-gray-600"
                }`}
                style={artStyle === "skatingrease" ? { textShadow: '0 0 10px #00ff00' } : {}}>
                  Score Boost: {scoreMultiplier === 0 ? "Disabled" : `${scoreMultiplier.toFixed(2)}x`}
                </span>
              </div>
            )}
            {!artStyle.includes("classic") && (
              <h1 className={`text-3xl font-bold text-center mb-4 ${
                artStyle.includes("oneshot") && gameStatus !== "won" ? "text-white" : ""
              } ${
                artStyle.includes("oneshot") && gameStatus === "won" ? "text-yellow-400" : ""
              } ${
                artStyle.includes("mlg") ? "text-black font-bold tracking-wider" : ""
              } ${
                artStyle.includes("weathergirl") ? "text-blue-200 font-light" : ""
              } ${
                artStyle.includes("spokenfor") ? "text-pink-600 font-bold" : ""
              } ${
                artStyle.includes("nullscapes") ? "text-[#333333] font-bold" : ""
              } ${
                artStyle === "skatingrease" ? "text-white bg-black" : ""
              }`}
              style={artStyle.includes("spokenfor") ? {
                fontFamily: '"Comic Sans MS", "Marker Felt", "Chalkboard SE", cursive',
                textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
                letterSpacing: '0.5px'
              } : artStyle === "skatingrease" ? {
                background: 'repeating-conic-gradient(#ff1493 0% 25%, #000 0% 50%) 50% / 20px 20px',
                padding: '10px 20px',
                borderRadius: '8px'
              } : {}}>
                {artStyle.includes("oneshot") && gameStatus === "won" ? "Solstice" : 
                 artStyle.includes("mlg") ? "YouTube Minesweeper" : 
                 artStyle.includes("weathergirl") ? "weathergirl" :
                 artStyle.includes("spokenfor") ? "Spoken For" :
                 artStyle.includes("nullscapes") ? "Nullscapes" :
                 artStyle === "skatingrease" ? "Minesweeper" : "Minesweeper"}
              </h1>
            )}
            
             {(!artStyle.includes("classic") || !classicTabClosed) && (
               <div className={`${getContainerBackground()} ${getContainerStyles()} overflow-hidden`}>
                 {artStyle.includes("classic") && <ClassicTitleBar onClose={handleClassicTabClose} />}
                <div className={artStyle.includes('classic') ? 'classic-game-content' : ''}>
                   <div className={artStyle.includes('classic') ? 'classic-meta-row' : 'mb-4 flex justify-between items-center'}>
                    <GameStatus />
                    <DifficultySelector />
                  </div>
                  
                  <div className="mb-4">
                    <Controls />
                  </div>
                  
                  {isMobile && (
                    <div className={`mb-4 text-xs p-2 ${
                       artStyle.includes('classic')
                        ? 'text-black bg-[#c0c0c0] border-t-2 border-l-2 border-white border-r-2 border-b-2 border-gray-600' 
                        : 'text-gray-600 bg-gray-100 rounded'
                    }`}>
                      <p>Mobile Controls:</p>
                      <ul className="list-disc pl-5">
                        <li>Tap cells to reveal them</li>
                        <li>Use the flag button <span className="inline-block text-red-500">🚩</span> in the corner to toggle flag mode</li>
                      </ul>
                    </div>
                  )}
                  
                  <div className={`transition-all duration-300 ${gameStatus === 'lost' ? 'opacity-50' : ''}`}>
                    <Board />
                  </div>
                 </div>
               </div>
             )}
          </main>
          
          {/* Settings menu */}
          <SettingsMenu />
          <SettingsBackdrop />
          
          {/* OneShot Audio Component */}
          <OneshotAudio />
          
          {/* MLG Audio Component */}
          <MlgAudio />
          
          {/* Weathergirl Audio Component */}
          <WeathergirlAudio />
          
          {/* Spoken For Audio Component */}
          <SpokenForAudio />
          
          {/* Weathergirl Lyrics Component */}
          <WeathergirlLyrics />
          
          {/* Rain Effect for Weathergirl */}
          {(artStyle === 'weathergirl' || artStyle === 'weathergirl-inverted') && <RainEffect />}
          
          {/* Now Playing Popup Manager */}
          <NowPlayingManager />
          
          {/* Win Screen - Inside invert container to support inverted art styles */}
          <WinScreen />
          
          {/* Lose Screen - Inside invert container to support inverted art styles */}
          <LoseScreen />
          
          {/* DeeDee / How Unfortunate Overlay */}
          <HowUnfortunateOverlay />
          
          {/* Reisen Fumo Pet */}
          <ReisenFumo />
          
          {/* True Boss (10) */}
          <TrueBoss />
          <TrueBossAudio />
          
        </div>
        
        {/* Achievement Notification - Outside invert container to maintain consistent green color */}
        <AchievementNotification
          achievements={notificationQueue}
          isVisible={showNotification}
          onClose={dismissNotification}
        />
        
        {/* Skeleton Jumpscare - Outside invert container for full screen video */}
        <SkeletonJumpscare />
        
        {/* Bad Apple Effect */}
        <BadAppleEffect />
        
        {/* Datagen Components */}
        <Datagen />
        <DatagenPopups />
        <DatagenEffects />
        <DatagenAudio />
        <DatagenCutscene />
        <DatagenIntroMenu 
          isOpen={datagenPhase === 'briefing'}
          onClose={() => setDatagenPhase('active')}
        />

        {/* Influence Components */}
        <Influence />
        <InfluenceCutscene />
        <InfluenceIntroMenu
          isOpen={influencePhase === 'briefing'}
          onClose={() => setInfluencePhase('active')}
        />
        <InfluenceAudio />
      </div>
    </QueryClientProvider>
  );
}

export default App;
