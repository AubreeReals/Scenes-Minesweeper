import React, { useEffect, useRef, useState, useCallback } from "react";
import { useInfluence } from "../../lib/stores/useInfluence";
import { useSettings } from "../../lib/stores/useSettings";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { publicAssetUrl } from "@/lib/utils";

/* ─── Starfield background ─────────────────────────────────────────── */
const STAR_COUNT = 120;
const STARS = Array.from({ length: STAR_COUNT }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: 0.5 + Math.random() * 1.5,
  opacity: 0.3 + Math.random() * 0.7,
  twinkleDelay: Math.random() * 3,
}));

/* ─── Starfield background (scoped to board area) ──────────────────── */
const StarfieldBackground: React.FC = () => (
  <div
    style={{
      position: 'fixed', inset: 0, zIndex: 0,
      pointerEvents: 'none',
      background: '#000000',
    }}
  >
    {STARS.map(s => (
      <div
        key={s.id}
        style={{
          position: 'absolute',
          left: `${s.x}%`,
          top: `${s.y}%`,
          width: s.size,
          height: s.size,
          borderRadius: '50%',
          background: '#ffffff',
          ['--tw-op' as any]: s.opacity,
          opacity: s.opacity,
          animationName: 'twinkle',
          animationDuration: `${2 + s.twinkleDelay}s`,
          animationTimingFunction: 'ease-in-out',
          animationIterationCount: 'infinite',
          animationDelay: `${s.twinkleDelay}s`,
        }}
      />
    ))}
  </div>
);

/* ─── Static texture (used for CONTROL / VESSEL background) ───────── */
const StaticCanvas: React.FC<{ opacity?: number }> = ({ opacity = 0.6 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = 320;
    canvas.height = 240;
    let anim = 0;
    const draw = () => {
      const img = ctx.createImageData(320, 240);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() > 0.5 ? 180 + Math.floor(Math.random() * 75) : Math.floor(Math.random() * 80);
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      anim = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(anim);
  }, []);
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%',
        imageRendering: 'pixelated', opacity,
      }}
    />
  );
};

/* ─── VESSEL ghost cursor: spawns at screen edge, homes toward mouse ── */
const VesselCursor: React.FC = () => {
  const { vesselActive, setVesselActive } = useInfluence();
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const speedRef = useRef(0.005);
  const animRef = useRef<number>(0);
  const startedRef = useRef(false);
  const moveReadyRef = useRef(false); // 2-second freeze period

  useEffect(() => {
    if (!vesselActive) {
      startedRef.current = false;
      moveReadyRef.current = false;
      speedRef.current = 0.005;
      cancelAnimationFrame(animRef.current);
      setPos({ x: -200, y: -200 });
      return;
    }
    if (!startedRef.current) {
      startedRef.current = true;
      moveReadyRef.current = false;
      speedRef.current = 0.005;
      const w = window.innerWidth, h = window.innerHeight;
      const side = Math.floor(Math.random() * 4);
      setPos(
        side === 0 ? { x: Math.random() * w, y: -20 }
        : side === 1 ? { x: w + 20, y: Math.random() * h }
        : side === 2 ? { x: Math.random() * w, y: h + 20 }
        : { x: -20, y: Math.random() * h }
      );
      // Vessel is frozen for 2 seconds before it starts homing
      setTimeout(() => { moveReadyRef.current = true; }, 2000);
    }
    const animate = () => {
      if (moveReadyRef.current) {
        speedRef.current = Math.min(0.09, speedRef.current + 0.0006);
        const { x: tx, y: ty } = useInfluence.getState().controlMousePos;
        setPos(prev => ({
          x: prev.x + (tx - prev.x) * speedRef.current,
          y: prev.y + (ty - prev.y) * speedRef.current,
        }));
      }
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [vesselActive]);

  if (!vesselActive) return null;

  // Clicking the vessel dismisses it — no life penalty, it's a distraction
  const handleVesselClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setVesselActive(false);
  };

  // Deterministic "noisy" fill colors — no Math.random() in render (avoids flicker)
  const noiseColors = [
    '#c4c4c4','#e0e0e0','#a8a8a8','#d4d4d4','#b8b8b8','#f0f0f0',
    '#cccccc','#989898','#e8e8e8','#b0b0b0','#d8d8d8','#c0c0c0',
  ];

  return (
    <div
      onClick={handleVesselClick}
      style={{
        position: 'fixed',
        left: pos.x,
        top: pos.y,
        width: 24,
        height: 32,
        transform: 'translate(-50%,-50%)',
        cursor: 'none',
        zIndex: 9900,
        pointerEvents: 'auto',
      }}
    >
      <svg viewBox="0 0 24 32" width="24" height="32" style={{ filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.7))' }}>
        <rect x="4" y="0" width="16" height="22" rx="6" fill="none" stroke="rgba(200,200,200,0.9)" strokeWidth="1.5" />
        <line x1="12" y1="0" x2="12" y2="12" stroke="rgba(200,200,200,0.7)" strokeWidth="1" />
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={5 + (i % 4) * 3.5} y={2 + Math.floor(i / 4) * 3.5} width={3} height={3}
            fill={noiseColors[i]} fillOpacity={0.85} />
        ))}
        <rect x="9" y="23" width="6" height="9" rx="2" fill="none" stroke="rgba(200,200,200,0.7)" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

