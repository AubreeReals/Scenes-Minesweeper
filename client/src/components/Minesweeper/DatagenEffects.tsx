import React, { useEffect, useState } from "react";
import { useDatagen } from "../../lib/stores/useDatagen";
import { useSettings } from "../../lib/stores/useSettings";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { publicAssetUrl } from "@/lib/utils";

const DatagenEffects: React.FC = () => {
  const { datagen } = useSettings();
  const {
    flashingBoard,
    timeHasComeActive,
    shockCount,
    flaggingDisabledUntil,
    overheatRequest,
    overheatGlitchLevel,
    showLossScreen,
    showMineMovedIndicator,
    setShowLossScreen,
    setOverheatRequest,
  } = useDatagen();
  const [flashState, setFlashState] = useState(false);
  const [flagCooldownLeft, setFlagCooldownLeft] = useState(0);
  const [overheatSecondsLeft, setOverheatSecondsLeft] = useState(0);

  useEffect(() => {
    if (!flashingBoard) {
      setFlashState(false);
      return;
    }
    const interval = setInterval(() => setFlashState(prev => !prev), 200);
    return () => clearInterval(interval);
  }, [flashingBoard]);

  useEffect(() => {
    if (showLossScreen) {
      setTimeout(() => setShowLossScreen(false), 5000);
    }
  }, [showLossScreen, setShowLossScreen]);

  useEffect(() => {
    if (!flaggingDisabledUntil) {
      setFlagCooldownLeft(0);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.ceil((flaggingDisabledUntil - Date.now()) / 1000));
      setFlagCooldownLeft(left);
    };
    tick();
    const interval = setInterval(tick, 200);
    return () => clearInterval(interval);
  }, [flaggingDisabledUntil]);

  useEffect(() => {
    if (!overheatRequest) {
      setOverheatSecondsLeft(0);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.ceil((overheatRequest.deadline - Date.now()) / 1000));
      setOverheatSecondsLeft(left);
    };
    tick();
    const interval = setInterval(tick, 100);
    return () => clearInterval(interval);
  }, [overheatRequest]);

  if (!datagen) return null;

  return (
    <>
      {/* Self-Coding: red flash scoped to the board only, not the whole screen */}
      {flashingBoard && (
        <style>{`
          [data-board] {
            animation: datagen-board-flash 0.4s step-end 3 !important;
          }
          @keyframes datagen-board-flash {
            0%, 100% { filter: none; }
            50% { filter: brightness(0.6) saturate(3) sepia(1) hue-rotate(-50deg); }
          }
        `}</style>
      )}

      {/* The Time Has Come: all page text -> "He Comes." in black; tile
          numbers are handled directly in Cell.tsx via timeHasComeActive. */}
      {timeHasComeActive && (
        <style>{`
          body * {
            color: #000000 !important;
            text-shadow: none !important;
          }
          h1, h2, h3, h4, h5, h6, p, span, button, a, label, td, th, li {
            font-size: 0 !important;
          }
          h1::before, h2::before, h3::before, h4::before, h5::before, h6::before,
          p::before, span::before, button::before, a::before, label::before,
          td::before, th::before, li::before {
            content: 'He Comes.' !important;
            font-size: 1rem !important;
            color: #000000 !important;
            display: inline-block !important;
          }
        `}</style>
      )}

      {/* Technology Control: shock feedback flash */}
      {shockCount > 0 && flagCooldownLeft > 0 && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9997] bg-sky-900 border-2 border-sky-400 rounded px-4 py-2 shadow-lg animate-pulse">
          <p className="text-sky-200 font-bold text-center">
            ⚡ SHOCKED — flagging disabled for {flagCooldownLeft}s ({shockCount}/3)
          </p>
        </div>
      )}

      {/* Overheat: system-request window, docked below the board so it never
          blocks play. */}
      {overheatRequest && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9998] w-[22rem] shadow-2xl select-none">
          <div
            className="rounded-md overflow-hidden"
            style={{
              background: 'linear-gradient(155deg, #050b1f 0%, #0a1638 55%, #041028 100%)',
              border: '1px solid #1e5fff',
              boxShadow: '0 0 24px rgba(30, 95, 255, 0.4), 0 8px 20px rgba(0,0,0,0.5)',
            }}
          >
            <div
              className="text-white text-xs px-3 py-1.5 flex justify-between items-center font-bold tracking-wide"
              style={{ background: 'linear-gradient(to bottom, #1c4fc9, #06225e)' }}
            >
              <span>fdatagen.dll — SYSTEM REQUEST</span>
              <span className="text-blue-300">⏱ {overheatSecondsLeft}s</span>
            </div>
            <div className="px-4 py-3 text-blue-100 text-sm font-mono">
              {overheatRequest.text}
            </div>
            <div className="h-1 bg-black/40">
              <div
                className="h-full bg-blue-500 transition-all duration-100"
                style={{ width: `${(overheatSecondsLeft / 6) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Overheat: escalating screen glitch + a creeping orange tint that
          gets stronger with every overheat tier. */}
      {overheatGlitchLevel > 0 && (
        <style>{`
          #root {
            filter: contrast(${1 + overheatGlitchLevel * 0.08}) hue-rotate(${overheatGlitchLevel * 6}deg);
            animation: datagen-glitch ${Math.max(0.15, 0.6 - overheatGlitchLevel * 0.08)}s infinite;
          }
          @keyframes datagen-glitch {
            0%, 100% { transform: translate(0, 0); }
            50% { transform: translate(${overheatGlitchLevel * 0.6}px, ${-overheatGlitchLevel * 0.4}px); }
          }
        `}</style>
      )}
      {overheatGlitchLevel > 0 && (
        <div
          className="fixed inset-0 z-[9996] pointer-events-none"
          style={{
            background: `radial-gradient(circle, rgba(255,120,0,${overheatGlitchLevel * 0.06}) 0%, rgba(255,60,0,${overheatGlitchLevel * 0.1}) 100%)`,
            mixBlendMode: 'multiply',
          }}
        />
      )}

      {showMineMovedIndicator && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-[9997] bg-red-900 border-4 border-red-600 rounded-lg shadow-2xl p-8 animate-pulse">
          <div className="text-center">
            <div className="text-6xl mb-4">⚠️</div>
            <p className="text-white text-2xl font-bold mb-2">MINES RELOCATED!</p>
            <p className="text-red-300 text-lg">3 mines have been moved to new positions</p>
          </div>
        </div>
      )}

      {showLossScreen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black">
          <img
            src={publicAssetUrl("/datagen_popup1.png")}
            alt="Loss"
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </>
  );
};

export default DatagenEffects;
