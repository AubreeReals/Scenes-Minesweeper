export interface ModifierInfo {
  id: string;
  name: string;
  multiplier: number;
  description: string;
}

export const MODIFIERS: Record<string, ModifierInfo> = {
  timingModifier: {
    id: "timingModifier",
    name: "Timing Modifier",
    multiplier: 0.50,
    description: "Time your clicks with the bar!"
  },
  howUnfortunate: {
    id: "howUnfortunate",
    name: "How Unfortunate!",
    multiplier: 0.35,
    description: "A new problem to your night!"
  },
  maybeYouRememberItWrong: {
    id: "maybeYouRememberItWrong",
    name: "Maybe You Remember It Wrong",
    multiplier: 0.20,
    description: "Hides numbers on revealed cells"
  },
  coveredTracks: {
    id: "coveredTracks",
    name: "Covered Tracks",
    multiplier: 0.35,
    description: "Hides numbers on revealed cells"
  },
  doubleMines: {
    id: "doubleMines",
    name: "Double Mines",
    multiplier: 0.50,
    description: "Double the mines, double the fun!"
  },
  halfMines: {
    id: "halfMines",
    name: "Half Mines",
    multiplier: -0.50,
    description: "Reduces the number of mines by half (rounded up)"
  },
  tripleChance: {
    id: "tripleChance",
    name: "Triple Chance",
    multiplier: -0.67,
    description: "You have three lives before losing the game"
  },
  criticalHit: {
    id: "criticalHit",
    name: "Critical Hit",
    multiplier: 0.25,
    description: "Reveals tiles in a '+' shape with each click"
  },
  datagen: {
    id: "datagen",
    name: "fdatagen.dll",
    multiplier: 0.85,
    description: "I'll rip your guts out like wires."
  },
  theInfluence: {
    id: "theInfluence",
    name: "The Influence",
    multiplier: 0.40,
    description: "LOOK AT THE STARS"
  },
  gamblersFury: {
    id: "gamblersFury",
    name: "Gambler's Fury",
    multiplier: 0.25,
    description: "Heads, you live. Tails, YOU LOSE! (Flips every 15s)"
  },
  timeLimitEnabled: {
    id: "timeLimitEnabled",
    name: "Time Limit",
    multiplier: 0.50,
    description: "Beat the clock!"
  },
  finalFight: {
    id: "finalFight",
    name: "Final Fight",
    multiplier: 1.50,
    description: "Minesweeper final boss"
  },
  trueFinalFight: {
    id: "trueFinalFight",
    name: "True Final Fight",
    multiplier: 4.00,
    description: "The ultimate challenge."
  },
  badApple: {
    id: "badApple",
    name: "1/100,000 Bad Apple",
    multiplier: 0.0,
    description: "It play's the entirety of bad apple if you land the 1/100,000"
  },
  skeleton: {
    id: "skeleton",
    name: "1/1000 skeleton",
    multiplier: 0.0,
    description: "did👀👀👀you👀👀guys👀👀👀👀see👀👀that👀👀??👀👀"
  }
};

export const calculateTotalMultiplier = (settings: any): number => {
  if (settings.godMode || settings.showAllMines || settings.showMineProbability) {
    return 0.0;
  }
  // Special Case: Half Mines + Triple Chance = 0.17x (rounded up)
  if (settings.halfMines && settings.tripleChance) {
    return 0.17;
  }

  let total = 1.0;
  
  // Safe First Click gives 0.25 bonus if disabled
  if (!settings.safeFirstClick) {
    total += 0.25;
  }

  Object.keys(MODIFIERS).forEach(key => {
    if (settings[key]) {
      total += MODIFIERS[key].multiplier;
    }
  });
  
  return Math.max(0, total);
};

export const getMultiplierLabel = (id: string): string => {
  const mod = MODIFIERS[id];
  if (!mod) return "1.00x";
  return `${(1 + mod.multiplier).toFixed(2)}x`;
};
