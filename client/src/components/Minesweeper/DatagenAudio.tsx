import React, { useEffect, useRef } from "react";
import { useSettings } from "../../lib/stores/useSettings";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useAudio } from "../../lib/stores/useAudio";
import { useDatagen } from "../../lib/stores/useDatagen";
import { SONG_DATA } from "../../lib/data/songData";
import { publicAssetUrl } from "@/lib/utils";

const DatagenAudio: React.FC = () => {
  const { datagen } = useSettings();
  const { gameStatus } = useMinesweeper();
  const { phase } = useDatagen();
  const { setCurrentSong } = useAudio();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasNotified = useRef(false);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(publicAssetUrl("/datagen_boss.mp3"));
      audioRef.current.loop = true;
      audioRef.current.volume = 0.5;
    }

    // Boss track only plays once the intro cutscene/briefing have finished
    // and Datagen is fully "active" — during the cutscene the intro's own
    // audio plays instead.
    const shouldPlay = datagen && phase === "active" && (gameStatus === 'ready' || gameStatus === 'playing');

    if (shouldPlay) {
      audioRef.current.play().catch(err => {
        console.log("Failed to play Datagen audio:", err);
      });
      if (!hasNotified.current) {
        setCurrentSong(SONG_DATA.datagen);
        hasNotified.current = true;
      }
    } else {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      hasNotified.current = false;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [datagen, gameStatus, phase]);

  const { soundtrackPlaying } = useSettings();
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = soundtrackPlaying;
    }
  }, [soundtrackPlaying]);

  return null;
};

export default DatagenAudio;
