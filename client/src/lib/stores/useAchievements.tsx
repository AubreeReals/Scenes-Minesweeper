import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useMinesweeper } from "./useMinesweeper";
import { useSettings } from "./useSettings";
import { useAudio } from "./useAudio";
import { publicAssetUrl } from "@/lib/utils";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
  requiresGodMode?: boolean;
  isHidden?: boolean;
  isCompletelyHidden?: boolean;
  isDisabled?: boolean;
}

interface AchievementsState {
  achievements: Record<string, Achievement>;
  unlockedAchievements: string[];
  achievementsOpen: boolean;
  notificationQueue: Achievement[];
  showNotification: boolean;

  // Actions
  unlockAchievement: (achievementId: string) => void;
  toggleAchievements: () => void;
  closeAchievements: () => void;
  isAchievementUnlocked: (achievementId: string) => boolean;
  dismissNotification: () => void;
  clearAchievements: () => void;
}

const RETIRED_ACHIEVEMENT_IDS = new Set([
  "having_fun",
  "only_way_to_fuck_it_up",
  "angelicide",
  "white_hares_luck",
  "genius_of_the_moon",
  "five_impossible_requests",
  "whats_9_plus_10",
  "professionals_have_standards",
]);

const DISABLED_ACHIEVEMENT_IDS = new Set(["cbf_detected"]);

