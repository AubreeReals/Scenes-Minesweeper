import React, { useState, useEffect } from "react";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useSettings } from "../../lib/stores/useSettings";

const Timer: React.FC = () => {
  const { gameStatus, startTime, endTime, bossFightActive, timeRemaining } = useMinesweeper();
  const { artStyle, timeLimitEnabled } = useSettings();
  const isClassic = artStyle.includes("classic");
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    let timerId: number | undefined;

    if (gameStatus === "playing" && startTime) {
      timerId = window.setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 100);
    } else if (gameStatus === "won" || gameStatus === "lost") {
      if (startTime && endTime) {
        setElapsedTime(Math.floor((endTime - startTime) / 1000));
      }
    } else if (gameStatus === "ready") {
      setElapsedTime(0);
    }

    return () => { if (timerId) clearInterval(timerId); };
  }, [gameStatus, startTime, endTime]);

  const formatElapsed = (seconds: number): string => {
    if (isClassic) {
      return seconds > 999 ? "999" : seconds.toString().padStart(3, "0");
    }
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const formatCountdown = (seconds: number | null): string => {
    if (seconds === null) return "--:--";
    const v = Math.max(0, seconds);
    const m = Math.floor(v / 60);
    const s = v % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const getContainerStyle = () => {
    switch (artStyle) {
      case "modern":
        return "flex items-center space-x-1 bg-black text-white px-2 py-1 rounded";
      case "classic":
        return "flex items-center justify-center bg-black text-red-600 px-2 py-1 border-2 border-gray-600";
      case "google":
        return "flex items-center space-x-1 bg-gray-800 text-white px-2 py-1 rounded-md";
      case "spokenfor":
      case "spokenfor-inverted":
        return "flex items-center space-x-1 bg-pink-600 text-white px-2 py-1 border border-pink-400 rounded";
      default:
        return "flex items-center space-x-1 bg-black text-white px-2 py-1 rounded";
    }
  };

  // When time limit is active and the game is running, show the countdown
  // as the primary timer, with a visual warning when low.
  const showCountdown = timeLimitEnabled && (gameStatus === "playing" || gameStatus === "ready");
  const countdownSecs = timeRemaining ?? 0;
  const countdownUrgent = countdownSecs <= 10;
  const countdownWarn   = countdownSecs <= 30 && !countdownUrgent;

  if (showCountdown) {
    return (
      <div className={`flex items-center space-x-1 px-2 py-1 rounded font-mono font-bold ${
        countdownUrgent
          ? "bg-red-600 text-white animate-pulse"
          : countdownWarn
          ? "bg-yellow-500 text-black"
          : "bg-gray-800 text-white"
      }`}>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
        <span>{bossFightActive ? "--:--" : formatCountdown(timeRemaining)}</span>
      </div>
    );
  }

  return (
    <div className={isClassic ? "classic-digital" : getContainerStyle()}>
      {!isClassic && (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
          <circle cx="12" cy="12" r="10"></circle>
          <polyline points="12 6 12 12 16 14"></polyline>
        </svg>
      )}
      <span className={isClassic ? "" : "font-mono font-bold"}>
        {isClassic
          ? String(bossFightActive ? Math.floor(Math.random() * 999) : elapsedTime).padStart(3, "0").slice(-3)
          : bossFightActive ? formatElapsed(Math.floor(Math.random() * 999)) : formatElapsed(elapsedTime)}
      </span>
    </div>
  );
};

export default Timer;
