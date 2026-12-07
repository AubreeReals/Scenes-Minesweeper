import React, { useState, useEffect, useRef } from 'react';
import { useSettings } from '../../lib/stores/useSettings';
import { useMinesweeper } from '../../lib/stores/useMinesweeper';
import { publicAssetUrl } from "@/lib/utils";

// Boss fights are excluded from DeeDee's pool — they're their own dedicated
// encounters and shouldn't be sprung on the player as a random surprise.
// Hidden/no-op flags (weathergirl lyrics state, etc.) are excluded because
// they aren't real gameplay modifiers.
const DEEDEE_EXCLUDED_MODIFIERS = new Set([
  'finalFight', 'trueFinalFight', 'datagen', 'theInfluence',
]);

// DeeDee only shows up on a fixed 50s cadence once the game has actually
// started (first click made) — no more random 1/600-per-second rolls.
const DEEDEE_INTERVAL_MS = 50000;
const DEEDEE_MODIFIER_KEYS = [
  'safeFirstClick', 'showAllMines', 'autoRestart', 'showMineProbability',
  'doubleMines', 'halfMines', 'tripleChance', 'timeLimitEnabled',
  'maybeYouRememberItWrong', 'coveredTracks', 'godMode', 'finalFight',
  'criticalHit', 'skeleton', 'datagen', 'theInfluence', 'badApple',
  'howUnfortunate', 'gamblersFury', 'reisenFumo', 'trueFinalFight',
  'timingModifier',
] as const;

export const HowUnfortunateOverlay: React.FC = () => {
  const { howUnfortunate, forceModifier } = useSettings();
  const { gameStatus, startTime, addLockedModifier, incrementDeedeeActivations } = useMinesweeper();
  
  const [showDeeDee, setShowDeeDee] = useState(false);
  const [showChallenger, setShowChallenger] = useState(false);
  const nextDeeDeeAt = useRef<number | null>(null);
  
  useEffect(() => {
    if (!howUnfortunate || gameStatus !== 'playing' || !startTime) {
      setShowDeeDee(false);
      setShowChallenger(false);
      nextDeeDeeAt.current = null;
      return;
    }

    if (nextDeeDeeAt.current === null) {
      // Show DeeDee as soon as the match starts. Later appearances keep the
      // fixed cadence, but the first one should not feel delayed.
      nextDeeDeeAt.current = startTime + DEEDEE_INTERVAL_MS;
      triggerDeeDee();
    }

    const interval = setInterval(() => {
      if (nextDeeDeeAt.current !== null && Date.now() >= nextDeeDeeAt.current && !showDeeDee && !showChallenger) {
        nextDeeDeeAt.current += DEEDEE_INTERVAL_MS;
        triggerDeeDee();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [howUnfortunate, gameStatus, startTime, showDeeDee, showChallenger]);

  const triggerDeeDee = () => {
    setShowDeeDee(true);
    
    // Choose audio
    const audioSrc = publicAssetUrl(Math.random() < 0.5 ? '/sounds/deedee1.ogg' : '/sounds/deedee2.ogg');
    const audio = new Audio(audioSrc);
    audio.play().catch(() => {});
    
    audio.onended = () => {
      setShowDeeDee(false);
      setShowChallenger(true);
      
      const challengerAudio = new Audio(publicAssetUrl('/sounds/challenger.mp3'));
      challengerAudio.play().catch(() => {});
      
      // Show challenger gif for the length of the audio (around 4-5 seconds usually)
      setTimeout(() => {
        setShowChallenger(false);
        activateRandomModifier();
      }, 5000); // 5 seconds default if audio length is unknown, but mp3 is usually short
    };
  };

  const activateRandomModifier = () => {
    // Pick from the known gameplay settings instead of scanning the entire
    // Zustand store (which also contains actions and UI state).
    const currentSettings = useSettings.getState();
    const eligible = DEEDEE_MODIFIER_KEYS.filter((modifier) =>
      !currentSettings[modifier] && !DEEDEE_EXCLUDED_MODIFIERS.has(modifier)
    );
    
    if (eligible.length > 0) {
      const picked = eligible[Math.floor(Math.random() * eligible.length)];
      forceModifier(picked);
      addLockedModifier(picked);
      incrementDeedeeActivations();
    }
  };

  if (!showDeeDee && !showChallenger) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center">
      {showDeeDee && (
        <img 
          src={publicAssetUrl("/textures/deedee.png")}
          alt="DeeDee" 
          className="absolute right-0 bottom-0 w-64 h-64 animate-bounce"
        />
      )}
      {showChallenger && (
        <div className="bg-black p-4 border-4 border-white">
          <img 
            src={publicAssetUrl("/textures/challenger.gif")}
            alt="A New Challenger Has Appeared!" 
            className="max-w-full"
          />
        </div>
      )}
    </div>
  );
};
