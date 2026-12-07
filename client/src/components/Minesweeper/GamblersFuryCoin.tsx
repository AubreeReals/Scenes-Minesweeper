import React from 'react';
import { useSettings } from '../../lib/stores/useSettings';
import { useMinesweeper } from '../../lib/stores/useMinesweeper';

export const GamblersFuryCoin = () => {
  const { gamblersFury } = useSettings();
  const { gamblersFuryState, gamblersFuryTailsEvent, gameStatus } = useMinesweeper();

  if (!gamblersFury || gameStatus === 'lost' || gameStatus === 'won') return null;
  if (gamblersFuryState === 'idle') return null;

  const isFlipping = gamblersFuryState === 'flipping';
  const isHeads = gamblersFuryState === 'heads';
  const isTails = gamblersFuryState === 'tails';

  const tailsMessages: Record<'rehide' | 'mass_rehide' | 'flags', { label: string; sub: string }> = {
    rehide:      { label: 'TAILS — Tiles Rehidden!',     sub: 'Your progress has been buried.' },
    mass_rehide: { label: 'TAILS — MASS REHIDE!',        sub: 'A wall of tiles just vanished.' },
    flags:       { label: 'TAILS — Flags Stripped!',     sub: 'Up to 6 of your flags are gone.' },
  };

  const tailsInfo = (isTails && gamblersFuryTailsEvent)
    ? tailsMessages[gamblersFuryTailsEvent]
    : { label: 'TAILS — Punished!', sub: '' };

  return (
    <>
      <style>{`
        @keyframes coinFlip {
          0%   { transform: rotateY(0deg); }
          100% { transform: rotateY(1080deg); }
        }
        @keyframes furySlideDown {
          0%   { transform: translateY(-80px); opacity: 0; }
          100% { transform: translateY(0);     opacity: 1; }
        }
        @keyframes furyResultPop {
          0%   { transform: scale(0.6); opacity: 0; }
          65%  { transform: scale(1.15); opacity: 1; }
          100% { transform: scale(1);   opacity: 1; }
        }
        @keyframes furyShake {
          0%, 100% { transform: translateX(0); }
          15%      { transform: translateX(-6px); }
          30%      { transform: translateX(6px); }
          45%      { transform: translateX(-5px); }
          60%      { transform: translateX(5px); }
          75%      { transform: translateX(-3px); }
          90%      { transform: translateX(3px); }
        }
      `}</style>

      <div
        className="fixed inset-x-0 top-4 flex justify-center z-[200] pointer-events-none"
        style={{ animation: 'furySlideDown 0.35s ease-out forwards' }}
      >
        <div
          className={`
            rounded-2xl px-8 py-4 shadow-2xl border-2 text-center
            ${isHeads ? 'bg-emerald-900 border-emerald-400' :
              isTails ? 'bg-rose-950 border-rose-600' :
                        'bg-yellow-950 border-yellow-500'}
          `}
          style={isTails ? { animation: 'furyShake 0.6s ease-out 0.2s' } : undefined}
        >
          <div className="text-xs font-bold uppercase tracking-widest text-yellow-300 mb-3">
            Gambler&apos;s Fury
          </div>

          {/* Coin */}
          <div className="flex justify-center mb-3">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center text-3xl font-black shadow-lg border-4"
              style={{
                background: isHeads
                  ? 'radial-gradient(circle at 35% 35%, #ffe066, #c8a800)'
                  : isTails
                  ? 'radial-gradient(circle at 35% 35%, #ff4444, #7a0000)'
                  : 'radial-gradient(circle at 35% 35%, #ffe066, #c8a800)',
                borderColor: isHeads ? '#b8860b' : isTails ? '#550000' : '#b8860b',
                animation: isFlipping
                  ? 'coinFlip 2s linear forwards'
                  : 'furyResultPop 0.45s ease-out forwards',
              }}
            >
              {isHeads ? '★' : isTails ? '💀' : '?'}
            </div>
          </div>

          {/* Result label */}
          {isFlipping && (
            <div className="text-yellow-200 text-sm font-semibold animate-pulse">
              Flipping…
            </div>
          )}
          {isHeads && (
            <div className="text-emerald-300 text-base font-black tracking-wide">
              HEADS — Cells revealed!
            </div>
          )}
          {isTails && (
            <>
              <div className="text-rose-300 text-base font-black tracking-wide">
                {tailsInfo.label}
              </div>
              {tailsInfo.sub && (
                <div className="text-rose-400 text-xs mt-1 font-medium">
                  {tailsInfo.sub}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
};
