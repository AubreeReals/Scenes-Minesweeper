import React, { useEffect, useRef } from 'react';
import { useSettings } from '../../lib/stores/useSettings';
import { useMinesweeper } from '../../lib/stores/useMinesweeper';
import { useAudio } from '../../lib/stores/useAudio';
import { SONG_DATA } from '../../lib/data/songData';

const MlgAudio: React.FC = () => {
  const { artStyle, datagen, finalFight, soundtrackPlaying } = useSettings();
  const { gameStatus, bossFightActive } = useMinesweeper();
  const { setCurrentSong } = useAudio();
  const hasNotified = useRef(false);
  
  // Mute if modifiers with music are active or soundtrack is playing
  const isMuted = datagen || (finalFight && bossFightActive) || soundtrackPlaying;
  
  const showBg = (gameStatus === 'ready' || gameStatus === 'playing') && !isMuted;

  useEffect(() => {
    if (artStyle !== 'mlg' && artStyle !== 'mlg-inverted') return;
    
    if (showBg && !hasNotified.current) {
      setCurrentSong(SONG_DATA.mlg);
      hasNotified.current = true;
    } else if (!showBg) {
      hasNotified.current = false;
    }
  }, [showBg, artStyle, setCurrentSong]);

  // Only show when MLG art style is active
  if (artStyle !== 'mlg' && artStyle !== 'mlg-inverted') {
    return null;
  }

  return (
    <div style={{ 
      position: 'fixed', 
      bottom: '10px', 
      left: '10px', 
      zIndex: 1000,
      visibility: isMuted ? 'hidden' : 'visible'
    }}>
      {/* Background Music - Plays on loop when not won/lost */}
      {(gameStatus === 'ready' || gameStatus === 'playing') && !isMuted && (
        <iframe
          src="https://www.youtube.com/embed/Ab6YDUQN_6U?autoplay=1&loop=1&playlist=Ab6YDUQN_6U&mute=0&controls=0&showinfo=0&rel=0&modestbranding=1"
          allow="autoplay; encrypted-media"
          style={{ 
            width: '80px', 
            height: '45px', 
            border: 'none',
            borderRadius: '4px',
            display: 'block'
          }}
          title="MLG Background Music"
        />
      )}
    </div>
  );
};

export default MlgAudio;