// Define all available achievements
const ALL_ACHIEVEMENTS: Record<string, Achievement> = {
  "absolute_dumbass": {
    id: "absolute_dumbass",
    name: "absolute dumbass",
    description: "boooooi u so smart",
    icon: "/achievements/absolute_dumbass.gif"
  },
  "replacement": {
    id: "replacement",
    name: "AND YOU'LL BE THE REPLACEMENT.",
    description: "honestly i haven't seen redcarkyle123 in a while so idk what to put here",
    icon: "/achievements/bartender.png"
  },
  "unlucky": {
    id: "unlucky",
    name: "Unlucky",
    description: "Don't get a scratch ticket. Or maybe you should, who knows!",
    icon: "/achievements/unlucky_dice.png"
  },
  "cloudy_day": {
    id: "cloudy_day",
    name: "Another Cloudy Day..",
    description: "April Showers,",
    icon: "/achievements/weathergirl.png"
  },
  "overtime": {
    id: "overtime",
    name: "OVERTIME!?",
    description: "So THIS is the thanks i get for working overtime..",
    icon: "/achievements/overtime.jpeg"
  },
  "soretro": {
    id: "soretro",
    name: "#SORETRO",
    description: "Man i miss frutiger aero! Back then was like..- the PAST or something!",
    icon: "/achievements/soretro.png"
  },
  "right_behind_you": {
    id: "right_behind_you",
    name: "Right behind you.",
    description: "Que the TF2 outro.",
    icon: "/achievements/right-behind-you.png"
  },
  "ubercharge": {
    id: "ubercharge",
    name: "ÜBERCHARGE",
    description: "Doctor are you SURE this will work!?",
    icon: "/achievements/ubercharge.jpeg",
    requiresGodMode: true
  },
  "you_actually_suck": {
    id: "you_actually_suck",
    name: "you actually suck",
    description: "nice job fuck face",
    icon: "/achievements/wilted_rose.png"
  },
  "minesweeper_final_boss": {
    id: "minesweeper_final_boss",
    name: "Minesweeper Final Boss",
    description: "Minesweeper plus please don't sue me i'm sorry",
    icon: "/achievements/nine.png"
  },
  "skatethatgrease": {
    id: "skatethatgrease",
    name: "Skatethatgrease",
    description: "Why don't you spread the word, Hailey?",
    icon: "/achievements/skatethatgrease.png"
  },
  "literally_why": {
    id: "literally_why",
    name: "Literally why",
    description: "why?",
    icon: "/achievement-icons/literally-why.png"
  },
  "to_recall_a_hollow_heart": {
    id: "to_recall_a_hollow_heart",
    name: "To Recall A Hollow Heart",
    description: "Finding this was not a mistake. Something about i̲t didn't seem right, something about this feels different. You k̲now there is somethin̲g hiding but yo̲u can't seem to recall w̲hat.",
    icon: "/achievements/to_recall_a_hollow_heart.png"
  },
  "weenie_hut_jr": {
    id: "weenie_hut_jr",
    name: "Weenie Hut Jr.",
    description: "do you want a MEDAL? a PRIZE? congrats.",
    icon: "/assets/weenie-hut-jr.png"
  },
  "touhou": {
    id: "touhou",
    name: "東方 !!",
    description: "99% of 'Touhou' fans are LARPERS",
    icon: "/assets/fat_apple.png"
  },
  "sweepest_1": {
    id: "sweepest_1",
    name: "Sweepest I",
    description: "Flag 125 mines in endless mode.",
    icon: "/assets/sweepest.png"
  },
  "sweepest_2": {
    id: "sweepest_2",
    name: "Sweepest II",
    description: "Flag 250 mines in endless mode.",
    icon: "/assets/sweepest.png"
  },
  "sweepest_3": {
    id: "sweepest_3",
    name: "Sweepest III",
    description: "Flag 500 mines in endless mode.",
    icon: "/assets/sweepest.png"
  },
  "sweepest_4": {
    id: "sweepest_4",
    name: "Sweepest IV",
    description: "Flag 1,000 mines in endless mode.",
    icon: "/assets/sweepest.png"
  },
  "the_minesweeper": {
    id: "the_minesweeper",
    name: "The Minesweeper",
    description: "we bring the SWEEP, we bring the SWEEP to you!",
    icon: "/achievements/the_minesweeper.png"
  },
  "it_was_made_to_spite_you": {
    id: "it_was_made_to_spite_you",
    name: "It was made to spite you",
    description: "this was specifically made to piss you off henry",
    icon: "/achievements/it_was_made_to_spite_you.jpeg"
  },
  "it_be_the_night_guard": {
    id: "it_be_the_night_guard",
    name: "IT BE THE NIGHT GUARD!",
    description: "The Night Guard?!",
    icon: "/achievements/it_be_the_night_guard.png"
  },
  "how_fortunate": {
    id: "how_fortunate",
    name: "How.. Fortunate.",
    description: "Sentenced to 50/20 no deedee repellant OR no pearls in fnaf world",
    icon: "/achievements/how_fortunate.png"
  },
  "true_completionist": {
    id: "true_completionist",
    name: "True Completionist",
    description: "Fucking dork. Sweat.",
    icon: "/achievements/true_completionist.png",
    isHidden: true
  },
  "how_could_you": {
    id: "how_could_you",
    name: "How could you?",
    description: "You killed Reisen. Why would you ever want to do such a thing?",
    icon: "/rip_reisen.png"
  },
  "cbf_detected": {
    id: "cbf_detected",
    name: "CBF Detected, Loser!",
    description: "CBF is illegitimate and will not be allowed for use in Nullscapes.",
    icon: "/assets/cbfdetectedcover.png",
    isDisabled: true
  },
  "lunatic_red_eyes": {
    id: "lunatic_red_eyes",
    name: "Lunatic Red Eyes",
    description: "ELITE reference son",
    icon: "/achievements/lunatic_red_eyes.png",
    isHidden: true
  },
  "jackpot": {
    id: "jackpot",
    name: "JACKPOT!!!!!!!!!",
    description: "I JUST HIT THE.. ok the meme is dead im sorry",
    icon: "/assets/jackpot.png"
  },
  "think_fast_chucklenuts": {
    id: "think_fast_chucklenuts",
    name: "Think Fast, Chucklenuts!",
    description: "Minesweeper 0.21s Speedrun wr",
    icon: "/achievements/think_fast_chucklenuts.png"
  },
  "get_out_of_my_head": {
    id: "get_out_of_my_head",
    name: "get out of my head.",
    description: "nullscape",
    icon: "/achievements/get_out_of_my_head.png"
  },
  "true_final_boss": {
    id: "true_final_boss",
    name: "True Final Boss",
    description: "lowk easier than 9 ngl",
    icon: "/achievements/true_final_boss.png",
    isHidden: false
  }
};

