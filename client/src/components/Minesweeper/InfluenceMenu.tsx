import React from "react";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";

interface InfluenceMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const InfluenceMenu: React.FC<InfluenceMenuProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-800 text-white rounded-lg shadow-2xl max-w-md p-6 border-2 border-gray-600">
        <h2 className="text-3xl font-bold mb-4 text-center text-purple-300">
          The Influence
        </h2>
        
        <div className="space-y-4 text-sm mb-6">
          <div className="border-l-4 border-purple-500 pl-4">
            <p className="font-semibold text-lg text-purple-300 mb-2">
              How it Works
            </p>
            <p>
              There's a 30 second timer. When you run out of time, the board becomes monochromatic, the tile numbers are replaced with "?", and cryptic messages appear across the screen. The only way to counteract this is by placing 5 correct flags, which adds 15 seconds to the timer.
            </p>
          </div>
          
          <div className="border-l-4 border-green-500 pl-4">
            <p className="font-semibold text-lg text-green-300 mb-2">
              Reference
            </p>
            <p>
              This modifier is based off a Roblox ARG named "RecallAHollowHeart", specifcally the antagonist of the ARG, "The Influence".
            </p>
          </div>
          
          <div className="border-l-4 border-red-500 pl-4">
            <p className="font-semibold text-lg text-red-300 mb-2">
              Achievement
            </p>
            <p>
              You can get the "To Recall A Hollow Heart" achievement by completing a game on Intermediate or Expert difficulty with this modifier enabled.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          I Understand
        </button>
      </div>
    </div>
  );
};

export default InfluenceMenu;
