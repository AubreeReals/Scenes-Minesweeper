import React, { useEffect, useState } from "react";

interface InfluenceIntroMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const ABILITIES = [
  {
    name: "LOOK AT THE STARS",
    tag: "Passive",
    desc: "The background becomes a black, starry sky. Staying inactive for 3+ seconds fills the Eclipse Bar. The board slowly 'forgets' — flags vanish, numbers scramble or disappear. Countermeasure: each action can only reverse the forgetting 3 times.",
  },
  {
    name: "STATIONARY",
    tag: "Passive",
    desc: "Half Mines, Triple Chance, Gambler's Fury, and any other helpful modifiers are forcibly disabled and locked for the round.",
  },
  {
    name: "MANIFESTING",
    tag: "Passive",
    desc: "The Influence has two phases split by the Eclipse Bar. Below 50% is Phase 1. Above 50% is Phase 2. Phase 2 abilities are added — Phase 1 abilities remain.",
  },
  {
    name: "MODIFICATION",
    tag: "Phase 1 / 30s",
    desc: "Numbers on tiles are blurred, making them hard to read. About 9 nearby tiles have their numbers darkened to near-invisible.",
  },
  {
    name: "HAZE",
    tag: "Phase 1 / 10s",
    desc: "The screen becomes heavily saturated and monochromatic for 10 seconds.",
  },
  {
    name: "STALKING",
    tag: "Phase 1 / 30s",
    desc: "Fake undiscovered tiles appear on the board — single, '+' shapes, or small blocks. Slightly darker with subtle static. Clicking one fills the Eclipse Bar and static floods the screen for 3 seconds.",
  },
  {
    name: "DISCONNECT",
    tag: "Any / 6s",
    desc: "For 6 seconds, no clicks register. Instead, a pop-up appears wherever you click. Trying to close pop-ups adds to the Eclipse Bar. They can be closed after 6 seconds.",
  },
  {
    name: "CONTROL",
    tag: "Phase 2 / 8s",
    desc: "Your vision is limited to a circle around your cursor. Everything else is monochrome static.",
  },
  {
    name: "VESSEL",
    tag: "Phase 2 / 10s",
    desc: "A static ghost cursor follows your mouse. Touching it costs a life.",
  },
  {
    name: "ECLIPSE",
    tag: "Passive — Eclipse Bar",
    desc: "When the Eclipse Bar fills, 30 seconds begin. The screen slowly darkens. Numbers turn to '?'. White text bleeds across the screen. After 30 seconds — instant loss, no matter what.",
  },
];

const InfluenceIntroMenu: React.FC<InfluenceIntroMenuProps> = ({ isOpen, onClose }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(false);
      const id = requestAnimationFrame(() => setMounted(true));
      return () => cancelAnimationFrame(id);
    } else {
      setMounted(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[19000] flex items-center justify-center overflow-hidden"
         style={{ background: 'rgba(0,0,0,0.92)' }}>
      <div
        className="border-2 rounded-lg shadow-2xl max-w-2xl w-full mx-4 overflow-hidden transition-transform duration-500 ease-out"
        style={{
          background: '#000000',
          borderColor: '#ffffff',
          boxShadow: '0 0 40px rgba(255,255,255,0.15), 0 0 120px rgba(0,0,0,0.8)',
          transform: mounted ? 'translateX(0)' : 'translateX(120%)',
        }}
      >
        {/* Header */}
        <div
          className="px-6 py-4 flex items-center justify-between"
          style={{ background: '#111111', borderBottom: '1px solid #333333' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold"
              style={{
                background: '#000000',
                border: '1px solid #ffffff',
                boxShadow: '0 0 10px rgba(255,255,255,0.3)',
                color: '#ffffff',
              }}
            >
              ✦
            </div>
            <h2 className="text-2xl font-bold text-white tracking-widest uppercase"
                style={{ letterSpacing: '0.2em' }}>
              The Influence
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl leading-none">×</button>
        </div>

        <div className="p-6 text-white max-h-[70vh] overflow-y-auto">
          {/* Quote */}
          <p className="text-white text-lg font-bold mb-6 text-center tracking-widest uppercase">
            LOOK AT THE STARS
          </p>

          <p className="text-gray-400 mb-4 text-sm">
            The Influence attacks every 30 seconds. Its Eclipse Bar rises from your inactivity and from
            your mistakes. Fill it — and you have 30 seconds left to live.
          </p>

          <div className="space-y-3 mb-6">
            {ABILITIES.map((ability) => (
              <div
                key={ability.name}
                className="border-l-4 pl-4 py-2 rounded-r"
                style={{ borderColor: '#ffffff', background: 'rgba(255,255,255,0.04)' }}
              >
                <div className="flex items-center justify-between">
                  <p className="text-white font-semibold">{ability.name}</p>
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 border border-gray-600 rounded px-1.5 py-0.5">
                    {ability.tag}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">{ability.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              onClick={onClose}
              className="font-bold py-3 px-8 rounded-lg transition-colors duration-200 shadow-lg text-black"
              style={{
                background: '#ffffff',
                boxShadow: '0 0 20px rgba(255,255,255,0.2)',
              }}
            >
              I Understand
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfluenceIntroMenu;
