import React, { useEffect, useRef, useState, useCallback } from "react";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useSettings } from "../../lib/stores/useSettings";
import { useAudio } from "../../lib/stores/useAudio";
import { SONG_DATA } from "../../lib/data/songData";

const SpokenForAudio: React.FC = () => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);
  const { gameStatus, bossFightActive } = useMinesweeper();
  const { artStyle, datagen, finalFight, soundtrackPlaying } = useSettings();
  const { setCurrentSong } = useAudio();
  const [showWindow, setShowWindow] = useState(false);
  const hasNotified = useRef(false);

  // Mute if modifiers with music are active or soundtrack is playing
  const isMuted = datagen || (finalFight && bossFightActive) || soundtrackPlaying;
  const [position, setPosition] = useState({ x: 16, y: window.innerHeight - 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (dragRef.current) {
      const rect = dragRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
      setIsDragging(true);
    }
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y
      });
    }
  }, [isDragging, dragOffset]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    // Only show for spokenfor theme
    if (artStyle !== 'spokenfor' && artStyle !== 'spokenfor-inverted') {
      setShowWindow(false);
      return;
    }

    if (gameStatus === 'ready' || gameStatus === 'playing') {
      // Show the music window
      setShowWindow(true);
    } else {
      // Hide when game ends
      setShowWindow(false);
    }
  }, [gameStatus, artStyle]);

  useEffect(() => {
    if (showWindow && !isMuted && !hasNotified.current) {
      setCurrentSong(SONG_DATA.spoken_for);
      hasNotified.current = true;
    } else if (!showWindow || isMuted) {
      hasNotified.current = false;
    }
  }, [showWindow, isMuted, setCurrentSong]);

  // Don't render if not spokenfor theme
  if (artStyle !== 'spokenfor' && artStyle !== 'spokenfor-inverted' || !showWindow) {
    return null;
  }

  // YouTube video ID for "Spoken For ft. Kasane Teto"
  const videoId = "LvYL8u4p-aM";
  const title = "Spoken For ft. Kasane Teto";

  return (
    <div 
      ref={dragRef}
      className={`fixed z-20 bg-pink-50 border-2 border-pink-300 rounded shadow-lg cursor-move ${isMuted ? 'hidden' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        userSelect: 'none'
      }}
    >
      <div 
        className="bg-pink-500 text-white px-2 py-1 text-xs font-bold flex items-center justify-between cursor-move"
        onMouseDown={handleMouseDown}
        style={{
          fontFamily: '"Comic Sans MS", "Marker Felt", "Chalkboard SE", cursive'
        }}
      >
        <span>🎵 {title}</span>
        <button 
          onClick={() => setShowWindow(false)}
          className="ml-2 text-white hover:text-pink-200 cursor-pointer"
        >
          ×
        </button>
      </div>
      <iframe
        ref={iframeRef}
        width="300"
        height="169"
        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}`}
        title={title}
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{ display: 'block', pointerEvents: isDragging ? 'none' : 'auto' }}
      />
    </div>
  );
};

export default SpokenForAudio;