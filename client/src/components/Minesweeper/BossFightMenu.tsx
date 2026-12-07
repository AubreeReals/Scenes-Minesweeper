import React, { useEffect, useRef } from "react";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useSettings } from "../../lib/stores/useSettings";
import { useAudio } from "../../lib/stores/useAudio";
import { SONG_DATA } from "../../lib/data/songData";

interface BossFightMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const BossFightMenu: React.FC<BossFightMenuProps> = ({ isOpen, onClose }) => {
  const { bossFightActive } = useMinesweeper();
  const { setCurrentSong } = useAudio();
  const hasNotified = useRef(false);

  useEffect(() => {
    if (bossFightActive && !hasNotified.current) {
      setCurrentSong(SONG_DATA.final_fight);
      hasNotified.current = true;
    } else if (!bossFightActive) {
      hasNotified.current = false;
    }
  }, [bossFightActive, setCurrentSong]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <div className="relative max-w-2xl max-h-[90vh] overflow-y-auto rounded-md border border-purple-500/70 bg-[#10091c] p-6 text-purple-50 shadow-[0_0_70px_rgba(126,34,206,0.35)]">
        <div className="mb-1 font-mono text-[10px] font-bold tracking-[0.35em] text-fuchsia-300/80">ARCHIVE // FINAL ENCOUNTER</div>
        <h2 className="mb-2 font-mono text-3xl font-black tracking-tight text-white">NINE<span className="text-purple-400">.</span></h2>
        <div className="mb-5 h-px bg-gradient-to-r from-purple-500 via-fuchsia-400 to-transparent" />
        
        <div className="mb-6 text-purple-100/75">
          <p className="mb-4">
            The original final encounter has been rebuilt. Nine now actively manages the board instead of silently teleporting through it.
          </p>
          
          <div className="mb-5 rounded border border-emerald-400/30 bg-emerald-950/30 p-3 font-mono text-xs text-emerald-200">
            <span className="font-bold text-emerald-300">OPENING PROTOCOL:</span> your first click is revealed normally. Safe First Click is never consumed by Nine's deployment.
          </div>

          <h3 className="mb-3 font-mono text-sm font-bold tracking-[0.2em] text-purple-300">ACTIVE SYSTEMS</h3>
          
          <ul className="space-y-2">
            <li className="rounded border border-red-400/30 bg-red-950/25 p-3">
              <span className="font-semibold text-red-300">Protective Field:</span> Nine is surrounded by eight lethal perimeter nodes. They cannot be flagged; touching one ends the run.
            </li>
            
            <li className="rounded border border-fuchsia-400/30 bg-fuchsia-950/25 p-3">
              <span className="font-semibold text-fuchsia-300">Random Travel:</span> a dashed route marks the destination, then Nine rapidly dashes there.
            </li>
            
            <li className="rounded border border-amber-400/30 bg-amber-950/25 p-3">
              <span className="font-semibold text-amber-300">Mine Misplacement:</span> a hidden mine is exchanged with a hidden safe tile and all neighboring numbers recalculate.
            </li>
            
            <li className="rounded border border-cyan-400/30 bg-cyan-950/25 p-3">
              <span className="font-semibold text-cyan-300">Fake Flags:</span> dark false signals appear on safe tiles. Right-clicking one clears the deception.
            </li>
            
            <li className="rounded border border-blue-400/30 bg-blue-950/25 p-3">
              <span className="font-semibold text-blue-300">Flag Removal:</span> Nine can erase up to three of your real flags.
            </li>
          </ul>
          
          <div className="mt-5 rounded border border-purple-400/30 bg-purple-950/30 p-4">
            <p className="font-mono text-xs font-bold tracking-[0.18em] text-purple-300">WIN CONDITION</p>
            <p className="mt-1 text-sm text-purple-100/80">Clear the entire board to defeat Nine. Your score is set to 8500 upon victory.</p>
          </div>
          
          <div className="mt-3 rounded border border-white/10 bg-white/5 p-4 text-sm text-purple-100/65">
            <p className="font-mono text-xs font-bold tracking-[0.18em] text-white/80">WARNING</p>
            <p className="mt-1">The timer and flag counter may be scrambled during the encounter.</p>
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="w-full rounded border border-fuchsia-300/70 bg-gradient-to-r from-purple-700 to-fuchsia-700 px-6 py-3 font-mono font-bold tracking-[0.18em] text-white shadow-[0_0_22px_rgba(168,85,247,0.35)] transition-all hover:from-purple-600 hover:to-fuchsia-600"
        >
          CLOSE BRIEFING // BEGIN
        </button>
      </div>
    </div>
  );
};

export default BossFightMenu;
