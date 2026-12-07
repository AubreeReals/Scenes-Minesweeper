import React, { useEffect, useRef, useState } from "react";
import { useInfluence } from "../../lib/stores/useInfluence";

// Intro sequence (triggers after the 10s delay in Influence.tsx):
// 3s quality degradation → 2s monochrome → 1s fade-to-black → 2s black → briefing

const InfluenceCutscene: React.FC = () => {
  const { phase, setPhase } = useInfluence();
  const [stage, setStage] = useState<'quality' | 'mono' | 'fade' | 'black'>('quality');
  const [progress, setProgress] = useState(0); // 0–1 within current stage
  const cancelledRef = useRef(false);

  useEffect(() => {
    if (phase !== 'cutscene') return;

    cancelledRef.current = false;
    setStage('quality');
    setProgress(0);

    const timeouts: ReturnType<typeof setTimeout>[] = [];

    // Stage 1: quality degradation over 3000ms
    const QUALITY_MS = 3000;
    const MONO_MS = 2000;
    const FADE_MS = 1000;
    const BLACK_MS = 2000;

    const startMs = Date.now();
    const raf: { id: number } = { id: 0 };

    const tick = () => {
      if (cancelledRef.current) return;
      const elapsed = Date.now() - startMs;
      if (elapsed < QUALITY_MS) {
        setProgress(elapsed / QUALITY_MS);
        raf.id = requestAnimationFrame(tick);
      } else if (elapsed < QUALITY_MS + MONO_MS) {
        setStage('mono');
        setProgress((elapsed - QUALITY_MS) / MONO_MS);
        raf.id = requestAnimationFrame(tick);
      } else if (elapsed < QUALITY_MS + MONO_MS + FADE_MS) {
        setStage('fade');
        setProgress((elapsed - QUALITY_MS - MONO_MS) / FADE_MS);
        raf.id = requestAnimationFrame(tick);
      } else if (elapsed < QUALITY_MS + MONO_MS + FADE_MS + BLACK_MS) {
        setStage('black');
        setProgress(1);
        raf.id = requestAnimationFrame(tick);
      } else {
        if (!cancelledRef.current) setPhase('briefing');
      }
    };
    raf.id = requestAnimationFrame(tick);

    return () => {
      cancelledRef.current = true;
      cancelAnimationFrame(raf.id);
      timeouts.forEach(clearTimeout);
      // Clean up any applied body filters
      document.documentElement.style.filter = '';
      document.documentElement.style.imageRendering = '';
    };
  }, [phase, setPhase]);

  // Apply CSS degradation to the document
  useEffect(() => {
    if (phase !== 'cutscene') {
      document.documentElement.style.filter = '';
      return;
    }

    let filter = '';
    if (stage === 'quality') {
      // Simulate resolution drop: blur increases, contrast up, slight pixelation feel
      const blur = progress * 4;           // 0 → 4px
      const contrast = 1 + progress * 1.5; // 1 → 2.5
      const sat = 1 - progress * 0.5;      // 1 → 0.5
      filter = `blur(${blur.toFixed(1)}px) contrast(${contrast.toFixed(2)}) saturate(${sat.toFixed(2)})`;
    } else if (stage === 'mono') {
      const blur = 4 - progress * 4;       // 4 → 0
      const gray = progress;               // 0 → 1
      const contrast = 2.5 - progress;     // 2.5 → 1.5
      filter = `blur(${blur.toFixed(1)}px) grayscale(${gray.toFixed(2)}) contrast(${contrast.toFixed(2)})`;
    } else if (stage === 'fade') {
      filter = `grayscale(1) contrast(1.5) brightness(${(1 - progress).toFixed(2)})`;
    } else {
      filter = `grayscale(1) contrast(1.5) brightness(0)`;
    }
    document.documentElement.style.filter = filter;
  }, [phase, stage, progress]);

  if (phase !== 'cutscene') return null;

  // Full-screen overlay only for the black stage (fade to black is handled via CSS filter on doc)
  if (stage === 'black') {
    return (
      <div
        className="fixed inset-0 z-[20000] bg-black pointer-events-none"
      />
    );
  }

  return null;
};

export default InfluenceCutscene;
