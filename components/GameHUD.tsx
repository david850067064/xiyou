
import React from 'react';
import { TransformationType } from '../types';
import { TRANSFORMATIONS } from '../constants';

interface GameHUDProps {
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  score: number;
  tribulationName: string;
  currentTransformation: TransformationType;
}

const GameHUD: React.FC<GameHUDProps> = ({ hp, maxHp, mana, maxMana, score, tribulationName, currentTransformation }) => {
  const hpPercent = (hp / maxHp) * 100;
  const currentTransInfo = TRANSFORMATIONS.find(t => t.type === currentTransformation);

  return (
    <div className="absolute top-0 left-0 right-0 p-6 pointer-events-none flex justify-between items-start z-30">
      <div className="flex gap-4 items-center">
        <div className="w-16 h-16 rounded-full border-4 border-yellow-500 bg-red-900 flex items-center justify-center text-3xl shadow-xl overflow-hidden">
           {currentTransInfo?.icon}
        </div>
        
        <div className="space-y-1">
          <div className="w-64 h-5 bg-gray-800 rounded-full border border-gray-600 overflow-hidden shadow-inner">
            <div className="h-full bg-gradient-to-r from-red-600 to-red-400 transition-all duration-300" style={{ width: `${hpPercent}%` }}></div>
          </div>
          <div className="flex gap-2">
            {TRANSFORMATIONS.map(t => (
              <div key={t.type} className={`w-8 h-8 rounded border flex items-center justify-center text-sm ${currentTransformation === t.type ? 'bg-yellow-500 border-white' : 'bg-gray-800 border-gray-600 opacity-50'}`}>
                {t.icon}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="text-right">
        <h3 className="text-3xl font-black text-yellow-500 drop-shadow-md">{tribulationName}</h3>
        <p className="text-xl text-yellow-100 opacity-80">功德: {score}</p>
        <p className="text-sm text-yellow-600 font-bold uppercase tracking-widest">{currentTransInfo?.name}</p>
      </div>
    </div>
  );
};

export default GameHUD;
