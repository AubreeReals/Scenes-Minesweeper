import React, { useEffect, useState } from "react";
import { publicAssetUrl } from "@/lib/utils";

interface DatagenIntroMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const ABILITIES = [
  {
    name: "Account Dominance",
    tag: "Passive",
    desc: "The instant the game starts, Half Mines, Triple Chance, and Gambler's Fury are forcibly disabled and locked out for the rest of the round.",
  },
  {
    name: "The Time Has Come",
    tag: "8s",
    desc: 'All text becomes "He Comes." in pure black, and every tile number is replaced with "?".',
  },
  {
    name: "Technology Control",
    tag: "Reactive",
    desc: "5 tiles glow faintly blue. Touch one and get shocked — flagging is disabled for 5 seconds. 3 shocks and it's over.",
  },
  {
    name: "Self-Coding",
    tag: "8s+",
    desc: "6–9 unclosable pop-ups flood the screen while the board flashes red and a handful of numbers scramble.",
  },
  {
    name: "Global Network Manipulation",
    tag: "10s",
    desc: "Every button and flag is locked. Only revealing tiles still works.",
  },
  {
    name: "Overheat",
    tag: "6s",
    desc: "A demand appears in a Notepad window. Comply in time or the system overheats — input lag creeps in and the screen glitches harder each time. 3 overheats and it's over.",
  },
];

const DatagenIntroMenu: React.FC<DatagenIntroMenuProps> = ({ isOpen, onClose }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Mount off-screen first, then animate in on the next frame.
      setMounted(false);
      const id = requestAnimationFrame(() => setMounted(true));
      return () => cancelAnimationFrame(id);
    } else {
      setMounted(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-80 overflow-hidden">
      <div
        className="border-2 rounded-lg shadow-2xl max-w-2xl w-full mx-4 overflow-hidden transition-transform duration-500 ease-out"
        style={{
          background: 'linear-gradient(155deg, #050b1f 0%, #0a1638 55%, #041028 100%)',
          borderColor: '#1e5fff',
          boxShadow: '0 0 60px rgba(30, 95, 255, 0.45), 0 0 120px rgba(0,0,0,0.6)',
          transform: mounted ? 'translateX(0)' : 'translateX(120%)',
        }}
      >
        <div
          className="px-6 py-4 flex items-center justify-between"
          style={{ background: 'linear-gradient(to bottom, #1c4fc9, #06225e)' }}
        >
          <div className="flex items-center gap-3">
            <img
              src={publicAssetUrl("/datagen_idle.png")}
              alt="Datagen"
              className="w-12 h-12 object-contain drop-shadow-[0_0_8px_rgba(80,150,255,0.9)]"
            />
            <h2 className="text-2xl font-bold text-white tracking-wide" style={{ textShadow: '0 0 10px rgba(80,150,255,0.9)' }}>
              fdatagen.dll
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-blue-200 hover:text-white text-3xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="p-6 text-white max-h-[70vh] overflow-y-auto">
          <p className="text-blue-300 text-lg font-bold mb-6 text-center italic" style={{ textShadow: '0 0 8px rgba(80,150,255,0.6)' }}>
            "I'll rip your guts out like wires."
          </p>

          <p className="text-blue-100/80 mb-4 text-sm">
            Datagen now runs six systems against you at once. One fires automatically the moment
            you start; the other five rotate in roughly every 20 seconds while you play.
          </p>

          <div className="space-y-3 mb-6">
            {ABILITIES.map((ability) => (
              <div
                key={ability.name}
                className="border-l-4 pl-4 py-2 rounded-r"
                style={{ borderColor: '#1e5fff', background: 'rgba(30, 95, 255, 0.08)' }}
              >
                <div className="flex items-center justify-between">
                  <p className="text-blue-300 font-semibold">{ability.name}</p>
                  <span className="text-[10px] uppercase tracking-wider text-blue-400/80 border border-blue-500/40 rounded px-1.5 py-0.5">
                    {ability.tag}
                  </span>
                </div>
                <p className="text-sm text-blue-100/60 mt-1">{ability.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={onClose}
              className="font-bold py-3 px-8 rounded-lg transition-colors duration-200 shadow-lg text-white"
              style={{ background: 'linear-gradient(to bottom, #2a6bff, #0a3ab8)', boxShadow: '0 0 20px rgba(30,95,255,0.6)' }}
            >
              I Understand
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DatagenIntroMenu;
