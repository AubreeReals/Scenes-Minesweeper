import { create } from "zustand";
import { persist } from "zustand/middleware";
import { generateBoard, revealCell, toggleFlag, checkWinCondition } from "../helpers/minesweeperUtils";
import { useAudio } from "./useAudio";
import { useSettings } from "./useSettings";
import { useAchievements } from "./useAchievements";
import { MODIFIERS, calculateTotalMultiplier } from "../constants/modifiers";
import { useDatagen } from "./useDatagen";

export type CellState = {
  id: string;
  hasMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
};

// Shared by initializeGame and the "ready -> playing" first click path so
// Double Mines / Half Mines never drift out of sync between the two call
// sites (and to avoid recomputing/duplicating the same tiny formula twice).
function computeAdjustedMines(baseMines: number, rows: number, cols: number, doubleMines: boolean, halfMines: boolean): number {
  if (doubleMines) return Math.min(baseMines * 2, rows * cols - 1);
  if (halfMines) return Math.ceil(baseMines / 2);
  return baseMines;
}

const JACKPOT_MAX_DIMENSION = 8;
const FIRST_SECOND_MS = 1000;

function isJackpotBoard(difficulty: Difficulty): boolean {
  return difficulty.name === "Randomizer" &&
    difficulty.rows <= JACKPOT_MAX_DIMENSION &&
    difficulty.cols <= JACKPOT_MAX_DIMENSION;
}

function isWithinFirstSecond(startTime: number | null): boolean {
  return startTime !== null && Date.now() - startTime < FIRST_SECOND_MS;
}

function getNeighborPositions(board: CellState[][], row: number, col: number) {
  const positions: { row: number; col: number }[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      if (board[row + dr]?.[col + dc]) positions.push({ row: row + dr, col: col + dc });
    }
  }
  return positions;
}

function getNineProtection(board: CellState[][], row: number, col: number): string[] {
  // The field can only occupy covered cells. If Nine is near revealed space,
  // the field simply has fewer than eight active nodes rather than leaking
  // onto already-cleared tiles.
  return getNeighborPositions(board, row, col)
    .filter(({ row: r, col: c }) => !board[r][c].isRevealed)
    .slice(0, 8)
    .map(({ row: r, col: c }) => `${r}-${c}`);
}

function getFullyCoveredBossPositions(board: CellState[][], excludedId?: string): { row: number; col: number }[] {
  const positions: { row: number; col: number }[] = [];
  board.forEach((boardRow, row) => boardRow.forEach((cell, col) => {
    if (row === 0 || col === 0 || row === board.length - 1 || col === board[0].length - 1) return;
    if (cell.isRevealed || cell.hasMine || cell.isFlagged || `${row}-${col}` === excludedId) return;
    const neighbors = getNeighborPositions(board, row, col);
    if (neighbors.length === 8 && neighbors.every(({ row: r, col: c }) => !board[r][c].isRevealed)) {
      positions.push({ row, col });
    }
  }));
  return positions;
}

function recalculateAdjacentMines(board: CellState[][]): CellState[][] {
  return board.map((row, r) => row.map((cell, c) => {
    if (cell.hasMine) return { ...cell, adjacentMines: 0 };
    const adjacentMines = getNeighborPositions(board, r, c)
      .filter(({ row: nr, col: nc }) => board[nr][nc].hasMine).length;
    return { ...cell, adjacentMines };
  }));
}

export type GameStatus = "ready" | "playing" | "won" | "lost";
export type NineBossAction = "idle" | "charging" | "dashing" | "frenzy" | "stunned" | "misplacing" | "fakeFlag" | "removingFlags";
export type TrueBossAction = "idle" | "charging" | "dashing" | "scrambling";
type NineUndoSnapshot =
  | { kind: "mine"; mineLayout: boolean[][] }
  | { kind: "fakeFlags"; addedIds: string[] }
  | { kind: "flags"; removedIds: string[] };

export type Difficulty = {
  name: string;
  rows: number;
  cols: number;
  mines: number;
};

interface MinesweeperState {
  board: CellState[][];
  gameStatus: GameStatus;
  startTime: number | null;
  endTime: number | null;
  flagsPlaced: number;
  totalMines: number;
  difficulty: Difficulty;
  difficulties: Difficulty[];
  isFlagMode: boolean;
  livesLeft: number;
  hitMinePositions: string[];
  timeRemaining: number | null;
  originalTimeLimit: number | null;
  timerInterval: any;
  wrongNumbersInterval: any;
  gamblersFuryInterval: any;
  originalNumbers: Map<string, number>;
  visibleArea: { centerRow: number; centerCol: number } | null;
  intermediateExpertTime: number;
  consecutiveLosses: number;
  clickedTiles: Set<string>;
  godModeUsed: boolean;
  godModeEnabledThisGame: boolean;
  critHitPosition: { row: number; col: number } | null;
  gamblersFuryState: 'idle' | 'flipping' | 'heads' | 'tails' | 'rolling';
  gamblersFuryTailsEvent: 'rehide' | 'mass_rehide' | 'flags' | null;
  gamblersFuryTimer: number;
  bossFightActive: boolean;
  bossMenuShown: boolean;
  bossPosition: { row: number; col: number } | null;
  protectiveMines: string[];
  fakeFlagPositions: string[];
  bossAbilityInterval: any;
  bossFlashingCells: { current: { row: number; col: number } | null; target: { row: number; col: number } | null };
  bossFlashInterval: any;
  bossAbilityCount: number;
  bossAction: NineBossAction;
  bossActionUntil: number | null;
  bossStunnedUntil: number | null;
  bossUndoSnapshot: NineUndoSnapshot | null;
  bossEscapeInterval: any;
  influenceTimer: number;
  influenceMenuShown: boolean;
  influenceCorrectFlags: number;
  influenceTimerInterval: any;
  influenceActive: boolean;
  resultScreenHidden: boolean;
  lockedModifiers: string[];
  deedeeActivationCount: number;
  endlessRoundsCompleted: number;
  trueBossActive: boolean;
  trueBossTimer: number;
  trueBossPosition: { x: number; y: number };
  trueBossTarget: { x: number; y: number };
  trueBossCell: { row: number; col: number } | null;
  trueBossTargetCell: { row: number; col: number } | null;
  trueBossAction: TrueBossAction;
  trueBossActionUntil: number | null;
  trueBossAbilityCount: number;
  trueBossNumberSnapshot: Record<string, number> | null;
  trueBossEffectTimeout: any;
  trueBossTimerInterval: any;
  trueBossMoveInterval: any;
  trueBossDashInterval: any;
  trueBossMenuShown: boolean;
  trueBossCountdown: number;
  reisenNumberSnapshot: Record<string, number> | null;
  reisenScrambleTimeout: any;

  hideResultScreen: () => void;
  initializeGame: (difficultyName?: string) => void;
  handleCellClick: (row: number, col: number) => void;
  handleCellRightClick: (row: number, col: number) => void;
  resetGame: () => void;
  setDifficulty: (difficultyName: string) => void;
  toggleFlagMode: () => void;
  addCustomDifficulty: (customDifficulty: Difficulty) => void;
  startTimer: () => void;
  stopTimer: () => void;
  addBonusTime: () => void;
  startWrongNumbersTimer: () => void;
  stopWrongNumbersTimer: () => void;
  clearVisibleArea: () => void;
  updateVisibleArea: (centerRow: number, centerCol: number) => void;
  checkUberchargeAchievement: (boardToCheck: CellState[][]) => void;
  trackIntermediateExpertTime: () => void;
  addLockedModifier: (modifier: string) => void;
  clearLockedModifiers: () => void;
  incrementDeedeeActivations: () => void;
  resetDeedeeActivations: () => void;
  incrementEndlessRounds: () => void;
  resetEndlessRounds: () => void;
  loseLife: () => void;
  startBossFight: (row: number, col: number) => void;
  closeBossMenu: () => void;
  performBossAbility: () => void;
  triggerNineEscape: () => void;
  moveBoss: (newRow: number, newCol: number) => void;
  stopBossFight: () => void;
  startInfluenceTimer: () => void;
  stopInfluenceTimer: () => void;
  closeInfluenceMenu: () => void;
  addInfluenceTime: (seconds: number) => void;
  resetInfluenceState: () => void;
  startTrueBoss: () => void;
  stopTrueBoss: () => void;
  resetTrueBossTimer: () => void;
  performTrueBossDash: () => void;
  showTrueBossMenu: () => void;
  closeTrueBossMenu: () => void;
  scrambleNumbersForReisen: () => void;
  startGamblersFury: () => void;
  stopGamblersFury: () => void;
  checkWinAchievements: (boardAtWin: CellState[][], clickCount: number) => void;
}

