import React from 'react';
import { useAudio } from '../../lib/stores/useAudio';

const NowPlayingPopup: React.FC = () => {
  const { currentSong, showNowPlaying } = useAudio();

  if (!currentSong) return null;

  return (
    <div className={`fixed bottom-8 right-8 z-[100] transition-all duration-500 transform ${
      showNowPlaying ? "translate-x-0 opacity-100" : "translate-x-full opacity-0 pointer-events-none"
    }`}>
      <div className="flex items-center">
        {/* Info Box */}
        <div className="bg-white border-4 border-black p-4 pr-12 -mr-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] min-w-[200px]">
          <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Now playing:</div>
          <div className="text-lg font-black text-black leading-tight mb-1">{currentSong.title}</div>
          <div className="text-sm font-bold text-gray-700">by: {currentSong.creator}</div>
        </div>

        {/* Spinning Disc */}
        <div className="relative w-24 h-24 flex-shrink-0">
          {/* Vinyl Shadow */}
          <div className="absolute inset-0 bg-black rounded-full translate-x-1 translate-y-1"></div>
          
          {/* Vinyl Disc */}
          <div className="absolute inset-0 bg-black rounded-full border-4 border-black animate-[spin_3s_linear_infinite] overflow-hidden">
            {/* Grooves */}
            <div className="absolute inset-2 border-2 border-gray-800 rounded-full"></div>
            <div className="absolute inset-4 border-2 border-gray-800 rounded-full"></div>
            <div className="absolute inset-6 border-2 border-gray-800 rounded-full"></div>
            
            {/* Center Label */}
            <div className="absolute inset-[30%] bg-white rounded-full flex items-center justify-center border-4 border-black">
              <div className="w-2 h-2 bg-black rounded-full"></div>
            </div>
            
            {/* Shine Effect */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/20 via-transparent to-transparent pointer-events-none"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

const NowPlayingManager: React.FC = () => {
  return <NowPlayingPopup />;
};

export default NowPlayingManager;
