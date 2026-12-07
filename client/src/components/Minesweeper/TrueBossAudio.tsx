import React, { useEffect, useRef } from 'react';
import { useSettings } from '../../lib/stores/useSettings';
import { useMinesweeper } from '../../lib/stores/useMinesweeper';
import { useAudio } from '../../lib/stores/useAudio';
import { SONG_DATA } from '../../lib/data/songData';
import { publicAssetUrl } from "@/lib/utils";

const TrueBossAudio: React.FC = () => {
  const { trueFinalFight, soundtrackPlaying } = useSettings();
  const { trueBossActive, gameStatus } = useMinesweeper();
  const { setCurrentSong, isMuted } = useAudio();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasNotified = useRef(false);

  const shouldPlay = trueFinalFight && trueBossActive && gameStatus === 'playing' && !soundtrackPlaying;

  useEffect(() => {
    if (shouldPlay && !hasNotified.current) {
      setCurrentSong(SONG_DATA.true_boss);
      hasNotified.current = true;
    } else if (!shouldPlay) {
      hasNotified.current = false;
    }
  }, [shouldPlay, setCurrentSong]);

  useEffect(() => {
    if (shouldPlay && audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : 0.5;
      audioRef.current.play().catch(e => console.log('Audio play prevented:', e));
    } else if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [shouldPlay, isMuted]);

  if (!trueFinalFight) return null;

  return (
    <audio
      ref={audioRef}
      src={publicAssetUrl("/audio/true_boss.mp3")}
      loop
      preload="auto"
    />
  );
};

export default TrueBossAudio;
