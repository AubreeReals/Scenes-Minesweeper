import React, { useState } from "react";
import { useSettings, ArtStyle } from "../../lib/stores/useSettings";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useAchievements } from "../../lib/stores/useAchievements";
import { useDatagen } from "../../lib/stores/useDatagen";
import CreditsModal from "./CreditsModal";
import AchievementsModal from "./AchievementsModal";
import SoundtrackModal from "./SoundtrackModal";

import { MODIFIERS, getMultiplierLabel, calculateTotalMultiplier } from "../../lib/constants/modifiers";
import { publicAssetUrl } from "@/lib/utils";

const SettingsMenu = () => {
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [soundtrackOpen, setSoundtrackOpen] = useState(false);
  const { achievementsOpen, toggleAchievements, closeAchievements, isAchievementUnlocked } = useAchievements();
  const { disabledControls } = useDatagen();
  
  const { 
    artStyle, setArtStyle,
    settingsOpen, 
    toggleSettings,
    safeFirstClick,
    showAllMines,
    toggleSafeFirstClick,
    toggleShowAllMines,
    toggleAutoRestart,
    toggleShowMineProbability,
    toggleWeathergirlLyrical,
    toggleDisableCloseRestart,
    howUnfortunate, toggleHowUnfortunate,
    reisenFumo, toggleReisenFumo,
    maybeYouRememberItWrong, toggleMaybeYouRememberItWrong,
    coveredTracks, toggleCoveredTracks,
    doubleMines, toggleDoubleMines,
    halfMines, toggleHalfMines,
    tripleChance, toggleTripleChance,
    godMode, toggleGodMode,
    badApple, toggleBadApple,
    skeleton, toggleSkeleton,
    datagen, toggleDatagen,
    theInfluence, toggleTheInfluence,
    gamblersFury, toggleGamblersFury,
    timeLimitEnabled, toggleTimeLimit,
    finalFight, toggleFinalFight,
    criticalHit, toggleCriticalHit,
    timingModifier, toggleTimingModifier,
    autoRestart,
    showMineProbability,
    weathergirlLyrical,
    disableCloseRestart,
    combineWithInverted,
    trueFinalFight,
    toggleTrueFinalFight,
    toggleBadApple: toggleBadAppleFn,
    toggleSkeleton: toggleSkeletonFn,
    toggleDatagen: toggleDatagenFn,
    toggleTheInfluence: toggleTheInfluenceFn,
    toggleGamblersFury: toggleGamblersFuryFn,
    toggleTimeLimit: toggleTimeLimitFn,
    toggleFinalFight: toggleFinalFightFn,
    toggleCriticalHit: toggleCriticalHitFn,
    toggleTimingModifier: toggleTimingModifierFn,
    toggleHowUnfortunate: toggleHowUnfortunateFn,
    toggleMaybeYouRememberItWrong: toggleMaybeYouRememberItWrongFn,
    toggleCoveredTracks: toggleCoveredTracksFn,
    toggleDoubleMines: toggleDoubleMinesFn,
    toggleHalfMines: toggleHalfMinesFn,
    toggleTripleChance: toggleTripleChanceFn,
    toggleGodMode: toggleGodModeFn,
  } = useSettings();

  const settings = useSettings();

  const { resetGame, lockedModifiers } = useMinesweeper();

  const getButtonTheming = (isSelected: boolean) => {
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] 
      : artStyle;

    switch (baseStyle) {
      case "classic":
        return isSelected 
          ? "border-t-black border-l-black border-r-white border-b-white bg-[#c0c0c0]" 
          : "border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0]";
      case "google":
        return isSelected 
          ? "border-green-600 bg-green-50 text-black"
          : "border-gray-200 bg-white hover:border-green-400 text-black";
      case "oneshot":
        return isSelected 
          ? "border-purple-600 bg-purple-900 text-yellow-400" 
          : "border-purple-900 bg-black text-purple-400 hover:border-purple-600";
      case "mlg":
        return isSelected 
          ? "border-red-600 bg-gray-900 text-white shadow-[0_0_10px_rgba(255,0,0,0.5)]" 
          : "border-gray-700 bg-black hover:border-red-500";
      case "weathergirl":
        return isSelected 
          ? "border-blue-400 bg-[#5a6e8c] text-blue-50" 
          : "border-[#4D5F7A] bg-[#4D5F7A] hover:border-blue-300";
      case "spokenfor":
        return isSelected 
          ? "border-pink-500 bg-pink-50 text-pink-600" 
          : "border-pink-200 bg-white hover:border-pink-400";
      case "skatingrease":
        return isSelected 
          ? "border-[#00ff00] bg-black text-[#00ff00] shadow-[0_0_15px_rgba(0,255,0,0.3)]" 
          : "border-gray-800 bg-black hover:border-[#00ff00]";
      case "nullscapes":
        return isSelected
          ? "border-white bg-[#1a1f2a] text-white shadow-[0_0_10px_rgba(255,255,255,0.1)]"
          : "border-[#1a1f2a] bg-[#05080f] text-gray-400 hover:border-gray-600";
      default:
        return isSelected 
          ? "border-black bg-white" 
          : "border-gray-300 bg-white hover:border-gray-400";
    }
  };

  const getCheckmarkTheming = (isSelectedParam?: boolean) => {
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] 
      : artStyle;

    switch (baseStyle) {
      case "classic":
        return "bg-[#c0c0c0] border-t-black border-l-black border-r-white border-b-white";
      case "google":
        return "bg-green-600 text-white";
      case "oneshot":
        return "bg-purple-600 text-yellow-400";
      case "mlg":
        return "bg-red-600 text-white";
      case "weathergirl":
        return "bg-blue-400 text-white";
      case "spokenfor":
        return "bg-pink-500 text-white";
      case "skatingrease":
        return isSelectedParam
          ? "bg-[#00ff00] text-black" 
          : "bg-gray-800 text-white";
      case "nullscapes":
        return isSelectedParam 
          ? "bg-white text-black shadow-[0_0_10px_rgba(255,255,255,0.5)]" 
          : "bg-[#1a1f2a] text-gray-400";
      default:
        return "bg-black text-white";
    }
  };

  const getActionButtonTheming = (variant: 'primary' | 'secondary' | 'tertiary' | 'quaternary') => {
    const baseStyle = artStyle.includes("-inverted") 
      ? artStyle.split("-inverted")[0] 
      : artStyle;

    switch (baseStyle) {
      case "classic":
        return "bg-[#c0c0c0] border-t-2 border-l-2 border-white border-r-2 border-b-2 border-gray-600 text-black hover:bg-[#d0d0d0]";
      case "google":
        return variant === 'primary' 
          ? "bg-green-600 text-white hover:bg-green-700"
          : variant === 'secondary'
          ? "bg-blue-600 text-white hover:bg-blue-700"
          : variant === 'tertiary'
          ? "bg-yellow-600 text-white hover:bg-yellow-700"
          : "bg-red-600 text-white hover:bg-red-700";
      case "oneshot":
        return "bg-purple-900 text-yellow-400 border border-purple-600 hover:bg-purple-800";
      case "mlg":
        return "bg-gray-900 text-white border border-red-500 hover:bg-gray-800 shadow-[0_0_10px_rgba(255,0,0,0.3)]";
      case "weathergirl":
        return "bg-[#5a6e8c] text-blue-50 border border-blue-400 hover:bg-[#6a7e9c]";
      case "spokenfor":
        return "bg-pink-500 text-white hover:bg-pink-600";
      case "skatingrease":
        return "bg-black text-[#00ff00] border border-[#00ff00] hover:bg-gray-900 shadow-[0_0_10px_rgba(0,255,0,0.3)]";
      default:
        return variant === 'primary'
          ? "bg-purple-600 text-white hover:bg-purple-700"
          : variant === 'secondary'
          ? "bg-gray-600 text-white hover:bg-gray-700"
          : variant === 'tertiary'
          ? "bg-indigo-600 text-white hover:bg-indigo-700"
          : "bg-blue-600 text-white hover:bg-blue-700";
    }
  };

  const renderStylePreview = (styleValue: string) => {
    switch(styleValue) {
      case "modern":
        return (
          <div className="h-full w-full bg-gray-200 border border-gray-300 rounded-md flex items-center justify-center overflow-hidden">
            <div className="h-2 w-2 bg-blue-600 rounded-full"></div>
          </div>
        );
      case "classic":
        return (
          <div className="h-full w-full bg-[#c0c0c0] border-t-2 border-l-2 border-white border-r-2 border-b-2 border-gray-600 flex items-center justify-center overflow-hidden">
            <div className="text-lg">🙂</div>
          </div>
        );
      case "google":
        return (
          <div className="h-full w-full bg-white border border-gray-300 rounded-sm shadow-sm flex flex-col p-0.5 overflow-hidden">
            <div className="h-1 w-full bg-blue-600 rounded-sm mb-0.5"></div>
            <div className="h-1 w-3/4 bg-green-600 rounded-sm mb-0.5"></div>
            <div className="h-1 w-1/2 bg-gray-400 rounded-sm"></div>
          </div>
        );
      case "oneshot":
        return (
          <div className="h-full w-full bg-black border-2 border-purple-600 rounded-md flex items-center justify-center overflow-hidden">
            <img 
              src={publicAssetUrl("/assets/oneshot.png")}
              alt="OneShot preview" 
              className="w-full h-full object-cover"
            />
          </div>
        );
      case "mlg":
        return (
          <div className="h-full w-full bg-black border border-gray-700 rounded-sm flex flex-col overflow-hidden">
            <div className="h-5 w-full bg-gradient-to-br from-gray-800 to-black relative flex items-center justify-center">
              <div className="w-2 h-2 bg-red-600 rounded flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="white" className="w-1 h-1">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
            </div>
            <div className="h-3 w-full bg-black flex items-center justify-center">
              <div className="text-white text-xs font-bold">MLG</div>
            </div>
          </div>
        );
      case "weathergirl":
        return (
          <div className="h-full w-full bg-[#738ec3] border border-[#4D5F7A] rounded-md flex items-center justify-center overflow-hidden">
            <img 
              src={publicAssetUrl("/assets/weathergirl.png")}
              alt="Weathergirl preview" 
              className="w-full h-full object-cover"
            />
          </div>
        );
      case "spokenfor":
        return (
          <div className="h-full w-full bg-pink-100 border border-pink-300 rounded-md flex items-center justify-center overflow-hidden">
            <img 
              src={publicAssetUrl("/assets/spoken.png")}
              alt="Spoken For preview" 
              className="w-full h-full object-cover"
            />
          </div>
        );
      case "skatingrease":
        return (
          <div className="h-full w-full bg-black rounded-md flex items-center justify-center relative overflow-hidden">
            <img 
              src={publicAssetUrl("/assets/skatingrease.png")}
              alt="Skatingrease preview" 
              className="w-full h-full object-cover"
            />
          </div>
        );
      case "nullscapes":
        return (
          <div className="h-full w-full bg-[#0a0f1a] rounded-md flex items-center justify-center relative overflow-hidden">
            <img 
              src={publicAssetUrl("/assets/nullscapes_bg.png")}
              alt="Nullscapes preview" 
              className="w-full h-full object-cover"
            />
          </div>
        );
      case "inverted":
        return (
          <div className="h-full w-full bg-black border border-white rounded-md flex items-center justify-center filter invert overflow-hidden">
            <div className="h-4 w-4 bg-white rounded-full"></div>
          </div>
        );
      default:
        return <div className="h-full w-full bg-gray-200 rounded-md"></div>
    }
  };

  const baseArtStyles = [
    { value: "modern", label: "Modern Style", description: "Current modern UI with smooth styles" },
    { value: "classic", label: "Classic Style", description: "Original Windows Minesweeper appearance" },
    { value: "google", label: "Google Style", description: "Google Minesweeper inspired look." },
    { value: "oneshot", label: "ONESHOT Style", description: "And remember, You only have ONESHOT." },
    { value: "mlg", label: "MLG Style", description: "Dude that's literally MLGDroid's chase theme from die of death" },
    { value: "weathergirl", label: "weathergirl", description: "Didn't you see the news today? I head they said it looked like rain." },
    { value: "spokenfor", label: "Spoken For", description: "My fans adore me! Only way to mess it up is to be boring.." },
    { value: "skatingrease", label: "skatingrease", description: "I GOT IT. I'm your replacement." },
    { value: "nullscapes", label: "Nullscapes", description: "A dark, monochromatic landscape of light and shadow." },
    { value: "inverted", label: "Inverted Colors", description: "Inverts colors of the selected style" },
  ];
  
  const filteredArtStyles = baseArtStyles.filter(style => {
    if (style.value === 'nullscapes') {
      return isAchievementUnlocked("get_out_of_my_head");
    }
    if (style.value === 'skatingrease') {
      return isAchievementUnlocked("skatethatgrease");
    }
    return true;
  });

  const handleArtStyleClick = (styleValue: string) => {
    if (styleValue === "inverted") {
      combineWithInverted(styleValue as ArtStyle);
    } else if (artStyle.includes("inverted") && !styleValue.includes("inverted")) {
      combineWithInverted(styleValue as ArtStyle);
    } else {
      setArtStyle(styleValue as ArtStyle);
    }
  };

  // If settings are closed, just show the toggle button
  if (!settingsOpen) {
    return (
      <button
        onClick={() => {
          if (!datagen || !disabledControls) {
            toggleSettings();
          }
        }}
        disabled={datagen && disabledControls}
        className={`fixed left-4 top-4 z-50 flex items-center justify-center rounded-full bg-white p-2 shadow-md ring-1 ring-slate-200 transition-all hover:scale-105 hover:bg-gray-100 ${datagen && disabledControls ? 'opacity-50 cursor-not-allowed' : ''}`}
        aria-label="Open settings"
        title="Open settings"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6 text-gray-700"
        >
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
      </button>
    );
  }

  const getSettingsMenuStyling = () => {
    switch (artStyle) {
      case "classic":
        return "fixed left-0 top-0 z-50 h-full w-full lg:w-80 bg-[#c0c0c0] lg:border-r-2 border-gray-600 p-4 shadow-lg transition-all overflow-y-auto";
      case "google":
        return "fixed left-0 top-0 z-50 h-full w-full lg:w-80 bg-green-800 lg:border-r-2 border-green-600 p-4 shadow-lg transition-all overflow-y-auto text-white";
      case "oneshot":
      case "oneshot-inverted":
        return "fixed left-0 top-0 z-50 h-full w-full lg:w-80 bg-black lg:border-r-2 border-purple-800 p-4 shadow-lg transition-all overflow-y-auto text-yellow-400";
      case "mlg":
      case "mlg-inverted":
        return "fixed left-0 top-0 z-50 h-full w-full lg:w-80 bg-black lg:border-r-2 border-red-500 p-4 shadow-lg transition-all overflow-y-auto text-white";
      case "weathergirl":
      case "weathergirl-inverted":
        return "fixed left-0 top-0 z-50 h-full w-full lg:w-80 bg-[#4D5F7A] lg:border-r-2 border-blue-400 p-4 shadow-lg transition-all overflow-y-auto text-blue-100 font-['Times_New_Roman',_serif]";
      case "spokenfor":
      case "spokenfor-inverted":
        return "fixed left-0 top-0 z-50 h-full w-full lg:w-80 bg-pink-100 lg:border-r-2 border-pink-300 p-4 shadow-lg transition-all overflow-y-auto text-red-600 font-comic-sans";
      case "skatingrease":
        return "fixed left-0 top-0 z-50 h-full w-full lg:w-80 bg-black lg:border-r-4 border-[#00ff00] p-4 shadow-lg transition-all overflow-y-auto text-white";
      case "nullscapes":
      case "nullscapes-inverted":
        return "fixed left-0 top-0 z-50 h-full w-full lg:w-80 bg-[#05080f] lg:border-r-2 border-[#1a1f2a] p-4 shadow-lg transition-all overflow-y-auto text-white font-serif";
      default:
        return "fixed left-0 top-0 z-50 h-full w-full lg:w-80 bg-gradient-to-b from-white via-white to-slate-50 border-r border-slate-200 p-4 shadow-lg transition-all overflow-y-auto";
    }
  };

  return (
    <div className={`${getSettingsMenuStyling()} ${settingsOpen ? 'settings-menu-open' : ''}`}>
      <div className="mb-6 flex items-center justify-between border-b border-current/10 pb-4">
        <div>
          <h2 className="text-xl font-bold" style={artStyle === "skatingrease" ? { textShadow: '0 0 10px #00ff00' } : {}}>Settings</h2>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] opacity-50">Tune your run</p>
        </div>
        <button
          onClick={toggleSettings}
          className={`rounded-full p-1 ${artStyle === "skatingrease" ? "hover:bg-gray-900 text-[#00ff00]" : "hover:bg-gray-100"}`}
          aria-label="Close settings"
          title="Close settings"
          style={artStyle === "skatingrease" ? { textShadow: '0 0 10px #00ff00' } : {}}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
          >
            <path d="M18 6 6 18"></path>
            <path d="m6 6 12 12"></path>
          </svg>
        </button>
      </div>

      <div className="mb-6">
         <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] opacity-70">Art Style</h3>
        <div className="space-y-3">
          {filteredArtStyles.map((style) => {
            const isArtStyleSelected = style.value === 'inverted' 
              ? artStyle.includes('inverted') 
              : artStyle === style.value || artStyle === `${style.value}-inverted`;
            
            return (
              <div
                key={style.value}
                className={`cursor-pointer relative overflow-hidden transition-all group border-2 ${getButtonTheming(isArtStyleSelected)}`}
                onClick={() => handleArtStyleClick(style.value)}
                style={{
                  clipPath: 'polygon(0 0, calc(100% - 24px) 0, 100% 24px, 100% 100%, 0 100%)',
                  height: '80px'
                }}
              >
                <div className="flex h-full relative">
                  {/* Background layer that extends behind everything */}
                  <div className={`absolute inset-0 z-0 ${isArtStyleSelected ? 'opacity-100' : 'opacity-0'} transition-opacity`} />
                  
                  {/* Slanted Image/Icon Section */}
                  <div 
                    className={`w-32 shrink-0 flex items-center justify-center transition-colors relative overflow-hidden z-10`}
                    style={{
                      clipPath: 'polygon(0 0, 100% 0, 70% 100%, 0 100%)',
                      backgroundColor: isArtStyleSelected ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.05)'
                    }}
                  >
                    {/* Fullscreen icon/image */}
                    <div className={`absolute inset-0 flex items-center justify-center w-full h-full transform ${isArtStyleSelected && !['oneshot', 'weathergirl', 'spokenfor', 'skatingrease'].includes(style.value) && artStyle !== 'classic' ? "filter brightness-0 invert" : ""}`}>
                      {renderStylePreview(style.value)}
                    </div>
                  </div>
                  
                  {/* Content Section */}
                  <div className="flex-1 p-3 flex flex-col justify-center min-w-0 z-10 ml-[-15px]">
                    <div className="font-bold truncate">{style.label}</div>
                    <div className="text-xs opacity-70 line-clamp-2 leading-tight mt-0.5">
                      {style.description}
                    </div>
                  </div>
                </div>
                
                {isArtStyleSelected && (
                  <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center z-20 ${getCheckmarkTheming(isArtStyleSelected)}`}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M20 6 9 17l-5-5"></path>
                    </svg>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] opacity-70">Quality of Life</h3>
        
        <div className="space-y-3">
          <div
            className={`cursor-pointer relative p-3 transition-all border-2 ${getButtonTheming(safeFirstClick)}`}
            onClick={toggleSafeFirstClick}
            style={{
              clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%)'
            }}
          >
            <div>
              <div className="font-medium">Safe First Click</div>
              <div className="text-xs opacity-70">Prevents first click from being a mine</div>
            </div>
            <div className="absolute bottom-1 right-2 text-xs font-bold opacity-60">{safeFirstClick ? "1.00x" : "1.25x"}</div>
            {safeFirstClick && (
              <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center ${getCheckmarkTheming(safeFirstClick)}`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
              </div>
            )}
          </div>
          
          <div
            className={`cursor-pointer relative p-3 transition-all border-2 ${getButtonTheming(showAllMines)}`}
            onClick={toggleShowAllMines}
            style={{
              clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%)'
            }}
          >
            <div>
              <div className="font-medium">Show All Mines</div>
              <div className="text-xs opacity-70">All mines are visible with "!"</div>
            </div>
            <div className="absolute bottom-1 right-2 text-xs font-bold opacity-60">0.00x</div>
            {showAllMines && (
              <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center ${getCheckmarkTheming(showAllMines)}`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
              </div>
            )}
          </div>
          
          <div
            className={`cursor-pointer relative p-3 transition-all border-2 ${getButtonTheming(autoRestart)}`}
            onClick={toggleAutoRestart}
            style={{
              clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%)'
            }}
          >
            <div>
              <div className="font-medium">Auto Restart</div>
              <div className="text-xs opacity-70">Auto restart after losing</div>
            </div>
            <div className="absolute bottom-1 right-2 text-xs font-bold opacity-60">1.00x</div>
            {autoRestart && (
              <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center ${getCheckmarkTheming(autoRestart)}`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
              </div>
            )}
          </div>
          
          <div
            className={`cursor-pointer relative p-3 transition-all border-2 ${getButtonTheming(showMineProbability)}`}
            onClick={toggleShowMineProbability}
            style={{
              clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%)'
            }}
          >
            <div>
              <div className="font-medium">Show Mine Probability</div>
              <div className="text-xs opacity-70">Shows the % chance of each unrevealed cell being a mine</div>
            </div>
            <div className="absolute bottom-1 right-2 text-xs font-bold opacity-60">0.00x</div>
            {showMineProbability && (
              <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center ${getCheckmarkTheming(showMineProbability)}`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
              </div>
            )}
          </div>
          
          <div
            className={`cursor-pointer relative p-3 transition-all border-2 ${getButtonTheming(disableCloseRestart)}`}
            onClick={toggleDisableCloseRestart}
            style={{
              clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%)'
            }}
          >
            <div>
              <div className="font-medium">View Win/Lose Effects</div>
              <div className="text-xs opacity-70">Close button hides the screen instead of restarting</div>
            </div>
            <div className="absolute bottom-1 right-2 text-xs font-bold opacity-60">1.00x</div>
            {disableCloseRestart && (
              <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center ${getCheckmarkTheming(disableCloseRestart)}`}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M20 6 9 17l-5-5"></path>
                </svg>
              </div>
            )}
          </div>
          
          {(artStyle === 'weathergirl' || artStyle === 'weathergirl-inverted') && (
            <div
              className={`cursor-pointer relative p-3 transition-all border-2 ${getButtonTheming(weathergirlLyrical)}`}
              onClick={toggleWeathergirlLyrical}
              style={{
                clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%)'
              }}
            >
              <div>
                <div className="font-medium">Weathergirl Lyrical Version</div>
                <div className="text-xs opacity-70">Play lyrical version with on-screen lyrics</div>
              </div>
              <div className="absolute bottom-1 right-2 text-xs font-bold opacity-60">1.00x</div>
              {weathergirlLyrical && (
                <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center ${getCheckmarkTheming(weathergirlLyrical)}`}>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="M20 6 9 17l-5-5"></path>
                  </svg>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {(
        [
          {
            title: "Board-Altering Modifiers",
            ids: ["doubleMines", "halfMines", "tripleChance", "maybeYouRememberItWrong", "coveredTracks"],
          },
          {
            title: "Extra Challenge Modifiers",
            ids: ["criticalHit", "howUnfortunate", "timingModifier", "timeLimitEnabled"],
          },
          {
            title: "Boss Fights",
            ids: ["finalFight", "trueFinalFight", "datagen", "theInfluence"],
          },
          {
            title: "RNG / Misc",
            ids: ["gamblersFury", "godMode", "badApple", "skeleton"],
          },
        ] as { title: string; ids: string[] }[]
      ).map((group) => {
        const groupMods = group.ids
          .map((id) => MODIFIERS[id])
          .filter((mod): mod is NonNullable<typeof mod> => Boolean(mod));

        if (groupMods.length === 0) return null;

        return (
          <div className="mb-6" key={group.title}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] opacity-70">{group.title}</h3>

            <div className="space-y-3">
              {groupMods.map((mod) => {
                const multiplierLabel = getMultiplierLabel(mod.id);
                const isSelected = (settings as any)[mod.id];
                const toggleFnName = `toggle${mod.id.charAt(0).toUpperCase() + mod.id.slice(1)}`;
                const toggleFn = (settings as any)[toggleFnName];

                // Special handling for some toggle names that don't follow the pattern exactly
                let actualToggleFn = toggleFn;
                if (mod.id === 'timeLimitEnabled') actualToggleFn = (settings as any).toggleTimeLimit;

                return (
                  <div
                    key={mod.id}
                    className={`cursor-pointer relative p-3 transition-all border-2 ${getButtonTheming(isSelected)}`}
                    onClick={() => actualToggleFn?.()}
                    style={{
                      clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%)'
                    }}
                  >
                    <div>
                      <div className="font-medium">{mod.name}</div>
                      <div className="text-xs opacity-70">{mod.description}</div>
                    </div>
                    <div className="absolute bottom-1 right-2 text-xs font-bold opacity-60">{multiplierLabel}</div>
                    {isSelected && (
                      <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center ${getCheckmarkTheming(isSelected)}`}>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                          <path d="M20 6 9 17l-5-5"></path>
                        </svg>
                      </div>
                    )}
                    {/* STATIONARY: popup image blocks the toggle when locked by The Influence */}
                    {lockedModifiers.includes(mod.id) && (
                      <div
                        className="absolute inset-0 z-10 flex items-center justify-center overflow-hidden pointer-events-none"
                        style={{ background: 'rgba(0,0,0,0.78)' }}
                      >
                        <img
                          src={publicAssetUrl(`/influence_popup${1 + (mod.id.charCodeAt(0) % 4)}.png`)}
                          alt=""
                          style={{ maxWidth: '58%', maxHeight: '82%', imageRendering: 'pixelated', opacity: 0.95 }}
                          draggable={false}
                        />
                      </div>
                    )}
                  </div>
                );
              })}

              {group.title === "RNG / Misc" && (
                <div
                  className={`cursor-pointer relative p-3 transition-all border-2 ${getButtonTheming(reisenFumo)}`}
                  onClick={toggleReisenFumo}
                  style={{
                    clipPath: 'polygon(0 0, calc(100% - 20px) 0, 100% 20px, 100% 100%, 0 100%)'
                  }}
                >
                  <div>
                    <div className="font-medium">Reisen Fumo</div>
                      <div className="text-xs opacity-70">Pet, fling, and try not to make her touch the mines.</div>
                  </div>
                  <div className="absolute bottom-1 right-2 text-xs font-bold opacity-60">FUNx</div>
                  {reisenFumo && (
                    <div className={`absolute top-0 right-0 w-8 h-8 flex items-center justify-center ${getCheckmarkTheming(reisenFumo)}`}>
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                        <path d="M20 6 9 17l-5-5"></path>
                      </svg>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
      
      <div className="mt-6 space-y-2 border-t border-current/10 pt-4">
        <button
          onClick={toggleAchievements}
          className={`w-full rounded-md py-2 transition-colors ${getActionButtonTheming('primary')}`}
        >
          Achievements
        </button>
        
        <button
          onClick={() => setCreditsOpen(true)}
          className={`w-full rounded-md py-2 transition-colors ${getActionButtonTheming('secondary')}`}
        >
          Credits
        </button>
        
        <button
          onClick={() => setSoundtrackOpen(true)}
          className={`w-full rounded-md py-2 transition-colors ${getActionButtonTheming('tertiary')}`}
        >
          Soundtrack
        </button>
        
        <button
          onClick={() => {
            resetGame();
            toggleSettings();
          }}
          className={`w-full rounded-md py-2 transition-colors ${getActionButtonTheming('quaternary')}`}
        >
          Apply & Restart Game
        </button>
      </div>
      
      <AchievementsModal 
        isOpen={achievementsOpen}
        onClose={closeAchievements}
      />
      
      <CreditsModal 
        isOpen={creditsOpen}
        onClose={() => setCreditsOpen(false)}
      />
      
      <SoundtrackModal 
        isOpen={soundtrackOpen}
        onClose={() => setSoundtrackOpen(false)}
      />
    </div>
  );
};

export default SettingsMenu;