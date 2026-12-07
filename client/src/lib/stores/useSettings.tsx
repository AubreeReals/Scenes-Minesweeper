import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAchievements } from "./useAchievements";
import { useMinesweeper } from "./useMinesweeper";

export type ArtStyle = 
  | "modern" 
  | "classic" 
  | "google" 
  | "inverted" 
  | "oneshot" 
  | "mlg"
  | "weathergirl"
  | "spokenfor"
  | "skatingrease"
  | "nullscapes"
  | "modern-inverted"
  | "classic-inverted"
  | "google-inverted"
  | "oneshot-inverted"
  | "mlg-inverted"
  | "weathergirl-inverted"
  | "spokenfor-inverted"
  | "nullscapes-inverted";

interface SettingsState {
  artStyle: ArtStyle;
  settingsOpen: boolean;
  safeFirstClick: boolean;
  showAllMines: boolean;
  autoRestart: boolean;
  showMineProbability: boolean;
  doubleMines: boolean;
  halfMines: boolean;
  tripleChance: boolean;
  weathergirlLyrical: boolean;
  weathergirlVideoReady: boolean;
  timeLimitEnabled: boolean;
  maybeYouRememberItWrong: boolean;
  coveredTracks: boolean;
  godMode: boolean;
  finalFight: boolean;
  criticalHit: boolean;
  skeleton: boolean;
  datagen: boolean;
  theInfluence: boolean;
  badApple: boolean;
  howUnfortunate: boolean;
  gamblersFury: boolean;
  reisenFumo: boolean;
  trueFinalFight: boolean;
  timingModifier: boolean;
  soundtrackPlaying: boolean;
  disableCloseRestart: boolean;
  googleRevealIndex: number;
  
  // Actions
  setArtStyle: (style: ArtStyle) => void;
  toggleSettings: () => void;
  closeSettings: () => void;
  toggleSafeFirstClick: () => void;
  toggleShowAllMines: () => void;
  toggleAutoRestart: () => void;
  toggleShowMineProbability: () => void;
  toggleDoubleMines: () => void;
  toggleHalfMines: () => void;
  toggleTripleChance: () => void;
  toggleTimingModifier: () => void;
  toggleWeathergirlLyrical: () => void;
  setWeathergirlVideoReady: (ready: boolean) => void;
  toggleTimeLimit: () => void;
  toggleMaybeYouRememberItWrong: () => void;
  toggleCoveredTracks: () => void;
  toggleGodMode: () => void;
  toggleFinalFight: () => void;
  toggleCriticalHit: () => void;
  toggleSkeleton: () => void;
  toggleDatagen: () => void;
  toggleTheInfluence: () => void;
  toggleBadApple: () => void;
  toggleHowUnfortunate: () => void;
  toggleGamblersFury: () => void;
  toggleReisenFumo: () => void;
  toggleTrueFinalFight: () => void;
  setReisenFumo: (enabled: boolean) => void;
  forceModifier: (modifier: string) => void;
  combineWithInverted: (baseStyle: ArtStyle) => void;
  setSoundtrackPlaying: (playing: boolean) => void;
  toggleDisableCloseRestart: () => void;
}

const unlockAbsoluteDumbassIfMineModifiersConflict = (
  state: Pick<SettingsState, "doubleMines" | "halfMines">
) => {
  if (state.doubleMines !== state.halfMines) {
    useAchievements.getState().unlockAchievement("absolute_dumbass");
  }
};