/* ─── DISCONNECT popup ──────────────────────────────────────────────── */
const DisconnectPopupLayer: React.FC = () => {
  const { disconnectPopups, disconnectActive, disconnectUntil, addDisconnectPopup, removeDisconnectPopup, addEclipseBar } = useInfluence();

  // Intercept all clicks globally during disconnect
  useEffect(() => {
    if (!disconnectActive) return;
    const handleClick = (e: MouseEvent) => {
      // Don't intercept clicks on the disconnect popups themselves
      if ((e.target as HTMLElement)?.closest?.('[data-disconnect-popup]')) return;
      e.stopPropagation();
      e.preventDefault();
      const popup = {
        id: Date.now() + Math.random(),
        x: Math.max(10, Math.min(window.innerWidth - 220, e.clientX - 100)),
        y: Math.max(10, Math.min(window.innerHeight - 120, e.clientY - 60)),
        imageIndex: Math.floor(Math.random() * 4),
        canClose: false,
      };
      useInfluence.getState().addDisconnectPopup(popup);
    };
    window.addEventListener('click', handleClick, true);
    return () => window.removeEventListener('click', handleClick, true);
  }, [disconnectActive]);

  const handlePopupClick = (id: number) => {
    const now = Date.now();
    const until = disconnectUntil ?? 0;
    if (now < until) {
      // Still locked — add to eclipse bar
      addEclipseBar(4);
      return;
    }
    removeDisconnectPopup(id);
  };

  return (
    <>
      {disconnectPopups.map(p => (
        <div
          key={p.id}
          data-disconnect-popup="true"
          onClick={() => handlePopupClick(p.id)}
          style={{
            position: 'fixed', left: p.x, top: p.y, zIndex: 9500,
            cursor: 'pointer', userSelect: 'none',
          }}
        >
          <img
            src={publicAssetUrl(`/influence_popup${p.imageIndex + 1}.png`)}
            alt="popup"
            style={{ width: 200, imageRendering: 'pixelated' }}
            draggable={false}
          />
        </div>
      ))}
    </>
  );
};

/* ─── STATIONARY popup layer ────────────────────────────────────────── */
const StationaryPopupLayer: React.FC = () => {
  const { stationaryPopups, removeStationaryPopup } = useInfluence();
  return (
    <>
      {stationaryPopups.map(p => (
        <div
          key={p.id}
          onClick={() => removeStationaryPopup(p.id)}
          style={{
            position: 'fixed',
            left: '50%',
            top: '40%',
            transform: 'translate(-50%, -50%)',
            zIndex: 9600,
            cursor: 'pointer',
          }}
        >
          <img
            src={publicAssetUrl(`/influence_popup${p.imageIndex + 1}.png`)}
            alt="stationary"
            style={{ width: 240, imageRendering: 'pixelated' }}
            draggable={false}
          />
        </div>
      ))}
    </>
  );
};

/* ─── ECLIPSE overlay (30s countdown) ──────────────────────────────── */
// Uses backdrop-filter (not html { filter }) so all fixed overlays above
// remain fully visible even as the board darkens to near-black.
const ECLIPSE_TEXTS = ["LOOK AT THE STARS", "ECLIPSE", "0_0", "ITS COLD"];

interface SpawnedText {
  id: number;
  text: string;
  x: number;
  y: number;
  scale: number;
  opacity: number;
}

