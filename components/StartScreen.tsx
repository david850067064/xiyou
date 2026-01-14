
import React from 'react';
import { COLORS } from '../constants';

interface StartScreenProps {
  onStart: () => void;
  bgImage?: string;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart, bgImage }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black z-50 text-white overflow-hidden">
      {/* Layered Background */}
      <div className="absolute inset-0 z-0 transition-opacity duration-1000">
        {bgImage ? (
          <img src={bgImage} className="w-full h-full object-cover opacity-60 scale-110 animate-subtle-zoom" alt="Game Background" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-red-950 to-black"></div>
        )}
        {/* Overlay Gradients for Depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-80"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black opacity-40"></div>
      </div>

      {/* Atmospheric Particles (CSS simplified) */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i}
            className="absolute bg-yellow-500/20 rounded-full blur-xl animate-float-slow"
            style={{
              width: `${Math.random() * 100 + 50}px`,
              height: `${Math.random() * 100 + 50}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${Math.random() * 10 + 10}s`
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-20 flex flex-col items-center">
        <div className="relative mb-16 animate-float text-center">
          <div className="mb-2 text-yellow-600 font-bold tracking-[1em] text-sm uppercase opacity-60">The Journey Beyond</div>
          <h1 className="text-9xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 via-yellow-500 to-red-600 drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)] px-4">
            西游·齐天
          </h1>
          <p className="mt-4 text-3xl font-light tracking-[0.8em] text-yellow-100 opacity-90 drop-shadow-md">
            REBIRTH OF THE GREAT SAGE
          </p>
        </div>
        
        <div className="flex flex-col gap-8 items-center">
          <button 
            onClick={onStart}
            className="group relative px-20 py-6 bg-red-900/40 border-2 border-yellow-600/50 backdrop-blur-md rounded-full overflow-hidden transition-all hover:scale-110 hover:border-yellow-400 active:scale-95 shadow-[0_0_50px_rgba(153,27,27,0.4)]"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-600 to-red-600 opacity-0 group-hover:opacity-20 transition-opacity"></div>
            <span className="text-4xl font-black tracking-[0.2em] text-yellow-500 group-hover:text-yellow-400 transition-colors">
              踏破凌霄
            </span>
          </button>
          
          <div className="flex items-center gap-4 text-yellow-700/60 font-bold tracking-widest text-sm italic">
            <span className="h-[1px] w-12 bg-yellow-900"></span>
            "俺老孙，又要闹这乾坤了！"
            <span className="h-[1px] w-12 bg-yellow-900"></span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 z-20 flex gap-12 text-yellow-600/40 text-xs font-bold uppercase tracking-widest bg-black/40 backdrop-blur-sm px-8 py-3 rounded-full border border-yellow-900/20">
        <div className="flex items-center gap-2">移动: WASD</div>
        <div className="flex items-center gap-2">攻击: J / SPACE</div>
        <div className="flex items-center gap-2">变化: 1-5</div>
      </div>

      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translate(0, 0) rotate(0deg); opacity: 0.1; }
          50% { transform: translate(100px, -100px) rotate(45deg); opacity: 0.3; }
        }
        .animate-float-slow { animation: float-slow 15s infinite ease-in-out; }
        @keyframes subtle-zoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.1); }
        }
        .animate-subtle-zoom { animation: subtle-zoom 20s infinite alternate ease-in-out; }
      `}</style>
    </div>
  );
};

export default StartScreen;