export const useSettings = create<SettingsState>()(
  persist(
    (set, get) => ({
      artStyle: "modern",
      settingsOpen: false,
      safeFirstClick: true,
      showAllMines: false,
      autoRestart: false,
      showMineProbability: false,
      doubleMines: false,
      halfMines: false,
      tripleChance: false,
      weathergirlLyrical: false,
      weathergirlVideoReady: false,
      timeLimitEnabled: false,
      maybeYouRememberItWrong: false,
      coveredTracks: false,
      godMode: false,
      finalFight: false,
      criticalHit: false,
      skeleton: false,
      datagen: false,
      theInfluence: false,
      badApple: false,
      howUnfortunate: false,
      gamblersFury: false,
      reisenFumo: false,
      trueFinalFight: false,
      timingModifier: false,
      soundtrackPlaying: false,
      disableCloseRestart: false,
      googleRevealIndex: -1,
      
      setArtStyle: (style) => set({ artStyle: style }),
      toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),
      closeSettings: () => set({ settingsOpen: false }),
      toggleSafeFirstClick: () => set((state) => ({ safeFirstClick: !state.safeFirstClick })),
      toggleShowAllMines: () => set((state) => ({ showAllMines: !state.showAllMines })),
      toggleAutoRestart: () => set((state) => ({ autoRestart: !state.autoRestart })),
      toggleShowMineProbability: () => set((state) => ({ showMineProbability: !state.showMineProbability })),
      
      toggleDoubleMines: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('doubleMines')) return state;
        if (!state.doubleMines && state.halfMines) {
          unlockAbsoluteDumbassIfMineModifiersConflict(state);
        }
        return state.doubleMines ? { doubleMines: false } : { doubleMines: true, halfMines: false };
      }),
      
      toggleHalfMines: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('halfMines')) return state;
        if (!state.halfMines && state.doubleMines) {
          unlockAbsoluteDumbassIfMineModifiersConflict(state);
        }
        return state.halfMines ? { halfMines: false } : { halfMines: true, doubleMines: false };
      }),
      
      toggleTripleChance: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('tripleChance')) return state;
        return { tripleChance: !state.tripleChance };
      }),
      
      toggleTimingModifier: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('timingModifier')) return state;
        return { timingModifier: !state.timingModifier };
      }),
      
      toggleTimeLimit: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('timeLimitEnabled')) return state;
        return { timeLimitEnabled: !state.timeLimitEnabled };
      }),
      
      toggleMaybeYouRememberItWrong: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('maybeYouRememberItWrong')) return state;
        return { maybeYouRememberItWrong: !state.maybeYouRememberItWrong };
      }),
      
      toggleCoveredTracks: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('coveredTracks')) return state;
        return { coveredTracks: !state.coveredTracks };
      }),
      
      toggleGodMode: () => set((state) => ({ godMode: !state.godMode })),
      toggleFinalFight: () => set((state) => ({ finalFight: !state.finalFight })),
      
      toggleCriticalHit: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('criticalHit')) return state;
        return { criticalHit: !state.criticalHit };
      }),
      
      toggleSkeleton: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('skeleton')) return state;
        return { skeleton: !state.skeleton };
      }),
      
      toggleDatagen: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('datagen')) return state;
        return { datagen: !state.datagen };
      }),
      
      toggleTheInfluence: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('theInfluence')) return state;
        return { theInfluence: !state.theInfluence };
      }),
      
      toggleBadApple: () => set((state) => ({ badApple: !state.badApple })),
      toggleHowUnfortunate: () => set((state) => ({ howUnfortunate: !state.howUnfortunate })),
      toggleGamblersFury: () => set((state) => {
        if (useMinesweeper.getState().lockedModifiers.includes('gamblersFury')) return state;
        return { gamblersFury: !state.gamblersFury };
      }),
      toggleReisenFumo: () => set((state) => ({ reisenFumo: !state.reisenFumo })),
      toggleTrueFinalFight: () => set((state) => ({ trueFinalFight: !state.trueFinalFight })),
      setReisenFumo: (enabled) => set({ reisenFumo: enabled }),
      
      forceModifier: (modifier) => {
        set({ [modifier]: true } as any);
        const ms = useMinesweeper.getState();
        if (ms.gameStatus === 'playing') {
          switch(modifier) {
            case 'timeLimitEnabled':
              if (ms.timeRemaining === null) {
                const timeLimitValue = 150; 
                useMinesweeper.setState({ timeRemaining: timeLimitValue, originalTimeLimit: timeLimitValue });
                ms.startTimer();
              }
              break;
            case 'tripleChance':
              useMinesweeper.setState({ livesLeft: 3 });
              break;
            case 'theInfluence':
              if (!ms.influenceActive) {
                useMinesweeper.setState({ influenceActive: false, influenceTimer: 30 });
                ms.startInfluenceTimer();
              }
              break;
            case 'finalFight':
              if (!ms.bossFightActive) {
                const boardObj = ms.board;
                const unrevealedSpotsList: {r: number, c: number}[] = [];
                for(let r=0; r<boardObj.length; r++) {
                  for(let c=0; c<boardObj[0].length; c++) {
                    if(!boardObj[r][c].isRevealed) unrevealedSpotsList.push({r,c});
                  }
                }
                if(unrevealedSpotsList.length > 0) {
                  const targetCell = unrevealedSpotsList[Math.floor(Math.random() * unrevealedSpotsList.length)];
                  ms.startBossFight(targetCell.r, targetCell.c);
                }
              }
              break;
            case 'trueFinalFight':
              if (!ms.trueBossActive && !ms.trueBossMenuShown) {
                ms.showTrueBossMenu();
              }
              break;
          }
        }
      },
      
      toggleWeathergirlLyrical: () => set((state) => ({ weathergirlLyrical: !state.weathergirlLyrical, weathergirlVideoReady: false })),
      setWeathergirlVideoReady: (ready) => set({ weathergirlVideoReady: ready }),
      setSoundtrackPlaying: (playing) => set({ soundtrackPlaying: playing }),
      toggleDisableCloseRestart: () => set((state) => ({ disableCloseRestart: !state.disableCloseRestart })),
      
      combineWithInverted: (baseStyle) => {
        const currentStyle = get().artStyle;
        if (currentStyle.includes('-inverted')) {
          set({ artStyle: baseStyle });
          return;
        }
        if (baseStyle === 'inverted') {
          set({ artStyle: 'modern-inverted' });
          return;
        }
        set({ artStyle: `${baseStyle}-inverted` as ArtStyle });
      }
    }),
    {
      name: "minesweeper-settings",
    }
  )
);