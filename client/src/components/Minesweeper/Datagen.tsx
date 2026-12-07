import React, { useEffect, useRef, useState } from "react";
import { useSettings } from "../../lib/stores/useSettings";
import { useDatagen, DatagenAbility } from "../../lib/stores/useDatagen";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { publicAssetUrl } from "@/lib/utils";

const ABILITY_ROTATION: DatagenAbility[] = [
  "theTimeHasCome",
  "technologyControl",
  "selfCoding",
  "globalNetworkManipulation",
  "overheat",
];

const ACCOUNT_DOMINANCE_LOCKS = ['halfMines', 'tripleChance', 'gamblersFury'] as const;

const OVERHEAT_REQUESTS = [
  "SYSTEM REQUEST: Remove 2 flags from the board within 6 seconds.",
  "SYSTEM REQUEST: Click the Datagen sprite 15 times within 6 seconds.",
  "SYSTEM REQUEST: Flag any tile within 6 seconds.",
  "SYSTEM REQUEST: Reveal a tile within 6 seconds.",
  "SYSTEM REQUEST: Flag 3 tiles within 6 seconds.",
  "SYSTEM REQUEST: Reveal 2 tiles within 6 seconds.",
  "SYSTEM REQUEST: Hover over 10 tiles within 6 seconds.",
  "SYSTEM REQUEST: Click the Datagen sprite 25 times within 6 seconds.",
  "SYSTEM REQUEST: Remove every flag currently on the board within 6 seconds.",
];

