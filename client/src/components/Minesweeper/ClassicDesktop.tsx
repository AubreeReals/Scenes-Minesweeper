import React, { useEffect, useRef, useState } from "react";
import { publicAssetUrl } from "@/lib/utils";

const DesktopIcon = ({
  icon,
  label,
  onDoubleClick,
  draggable,
  onDragStart,
}: {
  icon: React.ReactNode;
  label: string;
  onDoubleClick?: () => void;
  draggable?: boolean;
  onDragStart?: React.DragEventHandler<HTMLButtonElement>;
}) => (
  <button
    type="button"
    className="classic-desktop-icon"
    onDoubleClick={onDoubleClick}
    draggable={draggable}
    onDragStart={onDragStart}
    title={label}
  >
    <span className="classic-desktop-icon-art">{icon}</span>
    <span className="classic-desktop-icon-label">{label}</span>
  </button>
);

type ClassicApp = "computer" | "notepad" | "control-panel" | "shutdown" | null;

const ClassicDesktop: React.FC<{ onFocusGame?: () => void }> = ({ onFocusGame }) => {
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [activeApp, setActiveApp] = useState<ClassicApp>(null);
  const [computerInTrash, setComputerInTrash] = useState(false);
  const [easterEggPhase, setEasterEggPhase] = useState<"idle" | "blackout" | "video" | "crashed">("idle");
  const [clock, setClock] = useState(() => new Date());
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const clockTimer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    if (easterEggPhase !== "blackout") return;
    const timer = window.setTimeout(() => setEasterEggPhase("video"), 15000);
    return () => window.clearTimeout(timer);
  }, [easterEggPhase]);

  useEffect(() => {
    if (easterEggPhase !== "video" || !videoRef.current) return;
    const video = videoRef.current;
    video.play().catch(() => {
      // Browsers can reject delayed unmuted autoplay. The easter egg still
      // proceeds visually if that happens.
      video.muted = true;
      void video.play();
    });
  }, [easterEggPhase]);

  const openApp = (app: Exclude<ClassicApp, null>) => {
    setStartMenuOpen(false);
    setActiveApp(app);
  };

  const emptyTrash = () => {
    if (!computerInTrash || easterEggPhase !== "idle") return;
    setComputerInTrash(false);
    setEasterEggPhase("blackout");
  };

  const renderAppWindow = () => {
    if (!activeApp) return null;
    const titles: Record<Exclude<ClassicApp, null>, string> = {
      computer: "My Computer",
      notepad: "Notepad",
      "control-panel": "Control Panel",
      shutdown: "Shut Down Windows",
    };

    return (
      <div className="classic-mini-window" role="dialog" aria-label={titles[activeApp]}>
        <div className="classic-mini-window-title">
          <strong>{titles[activeApp]}</strong>
          <button type="button" onClick={() => setActiveApp(null)} aria-label="Close window">×</button>
        </div>
        <div className="classic-mini-window-body">
          {activeApp === "computer" && (
            <>
              <div className="classic-mini-file"><span className="classic-mini-folder" />3½ Floppy (A:)</div>
              <div className="classic-mini-file"><span className="classic-mini-folder" />Local Disk (C:)</div>
              <div className="classic-mini-file"><span className="classic-mini-folder" />Control Panel</div>
            </>
          )}
          {activeApp === "notepad" && (
            <textarea aria-label="Notepad" defaultValue={"Welcome to Windows 98 Notepad.\n\nThere is no internet here.\nProbably for the best."} />
          )}
          {activeApp === "control-panel" && (
            <div className="classic-control-panel">
              <button type="button" onClick={() => setActiveApp(null)}>Display</button>
              <button type="button" onClick={() => setActiveApp(null)}>Mouse</button>
              <button type="button" onClick={() => setActiveApp(null)}>Sounds</button>
            </div>
          )}
          {activeApp === "shutdown" && (
            <div className="classic-shutdown-copy">
              <p>It is now safe to turn off your computer.</p>
              <button type="button" onClick={() => setActiveApp(null)}>Cancel</button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="classic-desktop-layer" aria-label="Windows 98 desktop">
      <div className="classic-desktop-icons">
        <DesktopIcon
          label="My Computer"
          draggable
          onDragStart={(event) => event.dataTransfer.setData("application/x-classic-icon", "my-computer")}
          onDoubleClick={() => openApp("computer")}
          icon={
            <span className="classic-desktop-computer" aria-hidden="true">
              <span />
            </span>
          }
        />
        <DesktopIcon
          label="Recycle Bin"
          icon={
            <span
              className={`classic-desktop-bin ${computerInTrash ? "is-full" : ""}`}
              aria-hidden="true"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (event.dataTransfer.getData("application/x-classic-icon") === "my-computer") {
                  setComputerInTrash(true);
                }
              }}
              onContextMenu={(event) => {
                event.preventDefault();
                emptyTrash();
              }}
              onDoubleClick={emptyTrash}
            />
          }
        />
        <DesktopIcon
          label="Minesweeper"
          onDoubleClick={onFocusGame}
          icon={<span className="classic-desktop-mine" aria-hidden="true">✹</span>}
        />
        <DesktopIcon
          label="Notepad"
          onDoubleClick={() => openApp("notepad")}
          icon={<span className="classic-desktop-notepad" aria-hidden="true">▤</span>}
        />
      </div>

      {startMenuOpen && (
        <div className="classic-start-menu" role="menu">
          <div className="classic-start-rail">Windows 98</div>
          <div className="classic-start-items">
            <button type="button" onClick={() => { setStartMenuOpen(false); onFocusGame?.(); }}>
              <span className="classic-menu-icon">✹</span>
              <span>Minesweeper</span>
            </button>
            <button type="button" onClick={() => setStartMenuOpen(false)}>
              <span className="classic-menu-icon">▣</span>
              <span>Programs</span>
              <span className="classic-menu-arrow">▶</span>
            </button>
            <button type="button" onClick={() => openApp("computer")}>
              <span className="classic-menu-icon">▤</span>
              <span>My Computer</span>
            </button>
            <button type="button" onClick={() => openApp("notepad")}>
              <span className="classic-menu-icon">▤</span>
              <span>Notepad</span>
            </button>
            <button type="button" onClick={() => openApp("control-panel")}>
              <span className="classic-menu-icon">⚙</span>
              <span>Control Panel</span>
            </button>
            <button type="button" onClick={() => openApp("shutdown")}>
              <span className="classic-menu-icon">↪</span>
              <span>Shut Down...</span>
            </button>
            <button type="button" onClick={() => setStartMenuOpen(false)}>
              <span className="classic-menu-icon">?</span>
              <span>Help</span>
            </button>
            <div className="classic-menu-separator" />
          </div>
        </div>
      )}

      {renderAppWindow()}

      <div className="classic-taskbar">
        <button
          type="button"
          className={`classic-start-button ${startMenuOpen ? "is-pressed" : ""}`}
          onClick={() => setStartMenuOpen((open) => !open)}
        >
          <span className="classic-windows-mark" aria-hidden="true">
            <i /><i /><i /><i />
          </span>
          <strong>Start</strong>
        </button>
        <span className="classic-taskbar-divider" aria-hidden="true" />
        <button type="button" className="classic-taskbar-app" onClick={onFocusGame}>
          <span className="classic-taskbar-mine">✹</span>
          <span>Minesweeper</span>
        </button>
        <div className="classic-taskbar-tray">
          <span className="classic-tray-speaker" aria-hidden="true">◖</span>
          <span className="classic-tray-clock" aria-label="Current local time">
            {clock.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
          </span>
        </div>
      </div>

      {easterEggPhase !== "idle" && (
        <div className={`classic-easter-egg ${easterEggPhase === "crashed" ? "is-crashed" : ""}`} aria-label="Windows 98 easter egg">
          {easterEggPhase === "video" && (
            <video
              ref={videoRef}
              src={publicAssetUrl("/videos/polyester-spiderman-edit.mp4")}
              playsInline
              onEnded={() => setEasterEggPhase("crashed")}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default ClassicDesktop;