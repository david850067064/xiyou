
import React from 'react';

const LoadingRitual: React.FC = () => {
  return (
    <div className="absolute inset-0 z-[100] flex flex-col items-center justify-center bg-[#0c0a09]">
      <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
        {[...Array(30)].map((_, i) => (
          <div 
            key={i}
            className="absolute bg-yellow-500/20 rounded-full blur-xl animate-pulse"
            style={{
              width: `${Math.random() * 5}px`,
              height: `${Math.random() * 100}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`
            }}
          ></div>
        ))}
      </div>

      <div className="relative w-96 h-96 flex items-center justify-center">
        {/* Rotating Bagua Backing */}
        <div className="absolute inset-0 border-4 border-dashed border-yellow-900/30 rounded-full animate-bagua"></div>
        <div className="absolute inset-8 border border-yellow-600/20 rounded-full animate-bagua" style={{ animationDirection: 'reverse' }}></div>
        
        <div className="relative z-10 text-center space-y-6">
          <div className="text-6xl animate-bounce">☯️</div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-yellow-500 tracking-[0.5em] uppercase drop-shadow-2xl">天机演算中</h2>
            <p className="text-yellow-700 font-bold text-sm tracking-widest animate-pulse">DIVINING THE HEAVENLY PATH</p>
          </div>
        </div>
      </div>

      <div className="mt-12 w-64 h-1 bg-yellow-900/20 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-transparent via-yellow-500 to-transparent w-full -translate-x-full animate-[loading-bar_2s_infinite]"></div>
      </div>

      <style>{`
        @keyframes loading-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export default LoadingRitual;