const EclipseOverlay: React.FC = () => {
  const { isEclipse, eclipseCountdown } = useInfluence();
  const [texts, setTexts] = useState<SpawnedText[]>([]);

  // Interval ticks faster as time runs out, spawning more text
  useEffect(() => {
    if (!isEclipse) { setTexts([]); return; }
    const tick = () => {
      const cd = useInfluence.getState().eclipseCountdown;
      const t = Math.max(0, Math.min(1, 1 - cd / 30));
      const spawnCount = Math.floor(1 + t * 3); // 1→4 per tick
      const spawnChance = 0.35 + t * 0.65;      // 35%→100% per attempt
      setTexts(prev => {
        // Fade existing texts faster as eclipse deepens
        const fadeRate = 0.06 + t * 0.12;
        const filtered = prev
          .map(tx => ({ ...tx, opacity: tx.opacity - fadeRate }))
          .filter(tx => tx.opacity > 0);
        for (let i = 0; i < spawnCount; i++) {
          if (Math.random() < spawnChance) {
            filtered.push({
              id: Date.now() + Math.random() + i,
              text: ECLIPSE_TEXTS[Math.floor(Math.random() * ECLIPSE_TEXTS.length)],
              x: Math.random() * 82 + 4,
              y: Math.random() * 82 + 4,
              scale: 0.7 + Math.random() * 3.5,
              opacity: 1,
            });
          }
        }
        return filtered.slice(-50);
      });
    };
    const interval = setInterval(tick, 600);
    return () => clearInterval(interval);
  }, [isEclipse]);

  if (!isEclipse) return null;

  // Exponential curve — gentle start, brutal finish
  const t = Math.max(0, Math.min(1, 1 - eclipseCountdown / 30));
  const tExp = Math.pow(t, 0.55); // hits harder toward end

  const grayscale   = Math.min(1, tExp * 1.25);
  const brightness  = Math.max(0.06, 1 - tExp * 0.9);
  const darkOverlay = tExp * 0.78;
  const staticOp    = Math.min(0.7, tExp * 0.85);
  const panic       = eclipseCountdown <= 8;

  return (
    <>
      {/* Monochrome + brightness via backdrop-filter — game content behind is
          affected, but all z-index > 13500 overlays above are NOT filtered */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 13500, pointerEvents: 'none',
        backdropFilter: `grayscale(${grayscale.toFixed(3)}) brightness(${brightness.toFixed(3)})`,
        WebkitBackdropFilter: `grayscale(${grayscale.toFixed(3)}) brightness(${brightness.toFixed(3)})`,
        background: `rgba(0,0,0,${darkOverlay.toFixed(3)})`,
      }} />

      {/* Persistent static noise that grows throughout eclipse */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 13600,
        pointerEvents: 'none', overflow: 'hidden',
        opacity: staticOp,
      }}>
        <StaticCanvas opacity={1} />
      </div>

      {/* Panic: red vignette pulse in final 8 seconds */}
      {panic && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 13700, pointerEvents: 'none',
          background: `radial-gradient(ellipse at center, transparent 35%, rgba(160,0,0,${Math.min(0.7, 0.25 + (8 - eclipseCountdown) * 0.055)}) 100%)`,
          animation: 'eclipsePanic 0.45s ease-in-out infinite alternate',
        }} />
      )}

      {/* White bleed texts — at z:15000, well above all filters */}
      {texts.map(tx => (
        <div key={tx.id} style={{
          position: 'fixed',
          left: `${tx.x}%`,
          top: `${tx.y}%`,
          color: 'white',
          fontWeight: 900,
          letterSpacing: '0.3em',
          transform: `scaleX(${tx.scale.toFixed(2)})`,
          opacity: tx.opacity,
          pointerEvents: 'none',
          fontSize: '1.4rem',
          textShadow: '0 0 16px rgba(255,255,255,1), 0 0 40px rgba(255,255,255,0.6)',
          zIndex: 15000,
          whiteSpace: 'nowrap',
        }}>
          {tx.text}
        </div>
      ))}
    </>
  );
};

