import React, { useEffect, useState, useRef } from 'react';
import { useSettings } from '../../lib/stores/useSettings';
import { useAchievements } from '../../lib/stores/useAchievements';
import { useAudio } from '../../lib/stores/useAudio';
import { SONG_DATA } from '../../lib/data/songData';
import { publicAssetUrl } from "@/lib/utils";

const BadAppleEffect: React.FC = () => {
  const { badApple } = useSettings();
  const { unlockAchievement } = useAchievements();
  const { setCurrentSong } = useAudio();
  const [showVideo, setShowVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (showVideo) {
      setCurrentSong(SONG_DATA.bad_apple);
    }
  }, [showVideo, setCurrentSong]);

  useEffect(() => {
    if (!badApple) {
      setShowVideo(false);
      return;
    }

    let hasTriggeredThisActivation = false;
    const checkChance = () => {
      // Check immediately when the modifier is enabled, then continue with
      // the existing 1/100,000 roll cadence while it remains active.
      if (!hasTriggeredThisActivation && Math.random() < 0.00001) {
        hasTriggeredThisActivation = true;
        setShowVideo(true);
        unlockAchievement('touhou');
      }
    };

    checkChance();
    const interval = setInterval(checkChance, 1000);
    return () => clearInterval(interval);
  }, [badApple, unlockAchievement]);

  if (!showVideo) return null;

  return (
    <div className="fixed inset-0 z-[1000] bg-black flex items-center justify-center">
      <video
        ref={videoRef}
        src={publicAssetUrl("/videos/bad-apple.mp4")}
        autoPlay
        className="w-full h-full object-contain"
        onEnded={() => setShowVideo(false)}
      />
    </div>
  );
};

export default BadAppleEffect;
