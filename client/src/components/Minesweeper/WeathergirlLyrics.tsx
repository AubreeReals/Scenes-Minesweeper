import React, { useEffect, useState } from "react";
import { useSettings } from "../../lib/stores/useSettings";
import { useMinesweeper } from "../../lib/stores/useMinesweeper";

interface LyricLine {
  text: string;
  time: number; // Time in seconds when the lyric should appear
  x: number; // X position percentage
  y: number; // Y position percentage
  duration: number; // How long to show the lyric
  fadeOut?: number; // Time to start fading out (default is 0.5s before end)
  isRecording?: boolean; // Whether this lyric is during recording sfx
}

const WeathergirlLyrics: React.FC = () => {
  const { artStyle, weathergirlLyrical, weathergirlVideoReady } = useSettings();
  const { gameStatus } = useMinesweeper();
  const [currentLyrics, setCurrentLyrics] = useState<LyricLine[]>([]);
  const [fadingLyrics, setFadingLyrics] = useState<Set<string>>(new Set());
  const [startTime, setStartTime] = useState<number | null>(null);
  const [showRecording, setShowRecording] = useState(false);
  const [hasStartedOnce, setHasStartedOnce] = useState(false);

  // Lyrics data based on exact timing from the provided lyrics file
  const lyrics: LyricLine[] = [
    // [0:05 – 0:17] First verse (12 seconds, 3 lines)
    { text: "That morning, just me and you", time: 5, x: 20, y: 30, duration: 3, fadeOut: 1 },
    { text: "With azure views for two", time: 9, x: 70, y: 60, duration: 2.5, fadeOut: 1 },
    { text: "Our promises bound by sights we long outgrew", time: 11, x: 15, y: 80, duration: 5, fadeOut: 1 },
    
    // [0:17 – 0:26] Second verse (9 seconds, 2 lines)
    { text: "A curtain dyed shades unlaid by morning sun", time: 17, x: 60, y: 20, duration: 3, fadeOut: 1 },
    { text: "A weeping window wails for days come undone", time: 21.5, x: 25, y: 70, duration: 6, fadeOut: 1 },
    
    // [0:26 – 0:50] Long verse (24 seconds, 6 lines)
    { text: "If I live to be a weathervane", time: 26, x: 40, y: 40, duration: 5, fadeOut: 1 },
    { text: "Always pointing off, away, to lead you 'long the flyway", time: 30, x: 15, y: 15, duration: 5, fadeOut: 1 },
    { text: "Turned to face this side of you", time: 34, x: 75, y: 75, duration: 5, fadeOut: 1 },
    { text: "Would it be enough for me to lead your way?", time: 38, x: 30, y: 55, duration: 5, fadeOut: 1 },
    { text: "I'll stay afraid in weekday", time: 42, x: 65, y: 35, duration: 5, fadeOut: 1 },
    { text: "(Come what may) I reach for what remains", time: 46, x: 50, y: 85, duration: 6, fadeOut: 1 },
    
    // [0:51 – 1:10] First chorus (19 seconds, 7 lines)
    { text: "Didn't you see the news today?", time: 51, x: 25, y: 25, duration: 3.7, fadeOut: 0.7 },
    { text: "I heard they said it looked like rain", time: 53.7, x: 60, y: 65, duration: 3.7, fadeOut: 0.7 },
    { text: "All the words I left unsaid that day", time: 56.4, x: 10, y: 50, duration: 3.7, fadeOut: 0.7 },
    { text: "Stained the sidewalk drop by drop with gray, oh", time: 59.1, x: 70, y: 30, duration: 3.7, fadeOut: 0.7 },
    { text: "Rain or shine, I'm by your side", time: 61.8, x: 40, y: 70, duration: 3.7, fadeOut: 0.7 },
    { text: "So why won't you look my way?", time: 64.5, x: 15, y: 15, duration: 3.7, fadeOut: 0.7 },
    { text: "The weather forecast's calling for another cloudy day", time: 67.2, x: 55, y: 80, duration: 3.8, fadeOut: 0.8 },
    
    // [1:11 – 1:21] Fourth verse (10 seconds, 3 lines)
    { text: "That evening, just me and you", time: 71, x: 35, y: 40, duration: 4.3, fadeOut: 0.8 },
    { text: "Through rosy tinted hues", time: 74.3, x: 75, y: 20, duration: 4.3, fadeOut: 0.8 },
    { text: "A promise of fairer winds that never blew", time: 77.7, x: 20, y: 75, duration: 4.3, fadeOut: 0.8 },
    
    // [1:22 – 1:31] Fifth verse (9 seconds, 2 lines)
    { text: "Vermilion claims to say the sun will stay", time: 82, x: 65, y: 55, duration: 5.5, fadeOut: 1 },
    { text: "And yet my heart holds close the storm as it breaks", time: 86.5, x: 30, y: 30, duration: 5.5, fadeOut: 1 },
    
    // [1:32 – 1:56] Sixth verse (24 seconds, 6 lines)
    { text: "I could live to be a hurricane", time: 92, x: 50, y: 60, duration: 5, fadeOut: 1 },
    { text: "Turn into a tempest, violent, silent in the eye", time: 96, x: 80, y: 35, duration: 5, fadeOut: 1 },
    { text: "All whirling, gusting, wuthering", time: 100, x: 15, y: 80, duration: 5, fadeOut: 1 },
    { text: "Could it be enough to change the way you use my name?", time: 104, x: 60, y: 15, duration: 5, fadeOut: 1 },
    { text: "Remain in weekday", time: 108, x: 40, y: 70, duration: 5, fadeOut: 1 },
    { text: "(I'm okay) I stay for all that aches", time: 112, x: 25, y: 25, duration: 5, fadeOut: 1 },
    
    // [1:56 – 2:15] Second chorus (19 seconds, 7 lines)
    { text: "Didn't you see the news today?", time: 116, x: 55, y: 85, duration: 3.7, fadeOut: 0.7 },
    { text: "I heard they said it looked like rain", time: 118.7, x: 15, y: 60, duration: 3.7, fadeOut: 0.7 },
    { text: "All the words I left unsaid that day", time: 121.4, x: 75, y: 30, duration: 3.7, fadeOut: 0.7 },
    { text: "Stained the sidewalk drop by drop with gray, oh", time: 124.1, x: 30, y: 50, duration: 3.7, fadeOut: 0.7 },
    { text: "Rain or shine, my heart won't dry", time: 126.8, x: 65, y: 75, duration: 3.7, fadeOut: 0.7 },
    { text: "So why can't I look away?", time: 129.5, x: 45, y: 20, duration: 3.7, fadeOut: 0.7 },
    { text: "The weather forecast's calling for another cloudy day", time: 132.2, x: 20, y: 40, duration: 3.8, fadeOut: 0.8 },
    
    // [3:05 – 3:28] Third chorus (23 seconds, 7 lines) - note: record sfx starts
    { text: "Didn't you see the news today?", time: 185, x: 40, y: 30, duration: 4.3, fadeOut: 0.8, isRecording: true },
    { text: "I heard they said it looked like rain", time: 188.3, x: 20, y: 70, duration: 4.3, fadeOut: 0.8, isRecording: true },
    { text: "All the words I left unsaid that day", time: 191.6, x: 70, y: 50, duration: 4.3, fadeOut: 0.8, isRecording: true },
    { text: "Stained the sidewalk drop by drop with gray, oh", time: 194.9, x: 45, y: 80, duration: 4.3, fadeOut: 0.8, isRecording: true },
    { text: "Rain or shine, I'm by your side", time: 198.2, x: 60, y: 25, duration: 4.3, fadeOut: 0.8, isRecording: true },
    { text: "So why won't you look my way?", time: 201.5, x: 25, y: 60, duration: 4.3, fadeOut: 0.8, isRecording: true },
    { text: "The weather forecast's calling for another...", time: 204.8, x: 50, y: 45, duration: 4.2, fadeOut: 0.8, isRecording: true },
    
    // [3:28 – 3:48] Fourth chorus (20 seconds, 7 lines)
    { text: "Didn't you see the news today?", time: 208, x: 30, y: 35, duration: 3.9, fadeOut: 0.7 },
    { text: "I heard they said it looked like rain", time: 210.9, x: 75, y: 65, duration: 3.9, fadeOut: 0.7 },
    { text: "All the words I left unsaid that day", time: 213.8, x: 15, y: 45, duration: 3.9, fadeOut: 0.7 },
    { text: "Stained the sidewalk drop by drop with gray, oh", time: 216.7, x: 55, y: 75, duration: 3.9, fadeOut: 0.7 },
    { text: "Vivid skies may pass me by", time: 219.6, x: 35, y: 20, duration: 3.9, fadeOut: 0.7 },
    { text: "But even still, I'll stay", time: 222.5, x: 65, y: 55, duration: 3.9, fadeOut: 0.7 },
    { text: "The weather forecast's calling for another cloudy day", time: 225.4, x: 40, y: 85, duration: 3.6, fadeOut: 0.6 },
    
    // [3:48 – 3:59] Bridge (11 seconds, 4 lines)
    { text: "Look through me, a windowpane", time: 228, x: 50, y: 40, duration: 3.75, fadeOut: 0.75 },
    { text: "Colored as a sky entirely filled with clouds, I might be", time: 230.75, x: 25, y: 70, duration: 3.75, fadeOut: 0.75 },
    { text: "Everything that I can be", time: 233.5, x: 70, y: 30, duration: 3.75, fadeOut: 0.75 },
    { text: "If it's not enough, I trust the sky will open up", time: 236.25, x: 45, y: 60, duration: 3.75, fadeOut: 0.75 },
    
    // [3:59 – 4:07] Outro (8 seconds, 1 line)
    { text: "Someday, someday, someday", time: 239, x: 50, y: 50, duration: 9, fadeOut: 2 },
  ];

  useEffect(() => {
    // Only show lyrics for weathergirl theme with lyrical version enabled
    if ((artStyle !== 'weathergirl' && artStyle !== 'weathergirl-inverted') || !weathergirlLyrical) {
      setCurrentLyrics([]);
      setStartTime(null);
      return;
    }

    if (gameStatus === 'ready' || gameStatus === 'playing') {
      // Only start timing when game starts AND video is ready (first time) OR has started once (loops)
      if (!startTime && (weathergirlVideoReady || hasStartedOnce)) {
        setStartTime(Date.now());
        if (!hasStartedOnce) {
          setHasStartedOnce(true);
        }
      }
    } else {
      // Reset when game ends
      setCurrentLyrics([]);
      setStartTime(null);
      setHasStartedOnce(false);
    }
  }, [gameStatus, artStyle, weathergirlLyrical, weathergirlVideoReady, startTime]);

  useEffect(() => {
    if (!startTime || !weathergirlLyrical || (!weathergirlVideoReady && !hasStartedOnce)) return;

    const interval = setInterval(() => {
      const currentTime = (Date.now() - startTime) / 1000; // Current time in seconds
      const songDuration = 261; // Total song duration in seconds (4:21)
      
      // Don't loop lyrics - stop showing lyrics after song ends
      if (currentTime >= songDuration) {
        setCurrentLyrics([]);
        setFadingLyrics(new Set());
        setShowRecording(false);
        return;
      }
      
      const adjustedTime = currentTime;
      
      // Find lyrics that should be displayed now
      const activeLyrics = lyrics.filter(lyric => 
        adjustedTime >= lyric.time && 
        adjustedTime <= lyric.time + lyric.duration
      );
      
      // Find lyrics that should be fading out
      const fadingLyricIds = new Set<string>();
      lyrics.forEach((lyric, index) => {
        const fadeStartTime = lyric.time + lyric.duration - (lyric.fadeOut || 0.5);
        const lyricId = `${lyric.time}-${index}`;
        if (adjustedTime >= fadeStartTime && adjustedTime <= lyric.time + lyric.duration) {
          fadingLyricIds.add(lyricId);
        }
      });
      
      // Check if we're in recording mode (time 185-208)
      const isRecordingTime = adjustedTime >= 185 && adjustedTime <= 208;
      setShowRecording(isRecordingTime);
      
      setCurrentLyrics(activeLyrics);
      setFadingLyrics(fadingLyricIds);
    }, 100); // Update every 100ms for smooth timing

    return () => clearInterval(interval);
  }, [startTime, weathergirlLyrical, weathergirlVideoReady, hasStartedOnce]);

  // Don't render if not weathergirl theme or lyrical version disabled
  if ((artStyle !== 'weathergirl' && artStyle !== 'weathergirl-inverted') || !weathergirlLyrical) {
    return null;
  }

  const JambledText: React.FC<{ text: string }> = ({ text }) => {
    return (
      <span>
        {text.split('').map((char, i) => (
          <span
            key={i}
            style={{
              display: char === ' ' ? 'inline' : 'inline-block',
              animation: char === ' ' ? 'none' : `letter-jamble-${i % 3} ${4 + Math.random() * 3}s infinite ease-in-out`,
              animationDelay: `${Math.random() * 2}s`,
              whiteSpace: char === ' ' ? 'pre' : 'normal',
            }}
          >
            {char}
          </span>
        ))}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
      {/* Recording indicator */}
      {showRecording && (
        <div className="fixed bottom-4 right-4 flex items-center gap-2 text-gray-400 font-bold text-sm">
          <div className="w-3 h-3 rounded-full bg-blue-300 animate-pulse"></div>
          <span>REC</span>
        </div>
      )}
      
      {currentLyrics.map((lyric, index) => {
        const lyricId = `${lyric.time}-${index}`;
        const isFading = fadingLyrics.has(lyricId);
        const isRecordingLyric = lyric.isRecording;
        
        return (
          <div
            key={lyricId}
            className={`absolute font-bold text-lg drop-shadow-lg ${
              isRecordingLyric ? 'text-blue-200' : 'text-white'
            }`}
            style={{
              left: `${lyric.x}%`,
              top: `${lyric.y}%`,
              animation: 'lyric-fade 0.5s ease-in-out',
              textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
              opacity: isFading ? 0 : 1,
              transition: isFading ? `opacity ${lyric.fadeOut || 0.5}s ease-out` : 'none',
              fontFamily: "'Times New Roman', Times, serif",
            }}
          >
            <JambledText text={lyric.text} />
          </div>
        );
      })}
    </div>
  );
};

export default WeathergirlLyrics;