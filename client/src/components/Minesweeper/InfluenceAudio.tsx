import React, { useEffect, useRef } from "react";
import { useSettings } from "../../lib/stores/useSettings";
import { useInfluence } from "../../lib/stores/useInfluence";
import { publicAssetUrl } from "@/lib/utils";

// Plays /influence_boss.mp3 while the Influence fight is active.
// Mutes itself while the Soundtrack tab is playing (same contract as DatagenAudio).
const InfluenceAudio: React.FC = () => {
  const { theInfluence, soundtrackPlaying } = useSettings();
  const { phase } = useInfluence();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const shouldPlay = theInfluence && phase === 'active' && !soundtrackPlaying;

    if (shouldPlay) {
      if (!audioRef.current) {
        const audio = new Audio(publicAssetUrl('/influence_boss.mp3'));
        audio.loop = true;
        audio.volume = 0.55;
        audio.play().catch(e => console.log('Influence audio failed:', e));
        audioRef.current = audio;
      }
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [theInfluence, phase, soundtrackPlaying]);

  return null;
};

export default InfluenceAudio;
