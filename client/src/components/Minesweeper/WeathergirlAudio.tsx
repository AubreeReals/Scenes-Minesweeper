import React, { useEffect, useRef, useState, useCallback } from "react";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";
import { useSettings } from "../../lib/stores/useSettings";
import { useAudio } from "../../lib/stores/useAudio";
import { SONG_DATA } from "../../lib/data/songData";

const WeathergirlAudio: React.FC = () => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);
  const { gameStatus, bossFightActive } = useMinesweeper();
  const { artStyle, weathergirlLyrical, setWeathergirlVideoReady, datagen, finalFight, soundtrackPlaying } = useSettings();
  const { setCurrentSong } = useAudio();
  const [showWindow, setShowWindow] = useState(false);
  const prevTitle = useRef<string | null>(null);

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
    // Only show for weathergirl theme
    if (artStyle !== 'weathergirl' && artStyle !== 'weathergirl-inverted') {
      setShowWindow(false);
      setWeathergirlVideoReady(false);
      return;
    }

    if (gameStatus === 'ready' || gameStatus === 'playing') {
      // Show the music window
      setShowWindow(true);
      
      // Set video as ready after 8.5 seconds
      const timer = setTimeout(() => {
        setWeathergirlVideoReady(true);
      }, 21500);
      
      return () => clearTimeout(timer);
    } else {
      // Hide when game ends
      setShowWindow(false);
      setWeathergirlVideoReady(false);
    }
  }, [gameStatus, artStyle, setWeathergirlVideoReady]);

  useEffect(() => {
    if (showWindow && !isMuted) {
      const songInfo = weathergirlLyrical ? SONG_DATA.weathergirl_lyrical : SONG_DATA.weathergirl_instrumental;
      if (prevTitle.current !== songInfo.title) {
        setCurrentSong(songInfo);
        prevTitle.current = songInfo.title;
      }
    } else {
      prevTitle.current = null;
    }
  }, [showWindow, isMuted, weathergirlLyrical, setCurrentSong]);

  // Don't render if not weathergirl theme
  if (artStyle !== 'weathergirl' && artStyle !== 'weathergirl-inverted' || !showWindow) {
    return null;
  }

  const videoId = weathergirlLyrical ? "M7VSEZOQIlg" : "1EHP-4BRMiI";
  const title = weathergirlLyrical ? "weathergirl - Lyrical Ver." : "weathergirl - Instrumental Ver.";

  return (
    <div 
      ref={dragRef}
      className={`fixed z-20 bg-white border border-gray-300 rounded shadow-lg cursor-move ${isMuted ? 'hidden' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        userSelect: 'none'
      }}
    >
      <div 
        className="bg-blue-500 text-white px-2 py-1 text-xs font-bold flex items-center justify-between cursor-move"
        onMouseDown={handleMouseDown}
      >
        <span>🎵 {title}</span>
        <button 
          onClick={() => setShowWindow(false)}
          className="ml-2 text-white hover:text-gray-200 cursor-pointer"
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

export default WeathergirlAudio;