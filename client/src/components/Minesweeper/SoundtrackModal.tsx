import React, { useState, useRef, useEffect } from "react";
import { useSettings } from "../../lib/stores/useSettings";
import { useAudio } from "../../lib/stores/useAudio";
import { useAchievements } from "../../lib/stores/useAchievements";
import { publicAssetUrl } from "@/lib/utils";

interface SoundtrackItem {
  id: string;
  title: string;
  usage: string;
  description: string;
  link?: string;
  file?: string;
  videoId?: string;
  type: 'youtube' | 'file';
  image: string;
  requiredAchievementId?: string;
}

interface SoundtrackSection {
  name: string;
  items: SoundtrackItem[];
}

interface SoundtrackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const soundtracks: SoundtrackSection[] = [
  {
    name: "Art Styles Music",
    items: [
      {
        id: "mlg-bg",
        title: "MLGDroid's Chase Theme",
        usage: "MLG Art Style",
        description: "is that fucking MLGDroid from die of death??",
        link: "https://www.youtube.com/watch?v=Ab6YDUQN_6U",
        videoId: "Ab6YDUQN_6U",
        type: 'youtube',
        image: "/soundtrack/mlg.png"
      },
      {
        id: "oneshot-bg",
        title: "Phospor - ONESHOT OST",
        usage: "OneShot Art Style",
        description: "Atmospheric track for the OneShot world.",
        link: "https://www.youtube.com/watch?v=FtMKV6gNbSQ",
        videoId: "FtMKV6gNbSQ",
        type: 'youtube',
        image: "/soundtrack/oneshot.png"
      },
      {
        id: "oneshot-win",
        title: "Puzzle Solved - ONESHOT OST",
        usage: "OneShot Victory",
        description: "win a match using the oneshot art style to hear it.",
        link: "https://www.youtube.com/watch?v=rh_I8yEEUbg",
        videoId: "rh_I8yEEUbg",
        type: 'youtube',
        image: "/soundtrack/oneshot.png"
      },
      {
        id: "spoken-for",
        title: "Spoken For ft. Kasane Teto",
        usage: "Spoken For Art Style",
        description: "I can't hear the messages they come so quickly!",
        link: "https://www.youtube.com/watch?v=LvYL8u4p-aM",
        videoId: "LvYL8u4p-aM",
        type: 'youtube',
        image: "/soundtrack/spokenfor.png"
      },
      {
        id: "weathergirl-inst",
        title: "weathergirl - Instrumental Ver.",
        usage: "Weathergirl Art Style",
        description: "we love you flavor foley.",
        link: "https://www.youtube.com/watch?v=1EHP-4BRMiI",
        videoId: "1EHP-4BRMiI",
        type: 'youtube',
        image: "/soundtrack/weathergirl.png",
        requiredAchievementId: "cloudy_day"
      },
      {
        id: "weathergirl-lyric",
        title: "weathergirl - Lyrical Ver.",
        usage: "Weathergirl Lyrical Option",
        description: "Didn't you see the news today?",
        link: "https://www.youtube.com/watch?v=M7VSEZOQIlg",
        videoId: "M7VSEZOQIlg",
        type: 'youtube',
        image: "/soundtrack/weathergirl.png",
        requiredAchievementId: "cloudy_day"
      }
    ]
  },
  {
    name: "Gameplay Modifiers",
    items: [
      {
        id: "datagen-theme",
        title: "DATA GEN 9000",
        usage: "fdatagen.dll Modifier",
        description: "By lasaga on youtube. | What is this, some sort of.. Skatin' Grease..?",
        file: "/datagen_boss.mp3",
        type: 'file',
        image: "/soundtrack/datagen.png"
      },
      {
        id: "influence-theme",
        title: "Dream",
        usage: "The Influence Modifier",
        description: "LOOK AT THE STARS",
        file: "/influence_boss.mp3",
        type: 'file',
        image: "/soundtrack/influence.png"
      },
      {
        id: "final-fight-theme",
        title: "Nine's Theme",
        usage: "Final Fight",
        description: "it's the guy from minesweer plus am i right guys!!!!! guys...?",
        link: "https://www.youtube.com/watch?v=ggsrzYVkCnE",
        videoId: "ggsrzYVkCnE",
        type: 'youtube',
        image: "/soundtrack/nine.png"
      },
      {
        id: "bad-apple",
        title: "Bad Apple!!",
        usage: "1/100,000 Bad Apple",
        description: "Maybe it's a dream, maybe nothing else is real. But it wouldn't mean a thing, If i told you how i feel.",
        link: "https://www.youtube.com/watch?v=FtutLA63Cp8",
        videoId: "FtutLA63Cp8",
        file: "/sounds/bad-apple.mp3",
        type: 'file',
        image: "/assets/bad-apple-icon.png"
      }
    ]
  }
];

const SoundtrackModal: React.FC<SoundtrackModalProps> = ({ isOpen, onClose }) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { setSoundtrackPlaying } = useSettings();
  const { setCurrentSong } = useAudio();
  const { isAchievementUnlocked } = useAchievements();

  useEffect(() => {
    setSoundtrackPlaying(playingId !== null);
  }, [playingId, setSoundtrackPlaying]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setSoundtrackPlaying(false);
    };
  }, [setSoundtrackPlaying]);

  const togglePlay = (item: SoundtrackItem) => {
    if (item.requiredAchievementId && !isAchievementUnlocked(item.requiredAchievementId)) return;

    if (playingId === item.id) {
      setPlayingId(null);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      return;
    }

    // Stop current
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    setPlayingId(item.id);
    setCurrentSong({ title: item.title, creator: "Preview" });

    if (item.type === 'file' && item.file) {
      const audio = new Audio(publicAssetUrl(item.file));
      audio.onended = () => setPlayingId(null);
      audio.play().catch(e => console.error("Preview failed", e));
      audioRef.current = audio;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-indigo-400/30 bg-gray-900 text-white shadow-2xl shadow-indigo-950/30">
        <div className="flex items-center justify-between border-b border-gray-800 bg-gradient-to-r from-gray-950 via-gray-900 to-indigo-950/70 p-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-300">Audio library</p>
            <h2 className="text-2xl font-bold text-blue-300">Game Soundtrack</h2>
          </div>
          <button 
            onClick={() => {
              if (audioRef.current) audioRef.current.pause();
              setPlayingId(null);
              onClose();
            }}
            className="rounded-full p-1.5 text-2xl text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close soundtrack"
          >
            ×
          </button>
        </div>
        
        {/* Hidden YouTube player for previews */}
        <div className="hidden">
          {soundtracks.flatMap(s => s.items).map(item => (
            item.type === 'youtube' && playingId === item.id && (
              <iframe
                key={item.id}
                src={`https://www.youtube.com/embed/${item.videoId}?autoplay=1`}
                allow="autoplay"
              />
            )
          ))}
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto bg-slate-950/20 p-6">
          {soundtracks.map((section, idx) => (
            <div key={idx} className="space-y-4">
              <h3 className="border-b border-gray-800 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-purple-300">
                {section.name}
              </h3>
              <div className="grid gap-4">
                {section.items.map((item, itemIdx) => (
                  <div key={itemIdx} className={`group relative flex overflow-hidden rounded-xl border bg-gray-800 transition-all ${
                    item.requiredAchievementId && !isAchievementUnlocked(item.requiredAchievementId)
                      ? "border-gray-800 opacity-75"
                      : "border-gray-700 hover:-translate-y-0.5 hover:border-indigo-400/60 hover:shadow-lg hover:shadow-indigo-950/30"
                  }`}>
                    {/* Image area with cropping logic */}
                    <div className="relative flex w-32 shrink-0 items-center justify-center overflow-hidden border-r border-gray-600 bg-gray-700">
                      <img 
                        src={publicAssetUrl(item.image)}
                        alt={item.title} 
                        className={`h-full w-full object-cover ${
                          item.requiredAchievementId && !isAchievementUnlocked(item.requiredAchievementId) ? "grayscale blur-[1px]" : ""
                        }`}
                        style={{ minWidth: '100%', minHeight: '100%' }}
                      />
                      {item.requiredAchievementId && !isAchievementUnlocked(item.requiredAchievementId) && (
                        <span className="absolute rounded-full bg-gray-950/80 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-200">
                          Locked
                        </span>
                      )}
                    </div>

                    <div className="flex-1 p-4 flex flex-col min-w-0">
                      <div className="mb-1 truncate pr-12 text-lg font-bold">
                        {item.title} <span className="text-sm font-normal text-gray-400">({item.usage})</span>
                      </div>
                      {item.requiredAchievementId && !isAchievementUnlocked(item.requiredAchievementId) && (
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-300">
                          Unlock “Another Cloudy Day..” to access both versions
                        </p>
                      )}
                      <p className="text-sm text-gray-400 line-clamp-3 mb-4 italic leading-relaxed">
                        {item.description}
                      </p>
                      
                      <div className="mt-auto flex gap-3">
                        {/* Play Button */}
                        <button
                          onClick={() => togglePlay(item)}
                          disabled={Boolean(item.requiredAchievementId && !isAchievementUnlocked(item.requiredAchievementId))}
                          className={`h-10 px-4 rounded-full flex items-center gap-2 font-bold transition-all ${
                            item.requiredAchievementId && !isAchievementUnlocked(item.requiredAchievementId)
                              ? "cursor-not-allowed bg-gray-700 text-gray-400"
                              : playingId === item.id 
                              ? "bg-red-600 text-white shadow-[0_0_10px_rgba(220,38,38,0.5)]" 
                              : "bg-white text-black hover:bg-gray-200"
                          }`}
                        >
                          {item.requiredAchievementId && !isAchievementUnlocked(item.requiredAchievementId) ? (
                            <span className="text-sm">Locked</span>
                          ) : playingId === item.id ? (
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
                              <span className="text-sm">Stop</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1 w-12 bg-black rounded-full relative overflow-hidden">
                                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-black rounded-full" />
                              </div>
                              <span className="text-sm">Play</span>
                            </div>
                          )}
                        </button>

                        {item.type === 'youtube' && item.link && (!item.requiredAchievementId || isAchievementUnlocked(item.requiredAchievementId)) && (
                          <a 
                            href={item.link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="h-10 px-4 border border-white text-white rounded-md flex items-center justify-center text-sm font-bold hover:bg-white hover:text-black transition-all"
                          >
                            Youtube -&gt;
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Selected Arrow */}
                    {playingId === item.id && (
                      <div className="absolute top-2 right-2">
                        <svg className="w-8 h-8 text-blue-400 rotate-45" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                        </svg>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 bg-gray-950/90 p-4">
          <button
            onClick={() => {
              if (audioRef.current) audioRef.current.pause();
              setPlayingId(null);
              onClose();
            }}
            className="w-full rounded-lg bg-blue-600 py-2 font-bold text-white transition-colors hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SoundtrackModal;
