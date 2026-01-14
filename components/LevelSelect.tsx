
import React, { useState } from 'react';
import { TRIBULATIONS, COLORS } from '../constants';
import { Tribulation } from '../types';

interface LevelSelectProps {
  onSelect: (level: Tribulation) => void;
  completedLevels: number[];
  bgImage?: string;
}

const LevelSelect: React.FC<LevelSelectProps> = ({ onSelect, completedLevels, bgImage }) => {
  const [hoveredLevel, setHoveredLevel] = useState<Tribulation | null>(null);

  const allLevels = Array.from({ length: 81 }, (_, i) => {
    const predefined = TRIBULATIONS.find(t => t.id === i + 1);
    const unlocked = i === 0 || completedLevels.includes(i);
    return predefined || {
      id: i + 1,
      name: `第 ${i + 1} 难`,
      description: "迷雾重重，前方妖气森森，不知何方神圣在此盘踞。",
      difficulty: Math.min(10, Math.floor(i / 8) + 1),
      unlocked: unlocked,
      completed: completedLevels.includes(i + 1),
      type: 'normal'
    };
  });

  return (
    <div className="absolute inset-0 bg-[#0c0a09] overflow-hidden z-40 flex flex-col">
      {/* AI Generated Map Background Layer */}
      <div className="absolute inset-0 z-0">
        {bgImage && (
          <img src={bgImage} className="w-full h-full object-cover opacity-20 mix-blend-screen grayscale contrast-150" alt="" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black"></div>
      </div>

      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-5">
        {[...Array(6)].map((_, i) => (
          <div 
            key={i}
            className="absolute opacity-10 select-none animate-float"
            style={{
              top: `${10 + i * 15}%`,
              left: `${-20 + (i * 30) % 120}%`,
              animationDelay: `${i * 1.5}s`,
              animationDuration: `${12 + i * 3}s`
            }}
          >
            <svg width="600" height="300" viewBox="0 0 400 200" fill="currentColor" className="text-yellow-600/40">
              <path d="M100,100 Q150,50 200,100 T300,100 T400,100" stroke="none" />
              <circle cx="150" cy="100" r="50" />
              <circle cx="220" cy="90" r="60" />
              <circle cx="300" cy="110" r="40" />
            </svg>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="relative z-20 pt-16 pb-10 text-center">
        <h2 className="text-7xl font-black tracking-[0.3em] text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-yellow-500 to-yellow-800 drop-shadow-2xl">
          归真之路 · 八十一难
        </h2>
        <div className="mt-6 flex justify-center items-center gap-6">
          <div className="h-[2px] w-48 bg-gradient-to-r from-transparent via-yellow-600/50 to-transparent"></div>
          <span className="text-yellow-700/80 font-black tracking-[0.5em] text-sm uppercase px-4 border-l border-r border-yellow-900/50">Ascension Map</span>
          <div className="h-[2px] w-48 bg-gradient-to-r from-transparent via-yellow-600/50 to-transparent"></div>
        </div>
      </div>

      {/* Scrolling Map */}
      <div className="relative z-20 flex-1 overflow-y-auto px-12 pb-32 scrollbar-hide">
        <div className="max-w-7xl mx-auto py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-9 gap-y-20 gap-x-8">
            {allLevels.map((level, idx) => {
              const isPredefined = TRIBULATIONS.some(t => t.id === level.id);
              const isUnlocked = level.unlocked;
              
              return (
                <div key={level.id} className="relative group flex flex-col items-center">
                  {/* Spiritual Essence Path */}
                  {idx % 9 !== 8 && idx < 80 && (
                    <div className={`absolute left-1/2 top-12 w-full h-[1px] z-0 transition-all duration-1000 ${isUnlocked ? 'bg-gradient-to-r from-yellow-500/40 via-yellow-400/20 to-transparent opacity-100' : 'bg-gray-800/30 opacity-20'}`}>
                      {isUnlocked && <div className="absolute inset-0 animate-essence-flow"></div>}
                    </div>
                  )}

                  {/* Level Node */}
                  <button
                    disabled={!isUnlocked}
                    onMouseEnter={() => setHoveredLevel(level)}
                    onMouseLeave={() => setHoveredLevel(null)}
                    onClick={() => onSelect(level)}
                    className={`
                      relative w-24 h-24 rounded-full z-10 flex items-center justify-center transition-all duration-500 transform
                      ${isUnlocked 
                        ? 'cursor-pointer hover:scale-125 hover:rotate-6 shadow-[0_0_30px_rgba(234,179,8,0.2)] active:scale-90' 
                        : 'grayscale opacity-20 cursor-not-allowed scale-90'}
                      ${level.completed 
                        ? 'bg-yellow-500 shadow-[0_0_40px_rgba(234,179,8,0.5)] border-4 border-yellow-200/50' 
                        : 'bg-red-950/80 backdrop-blur-md border-2 border-yellow-800/60'}
                    `}
                  >
                    {/* Ancient Engraving Frame */}
                    <div className={`absolute -inset-2 rounded-full border border-yellow-500/10 ${!isUnlocked && 'hidden'} group-hover:border-yellow-500/40 transition-colors`}></div>
                    <div className={`absolute inset-2 rounded-full border border-dashed border-yellow-600/30 animate-spin-slow ${!isUnlocked && 'hidden'}`}></div>
                    
                    {/* Node Label */}
                    <div className={`text-3xl font-black ${level.completed ? 'text-red-900' : 'text-yellow-600 group-hover:text-yellow-400'}`}>
                      {level.id}
                    </div>

                    {/* Unlocked Glow */}
                    {isUnlocked && !level.completed && (
                      <div className="absolute -inset-4 rounded-full border-2 border-yellow-500/10 animate-pulse"></div>
                    )}
                  </button>

                  {/* Level Text */}
                  <span className={`mt-5 text-[10px] font-black tracking-widest uppercase transition-all duration-300 ${isUnlocked ? 'text-yellow-500/80 group-hover:text-yellow-300' : 'text-gray-700'}`}>
                    {isUnlocked ? level.name : '因果未至'}
                  </span>

                  {/* Boss Marker */}
                  {isPredefined && isUnlocked && (
                    <div className="absolute -top-4 bg-red-700 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-lg border border-red-500 animate-bounce tracking-tighter">
                      DEFEAT BOSS
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Info Panel */}
      <div className={`absolute bottom-10 right-10 w-96 p-8 bg-black/80 backdrop-blur-xl border border-yellow-600/30 rounded-2xl z-50 transition-all duration-700 transform shadow-2xl ${hoveredLevel ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0'}`}>
        {hoveredLevel && (
          <div className="space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-yellow-900/40">
              <h3 className="text-3xl font-black text-yellow-500 tracking-tighter">{hoveredLevel.name}</h3>
              <div className="flex gap-1.5">
                {[...Array(hoveredLevel.difficulty)].map((_, i) => (
                  <div key={i} className="w-2.5 h-2.5 rounded-full bg-red-600 shadow-sm shadow-red-500/50"></div>
                ))}
              </div>
            </div>
            <p className="text-yellow-100/70 text-base italic leading-relaxed font-light">
              “{hoveredLevel.description}”
            </p>
            <div className="flex justify-between items-center text-xs font-black uppercase tracking-[0.2em]">
              <div className="text-yellow-700">Difficulty: <span className="text-yellow-500">{hoveredLevel.difficulty}/10</span></div>
              <div className={hoveredLevel.completed ? 'text-green-600' : 'text-yellow-600'}>
                {hoveredLevel.completed ? 'MISSION COMPLETE' : (hoveredLevel.unlocked ? 'LOCKED IN BATTLE' : 'FATED')}
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow { animation: spin-slow 12s linear infinite; }

        @keyframes essence-flow {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .animate-essence-flow {
          background: linear-gradient(90deg, transparent, rgba(234,179,8,0.4), transparent);
          background-size: 200% 100%;
          animation: essence-flow 3s infinite linear;
        }
      `}</style>
    </div>
  );
};

export default LevelSelect;