/* ─── ECLIPSE: numbers slowly become "?" ───────────────────────────── */
// Rendered above the backdrop-filter layer so they're always fully visible.
const QuestionMarkOverlay: React.FC = () => {
  const { isEclipse, eclipseCountdown } = useInfluence();
  const { board } = useMinesweeper();
  const [boardRect, setBoardRect] = useState<DOMRect | null>(null);
  const [revealedBg, setRevealedBg] = useState('rgb(200,200,200)');

  useEffect(() => {
    const update = () => {
      const el = document.querySelector('[data-board-grid]') as HTMLElement | null;
      if (el) setBoardRect(el.getBoundingClientRect());
      // Sample a revealed cell background so we can fully cover the real number
      if (board.length) {
        for (const row of board) {
          for (const cell of row) {
            if (cell.isRevealed && !cell.hasMine) {
              const dom = document.querySelector(`[data-cell-id="${cell.id}"]`) as HTMLElement | null;
              if (dom) { setRevealedBg(getComputedStyle(dom).backgroundColor); return; }
            }
          }
        }
      }
    };
    update();
    const id = setInterval(update, 800);
    return () => clearInterval(id);
  }, [board]);

  if (!isEclipse || !boardRect || !board.length) return null;
  const t = Math.max(0, Math.min(1, 1 - eclipseCountdown / 30));
  if (t < 0.15) return null;

  const rows = board.length;
  const cols = board[0]?.length ?? 1;
  const cellW = boardRect.width / cols;
  const cellH = boardRect.height / rows;

  return (
    <>
      {board.map((row, ri) =>
        row.map((cell, ci) => {
          if (!cell.isRevealed || cell.hasMine || cell.adjacentMines === 0) return null;
          // Staggered fade-in — each cell enters at a different time
          const delay = ((ri * 17 + ci * 11) % 100) / 100;
          const cellT = Math.max(0, (t - 0.15 - delay * 0.5) / 0.28);
          const opacity = Math.min(1, cellT);
          if (opacity < 0.02) return null;
          return (
            <div key={cell.id} style={{
              position: 'fixed',
              left: boardRect.left + ci * cellW,
              top: boardRect.top + ri * cellH,
              width: cellW,
              height: cellH,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              // Solid background fully covers the real number underneath
              background: opacity > 0.85 ? revealedBg : `rgba(128,128,128,${opacity * 0.9})`,
              color: 'white',
              fontWeight: 900,
              fontSize: cellW * 0.65,
              opacity,
              pointerEvents: 'none',
              zIndex: 14000,
              textShadow: '0 0 6px rgba(255,255,255,0.8)',
              boxSizing: 'border-box',
            }}>
              ?
            </div>
          );
        })
      )}
    </>
  );
};

/* ─── FAKE TILES overlay ────────────────────────────────────────────── */
const FakeTilesOverlay: React.FC = () => {
  const { fakeTiles, removeFakeTile, addEclipseBar } = useInfluence();
  const [boardRect, setBoardRect] = useState<DOMRect | null>(null);
  const [unrevealedBg, setUnrevealedBg] = useState('rgb(192,192,192)');
  const [revealedBg, setRevealedBg] = useState('rgb(240,240,240)');
  const { board } = useMinesweeper();

  useEffect(() => {
    const update = () => {
      const grid = document.querySelector('[data-board-grid]');
      if (!grid || !board.length) return;
      setBoardRect(grid.getBoundingClientRect());
      // Sample an actual unrevealed cell background to match board theme
      let foundUnrevealed = false, foundRevealed = false;
      for (const row of board) {
        for (const cell of row) {
          if (!foundUnrevealed && !cell.isRevealed) {
            const el = document.querySelector(`[data-cell-id="${cell.id}"]`) as HTMLElement | null;
            if (el) { setUnrevealedBg(getComputedStyle(el).backgroundColor); foundUnrevealed = true; }
          }
          if (!foundRevealed && cell.isRevealed && !cell.hasMine) {
            const el = document.querySelector(`[data-cell-id="${cell.id}"]`) as HTMLElement | null;
            if (el) { setRevealedBg(getComputedStyle(el).backgroundColor); foundRevealed = true; }
          }
          if (foundUnrevealed && foundRevealed) break;
        }
        if (foundUnrevealed && foundRevealed) break;
      }
    };
    update();
    const id = setInterval(update, 1500);
    window.addEventListener('resize', update);
    return () => { clearInterval(id); window.removeEventListener('resize', update); };
  }, [board]);

  if (!boardRect || fakeTiles.length === 0) return null;

  const rows = board.length;
  const cols = board[0]?.length ?? 1;
  const cellW = boardRect.width / cols;
  const cellH = boardRect.height / rows;

  const handleFakeTileClick = (id: string, e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if ('preventDefault' in e) e.preventDefault();
    addEclipseBar(15);
    removeFakeTile(id);
    document.body.classList.add('influence-static-flash');
    setTimeout(() => document.body.classList.remove('influence-static-flash'), 3000);
  };

  const numColors = ['','#0000ff','#006600','#cc0000','#000080','#800000','#008080','#000000','#808080'];

  return (
    <>
      {fakeTiles.map(ft => (
        <React.Fragment key={ft.id}>
          {/* Unrevealed fake tiles — identical to real unrevealed cells; static shimmer = tell */}
          {ft.cells.map(({ dr, dc }) => {
            const r = ft.row + dr, c = ft.col + dc;
            if (r < 0 || r >= rows || c < 0 || c >= cols) return null;
            return (
              <div
                key={`${ft.id}-u-${dr}-${dc}`}
                onClick={(e) => handleFakeTileClick(ft.id, e)}
                onTouchEnd={(e) => handleFakeTileClick(ft.id, e)}
                style={{
                  position: 'fixed',
                  left: boardRect.left + c * cellW,
                  top: boardRect.top + r * cellH,
                  width: cellW,
                  height: cellH,
                  background: unrevealedBg,
                  border: '1px solid rgba(0,0,0,0.1)',
                  zIndex: 8000,
                  cursor: 'pointer',
                  userSelect: 'none',
                  boxSizing: 'border-box',
                  animation: 'fakeTileStatic 0.15s steps(4) infinite',
                }}
              />
            );
          })}
          {/* Revealed-style number cells around the fake shapes */}
          {(ft.numberCells ?? []).map(({ dr, dc, num }) => {
            const r = ft.row + dr, c = ft.col + dc;
            if (r < 0 || r >= rows || c < 0 || c >= cols) return null;
            return (
              <div
                key={`${ft.id}-n-${dr}-${dc}`}
                style={{
                  position: 'fixed',
                  left: boardRect.left + c * cellW,
                  top: boardRect.top + r * cellH,
                  width: cellW,
                  height: cellH,
                  background: revealedBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: cellW * 0.55,
                  fontWeight: 700,
                  color: numColors[num] ?? '#0000ff',
                  zIndex: 7999,
                  pointerEvents: 'none',
                  userSelect: 'none',
                  boxSizing: 'border-box',
                }}
              >
                {num}
              </div>
            );
          })}
        </React.Fragment>
      ))}
    </>
  );
};

