import React, { useEffect, useRef, useState } from "react";
import { useDatagen } from "../../lib/stores/useDatagen";
import { publicAssetUrl } from "@/lib/utils";

// Windows-XP-style, non-closable "tab" that plays the moment fdatagen.dll is
// activated. Sequence: rapidly alternating images for ~3s -> 1s of silence on
// a black screen -> the cutscene audio plays over a fully black screen ->
// auto-close into the ability briefing.
const FLICKER_MS = 3000;
const SILENCE_MS = 1000;
const FLICKER_INTERVAL = 90;
const AUDIO_SAFETY_MS = 15000;

const DatagenCutscene: React.FC = () => {
  const { phase, setPhase } = useDatagen();
  const [stage, setStage] = useState<'flicker' | 'silence' | 'audio'>('flicker');
  const [frame, setFrame] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // The whole sequence is driven by a single effect keyed only on `phase`.
  // Everything else (stage/frame) is local render state updated from inside
  // this one timeline, so none of those state changes ever cause the effect
  // itself to re-run and tear down its own timers/audio mid-flight.
  useEffect(() => {
    if (phase !== 'cutscene') return;

    setStage('flicker');
    setFrame(0);

    const timeouts: ReturnType<typeof setTimeout>[] = [];
    let cancelled = false;

    const flickerInterval = setInterval(() => {
      setFrame(f => f + 1);
    }, FLICKER_INTERVAL);

    timeouts.push(setTimeout(() => {
      clearInterval(flickerInterval);
      if (cancelled) return;
      setStage('silence');

      timeouts.push(setTimeout(() => {
        if (cancelled) return;
        setStage('audio');

        const audio = new Audio(publicAssetUrl("/datagen_cutscene.mp3"));
        audioRef.current = audio;
        audio.volume = 0.7;
        audio.play().catch((err) => {
          console.log("Datagen cutscene audio failed to play:", err);
        });
        audio.onended = () => {
          if (!cancelled) setPhase('briefing');
        };

        // Safety net in case playback fails or "ended" never fires.
        timeouts.push(setTimeout(() => {
          if (!cancelled) setPhase('briefing');
        }, AUDIO_SAFETY_MS));
      }, SILENCE_MS));
    }, FLICKER_MS));

    return () => {
      cancelled = true;
      clearInterval(flickerInterval);
      timeouts.forEach(clearTimeout);
      if (audioRef.current) {
        audioRef.current.onended = null;
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [phase, setPhase]);

  if (phase !== 'cutscene') return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black bg-opacity-60">
      <div className="w-full max-w-3xl mx-4 shadow-2xl select-none" style={{ border: '1px solid #0831d9' }}>
        {/* Windows XP style title bar - cannot be closed */}
        <div
          className="flex items-center justify-between px-2 py-1"
          style={{
            background: 'linear-gradient(to bottom, #3a7bde 0%, #1c4fc9 45%, #0a3ab8 55%, #0033a0 100%)',
            borderBottom: '1px solid #001a5c',
          }}
        >
          <div className="flex items-center gap-2 text-white font-bold text-sm" style={{ fontFamily: 'Tahoma, sans-serif' }}>
            <span>fdatagen.dll</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-5 h-5 rounded-sm bg-[#3a7bde] border border-[#8fb4f0] flex items-center justify-center text-white text-xs opacity-40">_</div>
            <div className="w-5 h-5 rounded-sm bg-[#3a7bde] border border-[#8fb4f0] flex items-center justify-center text-white text-xs opacity-40">□</div>
            {/* Close button intentionally disabled/non-functional */}
            <div className="w-5 h-5 rounded-sm bg-[#c02020] border border-[#e08080] flex items-center justify-center text-white text-xs cursor-not-allowed">×</div>
          </div>
        </div>

        {/* Content area: always black background */}
        <div className="w-full aspect-video bg-black flex items-center justify-center relative overflow-hidden">
          {stage === 'flicker' && (
            <img
              src={publicAssetUrl(frame % 2 === 0 ? "/datagen_intro1.png" : "/datagen_intro2.png")}
              alt=""
              className="max-w-full max-h-full object-contain"
              draggable={false}
            />
          )}
          {stage === 'silence' && (
            <div className="w-full h-full" />
          )}
          {stage === 'audio' && (
            <div className="w-full h-full" />
          )}
        </div>
      </div>
    </div>
  );
};

export default DatagenCutscene;
