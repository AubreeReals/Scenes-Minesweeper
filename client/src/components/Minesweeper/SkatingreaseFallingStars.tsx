import React, { useMemo } from "react";

const SkatingreaseFallingStars: React.FC = () => {
  const stars = useMemo(() => {
    return Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      animationDuration: 3 + Math.random() * 4,
      animationDelay: Math.random() * 5,
      size: 0.5 + Math.random() * 1
    }));
  }, []);

  return (
    <>
      <style>{`
        @keyframes fallStar {
          0% {
            transform: translateY(-10vh) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(110vh) rotate(360deg);
            opacity: 0;
          }
        }
      `}</style>
      {stars.map((star) => (
        <div
          key={star.id}
          className="fixed pointer-events-none text-pink-500 z-5"
          style={{
            left: `${star.left}%`,
            fontSize: `${star.size}rem`,
            animation: `fallStar ${star.animationDuration}s linear infinite`,
            animationDelay: `${star.animationDelay}s`,
            top: 0
          }}
        >
          ★
        </div>
      ))}
    </>
  );
};

export default SkatingreaseFallingStars;