const IWMTSY_OPTIONAL_ACHIEVEMENTS = new Set([
  "touhou",
  "sweepest_1",
  "sweepest_2",
  "sweepest_3",
  "sweepest_4",
  "true_final_boss",
  "jackpot",
  "lunatic_red_eyes",
]);

const ACTIVE_ACHIEVEMENT_IDS = Object.keys(ALL_ACHIEVEMENTS).filter((id) =>
  !RETIRED_ACHIEVEMENT_IDS.has(id) && !DISABLED_ACHIEVEMENT_IDS.has(id)
);

const IWMTSY_REQUIRED_ACHIEVEMENTS = ACTIVE_ACHIEVEMENT_IDS.filter((id) =>
  id !== "it_was_made_to_spite_you" && id !== "true_completionist" &&
  !IWMTSY_OPTIONAL_ACHIEVEMENTS.has(id)
);

const TRUE_COMPLETIONIST_REQUIRED_ACHIEVEMENTS = ACTIVE_ACHIEVEMENT_IDS.filter((id) =>
  id !== "true_completionist"
);

export const useAchievements = create<AchievementsState>()(
  persist(
    (set, get) => ({
      achievements: ALL_ACHIEVEMENTS,
      unlockedAchievements: [],
      achievementsOpen: false,
      notificationQueue: [],
      showNotification: false,

      unlockAchievement: (achievementId: string) => {
        const { unlockedAchievements, notificationQueue } = get();
        if (!achievementId) return;
        if (RETIRED_ACHIEVEMENT_IDS.has(achievementId) || DISABLED_ACHIEVEMENT_IDS.has(achievementId)) return;
        if (!unlockedAchievements.includes(achievementId)) {
          const achievement = ALL_ACHIEVEMENTS[achievementId];
          
          // CRITICAL FIX: Ensure achievement exists before trying to notify
          if (!achievement) {
            console.error(`❌ Attempted to unlock non-existent achievement: ${achievementId}`);
            return;
          }

          // Check if god mode was used this game
          const { godModeUsed } = useMinesweeper.getState();
          const settings = useSettings.getState();
          const { showAllMines, showMineProbability, safeFirstClick } = settings;
          
          // Identify if a 0x multiplier is active
          // Note: Based on existing code, godMode is the primary 0x.
          // However, the user says "any modifier that applies a 0x boost".
          // I need to check which modifiers give 0x.
          const isZeroMultiplier = showAllMines || showMineProbability || !safeFirstClick; 
          
          // Define exceptions (achievements that REQUIRE the 0x modifier or have their own strict checks)
          const isException = 
            (achievementId === "unlucky" && !settings.safeFirstClick) ||
            (achievementId === "think_fast_chucklenuts" && !settings.safeFirstClick) ||
            (achievementId === "ubercharge" && godModeUsed) ||
            (achievementId === "to_recall_a_hollow_heart") ||
            (achievementId === "replacement") ||
            (achievementId === "how_could_you") ||
            (achievementId === "lunatic_red_eyes") ||
            (achievementId === "true_final_boss");

          // Block achievement if god mode or 0x modifiers were used, unless it's an exception
          if ((godModeUsed || isZeroMultiplier) && !isException && !achievement?.requiresGodMode) {
            console.log(`⚠️ Achievement blocked due to 0x multiplier or God Mode: ${achievement?.name || achievementId}`);
            return;
          }
          
          // CRITICAL FIX: Ensure de-duplication of achievement unlocks
          if (unlockedAchievements.includes(achievementId)) return;

          const { artStyle } = useSettings.getState();
          const { difficulty } = useMinesweeper.getState();
          
          const newUnlocked = [...unlockedAchievements, achievementId];
          
          set({
            unlockedAchievements: newUnlocked,
            achievements: {
              ...get().achievements,
              [achievementId]: {
                ...get().achievements[achievementId],
                unlockedAt: new Date()
              }
            },
            notificationQueue: [...notificationQueue, achievement],
            showNotification: true
          });

          if (achievementId === "right_behind_you") {
            useAudio.getState().playEffect(publicAssetUrl("/sounds/right-behind-you.mp3"));
          }

          // Unlocked notification for rewards
          if (achievementId === "skatethatgrease") {
            const artStyle = ALL_ACHIEVEMENTS[achievementId].name;
            // We can't easily trigger a separate notification here without modifying the component
            // but the user wants "You unlocked: INSERT NAME!"
            // The AchievementNotification component already shows "Achievement Unlocked!"
            // I'll adjust the AchievementNotification to show "New Reward Unlocked!" if it's a special one
          }

          // Check for "It was made to spite you" (unlocking required achievements)
          if (achievementId !== "it_was_made_to_spite_you" && achievementId !== "true_completionist") {
            const allOthersUnlocked = IWMTSY_REQUIRED_ACHIEVEMENTS.every(id =>
              newUnlocked.includes(id)
            );

            if (allOthersUnlocked) {
              // Recursively call unlock for the final achievement
              setTimeout(() => {
                get().unlockAchievement("it_was_made_to_spite_you");
              }, 1000); // Small delay to avoid notification overlap
            }
          }
          
          // Check for "True Completionist" (unlocking ALL achievements including optional ones)
          if (achievementId !== "true_completionist") {
            const allUnlocked = TRUE_COMPLETIONIST_REQUIRED_ACHIEVEMENTS.every(id =>
              newUnlocked.includes(id)
            );

            if (allUnlocked) {
              // Recursively call unlock for the true completionist achievement
              setTimeout(() => {
                get().unlockAchievement("true_completionist");
              }, 2000); // Delay after it_was_made_to_spite_you
            }
          }
        }
      },

      toggleAchievements: () => set((state) => ({ achievementsOpen: !state.achievementsOpen })),
      closeAchievements: () => set({ achievementsOpen: false }),

      isAchievementUnlocked: (achievementId: string) => {
        return get().unlockedAchievements.includes(achievementId);
      },

      dismissNotification: () => {
        const { notificationQueue } = get();
        if (notificationQueue.length <= 1) {
          // Force notification off and clear queue immediately to prevent sticking
          set({ showNotification: false, notificationQueue: [] });
        } else {
          // If there are more in the queue, remove the first one
          set({ notificationQueue: notificationQueue.slice(1) });
        }
      },

      clearAchievements: () => {
        console.log('🗑️ Clearing all achievement data');
        localStorage.removeItem("reisen_was_killed");
        set({
          achievements: ALL_ACHIEVEMENTS,
          unlockedAchievements: [],
          notificationQueue: [],
          showNotification: false
        });
      }
    }),
    {
      name: "achievements-storage",
      version: 3,
      migrate: (persistedState: unknown) => {
        const persisted = (persistedState ?? {}) as Partial<AchievementsState>;
        const savedAchievements = persisted.achievements ?? {};
        const savedUnlocked = Array.isArray(persisted.unlockedAchievements)
          ? persisted.unlockedAchievements
          : [];
        const savedQueue = Array.isArray(persisted.notificationQueue)
          ? persisted.notificationQueue
          : [];

        const activeUnlocked = savedUnlocked.filter((id) =>
          Boolean(ALL_ACHIEVEMENTS[id]) &&
          !RETIRED_ACHIEVEMENT_IDS.has(id) &&
          !DISABLED_ACHIEVEMENT_IDS.has(id)
        );
        const activeQueue = savedQueue.filter((achievement) =>
          Boolean(achievement?.id) &&
          Boolean(ALL_ACHIEVEMENTS[achievement.id]) &&
          !RETIRED_ACHIEVEMENT_IDS.has(achievement.id) &&
          !DISABLED_ACHIEVEMENT_IDS.has(achievement.id)
        );

        const activeAchievements = Object.fromEntries(
          Object.entries(ALL_ACHIEVEMENTS).map(([id, achievement]) => [
            id,
            {
              ...achievement,
              unlockedAt: savedAchievements[id]?.unlockedAt,
            },
          ])
        );

        return {
          ...persisted,
          achievements: activeAchievements,
          unlockedAchievements: activeUnlocked,
          notificationQueue: activeQueue,
          showNotification: Boolean(persisted.showNotification) && activeQueue.length > 0,
        };
      },
    }
  )
);