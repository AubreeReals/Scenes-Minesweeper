import React, { useEffect, useState } from "react";
import { Achievement } from "../../lib/stores/useAchievements";
import { publicAssetUrl } from "@/lib/utils";

interface AchievementNotificationProps {
  achievements: Achievement[];
  isVisible: boolean;
  onClose: () => void;
}

const AchievementNotification: React.FC<AchievementNotificationProps> = ({ 
  achievements, 
  isVisible, 
  onClose 
}) => {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isVisible && achievements.length > 0) {
      setShouldRender(true);
    } else if (!isVisible) {
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isVisible, achievements]);

  if (!shouldRender || achievements.length === 0) {
    return null;
  }

  return (
    <>
      <div
        role="status"
        aria-live="polite"
        aria-label="Achievement notifications"
        className={`fixed right-4 top-4 z-50 flex max-h-[80vh] w-[min(22rem,calc(100vw-2rem))] flex-col items-stretch gap-3 overflow-y-auto no-scrollbar pointer-events-none transition-all duration-300 ${
          isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
        }`}
      >
        {/* notificationQueue is FIFO: the oldest unlock stays at the top and
            newly unlocked achievements append beneath it. */}
        {achievements.map((achievement, index) => {
          if (!achievement || !achievement.id) return null;
          return (
            <NotificationItem
              key={achievement.id}
              achievement={achievement}
              onClose={index === 0 ? onClose : undefined}
              isFirst={index === 0}
              position={index + 1}
              total={achievements.length}
            />
          );
        })}
      </div>
      <style>{`
        @keyframes achievementSlideIn {
          from { opacity: 0; transform: translateX(2rem) scale(.96); }
          to { opacity: 1; transform: translateX(0) scale(1); }
        }
        .achievement-notification-card {
          animation: achievementSlideIn .35s cubic-bezier(.2,.8,.2,1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .achievement-notification-card { animation: none; }
        }
      `}</style>
    </>
  );
};

const NotificationItem: React.FC<{ 
  achievement: Achievement; 
  onClose?: () => void;
  isFirst: boolean;
  position: number;
  total: number;
}> = ({ achievement, onClose, isFirst, position, total }) => {
  useEffect(() => {
    if (isFirst && onClose) {
      // Use a slightly shorter timer for the individual item auto-dismiss
      // to ensure it definitely triggers before any state desync
      const timer = setTimeout(() => {
        onClose();
      }, 4800);
      return () => clearTimeout(timer);
    }
  }, [isFirst, onClose]);

  return (
    <div className="achievement-notification-card pointer-events-auto overflow-hidden rounded-2xl border border-emerald-300/50 bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 p-4 text-white shadow-2xl shadow-emerald-950/30 ring-1 ring-white/15">
      <div className="flex items-start gap-3">
        <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-white/15 p-1.5 ring-1 ring-white/30 shadow-inner">
          <img
            src={publicAssetUrl(achievement.icon)}
            alt=""
            className="h-full w-full rounded-lg object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-100">
            <span>{achievement.id === 'skatethatgrease' ? 'New reward' : 'Achievement unlocked'}</span>
            {total > 1 && <span className="rounded-full bg-black/15 px-1.5 py-0.5 tracking-normal">{position}/{total}</span>}
          </div>
          <div className="truncate text-lg font-black leading-tight">
            {achievement.id === 'skatethatgrease' ? `You unlocked: ${achievement.name}!` : achievement.name}
          </div>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-emerald-50/85">
            {achievement.description}
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            aria-label="Dismiss achievement notification"
            className="flex-shrink-0 rounded-full p-1 text-emerald-100 transition-colors hover:bg-white/15 hover:text-white"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M18 6 6 18"></path>
              <path d="m6 6 12 12"></path>
            </svg>
          </button>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-white/20 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-100/80">
        <span>{isFirst ? "Now showing" : "Queued next"}</span>
        {isFirst && <span>Fades automatically</span>}
      </div>
    </div>
  );
};

export default AchievementNotification;