/* ─── CONTROL: vision circle — clear INSIDE, static+dark OUTSIDE ─── */
const ControlOverlay: React.FC = () => {
  const { controlActive, controlMousePos } = useInfluence();
  if (!controlActive) return null;
  const radius = Math.min(window.innerWidth, window.innerHeight) * 0.175;
  const cx = controlMousePos.x;
  const cy = controlMousePos.y;
  // CSS mask: transparent inside circle (element hidden), black outside (element visible)
  const maskValue = `radial-gradient(circle ${radius}px at ${cx}px ${cy}px, transparent ${radius - 1}px, black ${radius}px)`;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9200, pointerEvents: 'none' }}>
      {/* Dark overlay — only outside the circle */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'rgba(0,0,0,0.88)',
        WebkitMaskImage: maskValue,
        maskImage: maskValue,
      }} />
      {/* Static noise — only outside the circle */}
      <div style={{
        position: 'absolute', inset: 0, overflow: 'hidden',
        WebkitMaskImage: maskValue,
        maskImage: maskValue,
      }}>
        <StaticCanvas opacity={0.55} />
      </div>
    </div>
  );
};

/* ─── MODIFICATION: blur overlay on numbers ───────────────────────── */
const ModificationOverlay: React.FC = () => {
  const { modificationActive, blurredTiles, darkenedTiles } = useInfluence();
  if (!modificationActive || (blurredTiles.length === 0 && darkenedTiles.length === 0)) return null;
  const blurSelector = blurredTiles.map(id => `[data-cell-id="${id}"] > *`).join(', ');
  const darkSelector = darkenedTiles.map(id => `[data-cell-id="${id}"] > *`).join(', ');
  return (
    <style>{`
      ${blurSelector.length ? `${blurSelector} { filter: blur(3px) !important; }` : ''}
      ${darkSelector.length ? `${darkSelector} { color: #222222 !important; text-shadow: none !important; }` : ''}
    `}</style>
  );
};

/* ─── HAZE: saturation + monochrome ────────────────────────────────── */
const HazeOverlay: React.FC = () => {
  const { hazeActive } = useInfluence();
  if (!hazeActive) return null;
  return (
    <style>{`html { filter: saturate(2) grayscale(0.65) contrast(1.2) !important; }`}</style>
  );
};

/* ─── Static flash (after fake tile click) ─────────────────────────── */
const StaticFlashOverlay: React.FC = () => {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setActive(document.body.classList.contains('influence-static-flash'));
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  if (!active) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9100, pointerEvents: 'none' }}>
      <StaticCanvas opacity={0.85} />
    </div>
  );
};

/* ─── Main InfluenceEffects component ──────────────────────────────── */
const InfluenceEffects: React.FC = () => {
  const { theInfluence } = useSettings();
  const {
    phase, eclipseBar, isEclipse, eclipseCountdown,
    controlActive, vesselActive, setControlMousePos,
    disconnectActive,
  } = useInfluence();

  // Track mouse globally for CONTROL + VESSEL
  useEffect(() => {
    if (!theInfluence) return;
    const handle = (e: MouseEvent) => {
      useInfluence.getState().setControlMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handle);
    return () => window.removeEventListener('mousemove', handle);
  }, [theInfluence]);

  if (!theInfluence || (phase !== 'active' && phase !== 'briefing')) return null;

  const showStarry = phase === 'active';

  return (
    <>
      {/* Global keyframes */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: var(--tw-op, 0.5); }
          50% { opacity: calc(var(--tw-op, 0.5) * 0.3); }
        }
        @keyframes fakeTileStatic {
          0% { filter: brightness(0.9); }
          100% { filter: brightness(1.1); }
        }
        @keyframes eclipsePanic {
          from { opacity: 0.5; }
          to   { opacity: 1.0; }
        }
        @keyframes eclipseCountdownPulse {
          0%, 100% { transform: scale(1);   opacity: 1; }
          50%       { transform: scale(1.15); opacity: 0.7; }
        }
      `}</style>

      {/* StarfieldBackground is rendered directly inside the page wrapper
          in App.tsx (position: absolute, z-index: -1) so it sits behind
          all game content. Nothing to render here. */}

      {/* Eclipse Bar HUD — switches to countdown timer once eclipse starts */}
      {showStarry && !isEclipse && (
        <div
          style={{
            position: 'fixed', bottom: 16, right: 16, zIndex: 9000,
            display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4,
          }}
        >
          <span style={{ color: '#a78bfa', fontSize: 11, fontWeight: 700, letterSpacing: '0.15em', textShadow: '0 0 8px rgba(167,139,250,0.8)' }}>
            ECLIPSE
          </span>
          <div style={{ width: 120, height: 8, background: 'rgba(30,0,60,0.8)', borderRadius: 4, border: '1px solid #7c3aed', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${eclipseBar}%`,
                background: eclipseBar >= 50
                  ? 'linear-gradient(90deg, #7c3aed, #dc2626)'
                  : 'linear-gradient(90deg, #4c1d95, #7c3aed)',
                transition: 'width 0.5s ease, background 1s ease',
                boxShadow: '0 0 6px rgba(124,58,237,0.8)',
              }}
            />
          </div>
        </div>
      )}

      {/* Eclipse Countdown HUD — replaces the bar; always above all eclipse effects */}
      {showStarry && isEclipse && (
        <div
          style={{
            position: 'fixed', bottom: 12, right: 12, zIndex: 16000,
            display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2,
            pointerEvents: 'none',
          }}
        >
          <span style={{
            color: eclipseCountdown <= 8 ? '#ff3333' : '#ffffff',
            fontSize: 10, fontWeight: 700, letterSpacing: '0.2em',
            textShadow: eclipseCountdown <= 8
              ? '0 0 12px rgba(255,50,50,1)'
              : '0 0 8px rgba(255,255,255,0.8)',
          }}>
            ECLIPSE
          </span>
          <span style={{
            color: eclipseCountdown <= 8 ? '#ff2222' : '#ffffff',
            fontSize: eclipseCountdown <= 5 ? 38 : 32,
            fontWeight: 900,
            lineHeight: 1,
            textShadow: eclipseCountdown <= 8
              ? '0 0 20px rgba(255,0,0,0.9), 0 0 40px rgba(255,0,0,0.5)'
              : '0 0 16px rgba(255,255,255,0.9)',
            animation: eclipseCountdown <= 8 ? 'eclipseCountdownPulse 0.5s ease-in-out infinite' : 'none',
          }}>
            {eclipseCountdown}
          </span>
        </div>
      )}

      {/* Ability overlays */}
      <ModificationOverlay />
      <HazeOverlay />
      <ControlOverlay />
      <VesselCursor />
      <FakeTilesOverlay />
      <DisconnectPopupLayer />
      <StationaryPopupLayer />
      <EclipseOverlay />
      <QuestionMarkOverlay />
      <StaticFlashOverlay />
    </>
  );
};

export default InfluenceEffects;
