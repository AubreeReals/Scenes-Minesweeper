import React, { useEffect, useRef, useState } from 'react';
import { useSettings } from '../../lib/stores/useSettings';
import { useMinesweeper } from '../../lib/stores/useMinesweeper';
import { useAudio } from '../../lib/stores/useAudio';
import { SONG_DATA } from '../../lib/data/songData';

const OneshotAudio: React.FC = () => {
  const { artStyle, datagen, finalFight, soundtrackPlaying } = useSettings();
  const { gameStatus, bossFightActive } = useMinesweeper();
  const { setCurrentSong } = useAudio();
  const backgroundRef = useRef<HTMLIFrameElement>(null);
  const winRef = useRef<HTMLIFrameElement>(null);
  const previousGameStatus = useRef(gameStatus);
  const [showWinIframe, setShowWinIframe] = useState(false);
  const [showBgIframe, setShowBgIframe] = useState(false);
  const hasNotifiedBg = useRef(false);
  const hasNotifiedWin = useRef(false);

  // Mute if modifiers with music are active or soundtrack is playing
  const isMuted = datagen || (finalFight && bossFightActive) || soundtrackPlaying;
  
  const isOneshotStyle = artStyle === 'oneshot' || artStyle === 'oneshot-inverted';
  
  // Handle game status changes for win sound
  useEffect(() => {
    if (
      isOneshotStyle &&
      previousGameStatus.current !== 'won' && 
      gameStatus === 'won' &&
      !isMuted
    ) {
      setShowWinIframe(true);
    }
    previousGameStatus.current = gameStatus;
  }, [gameStatus, isOneshotStyle, isMuted]);
  
  useEffect(() => {
    if (!isOneshotStyle) return;
    if (showBgIframe && !hasNotifiedBg.current) {
      setCurrentSong(SONG_DATA.oneshot_bg);
      hasNotifiedBg.current = true;
    } else if (!showBgIframe) {
      hasNotifiedBg.current = false;
    }
  }, [showBgIframe, isOneshotStyle, setCurrentSong]);

  useEffect(() => {
    if (!isOneshotStyle) return;
    if (showWinIframe && gameStatus === 'won' && !hasNotifiedWin.current) {
      setCurrentSong(SONG_DATA.oneshot_win);
      hasNotifiedWin.current = true;
    } else if (!showWinIframe) {
      hasNotifiedWin.current = false;
    }
  }, [showWinIframe, gameStatus, isOneshotStyle, setCurrentSong]);

  // Control background music visibility
  useEffect(() => {
    if (isOneshotStyle && (gameStatus === 'ready' || gameStatus === 'playing') && !isMuted) {
      setShowBgIframe(true);
    } else {
      setShowBgIframe(false);
    }
  }, [isOneshotStyle, gameStatus, isMuted]);
  
  // Reset win iframe when game resets
  useEffect(() => {
    if (gameStatus === 'ready' || gameStatus === 'playing') {
      setShowWinIframe(false);
    }
  }, [gameStatus]);
  
  // Only show when OneShot art style is active
  if (!isOneshotStyle) {
    return null;
  }
  
  return (
    <div style={{ 
      position: 'fixed', 
      bottom: '10px', 
      right: '10px', 
      zIndex: 1000,
      visibility: isMuted ? 'hidden' : 'visible'
    }}>
      {/* Background Music - Plays on loop when not won/lost */}
      {showBgIframe && (
        <iframe
          ref={backgroundRef}
          src="https://www.youtube.com/embed/FtMKV6gNbSQ?autoplay=1&loop=1&playlist=FtMKV6gNbSQ&mute=0&controls=0&showinfo=0&rel=0&modestbranding=1"
          allow="autoplay; encrypted-media"
          style={{ 
            width: '80px', 
            height: '45px', 
            border: 'none',
            borderRadius: '4px',
            display: 'block'
          }}
          title="OneShot Background Music"
        />
      )}
      
      {/* Win Sound - Only shows when won */}
      {showWinIframe && gameStatus === 'won' && (
        <iframe
          ref={winRef}
          src="https://www.youtube.com/embed/rh_I8yEEUbg?autoplay=1&mute=0&controls=0&showinfo=0&rel=0&modestbranding=1"
          allow="autoplay; encrypted-media"
          style={{ 
            width: '80px', 
            height: '45px', 
            border: 'none',
            borderRadius: '4px',
            marginTop: '5px',
            display: 'block'
          }}
          title="OneShot Win Sound"
        />
      )}
    </div>
  );
};

export default OneshotAudio;
