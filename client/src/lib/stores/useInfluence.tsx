import { create } from "zustand";

export type InfluencePhase = "inactive" | "cutscene" | "briefing" | "active";
export type InfluenceAbility = "modification" | "haze" | "stalking" | "disconnect" | "control" | "vessel";

export interface FakeTile {
  id: string;
  row: number;
  col: number;
  // Unrevealed fake tile shapes (look like normal unrevealed cells + static)
  cells: { dr: number; dc: number }[];
  // Revealed-looking number cells surrounding the fake shapes
  numberCells: { dr: number; dc: number; num: number }[];
  fakeNumbers: Record<string, number>; // legacy unused
}

export interface DisconnectPopup {
  id: number;
  x: number;
  y: number;
  imageIndex: number; // 0-3
  canClose: boolean;
}

export interface StationaryPopup {
  id: number;
  imageIndex: number;
}

interface InfluenceState {
  isActive: boolean;
  phase: InfluencePhase;
  introPlayedThisActivation: boolean;

  // Eclipse bar 0–100
  eclipseBar: number;
  isEclipse: boolean;
  eclipseCountdown: number;

  // Current rotating ability
  currentAbility: InfluenceAbility | null;

  // MODIFICATION
  modificationActive: boolean;
  blurredTiles: string[];   // cell ids to blur numbers
  darkenedTiles: string[];  // cell ids with #222 text

  // HAZE
  hazeActive: boolean;

  // CONTROL (flashlight)
  controlActive: boolean;
  controlMousePos: { x: number; y: number };

  // VESSEL (static ghost cursor)
  vesselActive: boolean;

  // STALKING (fake tiles overlay)
  fakeTiles: FakeTile[];

  // DISCONNECT
  disconnectActive: boolean;
  disconnectPopups: DisconnectPopup[];
  disconnectUntil: number | null;

  // STATIONARY passive popups
  stationaryPopups: StationaryPopup[];

  // countermeasure: per-tile flag-toggle count (limits spam-flagging from resetting inactivity)
  tileFlagCounts: Record<string, number>;

  // Actions
  setActive: (active: boolean) => void;
  setPhase: (phase: InfluencePhase) => void;
  setIntroPlayedThisActivation: (played: boolean) => void;
  addEclipseBar: (amount: number) => void;
  setIsEclipse: (eclipse: boolean) => void;
  setEclipseCountdown: (n: number) => void;
  setCurrentAbility: (ability: InfluenceAbility | null) => void;
  setModificationActive: (active: boolean) => void;
  setBlurredTiles: (tiles: string[]) => void;
  setDarkenedTiles: (tiles: string[]) => void;
  setHazeActive: (active: boolean) => void;
  setControlActive: (active: boolean) => void;
  setControlMousePos: (pos: { x: number; y: number }) => void;
  setVesselActive: (active: boolean) => void;
  setFakeTiles: (tiles: FakeTile[]) => void;
  removeFakeTile: (id: string) => void;
  setDisconnectActive: (active: boolean) => void;
  addDisconnectPopup: (popup: DisconnectPopup) => void;
  removeDisconnectPopup: (id: number) => void;
  clearDisconnectPopups: () => void;
  setDisconnectUntil: (until: number | null) => void;
  addStationaryPopup: (imageIndex: number) => void;
  removeStationaryPopup: (id: number) => void;
  recordTileFlagToggle: (cellId: string) => number; // returns new count
  resetForNewRound: () => void;
  reset: () => void;
}

const initialRoundState = {
  eclipseBar: 0,
  isEclipse: false,
  eclipseCountdown: 30,
  currentAbility: null as InfluenceAbility | null,
  modificationActive: false,
  blurredTiles: [] as string[],
  darkenedTiles: [] as string[],
  hazeActive: false,
  controlActive: false,
  controlMousePos: { x: 0, y: 0 },
  vesselActive: false,
  fakeTiles: [] as FakeTile[],
  disconnectActive: false,
  disconnectPopups: [] as DisconnectPopup[],
  disconnectUntil: null as number | null,
  stationaryPopups: [] as StationaryPopup[],
  tileFlagCounts: {} as Record<string, number>,
};

export const useInfluence = create<InfluenceState>((set, get) => ({
  isActive: false,
  phase: "inactive",
  introPlayedThisActivation: false,
  ...initialRoundState,

  setActive: (active) => set({ isActive: active }),
  setPhase: (phase) => set({ phase }),
  setIntroPlayedThisActivation: (played) => set({ introPlayedThisActivation: played }),

  addEclipseBar: (amount) => {
    const next = Math.min(100, get().eclipseBar + amount);
    set({ eclipseBar: next });
  },

  setIsEclipse: (eclipse) => set({ isEclipse: eclipse }),
  setEclipseCountdown: (n) => set({ eclipseCountdown: n }),
  setCurrentAbility: (ability) => set({ currentAbility: ability }),
  setModificationActive: (active) => set({ modificationActive: active }),
  setBlurredTiles: (tiles) => set({ blurredTiles: tiles }),
  setDarkenedTiles: (tiles) => set({ darkenedTiles: tiles }),
  setHazeActive: (active) => set({ hazeActive: active }),
  setControlActive: (active) => set({ controlActive: active }),
  setControlMousePos: (pos) => set({ controlMousePos: pos }),
  setVesselActive: (active) => set({ vesselActive: active }),
  setFakeTiles: (tiles) => set({ fakeTiles: tiles }),
  removeFakeTile: (id) => set((s) => ({ fakeTiles: s.fakeTiles.filter(t => t.id !== id) })),
  setDisconnectActive: (active) => set({ disconnectActive: active }),
  addDisconnectPopup: (popup) => set((s) => ({ disconnectPopups: [...s.disconnectPopups, popup] })),
  removeDisconnectPopup: (id) => set((s) => ({ disconnectPopups: s.disconnectPopups.filter(p => p.id !== id) })),
  clearDisconnectPopups: () => set({ disconnectPopups: [] }),
  setDisconnectUntil: (until) => set({ disconnectUntil: until }),

  addStationaryPopup: (imageIndex) => {
    const id = Date.now() + Math.random();
    set((s) => ({ stationaryPopups: [...s.stationaryPopups, { id, imageIndex }] }));
    // auto-close after 4s
    setTimeout(() => {
      set((s) => ({ stationaryPopups: s.stationaryPopups.filter(p => p.id !== id) }));
    }, 4000);
  },

  removeStationaryPopup: (id) => set((s) => ({ stationaryPopups: s.stationaryPopups.filter(p => p.id !== id) })),

  recordTileFlagToggle: (cellId) => {
    const counts = get().tileFlagCounts;
    const next = (counts[cellId] ?? 0) + 1;
    set({ tileFlagCounts: { ...counts, [cellId]: next } });
    return next;
  },

  resetForNewRound: () => set({ ...initialRoundState }),

  reset: () => set({
    isActive: false,
    phase: "inactive",
    introPlayedThisActivation: false,
    ...initialRoundState,
  }),
}));
