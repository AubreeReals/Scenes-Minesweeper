import React from "react";
import { useIsMobile } from "../../hooks/use-is-mobile";
import { useSettings } from "../../lib/stores/useSettings";
import { useDatagen } from "../../lib/stores/useDatagen";

interface FlagToggleProps {
  isFlagMode: boolean;
  toggleFlagMode: () => void;
}

const FlagToggle: React.FC<FlagToggleProps> = ({ isFlagMode, toggleFlagMode }) => {
  const isMobile = useIsMobile();
  const { datagen, artStyle } = useSettings();
  const { disabledControls, flaggingDisabledUntil } = useDatagen();
  const flaggingBlocked = datagen && ((flaggingDisabledUntil ?? 0) > Date.now());
  const isBlocked = datagen && (disabledControls || flaggingBlocked);

  const isClassic = artStyle === 'classic' || artStyle === 'classic-inverted';

  if (!isMobile && !isClassic) {
    return null; // Only show on mobile devices or if in classic mode
  }

  return (
    <button
      className={`${isClassic ? 'relative mt-2' : 'fixed bottom-4 right-4 z-10 w-12 h-12 rounded-full shadow-lg'} flex items-center justify-center transition-colors ${
        isFlagMode ? "bg-red-500 text-white" : "bg-gray-100 text-gray-800"
      } ${!isClassic ? '' : 'p-2 border-2 border-gray-400 rounded'} ${isBlocked ? 'opacity-50 cursor-not-allowed' : ''}`}
      onClick={() => {
        if (!isBlocked) {
          toggleFlagMode();
        }
      }}
      disabled={isBlocked}
      aria-label={isFlagMode ? "Switch to dig mode" : "Switch to flag mode"}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-6 h-6"
      >
        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
        <line x1="4" y1="22" x2="4" y2="15"></line>
      </svg>
    </button>
  );
};

export default FlagToggle;