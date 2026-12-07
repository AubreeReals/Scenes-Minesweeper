import React, { useEffect, useRef } from "react";
import { useSettings } from "../../lib/stores/useSettings";
import { useInfluence, InfluenceAbility } from "../../lib/stores/useInfluence";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";

// Modifiers that STATIONARY bans (helpful to player)
const STATIONARY_LOCKS = ['halfMines', 'tripleChance', 'gamblersFury'] as const;

// Phase 1 abilities (eclipse bar < 50)
const P1_ABILITIES: InfluenceAbility[] = ['modification', 'haze', 'stalking', 'disconnect'];
// Phase 2 abilities (eclipse bar >= 50) — combined pool includes P1
const P2_ABILITIES: InfluenceAbility[] = ['modification', 'haze', 'stalking', 'disconnect', 'control', 'vessel'];

const Influence: React.FC = () => {
  const { theInfluence, halfMines, tripleChance, gamblersFury } = useSettings();
  const {
    phase, setPhase,
    introPlayedThisActivation, setIntroPlayedThisActivation,
    eclipseBar, isEclipse,
    setIsEclipse, setEclipseCountdown,
    currentAbility, setCurrentAbility,
    setModificationActive, setBlurredTiles, setDarkenedTiles,
    setHazeActive, setControlActive, setVesselActive,
    setFakeTiles, setDisconnectActive, setDisconnectUntil,
    addEclipseBar, reset, resetForNewRound,
  } = useInfluence();
  const { board, gameStatus, addLockedModifier, lockedModifiers, loseLife } = useMinesweeper();

  // ── Activation lifecycle ────────────────────────────────────────────────
  useEffect(() => {
    if (!theInfluence) {
      reset();
      return;
    }
    if (!introPlayedThisActivation) {
      useSettings.getState().closeSettings?.();
      // Cutscene will be triggered once game starts (10s delay)
      setIntroPlayedThisActivation(true);
    }
  }, [theInfluence]);

  // ── STATIONARY: lock helpful modifiers once playing ─────────────────────
  useEffect(() => {
    if (!theInfluence || gameStatus !== 'playing') return;
    const mw = useMinesweeper.getState();
    STATIONARY_LOCKS.forEach(id => {
      if (!mw.lockedModifiers.includes(id)) mw.addLockedModifier(id);
    });
    if (halfMines || tripleChance || gamblersFury) {
      useSettings.setState({ halfMines: false, tripleChance: false, gamblersFury: false });
    }
  }, [theInfluence, gameStatus, halfMines, tripleChance, gamblersFury]);

  // ── When someone tries to re-enable a locked modifier, show stationary popup ─
  const prevHalfMines = useRef(halfMines);
  const prevTripleChance = useRef(tripleChance);
  const prevGamblersFury = useRef(gamblersFury);
  useEffect(() => {
    if (!theInfluence || phase !== 'active') return;
    const checked = [
      { cur: halfMines, prev: prevHalfMines },
      { cur: tripleChance, prev: prevTripleChance },
      { cur: gamblersFury, prev: prevGamblersFury },
    ];
    checked.forEach(({ cur, prev }) => {
      if (cur && !prev.current) {
        // Player tried to turn on a locked modifier — show stationary popup
        const idx = Math.floor(Math.random() * 4);
        useInfluence.getState().addStationaryPopup(idx);
      }
      prev.current = cur;
    });
  }, [theInfluence, phase, halfMines, tripleChance, gamblersFury]);

  // ── Reset per-round ability state on new game ────────────────────────────
  const prevStatus = useRef(gameStatus);
  useEffect(() => {
    if (prevStatus.current !== 'ready' && gameStatus === 'ready' && theInfluence) {
      resetForNewRound();
    }
    prevStatus.current = gameStatus;
  }, [gameStatus, theInfluence]);

  // ── 10s delay after game start → trigger cutscene ───────────────────────
  const cutsceneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!theInfluence || gameStatus !== 'playing') {
      if (cutsceneTimerRef.current) clearTimeout(cutsceneTimerRef.current);
      return;
    }
    if (phase !== 'inactive') return;
    cutsceneTimerRef.current = setTimeout(() => {
      if (useInfluence.getState().phase === 'inactive') {
        setPhase('cutscene');
      }
    }, 10000);
    return () => { if (cutsceneTimerRef.current) clearTimeout(cutsceneTimerRef.current); };
  }, [theInfluence, gameStatus, phase]);

  // ── Ability rotation — every 30s while active ────────────────────────────
  useEffect(() => {
    if (!theInfluence || phase !== 'active' || gameStatus !== 'playing') return;
    const interval = setInterval(() => { triggerAbility(); }, 30000);
    return () => clearInterval(interval);
  }, [theInfluence, phase, gameStatus]);

  const triggerAbility = () => {
    const pool = useInfluence.getState().eclipseBar >= 50 ? P2_ABILITIES : P1_ABILITIES;
    const ability = pool[Math.floor(Math.random() * pool.length)];
    setCurrentAbility(ability);
    switch (ability) {
      case 'modification': execModification(); break;
      case 'haze':         execHaze();         break;
      case 'stalking':     execStalking();     break;
      case 'disconnect':   execDisconnect();   break;
      case 'control':      execControl();      break;
      case 'vessel':       execVessel();       break;
    }
  };

  // ── MODIFICATION (30s) ───────────────────────────────────────────────────
  const execModification = () => {
    setModificationActive(true);
    const { board: b } = useMinesweeper.getState();
    // Blur random revealed cells
    const revealed: string[] = [];
    b.forEach(row => row.forEach(cell => {
      if (cell.isRevealed && !cell.hasMine && cell.adjacentMines > 0) revealed.push(cell.id);
    }));
    const blurCount = Math.min(revealed.length, 8 + Math.floor(Math.random() * 5));
    const shuffled = [...revealed].sort(() => Math.random() - 0.5);
    setBlurredTiles(shuffled.slice(0, blurCount));

    // Pick a center cell and darken a 3x3 region (~9 cells) nearby each other
    const candidates: { row: number; col: number; id: string }[] = [];
    b.forEach((row, ri) => row.forEach((cell, ci) => {
      if (cell.isRevealed && !cell.hasMine) candidates.push({ row: ri, col: ci, id: cell.id });
    }));
    if (candidates.length > 0) {
      const center = candidates[Math.floor(Math.random() * candidates.length)];
      const darkened: string[] = [];
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const r = b[center.row + dr];
          if (r) {
            const c = r[center.col + dc];
            if (c && c.isRevealed && !c.hasMine) darkened.push(c.id);
          }
        }
      }
      setDarkenedTiles(darkened);
    }

    setTimeout(() => {
      setModificationActive(false);
      setBlurredTiles([]);
      setDarkenedTiles([]);
      if (useInfluence.getState().currentAbility === 'modification') setCurrentAbility(null);
    }, 15000);
  };

  // ── HAZE (10s) ───────────────────────────────────────────────────────────
  const execHaze = () => {
    setHazeActive(true);
    setTimeout(() => {
      setHazeActive(false);
      if (useInfluence.getState().currentAbility === 'haze') setCurrentAbility(null);
    }, 10000);
  };

  // ── STALKING (30s) — fake tile overlay ──────────────────────────────────
  const execStalking = () => {
    const { board: b } = useMinesweeper.getState();
    const rows = b.length;
    const cols = b[0]?.length ?? 0;
    if (rows === 0 || cols === 0) return;

    // Fake tiles are placed over revealed safe cells — they look like real
    // unrevealed tiles (same style, just slightly static-animated).
    const revealedSet = new Set<string>();
    b.forEach((row, ri) => row.forEach((cell, ci) => {
      if (cell.isRevealed && !cell.hasMine) revealedSet.add(`${ri},${ci}`);
    }));

    const fakeTilesArr: import("../../lib/stores/useInfluence").FakeTile[] = [];
    const placedCells = new Set<string>();

    const tryPlace = (shapeType: 'single' | 'plus' | 'block'): boolean => {
      let cells: { dr: number; dc: number }[];
      if (shapeType === 'single') {
        cells = [{ dr: 0, dc: 0 }];
      } else if (shapeType === 'plus') {
        cells = [{ dr: 0, dc: 0 }, { dr: -1, dc: 0 }, { dr: 1, dc: 0 }, { dr: 0, dc: -1 }, { dr: 0, dc: 1 }];
      } else {
        const bw = 1 + Math.floor(Math.random() * 2);
        const bh = 1 + Math.floor(Math.random() * 2);
        cells = [];
        for (let dr = 0; dr < bh; dr++) for (let dc = 0; dc < bw; dc++) cells.push({ dr, dc });
      }

      for (let t = 0; t < 40; t++) {
        const ar = Math.floor(Math.random() * rows);
        const ac = Math.floor(Math.random() * cols);
        const valid = cells.every(({ dr, dc }) => {
          const key = `${ar + dr},${ac + dc}`;
          return ar + dr >= 0 && ar + dr < rows && ac + dc >= 0 && ac + dc < cols
            && revealedSet.has(key) && !placedCells.has(key);
        });
        if (!valid) continue;

        // Build fake number cells around the shape from adjacent revealed cells
        const shapeSet = new Set(cells.map(({ dr, dc }) => `${ar + dr},${ac + dc}`));
        const numberMap = new Map<string, number>();
        cells.forEach(({ dr, dc }) => {
          for (let nr = ar + dr - 1; nr <= ar + dr + 1; nr++) {
            for (let nc = ac + dc - 1; nc <= ac + dc + 1; nc++) {
              if (nr === ar + dr && nc === ac + dc) continue;
              const key = `${nr},${nc}`;
              if (!shapeSet.has(key) && revealedSet.has(key) && !numberMap.has(key)
                  && nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                numberMap.set(key, 1 + Math.floor(Math.random() * 3));
              }
            }
          }
        });

        cells.forEach(({ dr, dc }) => placedCells.add(`${ar + dr},${ac + dc}`));
        const numberCells = Array.from(numberMap.entries()).map(([key, num]) => {
          const [r, c] = key.split(',').map(Number);
          return { dr: r - ar, dc: c - ac, num };
        });

        fakeTilesArr.push({
          id: `fake-${Date.now()}-${Math.random()}`,
          row: ar, col: ac, cells, numberCells, fakeNumbers: {},
        });
        return true;
      }
      return false;
    };

    const shapes: Array<'single' | 'plus' | 'block'> = ['single', 'plus', 'block'];
    let placed = 0;
    for (let i = 0; i < 5; i++) {
      if (tryPlace(shapes[Math.floor(Math.random() * shapes.length)])) placed++;
    }
    // Guarantee at least 1 fake tile even if board is sparse
    if (placed === 0) {
      const revealed = Array.from(revealedSet).map(k => {
        const [r, c] = k.split(',').map(Number);
        return { row: r, col: c };
      });
      if (revealed.length > 0) {
        const pick = revealed[Math.floor(Math.random() * revealed.length)];
        fakeTilesArr.push({
          id: `fake-fallback-${Date.now()}`,
          row: pick.row, col: pick.col,
          cells: [{ dr: 0, dc: 0 }], numberCells: [], fakeNumbers: {},
        });
      }
    }

    setFakeTiles(fakeTilesArr);
    setTimeout(() => {
      setFakeTiles([]);
      if (useInfluence.getState().currentAbility === 'stalking') setCurrentAbility(null);
    }, 30000);
  };

  // ── DISCONNECT (6s) ──────────────────────────────────────────────────────
  const execDisconnect = () => {
    // 1-second static flash as the visual "incoming" indicator
    document.body.classList.add('influence-static-flash');
    setTimeout(() => document.body.classList.remove('influence-static-flash'), 1000);
    setDisconnectActive(true);
    setDisconnectUntil(Date.now() + 6000);
    setTimeout(() => {
      setDisconnectActive(false);
      setDisconnectUntil(null);
      if (useInfluence.getState().currentAbility === 'disconnect') setCurrentAbility(null);
    }, 6000);
  };

  // ── CONTROL (8s, Phase 2) ─────────────────────────────────────────────────
  const execControl = () => {
    setControlActive(true);
    setTimeout(() => {
      setControlActive(false);
      if (useInfluence.getState().currentAbility === 'control') setCurrentAbility(null);
    }, 8000);
  };

  // ── VESSEL (10s, Phase 2) ─────────────────────────────────────────────────
  const execVessel = () => {
    setVesselActive(true);
    setTimeout(() => {
      setVesselActive(false);
      if (useInfluence.getState().currentAbility === 'vessel') setCurrentAbility(null);
    }, 10000);
  };

  // ── LOOK AT THE STARS: inactivity + background hover/click → eclipse bar ─
  const lastActivityRef = useRef(Date.now());
  const inactivityIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isMouseOnBoardRef = useRef(true);
  const lastOffBoardRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== 'active' || gameStatus !== 'playing' || isEclipse) {
      if (inactivityIntervalRef.current) clearInterval(inactivityIntervalRef.current);
      return;
    }
    inactivityIntervalRef.current = setInterval(() => {
      // 1%/s while idle for 3+ seconds on the board
      const idle = (Date.now() - lastActivityRef.current) / 1000;
      if (idle >= 3) useInfluence.getState().addEclipseBar(1);
      // 0.3%/s while mouse hovers the background (not on board)
      if (!isMouseOnBoardRef.current && lastOffBoardRef.current !== null) {
        if ((Date.now() - lastOffBoardRef.current) / 1000 >= 1)
          useInfluence.getState().addEclipseBar(0.3);
      }
    }, 1000);

    const handleActivity = (e: MouseEvent | KeyboardEvent | TouchEvent) => {
      if (e.type === 'mousemove') {
        const onBoard = (e.target as HTMLElement)?.closest?.('[data-board-grid]') != null;
        isMouseOnBoardRef.current = onBoard;
        if (!onBoard) {
          if (lastOffBoardRef.current === null) lastOffBoardRef.current = Date.now();
          return; // off-board movement doesn't reset inactivity
        }
        lastOffBoardRef.current = null;
      }
      // Mobile: tapping the background adds eclipse bar directly
      if (e.type === 'touchstart') {
        const onBoard = (e.target as HTMLElement)?.closest?.('[data-board-grid]') != null;
        if (!onBoard) { useInfluence.getState().addEclipseBar(2); return; }
      }
      const inf = useInfluence.getState();
      const cellId = (e.target as HTMLElement)?.dataset?.cellId;
      if (cellId && e.type === 'contextmenu') {
        const count = inf.recordTileFlagToggle(cellId);
        if (count > 3) return;
      }
      lastActivityRef.current = Date.now();
    };

    window.addEventListener('click', handleActivity);
    window.addEventListener('contextmenu', handleActivity);
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('touchstart', handleActivity);

    return () => {
      if (inactivityIntervalRef.current) clearInterval(inactivityIntervalRef.current);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('contextmenu', handleActivity);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('touchstart', handleActivity);
    };
  }, [phase, gameStatus, isEclipse]);

  // ── LOOK AT THE STARS: "forgetting" effect ──────────────────────────────
  const forgettingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (phase !== 'active' || gameStatus !== 'playing') {
      if (forgettingTimerRef.current) clearTimeout(forgettingTimerRef.current);
      return;
    }

    const scheduleForget = () => {
      const delay = 40000 + Math.random() * 20000; // 40–60s
      forgettingTimerRef.current = setTimeout(() => {
        if (useMinesweeper.getState().gameStatus !== 'playing') return;
        applyForgetting();
        scheduleForget();
      }, delay);
    };
    scheduleForget();
    return () => { if (forgettingTimerRef.current) clearTimeout(forgettingTimerRef.current); };
  }, [phase, gameStatus]);

  const applyForgetting = () => {
    const { board: b } = useMinesweeper.getState();
    const roll = Math.random();
    if (roll < 0.4) {
      // Unflag a random flag
      const flagged: { row: number; col: number }[] = [];
      b.forEach((row, ri) => row.forEach((cell, ci) => {
        if (cell.isFlagged) flagged.push({ row: ri, col: ci });
      }));
      if (flagged.length > 0) {
        const { row, col } = flagged[Math.floor(Math.random() * flagged.length)];
        const newBoard = b.map(r => r.map(c => ({ ...c })));
        newBoard[row][col] = { ...newBoard[row][col], isFlagged: false };
        useMinesweeper.setState({ board: newBoard, flagsPlaced: Math.max(0, useMinesweeper.getState().flagsPlaced - 1) });
      }
    } else if (roll < 0.75) {
      // Scramble a visible number
      const candidates: { row: number; col: number }[] = [];
      b.forEach((row, ri) => row.forEach((cell, ci) => {
        if (cell.isRevealed && !cell.hasMine && cell.adjacentMines > 0) candidates.push({ row: ri, col: ci });
      }));
      if (candidates.length > 0) {
        const { row, col } = candidates[Math.floor(Math.random() * candidates.length)];
        const newBoard = b.map(r => r.map(c => ({ ...c })));
        newBoard[row][col] = { ...newBoard[row][col], adjacentMines: Math.floor(Math.random() * 8) + 1 };
        useMinesweeper.setState({ board: newBoard });
      }
    } else {
      // Blank out a visible number (set to 0 display)
      const candidates: { row: number; col: number }[] = [];
      b.forEach((row, ri) => row.forEach((cell, ci) => {
        if (cell.isRevealed && !cell.hasMine && cell.adjacentMines > 0) candidates.push({ row: ri, col: ci });
      }));
      if (candidates.length > 0) {
        const { row, col } = candidates[Math.floor(Math.random() * candidates.length)];
        const newBoard = b.map(r => r.map(c => ({ ...c })));
        newBoard[row][col] = { ...newBoard[row][col], adjacentMines: 0 };
        useMinesweeper.setState({ board: newBoard });
      }
    }
  };

  // ── ECLIPSE trigger ───────────────────────────────────────────────────────
  // Do not include isEclipse in this effect's dependencies. Setting it to true
  // used to immediately run the cleanup below and cancel the countdown.
  const eclipseIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const eclipseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const clearEclipseTimers = () => {
      if (eclipseIntervalRef.current) {
        clearInterval(eclipseIntervalRef.current);
        eclipseIntervalRef.current = null;
      }
      if (eclipseTimeoutRef.current) {
        clearTimeout(eclipseTimeoutRef.current);
        eclipseTimeoutRef.current = null;
      }
    };

    if (eclipseBar < 100 || gameStatus !== 'playing') {
      clearEclipseTimers();
      return;
    }

    // The bar can remain at 100 after the trigger. Only start one eclipse.
    if (useInfluence.getState().isEclipse) return;

    setIsEclipse(true);
    setEclipseCountdown(30);
    const startedAt = Date.now();

    eclipseIntervalRef.current = setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
      setEclipseCountdown(Math.max(0, 30 - elapsedSeconds));
    }, 250);

    // A separate wall-clock timeout guarantees death, even if a render or
    // state update interrupts an interval tick. This is deliberately a hard
    // loss and cannot be prevented by Triple Chance.
    eclipseTimeoutRef.current = setTimeout(() => {
      clearEclipseTimers();
      setEclipseCountdown(0);
      const current = useMinesweeper.getState();
      if (current.gameStatus === 'playing') {
        useMinesweeper.setState({
          gameStatus: 'lost',
          endTime: Date.now(),
          livesLeft: 0,
        });
        current.stopTimer();
        current.stopWrongNumbersTimer();
        current.stopGamblersFury();
      }
      setIsEclipse(false);
    }, 30000);

    return clearEclipseTimers;
  }, [eclipseBar, gameStatus]);

  // Stop everything on game over
  useEffect(() => {
    if (gameStatus === 'won' || gameStatus === 'lost') {
      if (eclipseIntervalRef.current) clearInterval(eclipseIntervalRef.current);
      if (eclipseTimeoutRef.current) clearTimeout(eclipseTimeoutRef.current);
      if (inactivityIntervalRef.current) clearInterval(inactivityIntervalRef.current);
      if (forgettingTimerRef.current) clearTimeout(forgettingTimerRef.current);
      if (cutsceneTimerRef.current) clearTimeout(cutsceneTimerRef.current);
    }
  }, [gameStatus]);

  if (!theInfluence) return null;
  return null;
};

export default Influence;
