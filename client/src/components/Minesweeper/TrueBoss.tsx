import React, { useEffect, useState } from "react";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useSettings } from "../../lib/stores/useSettings";
import { getTrueBossTheme, TRUE_BOSS_ACTION_LABELS } from "./trueBossVisuals";

const TrueBoss: React.FC = () => {
  const { 
    trueBossActive, 
    trueBossTimer, 
    trueBossPosition, 
    trueBossCell,
    trueBossTargetCell,
    trueBossAction,
    trueBossAbilityCount,
    resetTrueBossTimer,
    gameStatus,
    isFlagMode,
    board,
  } = useMinesweeper();
  const { trueFinalFight, artStyle } = useSettings();
  const [cooldown, setCooldown] = useState(0);
  const [mineRotation, setMineRotation] = useState(0);
  const [boardRect, setBoardRect] = useState<DOMRect | null>(null);
  const theme = getTrueBossTheme(artStyle);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  useEffect(() => {
    if (!trueBossActive || gameStatus !== "playing") return;
    const updateBoardRect = () => {
      const grid = document.querySelector("[data-board-grid]") as HTMLElement | null;
      if (grid) setBoardRect(grid.getBoundingClientRect());
    };
    updateBoardRect();
    const grid = document.querySelector("[data-board-grid]");
    const observer = grid ? new ResizeObserver(updateBoardRect) : null;
    if (grid && observer) observer.observe(grid);
    window.addEventListener("resize", updateBoardRect);
    window.addEventListener("scroll", updateBoardRect, true);
    const spinInterval = setInterval(() => {
      setMineRotation(prev => (prev + 5) % 360);
    }, 50);
    return () => {
      clearInterval(spinInterval);
      observer?.disconnect();
      window.removeEventListener("resize", updateBoardRect);
      window.removeEventListener("scroll", updateBoardRect, true);
    };
  }, [trueBossActive, gameStatus, board.length]);

  if (!trueFinalFight || !trueBossActive || gameStatus !== "playing") return null;

  const handleClick = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (cooldown === 0) {
      resetTrueBossTimer();
      setCooldown(8);
    }
  };

  const displayNumber = Math.ceil(trueBossTimer);
  const shouldAllowClickThrough = cooldown > 0 || isFlagMode;
  const isCritical = trueBossTimer <= 3;
  const isAttackActive = trueBossAction === "charging" || trueBossAction === "dashing";
  const actionLabel = TRUE_BOSS_ACTION_LABELS[trueBossAction] || "UNKNOWN SIGNAL";
  const timerPercent = Math.max(0, Math.min(100, (trueBossTimer / 10) * 100));
  const cellCenter = (cell: { row: number; col: number } | null) => {
    if (!cell || !boardRect || !board.length || !board[0]?.length) return null;
    return {
      x: boardRect.left + (cell.col + 0.5) * (boardRect.width / board[0].length),
      y: boardRect.top + (cell.row + 0.5) * (boardRect.height / board.length),
    };
  };
  const bossCenter = cellCenter(trueBossCell) || trueBossPosition;
  const targetCenter = cellCenter(trueBossTargetCell);

  return (
    <>
      <style>{`
        @keyframes tenCharge { 0%,100% { opacity:.25; stroke-dashoffset:0 } 50% { opacity:1; stroke-dashoffset:24 } }
        @keyframes tenImpact { 0% { transform:scale(.5); opacity:1 } 100% { transform:scale(2); opacity:0 } }
        @keyframes tenShake { 0%,100% { transform:translate(0,0) } 25% { transform:translate(-2px,1px) } 75% { transform:translate(2px,-1px) } }
        @keyframes tenScan { 0% { transform:translateY(-100%) } 100% { transform:translateY(100vh) } }
        @keyframes tenHudIn { 0% { opacity:0; transform:translateY(-10px) } 100% { opacity:1; transform:translateY(0) } }
        @keyframes tenWarning { 0%,100% { opacity:.25 } 50% { opacity:.75 } }
        @keyframes tenReticle { 0% { transform:scale(.65) rotate(0deg); opacity:.2 } 50% { opacity:1 } 100% { transform:scale(1.15) rotate(180deg); opacity:.1 } }
        @keyframes tenBurst { 0% { transform:scale(.5); opacity:.8 } 100% { transform:scale(2.5); opacity:0 } }
        @media (prefers-reduced-motion: reduce) {
          .ten-motion { animation: none !important; transition: none !important; }
        }
      `}</style>

      {/* Ten's warning state is intentionally global: the attack should feel
          like it is interrupting the whole board, not just moving a sprite. */}
      {(isCritical || trueBossAction === "scrambling") && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-[95] ten-motion"
          style={{
            background: isCritical
              ? `radial-gradient(circle at center, transparent 42%, ${theme.danger}22 100%)`
              : `repeating-linear-gradient(0deg, transparent 0 5px, ${theme.accent}09 6px 7px)`,
            border: isCritical ? `2px solid ${theme.danger}55` : `1px solid ${theme.accent}55`,
            animation: isCritical ? "tenWarning 1s ease-in-out infinite" : undefined,
            mixBlendMode: "screen",
          }}
        >
          {trueBossAction === "scrambling" && (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                height: "28%",
                background: `linear-gradient(180deg, transparent, ${theme.accent}44 48%, ${theme.accent}10 52%, transparent)`,
                animation: "tenScan 1.6s linear infinite",
              }}
            />
          )}
        </div>
      )}

      {/* Fight HUD */}
      <div
        className="fixed pointer-events-none z-[102] ten-motion"
        style={{
          top: "max(12px, env(safe-area-inset-top))",
          right: "max(12px, env(safe-area-inset-right))",
          width: "min(280px, calc(100vw - 24px))",
          padding: "12px",
          border: `1px solid ${theme.primary}88`,
          borderRadius: 5,
          background: `linear-gradient(135deg, ${theme.panelStrong}, ${theme.panel})`,
          color: theme.text,
          fontFamily: theme.fontFamily,
          boxShadow: `0 0 28px ${theme.primary}33, inset 0 0 22px ${theme.grid}`,
          backdropFilter: "blur(10px)",
          animation: "tenHudIn .4s ease-out",
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <div style={{ color: theme.muted, fontSize: 9, fontWeight: 900, letterSpacing: ".22em" }}>
              TRUE FINAL // LIVE
            </div>
            <div style={{ fontSize: 17, fontWeight: 950, letterSpacing: ".08em" }}>TEN</div>
          </div>
          <div
            style={{
              padding: "3px 6px",
              border: `1px solid ${isCritical ? theme.danger : theme.accent}99`,
              color: isCritical ? theme.danger : theme.accent,
              fontSize: 8,
              fontWeight: 900,
              letterSpacing: ".14em",
              animation: isCritical ? "tenWarning .65s ease-in-out infinite" : undefined,
            }}
          >
            {isCritical ? "CRITICAL" : "HOSTILE"}
          </div>
        </div>

        <div className="mt-3 flex items-end justify-between">
          <div>
            <div style={{ color: theme.muted, fontSize: 8, fontWeight: 900, letterSpacing: ".18em" }}>COUNTDOWN</div>
            <div style={{ color: theme.numberColors[displayNumber] || theme.primary, fontSize: 27, lineHeight: 1, fontWeight: 950 }}>
              {displayNumber}
              <span style={{ color: theme.muted, fontSize: 12, marginLeft: 3 }}>/ 10</span>
            </div>
          </div>
          <div style={{ textAlign: "right", color: theme.muted, fontSize: 8, lineHeight: 1.5 }}>
            <div>ATTACK {String(trueBossAbilityCount).padStart(2, "0")}</div>
            <div>{cooldown > 0 ? `RESET LOCKED ${cooldown}s` : "RESET READY"}</div>
          </div>
        </div>

        <div style={{ height: 5, marginTop: 10, overflow: "hidden", border: `1px solid ${theme.grid}`, background: `${theme.primary}18` }}>
          <div
            style={{
              width: `${timerPercent}%`,
              height: "100%",
              background: isCritical ? theme.danger : theme.primary,
              boxShadow: `0 0 10px ${isCritical ? theme.danger : theme.primary}`,
              transition: "width .25s linear, background .2s ease",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            marginTop: 10,
            color: isAttackActive || trueBossAction === "scrambling" ? theme.danger : theme.accent,
            fontSize: 9,
            fontWeight: 900,
            letterSpacing: ".13em",
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor", boxShadow: "0 0 9px currentColor" }} />
          {actionLabel}
        </div>
      </div>

      {targetCenter && bossCenter && isAttackActive && (
        <svg
          aria-hidden="true"
          style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 101, pointerEvents: "none", overflow: "visible" }}
        >
          <defs>
            <linearGradient id="ten-attack-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={theme.primary} stopOpacity=".1" />
              <stop offset="50%" stopColor={theme.accent} stopOpacity=".95" />
              <stop offset="100%" stopColor={theme.danger} stopOpacity=".9" />
            </linearGradient>
            <filter id="ten-attack-glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <line
            x1={bossCenter.x}
            y1={bossCenter.y}
            x2={targetCenter.x}
            y2={targetCenter.y}
            stroke="url(#ten-attack-gradient)"
            strokeWidth={trueBossAction === "dashing" ? 7 : 2}
            strokeDasharray={trueBossAction === "dashing" ? "1 5" : "8 8"}
            filter="url(#ten-attack-glow)"
            style={{ animation: "tenCharge .35s linear infinite" }}
          />
          <circle cx={targetCenter.x} cy={targetCenter.y} r="25" fill="none" stroke={theme.danger} strokeOpacity=".32" strokeWidth="1" strokeDasharray="2 8" style={{ animation: "tenReticle 1s linear infinite" }} />
          <circle cx={targetCenter.x} cy={targetCenter.y} r="17" fill={`${theme.danger}12`} stroke={theme.accent} strokeWidth="2" strokeDasharray="4 4" />
          <path
            d={`M ${targetCenter.x - 28} ${targetCenter.y} H ${targetCenter.x - 12} M ${targetCenter.x + 12} ${targetCenter.y} H ${targetCenter.x + 28} M ${targetCenter.x} ${targetCenter.y - 28} V ${targetCenter.y - 12} M ${targetCenter.x} ${targetCenter.y + 12} V ${targetCenter.y + 28}`}
            stroke={theme.accent}
            strokeWidth="2"
            opacity=".85"
          />
        </svg>
      )}

      {trueBossAction === "scrambling" && bossCenter && (
        <div
          aria-hidden="true"
          className="fixed pointer-events-none z-[103] ten-motion"
          style={{
            left: bossCenter.x,
            top: bossCenter.y,
            width: 90,
            height: 90,
            transform: "translate(-50%, -50%)",
            border: `2px solid ${theme.danger}`,
            borderRadius: "50%",
            boxShadow: `0 0 12px ${theme.danger}, 0 0 42px ${theme.accent}88`,
            animation: "tenBurst 1.5s ease-out forwards",
          }}
        />
      )}

      <div 
        className="fixed z-[100]"
        style={{
          left: `${bossCenter.x}px`,
          top: `${bossCenter.y}px`,
          transform: 'translate(-50%, -50%)',
          transition: trueBossAction === "dashing" ? 'none' : 'left 0.35s ease-out, top 0.35s ease-out',
          pointerEvents: shouldAllowClickThrough ? 'none' : 'auto'
        }}
      >
        <div 
          className={`relative cursor-pointer flex items-center justify-center w-14 h-14 ${cooldown > 0 ? 'opacity-50' : 'hover:scale-110 active:scale-95'} ${trueBossAction === "scrambling" ? "animate-pulse" : ""}`}
          onClick={handleClick}
            role="button"
            tabIndex={cooldown === 0 && !isFlagMode ? 0 : -1}
            aria-label={`Ten countdown ${displayNumber}. ${cooldown > 0 ? `Reset locked for ${cooldown} seconds` : "Reset ready"}`}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && cooldown === 0 && !isFlagMode) {
                e.preventDefault();
                handleClick();
              }
            }}
          title={`Ten — click to reset (${cooldown > 0 ? `${cooldown}s cooldown` : "ready"})`}
        >
          <div 
            className="absolute inset-0 flex items-center justify-center"
            style={{ transform: `rotate(${mineRotation}deg)`, animation: trueBossAction === "scrambling" ? "tenShake .12s linear infinite" : undefined }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-12 h-12 opacity-75" fill="none" stroke="#1a1a1a" strokeWidth="2">
              <circle cx="12" cy="12" r="6" fill="#2a2a2a" stroke="#1a1a1a" />
              <line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" />
              <line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" /><line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
              <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" /><line x1="16.24" y1="7.76" x2="19.07" y2="4.93" />
            </svg>
          </div>
          <div className="flex flex-col items-center z-10">
            <span 
              className={`text-xl font-bold select-none ${trueBossTimer <= 3 ? 'animate-pulse' : ''}`}
              style={{ color: theme.numberColors[displayNumber] || theme.primary, textShadow: `0 0 5px ${theme.numberColors[displayNumber] || theme.primary}88, 1px 1px 2px rgba(255,255,255,0.8)` }}
            >
              {displayNumber}
            </span>
            {trueBossAction === "scrambling" && <span className="text-[7px] font-black text-red-600">GLITCH</span>}
          </div>
          {cooldown > 0 && (
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/80 px-1.5 py-0.5 rounded text-xs text-white">
              {cooldown}s
            </div>
          )}
          {trueBossAction !== "idle" && (
            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/80 px-1.5 py-0.5 rounded text-[9px] font-bold text-white">
              {actionLabel}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default TrueBoss;
