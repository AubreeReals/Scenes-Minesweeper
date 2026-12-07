import React, { useEffect, useMemo, useState } from "react";
import { NineBossAction, useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useSettings } from "../../lib/stores/useSettings";

const ACTION_LABELS: Record<NineBossAction, string> = {
  idle: "",
  charging: "MOVING",
  dashing: "NINE MOVES",
  frenzy: "NINE BREAKS LOOSE",
  stunned: "NINE STUNNED",
  misplacing: "MINES SHIFT",
  fakeFlag: "FALSE FLAG",
  removingFlags: "FLAGS LOST",
};

const NineBossEffects: React.FC = () => {
  const {
    board,
    bossFightActive,
    bossPosition,
    bossAction,
    bossAbilityCount,
    bossFlashingCells,
  } = useMinesweeper();
  const { artStyle } = useSettings();
  const [boardRect, setBoardRect] = useState<DOMRect | null>(null);
  const [actionPopupVisible, setActionPopupVisible] = useState(false);

  useEffect(() => {
    if (!bossFightActive) return;
    const update = () => {
      const grid = document.querySelector("[data-board-grid]") as HTMLElement | null;
      if (grid) setBoardRect(grid.getBoundingClientRect());
    };
    update();
    const grid = document.querySelector("[data-board-grid]");
    const resizeObserver = grid ? new ResizeObserver(update) : null;
    if (grid && resizeObserver) resizeObserver.observe(grid);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [bossFightActive, board.length]);

  useEffect(() => {
    if (!bossFightActive || bossAction === "idle") {
      setActionPopupVisible(false);
      return;
    }
    setActionPopupVisible(true);
    const timeout = window.setTimeout(() => setActionPopupVisible(false), 1450);
    return () => window.clearTimeout(timeout);
  }, [bossAction, bossAbilityCount, bossFightActive]);

  const cellMetrics = useMemo(() => {
    if (!boardRect || !board.length) return null;
    const rows = board.length;
    const cols = board[0]?.length ?? 1;
    return {
      width: boardRect.width / cols,
      height: boardRect.height / rows,
      center: (row: number, col: number) => ({
        x: boardRect.left + (col + 0.5) * (boardRect.width / cols),
        y: boardRect.top + (row + 0.5) * (boardRect.height / rows),
      }),
    };
  }, [boardRect, board]);

  if (!bossFightActive || !bossPosition || !cellMetrics) return null;

  const targetCenter = bossFlashingCells.target
    ? cellMetrics.center(bossFlashingCells.target.row, bossFlashingCells.target.col)
    : null;
  const currentCenter = bossFlashingCells.current
    ? cellMetrics.center(bossFlashingCells.current.row, bossFlashingCells.current.col)
    : null;
  const baseStyle = artStyle.includes("-inverted") ? artStyle.split("-inverted")[0] : artStyle;
  const bossTheme: Record<string, { color: string; fontFamily: string; glow: string; panel: string }> = {
    modern: { color: "#7c3aed", fontFamily: "system-ui, sans-serif", glow: "rgba(124,58,237,.85)", panel: "rgba(46,16,86,.94)" },
    classic: { color: "#000080", fontFamily: "Courier, monospace", glow: "rgba(0,0,128,.55)", panel: "rgba(192,192,192,.96)" },
    google: { color: "#4285F4", fontFamily: "Google Sans, Arial, sans-serif", glow: "rgba(66,133,244,.8)", panel: "rgba(255,255,255,.96)" },
    oneshot: { color: "#facc15", fontFamily: "monospace", glow: "rgba(250,204,21,.85)", panel: "rgba(25,12,2,.95)" },
    mlg: { color: "#facc15", fontFamily: "Impact, Arial Black, sans-serif", glow: "rgba(250,204,21,.8)", panel: "rgba(0,0,0,.94)" },
    weathergirl: { color: "#2D40C2", fontFamily: "Arial, sans-serif", glow: "rgba(45,64,194,.75)", panel: "rgba(162,179,192,.95)" },
    spokenfor: { color: "#ec4899", fontFamily: '"Comic Sans MS", "Marker Felt", cursive', glow: "rgba(236,72,153,.8)", panel: "rgba(80,10,50,.94)" },
    skatingrease: { color: "#ff1493", fontFamily: "Arial, sans-serif", glow: "rgba(255,20,147,.9)", panel: "rgba(0,0,0,.94)" },
    nullscapes: { color: "#fff", fontFamily: "monospace", glow: "rgba(255,255,255,.9)", panel: "rgba(5,8,15,.96)" },
  };
  const theme = bossTheme[baseStyle] || bossTheme.modern;

  return (
    <>
      <style>{`
        @keyframes nineCharge {
          0%, 100% { opacity: .3; stroke-dashoffset: 0; }
          50% { opacity: 1; stroke-dashoffset: 24; }
        }
        @keyframes nineDashFlash {
          0% { opacity: .2; transform: scale(.7); }
          45% { opacity: 1; transform: scale(1.2); }
          100% { opacity: 0; transform: scale(1.8); }
        }
        @keyframes nineHudPulse {
          0%, 100% { box-shadow: 0 0 0 rgba(168,85,247,0); }
          50% { box-shadow: 0 0 22px rgba(168,85,247,.42); }
        }
      `}</style>

      {/* Travel telegraph: Nine and its destination are linked before the dash. */}
      {bossAction === "charging" && currentCenter && targetCenter && (
        <svg
          aria-hidden="true"
          style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 41, pointerEvents: "none", overflow: "visible" }}
        >
          <line
            x1={currentCenter.x}
            y1={currentCenter.y}
            x2={targetCenter.x}
            y2={targetCenter.y}
            stroke="rgba(168,85,247,.9)"
            strokeWidth="2"
            strokeDasharray="8 8"
            style={{ animation: "nineCharge .45s linear infinite" }}
          />
          <circle cx={targetCenter.x} cy={targetCenter.y} r={Math.max(cellMetrics.width * .34, 12)} fill="none" stroke="rgba(255,255,255,.9)" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx={targetCenter.x} cy={targetCenter.y} r={Math.max(cellMetrics.width * .16, 6)} fill="rgba(168,85,247,.35)" />
        </svg>
      )}

      {/* Frenzy route: short, violent hops across the board before Nine
          settles into the fully covered destination. */}
      {bossAction === "frenzy" && currentCenter && targetCenter && (
        <svg
          aria-hidden="true"
          style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 41, pointerEvents: "none", overflow: "visible" }}
        >
          <line
            x1={currentCenter.x}
            y1={currentCenter.y}
            x2={targetCenter.x}
            y2={targetCenter.y}
            stroke={theme.color}
            strokeWidth={Math.max(2, cellMetrics.width * .08)}
            strokeDasharray="3 7"
            strokeLinecap="round"
            opacity=".8"
          />
          <circle cx={targetCenter.x} cy={targetCenter.y} r={Math.max(cellMetrics.width * .3, 12)} fill="none" stroke={theme.color} strokeWidth="2" strokeDasharray="2 5" />
        </svg>
      )}

      {/* Dash trail and destination burst. */}
      {bossAction === "dashing" && currentCenter && targetCenter && (
        <svg
          aria-hidden="true"
          style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 41, pointerEvents: "none", overflow: "visible" }}
        >
          <line x1={currentCenter.x} y1={currentCenter.y} x2={targetCenter.x} y2={targetCenter.y} stroke="rgba(168,85,247,.7)" strokeWidth={Math.max(3, cellMetrics.width * .12)} strokeLinecap="round" opacity=".55" />
          <circle cx={targetCenter.x} cy={targetCenter.y} r={Math.max(cellMetrics.width * .35, 14)} fill="none" stroke="white" strokeWidth="3" style={{ animation: "nineDashFlash .45s ease-out forwards" }} />
        </svg>
      )}

      {/* A deliberately brief, low-information popup replaces the permanent
          ability HUD. Its position drifts so the fight cannot be read from a
          fixed status panel. */}
      {actionPopupVisible && bossAction !== "idle" && (
        <div
          role="status"
          style={{
            position: "fixed",
            left: `${18 + ((bossAbilityCount * 29) % 64)}%`,
            top: `${18 + ((bossAbilityCount * 17) % 55)}%`,
            transform: "translate(-50%, -50%)",
            padding: "5px 9px",
            border: `1px solid ${theme.color}`,
            borderRadius: 3,
            background: theme.panel,
            color: theme.color,
            fontFamily: theme.fontFamily,
            fontSize: 10,
            fontWeight: 900,
            letterSpacing: ".14em",
            boxShadow: `0 0 16px ${theme.glow}`,
            pointerEvents: "none",
            zIndex: 45,
            animation: "nineHudPulse .8s ease-in-out infinite",
          }}
        >
          {ACTION_LABELS[bossAction]}
        </div>
      )}
    </>
  );
};

export default NineBossEffects;