import React from "react";
import { X } from "lucide-react";

interface CreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CreditsModal: React.FC<CreditsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
      <div className="flex max-h-[80vh] w-full max-w-md flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-950/20">
        {/* Header */}
        <div className="mb-4 flex flex-shrink-0 items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-purple-500">Behind the board</p>
            <h2 className="text-2xl font-bold text-slate-900">Credits</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-slate-100 hover:text-gray-900"
            aria-label="Close credits"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Credits content */}
        <div className="space-y-6 text-gray-700 overflow-y-auto pr-2 custom-scrollbar flex-grow">
          <div>
            <h3 className="mb-3 border-b border-blue-100 pb-1 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Inspiration</h3>
            <div className="space-y-4">
              <div className="space-y-1">
                <p><strong>Flavor Foley</strong></p>
                <p className="text-sm">Creator of both songs <span className="italic">weathergirl</span> and <span className="italic">Spoken For</span>.</p>
              </div>
              <div className="space-y-1">
                <p><strong>OHIOVINE</strong></p>
                <p className="text-sm">Creator of the (now cancelled) <span className="italic">skatingrease</span> ARG and <span className="italic">datagen</span>, the antagonist of the ARG.</p>
              </div>
              <div className="space-y-1">
                <p><strong>Scott Cawthon</strong></p>
                <p className="text-sm">Creator of <span className="italic">FNAF</span> and <span className="italic">DeeDee</span>. Duhhhhh.</p>
              </div>
              <div className="space-y-1">
                <p><strong>Zun / Team Shanghai Alice</strong></p>
                <p className="text-sm">Creator of <span className="italic">Touhou Project</span>. He made <span className="italic">Bad Apple (The song, not the video.)</span>, <span className="italic">Beloved Tomboyish Girl</span>, and the <span className="italic">Reisen Fumo</span>. (Possibly more in the future!)</p>
              </div>
              <div className="space-y-1">
                <p><strong>Redcarkyle123</strong></p>
                <p className="text-sm">Creator of <span className="italic">Maybe you remember it wrong?</span>, a series of Roblox horror games, and the main inspiration behind the modifier of the same name.</p>
              </div>
              <div className="space-y-1">
                <p><strong>Jorel Simpson</strong></p>
                <p className="text-sm">Creator of Minesweeper plus. He made the original <span className="italic">Nine</span> boss fight. <span className="italic"></span> pretend there's more here because i plan to add <span className="italic">Ten</span> later.</p>
              </div>
              <div className="space-y-1">
                <p><strong>RecallAHollowHeart Team</strong></p>
                <p className="text-sm">The original creators of the ARG (still unknown, but deserving of credit). Main inspiration behind <span className="italic">"The Influence"</span> modifier and its namesake achievement.</p>
              </div>
              <div className="space-y-1">
                <p><strong>Future Cat / KOMODO</strong></p>
                <p className="text-sm">Inspiration for the <span className="italic">ONESHOT</span> art style.</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 border-b border-purple-100 pb-1 text-xs font-bold uppercase tracking-[0.16em] text-purple-600">Owner</h3>
            <div className="space-y-2">
              <div className="space-y-1">
                <p><strong>Scene / sc3n_e</strong></p>
                <p className="text-sm">hi i made this website</p>
              </div>
            </div>
          </div>

          <div className="pt-4 text-center italic text-purple-600 font-medium border-t border-gray-100">
            And finally, you for playing :)
          </div>
        </div>

        {/* Close button */}
        <div className="mt-6 flex flex-shrink-0 justify-end border-t border-slate-100 pt-4">
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-100 px-4 py-2 font-semibold text-slate-700 transition-colors hover:bg-slate-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreditsModal;