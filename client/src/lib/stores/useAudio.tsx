import { create } from "zustand";

interface SongInfo {
  title: string;
  creator: string;
}

interface AudioState {
  backgroundMusic: HTMLAudioElement | null;
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  isMuted: boolean;
  currentSong: SongInfo | null;
  showNowPlaying: boolean;
  
  // Setter functions
  setBackgroundMusic: (music: HTMLAudioElement, songInfo?: SongInfo) => void;
  setHitSound: (sound: HTMLAudioElement) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  setCurrentSong: (songInfo: SongInfo | null) => void;
  
  // Control functions
  toggleMute: () => void;
  playHit: () => void;
  playSuccess: () => void;
  playEffect: (source: string, volume?: number) => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  backgroundMusic: null,
  hitSound: null,
  successSound: null,
  isMuted: true, // Start muted by default
  currentSong: null,
  showNowPlaying: false,
  
  setBackgroundMusic: (music, songInfo) => {
    set({ backgroundMusic: music });
    if (songInfo) {
      get().setCurrentSong(songInfo);
    }
  },
  setHitSound: (sound) => set({ hitSound: sound }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  setCurrentSong: (songInfo) => {
    if (songInfo) {
      const { currentSong } = get();
      if (currentSong?.title === songInfo.title && get().showNowPlaying) return;

      set({ currentSong: songInfo, showNowPlaying: true });
      setTimeout(() => {
        const state = get();
        if (state.currentSong?.title === songInfo.title) {
          set({ showNowPlaying: false });
        }
      }, 5000);
    } else {
      set({ currentSong: null, showNowPlaying: false });
    }
  },
  
  toggleMute: () => {
    const { isMuted } = get();
    const newMutedState = !isMuted;
    
    // Just update the muted state
    set({ isMuted: newMutedState });
    
    // Log the change
    console.log(`Sound ${newMutedState ? 'muted' : 'unmuted'}`);
  },
  
  playHit: () => {
    const { hitSound, isMuted } = get();
    if (hitSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Hit sound skipped (muted)");
        return;
      }
      
      // Clone the sound to allow overlapping playback
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.3;
      soundClone.play().catch(error => {
        console.log("Hit sound play prevented:", error);
      });
    }
  },
  
  playSuccess: () => {
    const { successSound, isMuted } = get();
    if (successSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Success sound skipped (muted)");
        return;
      }
      
      successSound.currentTime = 0;
      successSound.play().catch(error => {
        console.log("Success sound play prevented:", error);
      });
    }
  },

  playEffect: (source, volume = 0.7) => {
    const { isMuted } = get();
    if (isMuted) {
      console.log(`Effect skipped (muted): ${source}`);
      return;
    }

    const effect = new Audio(source);
    effect.volume = volume;
    effect.play().catch(error => {
      console.log("Effect play prevented:", error);
    });
  }
}));