const generateRandomizerDifficulty = (): Difficulty => {
  const rows = Math.floor(Math.random() * 30) + 1;
  const cols = Math.floor(Math.random() * 30) + 1;
  const maxMines = Math.ceil((rows * cols) / 2);
  const mines = Math.floor(Math.random() * maxMines) + 1;
  return { name: "Randomizer", rows, cols, mines };
};

const difficultyLevels: Difficulty[] = [
  { name: "Beginner", rows: 9, cols: 9, mines: 10 },
  { name: "Intermediate", rows: 16, cols: 16, mines: 40 },
  { name: "Expert", rows: 16, cols: 30, mines: 99 },
  { name: "Endless", rows: 16, cols: 16, mines: 40 },
  generateRandomizerDifficulty(),
];

const getTimeLimit = (difficultyName: string): number => {
  switch (difficultyName.toLowerCase()) {
    case "beginner": return 45;
    case "intermediate": return 150;
    case "expert": return 300;
    case "randomizer": return Math.floor(Math.random() * (600 - 90 + 1)) + 90;
    case "custom": return 105;
    case "endless": return 0;
    default: return 105;
  }
};

const INTERMEDIATE_PLUS_DIFFICULTIES = new Set(["Intermediate", "Expert"]);
const ENDLESS_ROUNDS_FOR_MINESWEEPER = 75;
const SWEEPEST_THRESHOLDS = [
  { achievementId: "sweepest_1", flags: 125 },
  { achievementId: "sweepest_2", flags: 250 },
  { achievementId: "sweepest_3", flags: 500 },
  { achievementId: "sweepest_4", flags: 1000 },
] as const;

// How much time the player gets back when they lose a life to the timer
// (Triple Chance + Time Limit interaction).
const getTimeLimitRefill = (difficulty: Difficulty, originalTimeLimit: number | null): number => {
  switch (difficulty.name.toLowerCase()) {
    case "beginner":     return 15;
    case "intermediate": return 50;
    case "expert":       return 100;
    case "endless":      return 50;
    case "randomizer":
      // 1/3 of whatever time was randomly assigned at the start
      return originalTimeLimit !== null ? Math.floor(originalTimeLimit / 3) : 30;
    case "custom":
      // Formula: (rows × cols) / 3
      return Math.floor((difficulty.rows * difficulty.cols) / 3);
    default:
      return Math.floor((difficulty.rows * difficulty.cols) / 3);
  }
};

