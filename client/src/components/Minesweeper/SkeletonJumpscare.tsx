import React, { useEffect, useState } from "react";
import { useSettings } from "../../lib/stores/useSettings";
import { publicAssetUrl } from "@/lib/utils";

const SkeletonJumpscare: React.FC = () => {
  const { skeleton } = useSettings();
  const [showSkeleton, setShowSkeleton] = useState(false);

  useEffect(() => {
    if (!skeleton) {
      setShowSkeleton(false);
      return;
    }

    const interval = setInterval(() => {
      const random = Math.floor(Math.random() * 1000) + 1;
      if (random === 1 && !showSkeleton) {
        setShowSkeleton(true);
        setTimeout(() => {
          setShowSkeleton(false);
        }, 3000);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [skeleton, showSkeleton]);

  if (!showSkeleton) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-black">
      <video
        autoPlay
        muted
        className="w-full h-full object-cover"
        onEnded={() => setShowSkeleton(false)}
      >
        <source src={publicAssetUrl("/skeleton.mp4")} type="video/mp4" />
      </video>
    </div>
  );
};

export default SkeletonJumpscare;
