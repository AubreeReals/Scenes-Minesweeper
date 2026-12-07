import { create } from "zustand";

export interface DatagenPopup {
  id: number;
  x: number;
  y: number;
  image: number;
  canClose: boolean;
}

export type DatagenAbility =
  | "accountDominance"
  | "theTimeHasCome"
  | "technologyControl"
  | "selfCoding"
  | "globalNetworkManipulation"
  | "overheat";

export type DatagenPhase = "inactive" | "cutscene" | "briefing" | "active";

interface DatagenState {
  isActive: boolean;
  phase: DatagenPhase;
  introPlayedThisActivation: boolean;

  currentAbility: DatagenAbility | null;

  // The Time Has Come
  timeHasComeActive: boolean;

  // Technology Control
  techGlowTiles: string[];
  shockCount: number;
  flaggingDisabledUntil: number | null;

  // Self-Coding
  flashingBoard: boolean;
  popups: DatagenPopup[];
  popupsLockedUntil: number | null;

  // Global Network Manipulation
  disabledControls: boolean;
  globalDisableUntil: number | null;

  // Overheat
  overheatCount: number;
  overheatRequest: { text: string; deadline: number } | null;
  overheatGlitchLevel: number;
  inputDelayMs: number;
  flagsRemovedSinceRequest: number;
  revealsSinceRequest: number;
  flagsAddedSinceRequest: number;
  cellsHoveredSinceRequest: number;

  // Misc / legacy visuals still used
  textOverride: boolean;
  showLossScreen: boolean;
  showMineMovedIndicator: boolean;

  // Actions
  setActive: (active: boolean) => void;
  setPhase: (phase: DatagenPhase) => void;
  setIntroPlayedThisActivation: (played: boolean) => void;
  setCurrentAbility: (ability: DatagenAbility | null) => void;
  setTimeHasComeActive: (active: boolean) => void;
  setTechGlowTiles: (tiles: string[]) => void;
  removeTechGlowTile: (id: string) => void;
  incrementShockCount: () => number;
  resetShockCount: () => void;
  setFlaggingDisabledUntil: (until: number | null) => void;
  setFlashingBoard: (flashing: boolean) => void;
  addPopup: (popup: DatagenPopup) => void;
  removePopup: (id: number) => void;
  clearPopups: () => void;
  setPopupsLockedUntil: (until: number | null) => void;
  setDisabledControls: (disabled: boolean) => void;
  setGlobalDisableUntil: (until: number | null) => void;
  incrementOverheatCount: () => number;
  resetOverheatCount: () => void;
  setOverheatRequest: (request: { text: string; deadline: number } | null) => void;
  setOverheatGlitchLevel: (level: number) => void;
  setInputDelayMs: (ms: number) => void;
  notifyFlagChange: (added: boolean) => void;
  notifyReveal: () => void;
  notifyCellHover: () => void;
  setTextOverride: (override: boolean) => void;
  setShowLossScreen: (show: boolean) => void;
  setShowMineMovedIndicator: (show: boolean) => void;
  reset: () => void;
  resetForNewRound: () => void;
}

const initialRoundState = {
  currentAbility: null as DatagenAbility | null,
  timeHasComeActive: false,
  techGlowTiles: [] as string[],
  shockCount: 0,
  flaggingDisabledUntil: null as number | null,
  flashingBoard: false,
  popups: [] as DatagenPopup[],
  popupsLockedUntil: null as number | null,
  disabledControls: false,
  globalDisableUntil: null as number | null,
  overheatCount: 0,
  overheatRequest: null as { text: string; deadline: number } | null,
  overheatGlitchLevel: 0,
  inputDelayMs: 0,
  flagsRemovedSinceRequest: 0,
  revealsSinceRequest: 0,
  flagsAddedSinceRequest: 0,
  cellsHoveredSinceRequest: 0,
  textOverride: false,
  showLossScreen: false,
  showMineMovedIndicator: false,
};

export const useDatagen = create<DatagenState>((set, get) => ({
  isActive: false,
  phase: "inactive",
  introPlayedThisActivation: false,
  ...initialRoundState,

  setActive: (active) => set({ isActive: active }),
  setPhase: (phase) => set({ phase }),
  setIntroPlayedThisActivation: (played) => set({ introPlayedThisActivation: played }),
  setCurrentAbility: (ability) => set({ currentAbility: ability }),
  setTimeHasComeActive: (active) => set({ timeHasComeActive: active }),
  setTechGlowTiles: (tiles) => set({ techGlowTiles: tiles }),
  removeTechGlowTile: (id) => set((state) => ({ techGlowTiles: state.techGlowTiles.filter(t => t !== id) })),
  incrementShockCount: () => {
    const next = get().shockCount + 1;
    set({ shockCount: next });
    return next;
  },
  resetShockCount: () => set({ shockCount: 0 }),
  setFlaggingDisabledUntil: (until) => set({ flaggingDisabledUntil: until }),
  setFlashingBoard: (flashing) => set({ flashingBoard: flashing }),
  addPopup: (popup) => set((state) => ({ popups: [...state.popups, popup] })),
  removePopup: (id) => set((state) => ({ popups: state.popups.filter(p => p.id !== id) })),
  clearPopups: () => set({ popups: [] }),
  setPopupsLockedUntil: (until) => set({ popupsLockedUntil: until }),
  setDisabledControls: (disabled) => set({ disabledControls: disabled }),
  setGlobalDisableUntil: (until) => set({ globalDisableUntil: until }),
  incrementOverheatCount: () => {
    const next = get().overheatCount + 1;
    set({ overheatCount: next });
    return next;
  },
  resetOverheatCount: () => set({ overheatCount: 0 }),
  setOverheatRequest: (request) => set({
    overheatRequest: request,
    flagsRemovedSinceRequest: 0,
    revealsSinceRequest: 0,
    flagsAddedSinceRequest: 0,
    cellsHoveredSinceRequest: 0,
  }),
  setOverheatGlitchLevel: (level) => set({ overheatGlitchLevel: level }),
  setInputDelayMs: (ms) => set({ inputDelayMs: ms }),
  notifyFlagChange: (added) => set((state) => ({
    flagsRemovedSinceRequest: added ? state.flagsRemovedSinceRequest : state.flagsRemovedSinceRequest + 1,
    flagsAddedSinceRequest: added ? state.flagsAddedSinceRequest + 1 : state.flagsAddedSinceRequest,
  })),
  notifyReveal: () => set((state) => ({ revealsSinceRequest: state.revealsSinceRequest + 1 })),
  notifyCellHover: () => set((state) => ({ cellsHoveredSinceRequest: state.cellsHoveredSinceRequest + 1 })),
  setTextOverride: (override) => set({ textOverride: override }),
  setShowLossScreen: (show) => set({ showLossScreen: show }),
  setShowMineMovedIndicator: (show) => set({ showMineMovedIndicator: show }),

  reset: () => set({
    isActive: false,
    phase: "inactive",
    introPlayedThisActivation: false,
    ...initialRoundState,
  }),

  // Called on a fresh game start/reset while Datagen stays active — clears
  // per-round ability effects but keeps phase/isActive/introPlayedThisActivation
  // (the intro cutscene + briefing should only ever play once per activation,
  // not once per round).
  resetForNewRound: () => set({ ...initialRoundState }),
}));