export const useMinesweeper = create<MinesweeperState>()(
  persist(
    (set, get) => ({
      board: [],
      gameStatus: "ready",
      startTime: null,
      endTime: null,
      flagsPlaced: 0,
      totalMines: 0,
      difficulty: difficultyLevels[0],
      difficulties: difficultyLevels,
      isFlagMode: false,
      livesLeft: 3,
      hitMinePositions: [],
      timeRemaining: null,
      originalTimeLimit: null,
      timerInterval: null,
      wrongNumbersInterval: null,
      gamblersFuryInterval: null,
      gamblersFuryState: 'idle',
      gamblersFuryTailsEvent: null,
      gamblersFuryTimer: 0,
      originalNumbers: new Map(),
      visibleArea: null,
      intermediateExpertTime: 0,
      consecutiveLosses: 0,
      clickedTiles: new Set(),
      godModeUsed: false,
      godModeEnabledThisGame: false,
      critHitPosition: null,
      bossFightActive: false,
      bossMenuShown: false,
      bossPosition: null,
      protectiveMines: [],
      fakeFlagPositions: [],
      bossAbilityInterval: null,
      bossAbilityCount: 0,
      bossFlashingCells: { current: null, target: null },
      bossFlashInterval: null,
      bossAction: "idle",
      bossActionUntil: null,
      bossStunnedUntil: null,
      bossUndoSnapshot: null,
      bossEscapeInterval: null,
      influenceTimer: 30,
      influenceMenuShown: false,
      influenceCorrectFlags: 0,
      influenceTimerInterval: null,
      influenceActive: false,
      resultScreenHidden: false,
      lockedModifiers: [],
      deedeeActivationCount: 0,
      endlessRoundsCompleted: 0,
      trueBossActive: false,
      trueBossTimer: 10,
      trueBossPosition: { x: 200, y: 200 },
      trueBossTarget: { x: 200, y: 200 },
      trueBossCell: null,
      trueBossTargetCell: null,
      trueBossAction: "idle",
      trueBossActionUntil: null,
      trueBossAbilityCount: 0,
      trueBossNumberSnapshot: null,
      trueBossEffectTimeout: null,
      trueBossTimerInterval: null,
      trueBossMoveInterval: null,
      trueBossDashInterval: null,
      trueBossMenuShown: false,
      trueBossCountdown: 10,
      reisenNumberSnapshot: null,
      reisenScrambleTimeout: null,

      hideResultScreen: () => set({ resultScreenHidden: true }),
      addLockedModifier: (modifier) => set((state) => ({ lockedModifiers: [...state.lockedModifiers, modifier] })),
      clearLockedModifiers: () => set({ lockedModifiers: [] }),
      incrementDeedeeActivations: () => set((state) => ({ deedeeActivationCount: state.deedeeActivationCount + 1 })),
      resetDeedeeActivations: () => set({ deedeeActivationCount: 0 }),
      incrementEndlessRounds: () => {
        const newCount = get().endlessRoundsCompleted + 1;
        set({ endlessRoundsCompleted: newCount });
        if (newCount >= ENDLESS_ROUNDS_FOR_MINESWEEPER) useAchievements.getState().unlockAchievement("the_minesweeper");
      },
      resetEndlessRounds: () => set({ endlessRoundsCompleted: 0 }),
      loseLife: () => {
        const { livesLeft, difficulty, consecutiveLosses, board } = get();
        const { tripleChance, halfMines, autoRestart } = useSettings.getState();
        useAudio.getState().playHit();
        if (tripleChance && livesLeft > 1) {
          set({ livesLeft: livesLeft - 1 });
          return;
        }
        if (difficulty.name === "Beginner" && halfMines && tripleChance) {
          useAchievements.getState().unlockAchievement("you_actually_suck");
        }
        // A final hit ends the encounter and reveals every real mine so the
        // result is inspectable. Previously only the mine that was clicked
        // was revealed, leaving the rest of the board looking unfinished.
        const defeatedBoard = board.map(row => row.map(cell => (
          cell.hasMine ? { ...cell, isRevealed: true } : cell
        )));
        set({ board: defeatedBoard, gameStatus: "lost", endTime: Date.now(), livesLeft: 0 });
        get().stopTimer(); get().stopWrongNumbersTimer(); get().stopTrueBoss(); get().stopGamblersFury(); get().stopBossFight();
        if (difficulty.name !== "Custom" && difficulty.name !== "Randomizer") {
          set({ consecutiveLosses: consecutiveLosses + 1 });
        }
        if (autoRestart) setTimeout(() => get().resetGame(), 1500);
      },
      initializeGame: (difficultyName) => {
        const { difficulty, difficulties } = get();
        let newDifficulty = difficulty;
        const { safeFirstClick, showAllMines, doubleMines, halfMines, tripleChance, timeLimitEnabled, theInfluence } = useSettings.getState();
        if (difficultyName) {
          if (difficultyName === "Randomizer") {
            newDifficulty = generateRandomizerDifficulty();
            set({ difficulties: difficulties.map(d => d.name === "Randomizer" ? newDifficulty : d) });
          } else {
            const selected = difficulties.find(d => d.name === difficultyName);
            if (selected) newDifficulty = selected;
          }
        }
        const { rows, cols, mines } = newDifficulty;
        const adjustedMines = computeAdjustedMines(mines, rows, cols, doubleMines, halfMines);
        const newBoard = generateBoard(rows, cols, adjustedMines, undefined, undefined, safeFirstClick, showAllMines);
        const timeLimit = timeLimitEnabled ? getTimeLimit(newDifficulty.name) : null;
        const currentState = get();
        if (currentState.timerInterval) clearInterval(currentState.timerInterval);
        if (currentState.wrongNumbersInterval) clearTimeout(currentState.wrongNumbersInterval);
        if (currentState.gamblersFuryInterval) clearInterval(currentState.gamblersFuryInterval);
        if (currentState.bossFightActive) get().stopBossFight();
        if (currentState.trueBossActive) get().stopTrueBoss();
        if (currentState.influenceTimerInterval) clearInterval(currentState.influenceTimerInterval);
        const isEndlessReset = difficultyName === "Endless" && currentState.difficulty.name === "Endless" && (currentState.gameStatus === "playing" || currentState.gameStatus === "won");
        if (difficultyName !== "Endless" && currentState.difficulty.name === "Endless") set({ endlessRoundsCompleted: 0 });
        if (isJackpotBoard(newDifficulty)) useAchievements.getState().unlockAchievement("jackpot");
        set({
          board: newBoard, gameStatus: isEndlessReset ? "playing" : "ready", startTime: isEndlessReset ? currentState.startTime : null, endTime: null,
          flagsPlaced: isEndlessReset ? currentState.flagsPlaced : (showAllMines ? adjustedMines : 0),
          totalMines: adjustedMines, difficulty: newDifficulty, isFlagMode: false, livesLeft: tripleChance ? 3 : 1, hitMinePositions: [],
          timeRemaining: timeLimit, originalTimeLimit: timeLimit, timerInterval: null, wrongNumbersInterval: null, originalNumbers: new Map(),
          visibleArea: null, clickedTiles: new Set(), godModeUsed: false, godModeEnabledThisGame: useSettings.getState().godMode, critHitPosition: null,
          influenceTimer: 30, influenceMenuShown: false, influenceCorrectFlags: 0, influenceTimerInterval: null, influenceActive: false,
          resultScreenHidden: false, lockedModifiers: [], deedeeActivationCount: 0,
          bossAction: "idle", bossActionUntil: null,
          bossStunnedUntil: null, bossUndoSnapshot: null, bossEscapeInterval: null,
          bossFlashingCells: { current: null, target: null }, bossFlashInterval: null,
          bossPosition: null, protectiveMines: [], fakeFlagPositions: [],
           bossFightActive: false, bossAbilityInterval: null, bossAbilityCount: 0,
           trueBossActive: false, trueBossTimer: 10, trueBossCell: null, trueBossTargetCell: null,
           trueBossAction: "idle", trueBossActionUntil: null, trueBossAbilityCount: 0,
           trueBossNumberSnapshot: null, trueBossEffectTimeout: null,
           trueBossTimerInterval: null, trueBossMoveInterval: null, trueBossDashInterval: null,
           trueBossMenuShown: false, trueBossCountdown: 10
           , reisenNumberSnapshot: null, reisenScrambleTimeout: null
        });
      },
      handleCellClick: (row, col) => {
        const { board, gameStatus, difficulty, startTime, clickedTiles, hitMinePositions, protectiveMines, bossPosition } = get();
        if (gameStatus === "won" || gameStatus === "lost" || board[row][col].isFlagged || board[row][col].isRevealed) return;
        // Guarded here (not just in the Cell UI layer) so every input path —
        // mouse, touch, long-press-flag — respects a "spent" Triple Chance
        // mine, since touch gestures call this action directly.
        if (hitMinePositions.includes(`${row}-${col}`)) return;
        if (protectiveMines.includes(`${row}-${col}`)) {
          get().loseLife();
          return;
        }
        if (bossPosition && bossPosition.row === row && bossPosition.col === col) {
          get().triggerNineEscape();
          return;
        }
        const clickId = `${row}-${col}`;
        const newClickedTiles = new Set(clickedTiles);
        newClickedTiles.add(clickId);
        set({ clickedTiles: newClickedTiles });
        if (useSettings.getState().datagen) {
          useDatagen.getState().notifyReveal();
        }
        if (gameStatus === "ready") {
          const { finalFight, theInfluence, trueFinalFight, safeFirstClick, showAllMines, doubleMines, halfMines, tripleChance, gamblersFury } = useSettings.getState();
          const { rows, cols, mines } = difficulty;
          set({ gameStatus: "playing", startTime: Date.now() });
          if (trueFinalFight) get().showTrueBossMenu();
          get().startTimer(); get().startWrongNumbersTimer();
          // Influence timer handled by new Influence.tsx controller (not old startInfluenceTimer)
          if (gamblersFury) get().startGamblersFury();
          const adjustedMines = computeAdjustedMines(mines, rows, cols, doubleMines, halfMines);
          const safeBoard = safeFirstClick ? generateBoard(rows, cols, adjustedMines, row, col, true, showAllMines) : generateBoard(rows, cols, adjustedMines, undefined, undefined, false, showAllMines);
          // Check the freshly generated board, not the pre-click placeholder
          // board. This keeps unsafe-first-click behavior correct.
          const firstClickHitMine = !safeFirstClick && safeBoard[row][col].hasMine;
          if (firstClickHitMine) {
            useAudio.getState().playHit(); useAchievements.getState().unlockAchievement("unlucky");
            useAchievements.getState().unlockAchievement("think_fast_chucklenuts");
            if (difficulty.name === "Beginner" && halfMines && tripleChance) {
              useAchievements.getState().unlockAchievement("you_actually_suck");
            }
            set({ board: safeBoard.map((r, ri) => r.map((c, ci) => c.hasMine || (ri === row && ci === col) ? { ...c, isRevealed: true } : c)), gameStatus: "lost", endTime: Date.now(), livesLeft: 0 });
            get().stopTimer(); get().stopWrongNumbersTimer(); get().stopTrueBoss(); get().stopGamblersFury(); get().stopBossFight();
            return;
          }
          const { newBoard } = revealCell(safeBoard, row, col);
          set({ board: newBoard });
          if (checkWinCondition(newBoard)) {
            const defeatedTrueBoss = get().trueBossActive;
            set({ gameStatus: "won", endTime: Date.now() });
            get().stopTimer(); get().stopWrongNumbersTimer(); get().stopTrueBoss(); get().stopGamblersFury(); get().stopBossFight();
            const count = newClickedTiles.size;
            if (defeatedTrueBoss) useAchievements.getState().unlockAchievement("true_final_boss");
            get().checkWinAchievements(newBoard, count);
          }
          // Nine starts after the opening tile is safely revealed. The first
          // click is gameplay, never a sacrificed boss-start click.
          if (finalFight && get().gameStatus === "playing") {
            get().startBossFight(row, col);
            return;
          }
          return;
        }
        const { tripleChance } = useSettings.getState();
        const keepHidden = tripleChance && get().livesLeft > 1;
        const { newBoard, mineHit } = revealCell(board, row, col, keepHidden);
        if (mineHit) {
          if (isWithinFirstSecond(startTime)) {
            useAchievements.getState().unlockAchievement("think_fast_chucklenuts");
          }
          // Triple Chance: the mine stays hidden but must become permanently
          // "spent" so the player can't be baited into re-clicking (or
          // flagging) it again for free — mirrors how a revealed mine
          // behaves everywhere else.
          if (keepHidden) set({ hitMinePositions: [...get().hitMinePositions, `${row}-${col}`] });
          get().loseLife();
            if (get().gameStatus === "playing") {
              const currentBoss = get().bossPosition;
              set({
                board: newBoard,
                protectiveMines: currentBoss
                  ? getNineProtection(newBoard, currentBoss.row, currentBoss.col)
                  : get().protectiveMines,
              });
            }
          return;
        }
        const currentBoss = get().bossPosition;
        set({
          board: newBoard,
          protectiveMines: currentBoss
            ? getNineProtection(newBoard, currentBoss.row, currentBoss.col)
            : get().protectiveMines,
        });
        if (checkWinCondition(newBoard)) {
          const defeatedTrueBoss = get().trueBossActive;
          set({ gameStatus: "won", endTime: Date.now() });
          get().stopTimer(); get().stopWrongNumbersTimer(); get().stopTrueBoss(); get().stopGamblersFury(); get().stopBossFight();
          const count = newClickedTiles.size;
          if (defeatedTrueBoss) useAchievements.getState().unlockAchievement("true_final_boss");
          get().checkWinAchievements(newBoard, count);
        }
      },
      checkWinAchievements: (board, count) => {
        const { difficulty } = get();
        const settings = useSettings.getState();
        const { unlockAchievement } = useAchievements.getState();
        const isIntermediatePlus = INTERMEDIATE_PLUS_DIFFICULTIES.has(difficulty.name);

        // Evaluate the straightforward win achievements together against the
        // final settings for this completed board.
        if (isIntermediatePlus && settings.maybeYouRememberItWrong) {
          unlockAchievement("replacement");
        }
        if (isIntermediatePlus) {
          unlockAchievement("right_behind_you");
        }
        if (difficulty.name === "Expert" && (settings.artStyle === "weathergirl" || settings.artStyle === "weathergirl-inverted")) {
          unlockAchievement("cloudy_day");
        }
        if (settings.artStyle === "classic" || settings.artStyle === "classic-inverted") {
          unlockAchievement("soretro");
        }
        if (settings.finalFight) {
          unlockAchievement("minesweeper_final_boss");
        }
        if (difficulty.name === "Beginner" && settings.halfMines && settings.tripleChance) {
          unlockAchievement("weenie_hut_jr");
        }
        get().checkUberchargeAchievement(board);

        // Datagen's passive restrictions and the shared achievement gate still
        // enforce a clean run; reaching a win with fdatagen.dll active is
        // enough to earn its reward at any difficulty.
        if (settings.datagen) unlockAchievement("skatethatgrease");
        if (settings.theInfluence) unlockAchievement("to_recall_a_hollow_heart");
        if (isIntermediatePlus && settings.timingModifier) {
          unlockAchievement("get_out_of_my_head");
        }
        if (settings.timeLimitEnabled && get().timeRemaining === 1) {
          unlockAchievement("it_be_the_night_guard");
        }
        if (
          settings.howUnfortunate &&
          get().deedeeActivationCount >= 2 &&
          (isIntermediatePlus || difficulty.name === "Endless")
        ) {
          unlockAchievement("how_fortunate");
        }
        if (difficulty.name === "Endless") { get().incrementEndlessRounds(); get().initializeGame("Endless"); useAudio.getState().playSuccess(); }
        else useAudio.getState().playSuccess();
      },
      handleCellRightClick: (row, col) => {
        const { board, gameStatus, difficulty, hitMinePositions, protectiveMines, bossPosition, fakeFlagPositions } = get();
        if (gameStatus === "won" || gameStatus === "lost" || board[row][col].isRevealed) return;
        if (hitMinePositions.includes(`${row}-${col}`)) return;
        if (protectiveMines.includes(`${row}-${col}`) || (bossPosition && bossPosition.row === row && bossPosition.col === col)) return;
        if (fakeFlagPositions.includes(`${row}-${col}`)) {
          set({ fakeFlagPositions: fakeFlagPositions.filter(id => id !== `${row}-${col}`) });
        }
        // Datagen: block flagging centrally so every input path (right-click,
        // flag-mode tap, mobile long-press) respects Technology Control's
        // shock cooldown and Global Network Manipulation's full lockout.
        if (useSettings.getState().datagen) {
          const dg = useDatagen.getState();
          const shocked = (dg.flaggingDisabledUntil ?? 0) > Date.now();
          if (shocked || dg.disabledControls) return;
        }
        const wasFlagged = board[row][col].isFlagged;
        const { newBoard } = toggleFlag(board, row, col);
        if (useSettings.getState().datagen) {
          useDatagen.getState().notifyFlagChange(!wasFlagged);
        }
        const nextFlagsPlaced = get().flagsPlaced + (newBoard[row][col].isFlagged ? 1 : -1);
        set({ board: newBoard, flagsPlaced: nextFlagsPlaced });
        if (difficulty.name === "Endless" && newBoard[row][col].isFlagged) {
          SWEEPEST_THRESHOLDS.forEach(({ achievementId, flags }) => {
            if (nextFlagsPlaced >= flags) useAchievements.getState().unlockAchievement(achievementId);
          });
        }
        if (checkWinCondition(newBoard)) {
          set({ gameStatus: "won", endTime: Date.now() });
          get().stopTimer(); get().stopWrongNumbersTimer(); get().stopTrueBoss(); get().stopGamblersFury();
          get().checkWinAchievements(newBoard, get().clickedTiles.size);
        }
      },
      resetGame: () => {
        // For Randomizer: generate a brand-new random board instead of reusing
        // the same dimensions from the previous run.
        if (get().difficulty.name === "Randomizer") {
          get().initializeGame("Randomizer");
        } else {
          get().initializeGame();
        }
      },
      setDifficulty: (name) => get().initializeGame(name),
      toggleFlagMode: () => set({ isFlagMode: !get().isFlagMode }),
      addCustomDifficulty: (custom) => {
        // Replace any existing "Custom" entry so the dropdown never accumulates duplicates.
        const filtered = get().difficulties.filter(d => d.name !== "Custom");
        set({ difficulties: [...filtered, custom] });
      },
      startTimer: () => {
        if (get().timerInterval) clearInterval(get().timerInterval);
        const int = setInterval(() => {
          const { timeRemaining, gameStatus, difficulty, originalTimeLimit } = get();
          if (gameStatus !== "playing") { clearInterval(int); return; }
          if (timeRemaining !== null) {
            if (timeRemaining <= 0) {
              const { tripleChance } = useSettings.getState();
              const { livesLeft } = get();
              if (tripleChance && livesLeft > 1) {
                // Lose a life but keep the timer running with a refill.
                useAchievements.getState().unlockAchievement("overtime");
                get().loseLife();
                const refill = getTimeLimitRefill(difficulty, originalTimeLimit);
                set({ timeRemaining: refill });
              } else {
                clearInterval(int);
                get().loseLife();
              }
              return;
            }
            set({ timeRemaining: timeRemaining - 1 });
          }
        }, 1000);
        set({ timerInterval: int });
      },
      stopTimer: () => { if (get().timerInterval) { clearInterval(get().timerInterval); set({ timerInterval: null }); } },
      addBonusTime: () => {
        const { timeRemaining, originalTimeLimit } = get();
        if (timeRemaining !== null && originalTimeLimit !== null) set({ timeRemaining: timeRemaining + Math.floor(originalTimeLimit * 0.25) });
      },
      startWrongNumbersTimer: () => {
        if (!useSettings.getState().maybeYouRememberItWrong) return;
        if (get().wrongNumbersInterval) clearTimeout(get().wrongNumbersInterval);
        const run = () => {
          if (get().gameStatus !== "playing") return;
          const board = get().board;
          const original = get().originalNumbers;
          // Only ever target revealed, non-mine cells whose TRUE number is
          // nonzero. We consult `originalNumbers` (not the live board) so a
          // previously-faked cell can't be mistaken for a real empty tile,
          // and real empty (0) tiles are never touched — fixes the bug
          // where MYRIW could plaster fake numbers onto blank cells.
          const candidates: {row: number, col: number}[] = [];
          for (let ri = 0; ri < board.length; ri++) {
            const r = board[ri];
            for (let ci = 0; ci < r.length; ci++) {
              const c = r[ci];
              if (!c.isRevealed || c.hasMine) continue;
              const key = `${ri}-${ci}`;
              const trueValue = original.has(key) ? (original.get(key) as number) : c.adjacentMines;
              if (trueValue > 0) candidates.push({ row: ri, col: ci });
            }
          }
          if (candidates.length > 0) {
            const cnt = Math.min(candidates.length, Math.floor(Math.random() * 3) + 1);
            const newOriginal = new Map(original);
            const clonedRows = new Set<number>();
            const nb = board.slice();
            for (let i = 0; i < cnt; i++) {
              const idx = Math.floor(Math.random() * candidates.length);
              const cell = candidates.splice(idx, 1)[0];
              const key = `${cell.row}-${cell.col}`;
              if (!newOriginal.has(key)) newOriginal.set(key, board[cell.row][cell.col].adjacentMines);
              if (!clonedRows.has(cell.row)) { nb[cell.row] = nb[cell.row].slice(); clonedRows.add(cell.row); }
              nb[cell.row][cell.col] = { ...nb[cell.row][cell.col], adjacentMines: Math.floor(Math.random() * 9) };
            }
            set({ board: nb, originalNumbers: newOriginal });
          }
          set({ wrongNumbersInterval: setTimeout(run, Math.floor(Math.random() * 5000) + 3000) });
        };
        set({ wrongNumbersInterval: setTimeout(run, Math.floor(Math.random() * 5000) + 3000) });
      },
      stopWrongNumbersTimer: () => { if (get().wrongNumbersInterval) { clearTimeout(get().wrongNumbersInterval); set({ wrongNumbersInterval: null }); } },
      clearVisibleArea: () => set({ visibleArea: null }),
      updateVisibleArea: (centerRow, centerCol) => set({ visibleArea: { centerRow, centerCol } }),
      checkUberchargeAchievement: (board) => {
        const { difficulty, clickedTiles, godModeEnabledThisGame } = get();
        const { godMode } = useSettings.getState();
        if (difficulty.name !== "Expert" || (!godMode && !godModeEnabledThisGame)) return;
        const totalSafeTiles = board.flat().filter((cell) => !cell.hasMine).length;
        if (clickedTiles.size >= totalSafeTiles) {
          useAchievements.getState().unlockAchievement("ubercharge");
        }
      },
      trackIntermediateExpertTime: () => {
        const { difficulty, gameStatus } = get();
        if (gameStatus === "playing" && (difficulty.name === "Intermediate" || difficulty.name === "Expert")) set({ intermediateExpertTime: get().intermediateExpertTime + 1 });
      },
      startBossFight: (row, col) => {
        const current = get();
        if (current.bossAbilityInterval) clearInterval(current.bossAbilityInterval);
        if (current.bossFlashInterval) clearTimeout(current.bossFlashInterval);
        if (current.bossEscapeInterval) clearTimeout(current.bossEscapeInterval);

        const excludedId = `${row}-${col}`;
        const safeHidden: { row: number; col: number }[] = [];
        const safeInterior: { row: number; col: number }[] = [];
        current.board.forEach((boardRow, r) => boardRow.forEach((cell, c) => {
          if (cell.isRevealed || cell.hasMine || cell.isFlagged || `${r}-${c}` === excludedId) return;
          const candidate = { row: r, col: c };
          safeHidden.push(candidate);
          if (r > 0 && r < current.board.length - 1 && c > 0 && c < current.board[0].length - 1) {
            safeInterior.push(candidate);
          }
        }));

        // Prefer an interior tile so Nine can have the full eight-mine field.
        const candidates = safeInterior.length > 0 ? safeInterior : safeHidden;
        if (candidates.length === 0) return;
        const position = candidates[Math.floor(Math.random() * candidates.length)];
        const protectiveMines = getNineProtection(current.board, position.row, position.col);
        const interval = setInterval(() => get().performBossAbility(), 12000);

        set({
          bossFightActive: true,
          bossPosition: position,
          protectiveMines,
          bossMenuShown: true,
          bossAbilityInterval: interval,
          bossAbilityCount: 0,
          bossAction: "idle",
          bossActionUntil: null,
          bossStunnedUntil: null,
          bossUndoSnapshot: null,
          bossEscapeInterval: null,
          bossFlashingCells: { current: null, target: null },
          bossFlashInterval: null,
          fakeFlagPositions: [],
        });
      },
      closeBossMenu: () => set({ bossMenuShown: false }),
      performBossAbility: () => {
        const state = get();
        const { bossFightActive, gameStatus, bossPosition, board, bossAbilityCount, bossMenuShown } = state;
        if (
          !bossFightActive ||
          bossMenuShown ||
          gameStatus !== "playing" ||
          !bossPosition ||
          (state.bossStunnedUntil !== null && state.bossStunnedUntil > Date.now()) ||
          state.bossAction === "frenzy" ||
          state.bossAction === "stunned"
        ) return;

        if (state.bossFlashInterval) clearTimeout(state.bossFlashInterval);
        set({ bossAbilityCount: bossAbilityCount + 1, bossFlashInterval: null, bossUndoSnapshot: null });

        const protective = new Set(state.protectiveMines);
        const hiddenSafe: { row: number; col: number }[] = [];
        const hiddenMines: { row: number; col: number }[] = [];
        const flags: { row: number; col: number }[] = [];
        board.forEach((boardRow, r) => boardRow.forEach((cell, c) => {
          const id = `${r}-${c}`;
          if (!cell.isRevealed && !cell.isFlagged && !cell.hasMine && id !== `${bossPosition.row}-${bossPosition.col}` && !protective.has(id)) {
            hiddenSafe.push({ row: r, col: c });
          }
          if (!cell.isRevealed && cell.hasMine && !protective.has(id)) hiddenMines.push({ row: r, col: c });
          if (cell.isFlagged) flags.push({ row: r, col: c });
        }));

        // A balanced, deterministic rotation through all five mechanics.
        const ability = ["travel", "misplace", "fakeFlag", "removeFlags"][(bossAbilityCount) % 4];

        if (ability === "travel" && hiddenSafe.length > 0) {
          const target = hiddenSafe[Math.floor(Math.random() * hiddenSafe.length)];
          const current = { ...bossPosition };
          set({
            bossAction: "charging",
            bossActionUntil: Date.now() + 800,
            bossFlashingCells: { current, target },
          });
          const chargeTimer = setTimeout(() => {
            if (!get().bossFightActive) return;
            set({ bossAction: "dashing", bossActionUntil: Date.now() + 450 });
            get().moveBoss(target.row, target.col);
            const settleTimer = setTimeout(() => {
              if (get().bossFightActive) {
                set({ bossAction: "idle", bossActionUntil: null, bossFlashingCells: { current: null, target: null }, bossFlashInterval: null });
              }
            }, 450);
            set({ bossFlashInterval: settleTimer });
          }, 800);
          set({ bossFlashInterval: chargeTimer });
          return;
        }

        if (ability === "misplace" && hiddenMines.length > 0 && hiddenSafe.length > 0) {
          const source = hiddenMines[Math.floor(Math.random() * hiddenMines.length)];
          const target = hiddenSafe[Math.floor(Math.random() * hiddenSafe.length)];
          const nextBoard = board.map(boardRow => boardRow.map(cell => ({ ...cell })));
          nextBoard[source.row][source.col].hasMine = false;
          nextBoard[target.row][target.col].hasMine = true;
          set({
            board: recalculateAdjacentMines(nextBoard),
            bossUndoSnapshot: { kind: "mine", mineLayout: board.map(boardRow => boardRow.map(cell => cell.hasMine)) },
            bossAction: "misplacing",
            bossActionUntil: Date.now() + 1200,
          });
          const timer = setTimeout(() => {
            if (get().bossFightActive) set({ bossAction: "idle", bossActionUntil: null, bossFlashInterval: null });
          }, 1200);
          set({ bossFlashInterval: timer });
          return;
        }

        if (ability === "fakeFlag" && hiddenSafe.length > 0) {
          const count = Math.min(hiddenSafe.length, 1 + (bossAbilityCount % 3));
          const additions = [...hiddenSafe].sort(() => Math.random() - 0.5).slice(0, count).map(({ row: r, col: c }) => `${r}-${c}`);
          set({
            fakeFlagPositions: Array.from(new Set([...state.fakeFlagPositions, ...additions])),
            bossUndoSnapshot: { kind: "fakeFlags", addedIds: additions },
            bossAction: "fakeFlag",
            bossActionUntil: Date.now() + 1600,
          });
          const timer = setTimeout(() => {
            if (get().bossFightActive) set({ bossAction: "idle", bossActionUntil: null, bossFlashInterval: null });
          }, 1600);
          set({ bossFlashInterval: timer });
          return;
        }

        if (ability === "removeFlags" && flags.length > 0) {
          const removed = flags.sort(() => Math.random() - 0.5).slice(0, Math.min(3, flags.length));
          const removedIds = new Set(removed.map(({ row: r, col: c }) => `${r}-${c}`));
          const nextBoard = board.map(boardRow => boardRow.map((cell, c) => cell));
          removed.forEach(({ row: r, col: c }) => {
            nextBoard[r][c] = { ...nextBoard[r][c], isFlagged: false };
          });
          set({
            board: nextBoard,
            flagsPlaced: Math.max(0, get().flagsPlaced - removed.length),
            fakeFlagPositions: get().fakeFlagPositions.filter(id => !removedIds.has(id)),
            bossUndoSnapshot: { kind: "flags", removedIds: Array.from(removedIds) },
            bossAction: "removingFlags",
            bossActionUntil: Date.now() + 1600,
          });
          const timer = setTimeout(() => {
            if (get().bossFightActive) set({ bossAction: "idle", bossActionUntil: null, bossFlashInterval: null });
          }, 1600);
          set({ bossFlashInterval: timer });
          return;
        }

        // The protection field is passive. It is refreshed when Nine moves,
        // not scheduled as a fake fifth ability.
        set({ bossAction: "idle", bossActionUntil: null, bossFlashInterval: null });
      },
      triggerNineEscape: () => {
        const state = get();
        const { bossPosition, board, gameStatus, bossFightActive, bossMenuShown, bossAction } = state;
        if (
          !bossFightActive ||
          !bossPosition ||
          gameStatus !== "playing" ||
          bossMenuShown ||
          bossAction === "frenzy" ||
          bossAction === "stunned" ||
          (state.bossStunnedUntil !== null && state.bossStunnedUntil > Date.now())
        ) return;

        // Nine is only vulnerable to this counter when one or more of its
        // eight covered perimeter cells has been exposed.
        if (getNineProtection(board, bossPosition.row, bossPosition.col).length >= 8) return;

        let escapeBoard = board;
        let escapeFakeFlags = [...state.fakeFlagPositions];
        let escapeFlagsPlaced = state.flagsPlaced;
        const undo = state.bossUndoSnapshot;

        // Undo only the data changed by Nine's previous action. This avoids
        // rolling back legitimate reveals or flags the player made afterward.
        if (undo?.kind === "mine") {
          escapeBoard = board.map((boardRow, r) => boardRow.map((cell, c) => ({
            ...cell,
            hasMine: undo.mineLayout[r]?.[c] ?? cell.hasMine,
          })));
          escapeBoard = recalculateAdjacentMines(escapeBoard);
        } else if (undo?.kind === "fakeFlags") {
          const added = new Set(undo.addedIds);
          escapeFakeFlags = escapeFakeFlags.filter(id => !added.has(id));
        } else if (undo?.kind === "flags") {
          const removed = new Set(undo.removedIds);
          escapeBoard = board.map((boardRow, r) => boardRow.map((cell, c) => {
            const id = `${r}-${c}`;
            if (removed.has(id) && !cell.isRevealed && !cell.isFlagged) {
              escapeFlagsPlaced++;
              return { ...cell, isFlagged: true };
            }
            return cell;
          }));
        }

        const currentId = `${bossPosition.row}-${bossPosition.col}`;
        const fullyCovered = getFullyCoveredBossPositions(escapeBoard, currentId);
        if (fullyCovered.length === 0) return;
        const finalTarget = fullyCovered[Math.floor(Math.random() * fullyCovered.length)];

        const intermediateTargets: { row: number; col: number }[] = [];
        escapeBoard.forEach((boardRow, r) => boardRow.forEach((cell, c) => {
          const id = `${r}-${c}`;
          if (cell.isRevealed || cell.hasMine || cell.isFlagged || id === currentId || id === `${finalTarget.row}-${finalTarget.col}`) return;
          intermediateTargets.push({ row: r, col: c });
        }));
        const waypoints = intermediateTargets
          .sort(() => Math.random() - 0.5)
          .slice(0, Math.min(3, intermediateTargets.length));
        const route = [...waypoints, finalTarget];

        if (state.bossFlashInterval) clearTimeout(state.bossFlashInterval);
        if (state.bossEscapeInterval) clearTimeout(state.bossEscapeInterval);
        set({
          board: escapeBoard,
          fakeFlagPositions: escapeFakeFlags,
          flagsPlaced: escapeFlagsPlaced,
          bossUndoSnapshot: null,
          bossAction: "frenzy",
          bossActionUntil: Date.now() + route.length * 240 + 2000,
          bossStunnedUntil: null,
          bossFlashingCells: { current: { ...bossPosition }, target: route[0] },
          bossFlashInterval: null,
        });

        let step = 0;
        const dashToNext = () => {
          const live = get();
          if (!live.bossFightActive || live.gameStatus !== "playing" || !live.bossPosition) return;
          const target = route[step];
          set({
            bossAction: "frenzy",
            bossActionUntil: Date.now() + (route.length - step) * 240 + 2000,
            bossFlashingCells: { current: { ...live.bossPosition }, target },
          });
          const dashTimer = setTimeout(() => {
            if (!get().bossFightActive || get().gameStatus !== "playing") return;
            get().moveBoss(target.row, target.col);
            step++;
            if (step < route.length) {
              const nextTimer = setTimeout(dashToNext, 80);
              set({ bossEscapeInterval: nextTimer });
              return;
            }

            const stunUntil = Date.now() + 2000;
            set({
              bossAction: "stunned",
              bossActionUntil: stunUntil,
              bossStunnedUntil: stunUntil,
              bossFlashingCells: { current: null, target: null },
            });
            const stunTimer = setTimeout(() => {
              if (get().bossFightActive) {
                set({ bossAction: "idle", bossActionUntil: null, bossStunnedUntil: null, bossEscapeInterval: null });
              }
            }, 2000);
            set({ bossEscapeInterval: stunTimer });
          }, 150);
          set({ bossEscapeInterval: dashTimer });
        };
        dashToNext();
      },
      moveBoss: (r, c) => {
        const board = get().board;
        set({
          bossPosition: { row: r, col: c },
          protectiveMines: getNineProtection(board, r, c),
        });
      },
      stopBossFight: () => {
        const { bossAbilityInterval, bossFlashInterval } = get();
        if (bossAbilityInterval) clearInterval(bossAbilityInterval);
        if (bossFlashInterval) clearTimeout(bossFlashInterval);
        if (get().bossEscapeInterval) clearTimeout(get().bossEscapeInterval);
        set({
          bossFightActive: false,
          bossAbilityInterval: null,
          bossFlashInterval: null,
          bossPosition: null,
          protectiveMines: [],
          fakeFlagPositions: [],
          bossAction: "idle",
          bossActionUntil: null,
          bossStunnedUntil: null,
          bossUndoSnapshot: null,
          bossEscapeInterval: null,
          bossFlashingCells: { current: null, target: null },
        });
      },
      startInfluenceTimer: () => {
        if (get().influenceTimerInterval) clearInterval(get().influenceTimerInterval);
        const int = setInterval(() => {
          const { influenceTimer, gameStatus } = get();
          if (gameStatus !== "playing") { clearInterval(int); return; }
          if (influenceTimer <= 0) { clearInterval(int); get().loseLife(); return; }
          set({ influenceTimer: influenceTimer - 1 });
        }, 1000);
        set({ influenceTimerInterval: int, influenceActive: true });
      },
      stopInfluenceTimer: () => { if (get().influenceTimerInterval) clearInterval(get().influenceTimerInterval); set({ influenceTimerInterval: null, influenceActive: false }); },
      closeInfluenceMenu: () => set({ influenceMenuShown: false }),
      addInfluenceTime: (s) => set({ influenceTimer: get().influenceTimer + s }),
      resetInfluenceState: () => set({ influenceTimer: 30, influenceCorrectFlags: 0, influenceActive: false }),
      startTrueBoss: () => {
        const state = get();
        if (state.trueBossActive || state.gameStatus !== "playing") return;
        const candidates: { row: number; col: number }[] = [];
        state.board.forEach((boardRow, row) => boardRow.forEach((cell, col) => {
          if (!cell.isRevealed && !cell.hasMine && !cell.isFlagged) candidates.push({ row, col });
        }));
        if (candidates.length === 0) return;
        const position = candidates[Math.floor(Math.random() * candidates.length)];
        const timerInterval = setInterval(() => {
          const current = get();
          if (!current.trueBossActive || current.gameStatus !== "playing") {
            clearInterval(timerInterval);
            return;
          }
          if (current.trueBossTimer <= 1) {
            current.loseLife();
            if (get().gameStatus === "playing") set({ trueBossTimer: 10, trueBossCountdown: 10 });
          } else {
            set({ trueBossTimer: current.trueBossTimer - 1, trueBossCountdown: current.trueBossTimer - 1 });
          }
        }, 1000);
        const moveInterval = setInterval(() => get().performTrueBossDash(), 6500);
        set({
          trueBossActive: true,
          trueBossMenuShown: false,
          trueBossTimer: 10,
          trueBossCountdown: 10,
          trueBossCell: position,
          trueBossTargetCell: null,
          trueBossAction: "idle",
          trueBossActionUntil: null,
          trueBossAbilityCount: 0,
          trueBossNumberSnapshot: null,
          trueBossEffectTimeout: null,
          trueBossTimerInterval: timerInterval,
          trueBossMoveInterval: moveInterval,
          trueBossDashInterval: null,
        });
      },
      stopTrueBoss: () => {
        const { trueBossTimerInterval, trueBossMoveInterval, trueBossDashInterval, trueBossEffectTimeout, trueBossNumberSnapshot } = get();
        if (trueBossTimerInterval) clearInterval(trueBossTimerInterval);
        if (trueBossMoveInterval) clearInterval(trueBossMoveInterval);
        if (trueBossDashInterval) clearTimeout(trueBossDashInterval);
        if (trueBossEffectTimeout) clearTimeout(trueBossEffectTimeout);
        const restoredBoard = trueBossNumberSnapshot
          ? get().board.map(row => row.map(cell => (
            trueBossNumberSnapshot[cell.id] === undefined
              ? cell
              : { ...cell, adjacentMines: trueBossNumberSnapshot[cell.id] }
          )))
          : get().board;
        set({
          board: restoredBoard,
          trueBossActive: false,
          trueBossTimerInterval: null,
          trueBossMoveInterval: null,
          trueBossDashInterval: null,
          trueBossEffectTimeout: null,
          trueBossCell: null,
          trueBossTargetCell: null,
          trueBossAction: "idle",
          trueBossActionUntil: null,
          trueBossNumberSnapshot: null,
        });
      },
      resetTrueBossTimer: () => set({ trueBossTimer: 10, trueBossCountdown: 10 }),
      performTrueBossDash: () => {
        const state = get();
        if (!state.trueBossActive || state.gameStatus !== "playing" || !state.trueBossCell || state.trueBossAction !== "idle") return;
        const currentId = `${state.trueBossCell.row}-${state.trueBossCell.col}`;
        const candidates: { row: number; col: number }[] = [];
        state.board.forEach((boardRow, row) => boardRow.forEach((cell, col) => {
          if (!cell.isRevealed && !cell.hasMine && !cell.isFlagged && `${row}-${col}` !== currentId) candidates.push({ row, col });
        }));
        if (candidates.length === 0) return;
        const target = candidates[Math.floor(Math.random() * candidates.length)];
        set({
          trueBossTargetCell: target,
          trueBossAction: "charging",
          trueBossActionUntil: Date.now() + 650,
          trueBossAbilityCount: state.trueBossAbilityCount + 1,
        });
        const chargeTimer = setTimeout(() => {
          const current = get();
          if (!current.trueBossActive || current.gameStatus !== "playing" || !current.trueBossCell) return;
          set({ trueBossAction: "dashing", trueBossActionUntil: Date.now() + 450 });
          const dashTimer = setTimeout(() => {
            const live = get();
            if (!live.trueBossActive || live.gameStatus !== "playing") return;
            const snapshot: Record<string, number> = {};
            const revealedSafe = live.board.flat().filter(cell => cell.isRevealed && !cell.hasMine);
            const values = revealedSafe.map(cell => cell.adjacentMines);
            revealedSafe.forEach(cell => { snapshot[cell.id] = cell.adjacentMines; });
            for (let i = values.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [values[i], values[j]] = [values[j], values[i]];
            }
            const scrambledBoard = values.length > 1
              ? live.board.map(row => row.map(cell => {
                const index = revealedSafe.findIndex(candidate => candidate.id === cell.id);
                return index >= 0 ? { ...cell, adjacentMines: values[index] } : cell;
              }))
              : live.board;
            const flags = live.board.flat().filter(cell => cell.isFlagged);
            const removedFlags = flags.sort(() => Math.random() - 0.5).slice(0, Math.min(3, flags.length));
            const removedIds = new Set(removedFlags.map(cell => cell.id));
            const impactedBoard = scrambledBoard.map(row => row.map(cell => (
              removedIds.has(cell.id) ? { ...cell, isFlagged: false } : cell
            )));
            set({
              board: impactedBoard,
              flagsPlaced: Math.max(0, live.flagsPlaced - removedFlags.length),
              trueBossCell: target,
              trueBossTargetCell: null,
              trueBossAction: "scrambling",
              trueBossActionUntil: Date.now() + 1500,
              trueBossNumberSnapshot: Object.keys(snapshot).length > 1 ? snapshot : null,
            });
            const effectTimeout = setTimeout(() => {
              const after = get();
              if (!after.trueBossActive) return;
              const restored = after.trueBossNumberSnapshot
                ? after.board.map(row => row.map(cell => (
                  after.trueBossNumberSnapshot![cell.id] === undefined
                    ? cell
                    : { ...cell, adjacentMines: after.trueBossNumberSnapshot![cell.id] }
                )))
                : after.board;
              set({
                board: restored,
                trueBossAction: "idle",
                trueBossActionUntil: null,
                trueBossNumberSnapshot: null,
                trueBossEffectTimeout: null,
              });
            }, 1500);
            set({ trueBossDashInterval: null, trueBossEffectTimeout: effectTimeout });
          }, 450);
          set({ trueBossDashInterval: dashTimer });
        }, 650);
        set({ trueBossDashInterval: chargeTimer });
      },
      showTrueBossMenu: () => set({ trueBossMenuShown: true }),
      closeTrueBossMenu: () => set({ trueBossMenuShown: false }),
      scrambleNumbersForReisen: () => {
        const current = get();
        if (current.reisenScrambleTimeout) clearTimeout(current.reisenScrambleTimeout);

        // If this is retriggered while the effect is active, always work from
        // the original live values so restoration cannot preserve scrambled
        // numbers. Only the adjacentMines field is changed; the board layout,
        // mine positions, flags, and reveal state remain untouched.
        const snapshot: Record<string, number> = { ...(current.reisenNumberSnapshot ?? {}) };
        const baseBoard = current.board.map((row) => row.map((cell) => (
          snapshot[cell.id] === undefined
            ? cell
            : { ...cell, adjacentMines: snapshot[cell.id] }
        )));
        const scrambledBoard = baseBoard.map((row) => row.map((cell) => {
          if (cell.isRevealed && !cell.hasMine && cell.adjacentMines > 0) {
            snapshot[cell.id] = snapshot[cell.id] ?? cell.adjacentMines;
            const replacementValues = Array.from({ length: 8 }, (_, index) => index + 1)
              .filter((value) => value !== cell.adjacentMines);
            const replacement = replacementValues[Math.floor(Math.random() * replacementValues.length)];
            return { ...cell, adjacentMines: replacement };
          }
          return cell;
        }));

        if (Object.keys(snapshot).length === 0) {
          set({ reisenNumberSnapshot: null, reisenScrambleTimeout: null });
          return;
        }

        const restoreTimeout = setTimeout(() => {
          const live = get();
          if (!live.reisenNumberSnapshot) return;
          const restoredBoard = live.board.map((row) => row.map((cell) => (
            live.reisenNumberSnapshot![cell.id] === undefined
              ? cell
              : { ...cell, adjacentMines: live.reisenNumberSnapshot![cell.id] }
          )));
          set({
            board: restoredBoard,
            reisenNumberSnapshot: null,
            reisenScrambleTimeout: null,
          });
        }, 4500);

        set({
          board: scrambledBoard,
          reisenNumberSnapshot: snapshot,
          reisenScrambleTimeout: restoreTimeout,
        });
      },
      startGamblersFury: () => {
        if (get().gamblersFuryInterval) clearInterval(get().gamblersFuryInterval);

        const runFlip = () => {
          if (get().gameStatus !== "playing") return;
          set({ gamblersFuryState: 'flipping', gamblersFuryTailsEvent: null });

          setTimeout(() => {
            if (get().gameStatus !== "playing") { set({ gamblersFuryState: 'idle', gamblersFuryTailsEvent: null }); return; }
            const res = Math.random() > 0.5 ? 'heads' : 'tails';
            const board = get().board;

            if (res === 'tails') {
              // Randomly pick one of three punishing tails events
              const eventRoll = Math.random();
              let tailsEvent: 'rehide' | 'mass_rehide' | 'flags';

              if (eventRoll < 0.40) {
                tailsEvent = 'rehide';
                const revealed: {row: number, col: number}[] = [];
                board.forEach((r, ri) => r.forEach((c, ci) => { if (c.isRevealed && !c.hasMine) revealed.push({ row: ri, col: ci }); }));
                if (revealed.length > 0) {
                  const cnt = Math.min(revealed.length, Math.floor(Math.random() * 11) + 5);
                  const nb = board.map(r => r.map(c => ({ ...c })));
                  const picked = new Set<number>();
                  while (picked.size < cnt && picked.size < revealed.length) { picked.add(Math.floor(Math.random() * revealed.length)); }
                  picked.forEach(idx => { const c = revealed[idx]; nb[c.row][c.col] = { ...nb[c.row][c.col], isRevealed: false }; });
                  set({ board: nb });
                }
              } else if (eventRoll < 0.70) {
                tailsEvent = 'mass_rehide';
                const revealed: {row: number, col: number}[] = [];
                board.forEach((r, ri) => r.forEach((c, ci) => { if (c.isRevealed && !c.hasMine) revealed.push({ row: ri, col: ci }); }));
                if (revealed.length > 0) {
                  const cnt = Math.min(revealed.length, Math.floor(Math.random() * 11) + 10);
                  const nb = board.map(r => r.map(c => ({ ...c })));
                  const picked = new Set<number>();
                  while (picked.size < cnt && picked.size < revealed.length) { picked.add(Math.floor(Math.random() * revealed.length)); }
                  picked.forEach(idx => { const c = revealed[idx]; nb[c.row][c.col] = { ...nb[c.row][c.col], isRevealed: false }; });
                  set({ board: nb });
                }
              } else {
                tailsEvent = 'flags';
                const flagged: {row: number, col: number}[] = [];
                board.forEach((r, ri) => r.forEach((c, ci) => { if (c.isFlagged) flagged.push({ row: ri, col: ci }); }));
                if (flagged.length > 0) {
                  const cnt = Math.min(flagged.length, Math.floor(Math.random() * 6) + 1);
                  const nb = board.map(r => r.map(c => ({ ...c })));
                  const picked = new Set<number>();
                  while (picked.size < cnt && picked.size < flagged.length) { picked.add(Math.floor(Math.random() * flagged.length)); }
                  picked.forEach(idx => { const c = flagged[idx]; nb[c.row][c.col] = { ...nb[c.row][c.col], isFlagged: false }; });
                  set({ board: nb, flagsPlaced: Math.max(0, get().flagsPlaced - picked.size) });
                }
              }
              set({ gamblersFuryState: 'tails', gamblersFuryTailsEvent: tailsEvent });

            } else {
              // HEADS: reveal 1–5 random safe hidden tiles
              const hidden: {row: number, col: number}[] = [];
              board.forEach((r, ri) => r.forEach((c, ci) => { if (!c.isRevealed && !c.hasMine && !c.isFlagged) hidden.push({ row: ri, col: ci }); }));
              if (hidden.length > 0) {
                const revCnt = Math.min(hidden.length, Math.floor(Math.random() * 5) + 1);
                let nb = board.map(r => r.map(c => ({ ...c })));
                const revPicked = new Set<number>();
                for (let i = 0; i < revCnt && revPicked.size < hidden.length; i++) {
                  let idx: number;
                  do { idx = Math.floor(Math.random() * hidden.length); } while (revPicked.has(idx));
                  revPicked.add(idx);
                  const cell = hidden[idx];
                  const { newBoard } = revealCell(nb, cell.row, cell.col);
                  nb = newBoard;
                }
                // AFK punishment: if auto-reveal would win outright, mass-rehide instead.
                if (checkWinCondition(nb)) {
                  const toHide: {row: number, col: number}[] = [];
                  nb.forEach((r, ri) => r.forEach((c, ci) => { if (c.isRevealed && !c.hasMine) toHide.push({ row: ri, col: ci }); }));
                  const penaltyCnt = Math.min(toHide.length, Math.floor(Math.random() * 11) + 15);
                  const penaltyBoard = nb.map(r => r.map(c => ({ ...c })));
                  const penaltyPicked = new Set<number>();
                  while (penaltyPicked.size < penaltyCnt && penaltyPicked.size < toHide.length) {
                    penaltyPicked.add(Math.floor(Math.random() * toHide.length));
                  }
                  penaltyPicked.forEach(idx => {
                    const c = toHide[idx];
                    penaltyBoard[c.row][c.col] = { ...penaltyBoard[c.row][c.col], isRevealed: false };
                  });
                  set({ board: penaltyBoard, gamblersFuryState: 'tails', gamblersFuryTailsEvent: 'mass_rehide' });
                } else {
                  set({ board: nb, gamblersFuryState: 'heads', gamblersFuryTailsEvent: null });
                }
              } else {
                set({ gamblersFuryState: 'heads', gamblersFuryTailsEvent: null });
              }
            }

            const finalState = get().gamblersFuryState;
            setTimeout(() => { if (get().gamblersFuryState === finalState) set({ gamblersFuryState: 'idle', gamblersFuryTailsEvent: null }); }, 3500);
          }, 2000);
        };

        const int = setInterval(runFlip, 20000);
        set({ gamblersFuryInterval: int });
      },
      stopGamblersFury: () => { if (get().gamblersFuryInterval) clearInterval(get().gamblersFuryInterval); set({ gamblersFuryInterval: null, gamblersFuryState: 'idle', gamblersFuryTailsEvent: null }); }
    }),
    {
      name: "minesweeper-storage",
      // Bumped from 1: previously the whole store (including Set/Map/interval
      // fields) was persisted, which could leave a broken `clickedTiles: {}`
      // in localStorage. Bumping the version discards any such stale data.
      version: 2,
      // Only persist the custom difficulty list across reloads. Everything
      // else here (board, timers, Set/Map fields like clickedTiles) is
      // runtime-only state: JSON storage can't round-trip a Set/Map (they
      // rehydrate as plain objects), which was crashing the very first
      // click after a reload with "object is not iterable" in handleCellClick.
      partialize: (state) => ({ difficulties: state.difficulties }),
    }
  )
);