const Datagen: React.FC = () => {
  const { datagen, halfMines, tripleChance, gamblersFury } = useSettings();
  const {
    phase,
    setPhase,
    introPlayedThisActivation,
    setIntroPlayedThisActivation,
    setCurrentAbility,
    setTimeHasComeActive,
    setTechGlowTiles,
    resetShockCount,
    setFlaggingDisabledUntil,
    setFlashingBoard,
    clearPopups,
    addPopup,
    setPopupsLockedUntil,
    setDisabledControls,
    setGlobalDisableUntil,
    resetOverheatCount,
    setOverheatRequest,
    setOverheatGlitchLevel,
    setInputDelayMs,
    reset,
    resetForNewRound,
  } = useDatagen();
  const { board, gameStatus } = useMinesweeper();
  const [spriteState, setSpriteState] = useState<'idle' | 'active'>('idle');
  const spriteClicks = useRef(0);

  // Activation lifecycle: entering/leaving datagen mode.
  useEffect(() => {
    if (!datagen) {
      reset();
      return;
    }

    if (!introPlayedThisActivation) {
      useSettings.getState().closeSettings();
      setPhase('cutscene');
      setIntroPlayedThisActivation(true);
    }
  }, [datagen]);

  // Account Dominance: the instant the round starts with Datagen on, force
  // off & lock Half Mines / Triple Chance / Gambler's Fury. Re-enforced
  // continuously so re-toggling Datagen mid-run re-applies the lock.
  useEffect(() => {
    if (!datagen || gameStatus !== 'playing') return;

    const mw = useMinesweeper.getState();
    ACCOUNT_DOMINANCE_LOCKS.forEach(id => {
      if (!mw.lockedModifiers.includes(id)) {
        mw.addLockedModifier(id);
      }
    });

    if (halfMines || tripleChance || gamblersFury) {
      useSettings.setState({ halfMines: false, tripleChance: false, gamblersFury: false });
    }
  }, [datagen, gameStatus, halfMines, tripleChance, gamblersFury]);

  // Reset per-round ability state on a fresh round (but keep phase/intro flag).
  const prevStatus = useRef(gameStatus);
  useEffect(() => {
    if (prevStatus.current !== 'ready' && gameStatus === 'ready' && datagen) {
      resetForNewRound();
    }
    prevStatus.current = gameStatus;
  }, [gameStatus, datagen]);

  // Ability rotation loop — only once the intro sequence is fully done and
  // the player has actually started the game.
  useEffect(() => {
    if (!datagen || phase !== 'active' || gameStatus !== 'playing') return;

    const interval = setInterval(() => {
      triggerRandomAbility();
    }, 20000);

    return () => clearInterval(interval);
  }, [datagen, phase, gameStatus]);

  const triggerRandomAbility = () => {
    const ability = ABILITY_ROTATION[Math.floor(Math.random() * ABILITY_ROTATION.length)];
    setCurrentAbility(ability);
    setSpriteState('active');
    setTimeout(() => setSpriteState('idle'), 2000);

    switch (ability) {
      case "theTimeHasCome":
        executeTheTimeHasCome();
        break;
      case "technologyControl":
        executeTechnologyControl();
        break;
      case "selfCoding":
        executeSelfCoding();
        break;
      case "globalNetworkManipulation":
        executeGlobalNetworkManipulation();
        break;
      case "overheat":
        executeOverheat();
        break;
    }
  };

  const executeTheTimeHasCome = () => {
    setTimeHasComeActive(true);
    setTimeout(() => setTimeHasComeActive(false), 8000);
  };

  const executeTechnologyControl = () => {
    const state = useMinesweeper.getState();
    const candidates: string[] = [];
    state.board.forEach(row => row.forEach(cell => {
      if (!cell.isRevealed && !cell.isFlagged) candidates.push(cell.id);
    }));

    const chosen: string[] = [];
    const pool = [...candidates];
    for (let i = 0; i < 5 && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      chosen.push(pool.splice(idx, 1)[0]);
    }
    setTechGlowTiles(chosen);

    // Glow tiles that never got touched clear out after a while so the
    // ability doesn't linger forever.
    setTimeout(() => {
      if (useDatagen.getState().currentAbility === 'technologyControl') {
        setTechGlowTiles([]);
      }
    }, 20000);
  };

  const executeSelfCoding = () => {
    clearPopups();
    setFlashingBoard(true);

    const count = 6 + Math.floor(Math.random() * 4); // 6-9
    for (let i = 0; i < count; i++) {
      // 1/100 chance for the rare 7th image (index 4 in our 0-based popup image set).
      const isRare = Math.random() < 0.01;
      const image = isRare ? 4 : Math.floor(Math.random() * 4); // 0-3 common, 4 rare
      const popup = {
        id: Date.now() + i + Math.random(),
        x: Math.random() * Math.max(0, window.innerWidth - 200),
        y: Math.random() * Math.max(0, window.innerHeight - 200),
        image,
        canClose: false,
      };
      addPopup(popup);
      setTimeout(() => {
        useDatagen.setState(state => ({
          popups: state.popups.map(p => p.id === popup.id ? { ...p, canClose: true } : p)
        }));
      }, 8000);
    }
    setPopupsLockedUntil(Date.now() + 8000);

    setTimeout(() => {
      setFlashingBoard(false);
      jumbleNumbers();
    }, 1800);
  };

  const jumbleNumbers = () => {
    const { board } = useMinesweeper.getState();
    const newBoard = board.map(row => row.map(cell => ({ ...cell })));

    const nonMineCells: Array<{ row: number, col: number }> = [];
    newBoard.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (!cell.hasMine && cell.isRevealed && cell.adjacentMines > 0) {
          nonMineCells.push({ row: rowIndex, col: colIndex });
        }
      });
    });

    const swapCount = Math.min(nonMineCells.length, 3 + Math.floor(Math.random() * 3)); // 3-5
    for (let i = 0; i < swapCount && nonMineCells.length >= 2; i++) {
      const idx1 = Math.floor(Math.random() * nonMineCells.length);
      const idx2 = Math.floor(Math.random() * nonMineCells.length);
      if (idx1 !== idx2) {
        const c1 = nonMineCells[idx1];
        const c2 = nonMineCells[idx2];
        const temp = newBoard[c1.row][c1.col].adjacentMines;
        newBoard[c1.row][c1.col].adjacentMines = newBoard[c2.row][c2.col].adjacentMines;
        newBoard[c2.row][c2.col].adjacentMines = temp;
      }
    }

    useMinesweeper.setState({ board: newBoard });
  };

  const executeGlobalNetworkManipulation = () => {
    setDisabledControls(true);
    setGlobalDisableUntil(Date.now() + 10000);
    setTimeout(() => {
      setDisabledControls(false);
      setGlobalDisableUntil(null);
    }, 10000);
  };

  const executeOverheat = () => {
    const text = OVERHEAT_REQUESTS[Math.floor(Math.random() * OVERHEAT_REQUESTS.length)];
    spriteClicks.current = 0;
    setOverheatRequest({ text, deadline: Date.now() + 6000 });

    setTimeout(() => {
      const req = useDatagen.getState().overheatRequest;
      if (req && req.text === text) {
        // Request timed out unmet — overheat.
        setOverheatRequest(null);
        triggerOverheatPenalty();
      }
    }, 6000);
  };

  const clearOverheatSuccessfully = () => {
    setOverheatRequest(null);
    useDatagen.getState().resetOverheatCount();
    useDatagen.getState().setOverheatGlitchLevel(0);
    useDatagen.getState().setInputDelayMs(0);
  };

  // Watch for progress toward the currently-active Overheat request across
  // all its variants (flag removal/adding, revealing, and hovering; sprite
  // clicks are handled separately in handleSpriteClick).
  const {
    flagsRemovedSinceRequest,
    revealsSinceRequest,
    flagsAddedSinceRequest,
    cellsHoveredSinceRequest,
    overheatRequest,
  } = useDatagen();

  useEffect(() => {
    if (!overheatRequest) return;
    const { text } = overheatRequest;
    if (text.includes("Remove 2 flags") && flagsRemovedSinceRequest >= 2) {
      clearOverheatSuccessfully();
    } else if (text.includes("Remove every flag") && flagsRemovedSinceRequest >= 1 && useMinesweeper.getState().flagsPlaced === 0) {
      clearOverheatSuccessfully();
    }
  }, [flagsRemovedSinceRequest, overheatRequest]);

  useEffect(() => {
    if (!overheatRequest) return;
    const { text } = overheatRequest;
    if (text.includes("Reveal 2 tiles") && revealsSinceRequest >= 2) {
      clearOverheatSuccessfully();
    } else if (text.includes("Reveal a tile") && revealsSinceRequest >= 1) {
      clearOverheatSuccessfully();
    }
  }, [revealsSinceRequest, overheatRequest]);

  useEffect(() => {
    if (!overheatRequest) return;
    const { text } = overheatRequest;
    if (text.includes("Flag 3 tiles") && flagsAddedSinceRequest >= 3) {
      clearOverheatSuccessfully();
    } else if (text.includes("Flag any tile") && flagsAddedSinceRequest >= 1) {
      clearOverheatSuccessfully();
    }
  }, [flagsAddedSinceRequest, overheatRequest]);

  useEffect(() => {
    if (!overheatRequest) return;
    if (overheatRequest.text.includes("Hover over 10 tiles") && cellsHoveredSinceRequest >= 10) {
      clearOverheatSuccessfully();
    }
  }, [cellsHoveredSinceRequest, overheatRequest]);

  const triggerOverheatPenalty = () => {
    const nextCount = useDatagen.getState().incrementOverheatCount();
    const glitch = Math.min(nextCount, 5);
    useDatagen.getState().setOverheatGlitchLevel(glitch);
    useDatagen.getState().setInputDelayMs(150 * glitch);

    if (nextCount >= 3) {
      useMinesweeper.getState().loseLife();
    }
  };

  // Datagen sprite: attach a click handler so it can satisfy "click the
  // sprite N times" overheat requests, but only render once the game has
  // actually started (not during ready/cutscene/briefing).
  const handleSpriteClick = () => {
    spriteClicks.current += 1;
    const req = useDatagen.getState().overheatRequest;
    if (!req || !req.text.includes("Click the Datagen sprite")) return;
    const needed = req.text.includes("25 times") ? 25 : 15;
    if (spriteClicks.current >= needed) {
      clearOverheatSuccessfully();
    }
  };

  if (!datagen) return null;

  return (
    <>
      {gameStatus === 'playing' && (
        <div className="fixed bottom-4 left-4 z-50">
          <img
            src={publicAssetUrl(spriteState === 'active' ? '/datagen_active.png' : '/datagen_idle.png')}
            alt="Datagen"
            onClick={handleSpriteClick}
            className="w-24 h-24 object-contain cursor-pointer"
          />
        </div>
      )}
    </>
  );
};

export default Datagen;
