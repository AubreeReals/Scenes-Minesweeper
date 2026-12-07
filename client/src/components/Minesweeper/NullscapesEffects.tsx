import React, { useEffect, useState, useMemo } from 'react';
import { useSettings } from '../../lib/stores/useSettings';
import { publicAssetUrl } from "@/lib/utils";

const NullscapesEffects: React.FC = () => {
  const { artStyle } = useSettings();

  const [triangles, setTriangles] = useState<{ id: number; size: number; x: number; speed: number; opacity: number }[]>([]);

  const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; speed: number; type: 'circle' | 'triangle' }[]>([]);

  const triangleCount = 30; // More frequent
  const particleCount = 20;

  useEffect(() => {
    const initialTriangles = Array.from({ length: triangleCount }).map((_, i) => ({
      id: i,
      size: 40 + Math.random() * 80, // Taller
      x: Math.random() * 100,
      speed: 0.05 + Math.random() * 0.15,
      opacity: 0.05 + Math.random() * 0.2,
    }));
    setTriangles(initialTriangles);

    const initialParticles = Array.from({ length: particleCount }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 2 + Math.random() * 4,
      speed: 0.2 + Math.random() * 0.5,
      type: (Math.random() > 0.5 ? 'circle' : 'triangle') as 'circle' | 'triangle',
    }));
    setParticles(initialParticles);

    let animationFrameId: number;
    const animate = () => {
      setTriangles(prev => prev.map(t => ({
        ...t,
        x: (t.x + t.speed) % 110,
      })));
      setParticles(prev => prev.map(p => ({
        ...p,
        y: p.y - p.speed < -5 ? 105 : p.y - p.speed,
      })));
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  if (!artStyle.includes('nullscapes')) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000"
        style={{ backgroundImage: `url("${publicAssetUrl("/assets/nullscapes_bg.png")}")` }}
      />
      
      {/* Scrolling Triangles */}
      <div className="absolute bottom-0 left-0 right-0 h-64 overflow-hidden">
        {triangles.map(t => (
          <div
            key={t.id}
            className="absolute bottom-0"
            style={{
              left: `${t.x - 10}%`,
              width: 0,
              height: 0,
              borderLeft: `${t.size / 4}px solid transparent`,
              borderRight: `${t.size / 4}px solid transparent`,
              borderBottom: `${t.size}px solid #000000`,
              opacity: t.opacity,
              transition: 'none',
              filter: 'brightness(0.1)'
            }}
          />
        ))}
      </div>

      {/* Rising Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {particles.map(p => (
          <div
            key={p.id}
            className="absolute bg-white"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.type === 'circle' ? `${p.size}px` : 0,
              height: p.type === 'circle' ? `${p.size}px` : 0,
              borderRadius: p.type === 'circle' ? '50%' : '0',
              borderLeft: p.type === 'triangle' ? `${p.size}px solid transparent` : 'none',
              borderRight: p.type === 'triangle' ? `${p.size}px solid transparent` : 'none',
              borderBottom: p.type === 'triangle' ? `${p.size * 1.5}px solid white` : 'none',
              backgroundColor: p.type === 'triangle' ? 'transparent' : 'white',
              opacity: 0.3,
              boxShadow: '0 0 5px white',
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default NullscapesEffects;