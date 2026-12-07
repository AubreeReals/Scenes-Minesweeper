import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  LockKeyhole,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useAchievements } from "../../lib/stores/useAchievements";
import { publicAssetUrl } from "@/lib/utils";

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AchievementsModal: React.FC<AchievementsModalProps> = ({ isOpen, onClose }) => {
  const { achievements, unlockedAchievements, isAchievementUnlocked, clearAchievements } = useAchievements();
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [selectedAchievementId, setSelectedAchievementId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSelectedAchievementId(null);
      setShowConfirmClear(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const allAchievementsList = Object.values(achievements);
  
  // Filter out hidden achievements that are not unlocked, and ensure achievement exists
  const visibleAchievements = allAchievementsList.filter(achievement => 
    achievement && 
    achievement.id && 
    !achievement.isDisabled &&
    (!achievement.isCompletelyHidden || isAchievementUnlocked(achievement.id)) &&
    (!achievement.isHidden || isAchievementUnlocked(achievement.id))
  );
  
  // Count hidden achievements (excluding completely hidden ones)
  const hiddenAchievements = allAchievementsList.filter(achievement => achievement.isHidden && !achievement.isCompletelyHidden);
  const hiddenUnlockedCount = hiddenAchievements.filter(achievement => isAchievementUnlocked(achievement.id)).length;
  const totalHiddenCount = hiddenAchievements.length;
  
  // Count for display (only visible achievements, or all if player has unlocked hidden ones)
  const unlockedCount = unlockedAchievements.filter(id => achievements[id] && !achievements[id].isDisabled).length;
  const visibleUnlockedCount = visibleAchievements.filter(a => isAchievementUnlocked(a.id)).length;
  const totalCount = visibleAchievements.length;

  const handleClearAchievements = () => {
    clearAchievements();
    setShowConfirmClear(false);
    setSelectedAchievementId(null);
  };

  const selectedAchievement = selectedAchievementId
    ? visibleAchievements.find((achievement) => achievement.id === selectedAchievementId)
    : null;

  const closeModal = () => {
    setSelectedAchievementId(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-md sm:p-6">
      <div className="relative flex max-h-[min(860px,92vh)] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-2xl shadow-slate-950/40">
        {/* Header */}
        <div className="relative shrink-0 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 px-5 py-5 text-white sm:px-7">
          <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-20 h-40 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{selectedAchievement ? "Achievement dossier" : "Progress archive"}</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
                {selectedAchievement ? selectedAchievement.name : "Achievements"}
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                {selectedAchievement
                  ? "A closer look at this challenge."
                  : "Every clear, close call, and questionable decision."}
              </p>
            </div>
            <button
              onClick={closeModal}
              className="rounded-full border border-white/15 bg-white/10 p-2 text-slate-300 transition-all hover:scale-105 hover:bg-white/20 hover:text-white focus:outline-none focus:ring-2 focus:ring-emerald-300"
              aria-label="Close achievements"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {!selectedAchievement && (
            <div className="relative mt-5 flex items-end justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em]">
                  <span className="text-slate-400">Archive progress</span>
                  <span className="text-emerald-300">{unlockedCount}/{totalCount}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 shadow-[0_0_16px_rgba(52,211,153,0.6)] transition-all duration-500"
                    style={{ width: `${totalCount > 0 ? (visibleUnlockedCount / totalCount) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div className="hidden shrink-0 rounded-2xl border border-white/10 bg-white/10 px-3 py-2 text-right sm:block">
                <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Hidden found</div>
                <div className="text-lg font-black text-white">{hiddenUnlockedCount}<span className="text-sm text-slate-400">/{totalHiddenCount}</span></div>
              </div>
            </div>
          )}
        </div>

        {selectedAchievement ? (
          <AchievementDetail
            achievement={selectedAchievement}
            unlocked={isAchievementUnlocked(selectedAchievement.id)}
            onBack={() => setSelectedAchievementId(null)}
          />
        ) : (
          <>
            {/* Achievements list */}
            <div className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-slate-50 to-white p-4 sm:p-6">
              <div className="space-y-3">
                {visibleAchievements.map((achievement) => {
                  const unlocked = isAchievementUnlocked(achievement.id);
                  const achievementData = achievements[achievement.id];

                  return (
                    <button
                      key={achievement.id}
                      type="button"
                      onClick={() => setSelectedAchievementId(achievement.id)}
                      className={`group w-full rounded-2xl border p-4 text-left shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 ${
                        unlocked
                          ? "border-emerald-200 bg-white hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-950/10"
                          : "border-slate-200 bg-slate-100/80 opacity-70 hover:opacity-100 hover:shadow-md"
                      }`}
                      aria-label={`View details for ${achievement.name}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl p-1.5 shadow-inner ring-1 ${
                          unlocked ? "bg-emerald-50 ring-emerald-200" : "bg-slate-200 ring-slate-300"
                        }`}>
                          <img
                            src={publicAssetUrl(achievement.icon)}
                            alt=""
                            className={`h-full w-full rounded-lg object-cover transition-transform duration-200 group-hover:scale-110 ${!unlocked ? "grayscale" : ""}`}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className={`truncate font-bold ${unlocked ? "text-slate-900" : "text-slate-600"}`}>
                              {achievement.name}
                            </h3>
                            {unlocked && <span className="hidden shrink-0 text-[9px] font-bold uppercase tracking-wider text-emerald-600 sm:inline">Unlocked</span>}
                          </div>
                          <p className={`mt-1 line-clamp-2 text-sm ${unlocked ? "text-slate-600" : "text-slate-500"}`}>
                            {achievement.description}
                          </p>
                          {unlocked && achievementData.unlockedAt && (
                            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                              Unlocked {new Date(achievementData.unlockedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>

                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          unlocked ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/30" : "bg-slate-200 text-slate-500"
                        }`}>
                          {unlocked ? <Check className="h-4 w-4" strokeWidth={3} /> : <LockKeyhole className="h-4 w-4" />}
                        </div>
                      </div>
                      <div className={`mt-3 flex items-center justify-between border-t pt-2 text-[10px] font-bold uppercase tracking-[0.16em] ${
                        unlocked ? "border-slate-100 text-slate-400" : "border-slate-200 text-slate-400"
                      }`}>
                        <span>View full details</span>
                        <ArrowLeft className="h-3.5 w-3.5 rotate-180 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {totalCount === 0 && (
                <div className="py-12 text-center">
                  <p className="text-slate-500">No achievements available yet.</p>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="shrink-0 border-t border-slate-200 bg-white p-4 sm:px-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  onClick={() => setShowConfirmClear(true)}
                  className="group inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-gradient-to-r from-rose-50 to-red-50 px-4 py-2.5 text-sm font-bold text-rose-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-100 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 disabled:hover:shadow-sm"
                  disabled={unlockedCount === 0}
                  title={unlockedCount === 0 ? "No achievements to clear" : "Clear all achievement data"}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-600 text-white shadow-sm transition-transform group-hover:rotate-[-8deg]">
                    <Trash2 className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-left">
                    <span className="block leading-none">Clear Data</span>
                    <span className="mt-1 block text-[9px] font-semibold uppercase tracking-wider text-rose-500">Reset archive</span>
                  </span>
                </button>

                <button
                  onClick={closeModal}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-md shadow-slate-900/20 transition-all hover:-translate-y-0.5 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
                >
                  Close Archive
                </button>
              </div>
            </div>
          </>
        )}

        {/* Confirmation dialog */}
        {showConfirmClear && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="clear-achievements-title"
              className="w-full max-w-sm overflow-hidden rounded-3xl border border-rose-200 bg-white shadow-2xl shadow-slate-950/30"
            >
              <div className="bg-gradient-to-br from-rose-600 via-red-600 to-orange-600 p-5 text-white">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                  <button
                    onClick={() => setShowConfirmClear(false)}
                    className="rounded-full p-1.5 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                    aria-label="Close clear data confirmation"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em] text-rose-100">Destructive action</p>
                <h3 id="clear-achievements-title" className="mt-1 text-2xl font-black">Reset the archive?</h3>
              </div>
              <div className="p-5">
                <p className="text-sm leading-relaxed text-slate-600">
                  This will erase all unlocked achievements and their dates from this browser. Your game settings and saved custom difficulties will stay untouched.
                </p>
                <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button
                    onClick={() => setShowConfirmClear(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300"
                  >
                    Keep Progress
                  </button>
                  <button
                    onClick={handleClearAchievements}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-rose-600/25 transition-all hover:from-rose-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:ring-offset-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset Everything
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const DETAILED_DESCRIPTIONS: Record<string, string> = {
  absolute_dumbass: "You tried to run Half Mines and Double Mines together. The game prevents the two settings from staying active at once, but it still remembers the attempt.",
  replacement: "Clear Intermediate or Expert while Maybe You Remember It Wrong is active. The modifier quietly changes revealed numbers over time, so every deduction has an expiration date.",
  unlucky: "Turn off Safe First Click, start a game, and hit a mine on the opening move. It is not a bug; it is the purest possible expression of bad luck.",
  cloudy_day: "Complete Expert difficulty while using either version of the Weathergirl art style. The board has to be cleared before the weather changes again.",
  overtime: "Use Time Limit and Triple Chance together, let the clock reach zero, and survive because one of your extra lives saves the run.",
  soretro: "Win any difficulty with the Classic art style active. The old-school window chrome is part of the challenge report.",
  right_behind_you: "Activate the final mine on an Intermediate or Expert board. In other words, finish the board by revealing every safe tile instead of relying only on flags.",
  ubercharge: "On Expert with God Mode enabled, click every safe tile on the board. Flags alone do not count; the achievement is checking that you personally visited the whole board.",
  you_actually_suck: "Lose on Beginner while Half Mines and Triple Chance are both active. The game is being mean on purpose.",
  minesweeper_final_boss: "Enable Final Fight and defeat Nine. His protection field, movement, fake flags, and mine tricks all have to be survived before the board can be completed.",
  skatethatgrease: "Turn on fdatagen.dll and beat the run. Datagen rotates through timed requests, control interference, shocks, popups, and other systems designed to break your concentration.",
  literally_why: "Use the Classic style and close the fake Windows Minesweeper window. There is no strategic value to doing this, which is exactly why it is recorded.",
  to_recall_a_hollow_heart: "Complete a run while The Influence is active. Stay focused through its eclipse meter, fake tiles, visual interference, and the final hard-loss eclipse.",
  weenie_hut_jr: "Beat Beginner with Half Mines and Triple Chance enabled. Fewer mines and three lives make this the gentler route through the achievement list.",
  sweepest_1: "Flag 125 mines across your Endless rounds. The counter is cumulative within the Endless progression.",
  sweepest_2: "Flag 250 mines in Endless mode. Keep the streak going across the repeating boards.",
  sweepest_3: "Flag 500 mines in Endless mode. At this point, the board is more of a long-term endurance test than a single match.",
  sweepest_4: "Flag 1,000 mines in Endless mode. This is the full flagging marathon.",
  the_minesweeper: "Complete 75 rounds of Endless mode. Each cleared round immediately rolls into the next board, so consistency matters more than one lucky clear.",
  it_was_made_to_spite_you: "Unlock the required core achievements. This is the game acknowledging that you have seen almost every unpleasant thing it can throw at you.",
  it_be_the_night_guard: "Win with Time Limit enabled while exactly one second remains. The clock must read 1 at the moment the board is completed.",
  how_fortunate: "Win Intermediate, Expert, or Endless with How Unfortunate! active after DeeDee has activated at least two modifiers during the run.",
  true_completionist: "Unlock every active achievement, including the optional challenges. This is the final stamp on the entire archive.",
  how_could_you: "Trigger the achievement tied to Reisen's story. Some of the game's choices are intentionally treated as victories with consequences.",
  lunatic_red_eyes: "Reach the hidden Reisen condition without ending her story. This is one of the archive's concealed paths and only appears after it has been found.",
  jackpot: "Roll a Randomizer board that is 8 by 8 or smaller. The dimensions are generated randomly, so this one is pure probability.",
  think_fast_chucklenuts: "Activate a mine within the first second of a game. It can happen on the opening click or during the first second after the board begins.",
  get_out_of_my_head: "Beat Intermediate or Expert with Timing Modifier enabled. Every reveal has to pass the timing bar, turning each click into a small reaction test.",
  true_final_boss: "Enable True Final Fight and defeat Ten. Keep resetting his countdown, survive his attacks, and finish the underlying board before the timer claims the run.",
  touhou: "Land the extremely rare Bad Apple roll. The achievement is separate from the core completion chain because it is intentionally absurdly unlikely.",
};

const getDetailedDescription = (achievementId: string) =>
  DETAILED_DESCRIPTIONS[achievementId] ??
  "This challenge is part of the wider Minesweeper Plus archive. Select it to review its objective and keep an eye out for the conditions that make it count.";

const AchievementDetail: React.FC<{
  achievement: {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlockedAt?: Date;
  };
  unlocked: boolean;
  onBack: () => void;
}> = ({ achievement, unlocked, onBack }) => (
  <div className="min-h-0 flex-1 overflow-y-auto bg-gradient-to-b from-slate-50 to-white p-4 sm:p-7">
    <button
      onClick={onBack}
      className="mb-6 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-400"
    >
      <ArrowLeft className="h-4 w-4" />
      Back to archive
    </button>

    <div className={`overflow-hidden rounded-3xl border shadow-lg ${
      unlocked ? "border-emerald-200 bg-white shadow-emerald-950/10" : "border-slate-200 bg-slate-100/80 shadow-slate-950/10"
    }`}>
      <div className={`relative flex flex-col items-center gap-5 overflow-hidden p-6 text-center sm:p-8 ${
        unlocked ? "bg-gradient-to-br from-emerald-50 via-white to-cyan-50" : "bg-gradient-to-br from-slate-200 to-slate-100"
      }`}>
        <div className={`pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full blur-3xl ${
          unlocked ? "bg-emerald-300/30" : "bg-slate-400/20"
        }`} />
        <div className={`relative flex h-36 w-36 items-center justify-center rounded-[2rem] p-2 shadow-xl ring-4 ${
          unlocked ? "bg-white ring-emerald-200 shadow-emerald-900/10" : "bg-slate-200 ring-slate-300"
        }`}>
          <img
            src={publicAssetUrl(achievement.icon)}
            alt={achievement.name}
            className={`h-full w-full rounded-2xl object-cover ${!unlocked ? "grayscale" : ""}`}
          />
        </div>
        <div className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] ${
          unlocked ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
        }`}>
          {unlocked ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <LockKeyhole className="h-3.5 w-3.5" />}
          {unlocked ? "Unlocked" : "Locked"}
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">Objective</p>
        <p className="mt-2 text-base font-semibold leading-relaxed text-slate-800">{achievement.description}</p>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-slate-500">
            <Sparkles className="h-4 w-4 text-emerald-500" />
            Detailed briefing
          </div>
          <p className="mt-3 text-sm leading-7 text-slate-600">{getDetailedDescription(achievement.id)}</p>
        </div>

        {unlocked && achievement.unlockedAt && (
          <p className="mt-5 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-600">
            Recorded on {new Date(achievement.unlockedAt).toLocaleDateString()}
          </p>
        )}
      </div>
    </div>
  </div>
);

export default AchievementsModal;