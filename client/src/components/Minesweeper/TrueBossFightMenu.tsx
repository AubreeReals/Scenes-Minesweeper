import React from "react";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useSettings } from "../../lib/stores/useSettings";
import { getTrueBossTheme } from "./trueBossVisuals";

interface TrueBossFightMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const TrueBossFightMenu: React.FC<TrueBossFightMenuProps> = ({ isOpen, onClose }) => {
  const { startTrueBoss } = useMinesweeper();
  const { artStyle } = useSettings();
  const theme = getTrueBossTheme(artStyle);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: `radial-gradient(circle at center, ${theme.primary}22, rgba(0,0,0,.88) 60%), repeating-linear-gradient(0deg, rgba(255,255,255,.025) 0 1px, transparent 1px 5px)`,
        backdropFilter: "blur(5px)",
      }}
    >
      <div
        className="relative max-w-2xl max-h-[90vh] overflow-y-auto"
        style={{
          border: `1px solid ${theme.primary}99`,
          borderRadius: 5,
          background: `linear-gradient(145deg, ${theme.panelStrong}, ${theme.panel})`,
          padding: "clamp(20px, 4vw, 34px)",
          color: theme.text,
          fontFamily: theme.fontFamily,
          boxShadow: `0 0 80px ${theme.primary}33, inset 0 0 35px ${theme.grid}`,
        }}
      >
        <div style={{ color: theme.muted, fontSize: 10, fontWeight: 900, letterSpacing: ".3em" }}>
          SYSTEM BREACH // ENCOUNTER 02
        </div>
        <div className="mt-2 flex items-end justify-between gap-4">
          <div>
            <h2 style={{ margin: 0, fontSize: "clamp(30px, 8vw, 52px)", lineHeight: .95, fontWeight: 950, letterSpacing: ".04em" }}>
              TEN<span style={{ color: theme.accent }}>.</span>
            </h2>
            <div style={{ marginTop: 8, color: theme.primary, fontSize: 11, fontWeight: 900, letterSpacing: ".18em" }}>
              TRUE FINAL FIGHT
            </div>
          </div>
          <div style={{ color: theme.danger, fontSize: 10, fontWeight: 900, letterSpacing: ".16em", textAlign: "right" }}>
            <div style={{ fontSize: 22, lineHeight: 1 }}>10</div>
            <div>HOSTILE</div>
          </div>
        </div>
        <div style={{ height: 1, margin: "18px 0 20px", background: `linear-gradient(90deg, ${theme.primary}, ${theme.accent}, transparent)` }} />
        
        <div style={{ marginBottom: 22, color: theme.muted, fontSize: 14, lineHeight: 1.65 }}>
          <p style={{ marginTop: 0 }}>
            Ten has entered the board. This encounter is built around pressure: keep moving, read the warning signals, and never let the countdown reach zero.
          </p>
          
          <h3 style={{ margin: "24px 0 10px", color: theme.primary, fontSize: 11, fontWeight: 900, letterSpacing: ".22em" }}>
            THREAT PROTOCOLS
          </h3>
          
          <ul className="space-y-2" style={{ padding: 0, listStyle: "none" }}>
            <li style={{ border: `1px solid ${theme.danger}55`, borderLeft: `4px solid ${theme.danger}`, background: `${theme.danger}12`, padding: 12 }}>
              <span style={{ color: theme.danger, fontWeight: 900 }}>ZERO HOUR</span>
              <div style={{ marginTop: 3 }}>Ten counts from 10 toward zero. If the counter expires, the encounter takes a life.</div>
            </li>
            
            <li style={{ border: `1px solid ${theme.accent}55`, borderLeft: `4px solid ${theme.accent}`, background: `${theme.accent}12`, padding: 12 }}>
              <span style={{ color: theme.accent, fontWeight: 900 }}>RESET SIGNAL</span>
              <div style={{ marginTop: 3 }}>Click Ten to return the counter to 10. The reset signal then locks for eight seconds.</div>
            </li>
            
            <li style={{ border: `1px solid ${theme.primary}55`, borderLeft: `4px solid ${theme.primary}`, background: `${theme.primary}12`, padding: 12 }}>
              <span style={{ color: theme.primary, fontWeight: 900 }}>MOBILE HOST</span>
              <div style={{ marginTop: 3 }}>Ten relocates between covered safe tiles. A target reticle and route expose every dash before it lands.</div>
            </li>
            
            <li style={{ border: `1px solid ${theme.primary}55`, borderLeft: `4px solid ${theme.primary}`, background: `${theme.primary}12`, padding: 12 }}>
              <span style={{ color: theme.primary, fontWeight: 900 }}>MATRIX SCRAMBLE</span>
              <div style={{ marginTop: 3 }}>Every dash scrambles revealed numbers briefly and can erase up to three flags. The glitch state marks the impact window.</div>
            </li>
          </ul>
          
          <div style={{ marginTop: 18, border: `1px solid ${theme.primary}66`, background: `${theme.primary}14`, padding: 14 }}>
            <div style={{ color: theme.primary, fontSize: 10, fontWeight: 900, letterSpacing: ".2em" }}>WIN CONDITION</div>
            <div style={{ marginTop: 5 }}>Clear the board while keeping Ten alive. The board is still Minesweeper; Ten is the pressure layer.</div>
          </div>
          
          <div style={{ marginTop: 10, color: theme.muted, fontSize: 11, letterSpacing: ".04em" }}>
            Ten's number uses the active art style's color language. Low values are intentionally louder.
          </div>
        </div>
        
        <button
          onClick={() => {
            startTrueBoss();
            onClose();
          }}
          className="w-full px-6 py-3 font-bold transition-all hover:brightness-125"
          style={{
            border: `1px solid ${theme.accent}`,
            borderRadius: 3,
            background: `linear-gradient(90deg, ${theme.primary}, ${theme.accent})`,
            color: theme.panel,
            letterSpacing: ".16em",
            boxShadow: `0 0 20px ${theme.accent}44`,
          }}
        >
          INITIALIZE TEN // BEGIN
        </button>
      </div>
    </div>
  );
};

export default TrueBossFightMenu;
