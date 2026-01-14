
import React, { useState, useEffect, useRef } from 'react';
import { GameState, Tribulation, TransformationType } from './types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, TRIBULATIONS } from './constants';
import StartScreen from './components/StartScreen';
import LevelSelect from './components/LevelSelect';
import GameHUD from './components/GameHUD';
import LoadingRitual from './components/LoadingRitual';
import { GameEngine } from './engine/GameEngine';
import { soundManager } from './engine/SoundManager';
import { generateTribulationLore, getDivineStrategy, generateSpriteAsset, generateVictoryCinematic, generateParallaxLayers } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [currentTribulation, setCurrentTribulation] = useState<Tribulation | null>(null);
  const [completedLevels, setCompletedLevels] = useState<number[]>([]);
  const [playerStats, setPlayerStats] = useState({ 
    hp: 100, maxHp: 100, mana: 100, maxMana: 100, score: 0, 
    transformation: TransformationType.MONKEY 
  });
  const [loreText, setLoreText] = useState("");
  const [strategy, setStrategy] = useState("");
  const [loading, setLoading] = useState(false);
  const [levelAssets, setLevelAssets] = useState<any>({});
  const [processedAssets, setProcessedAssets] = useState<any>(null);
  const [globalAssets, setGlobalAssets] = useState<{ startBg?: string; mapBg?: string }>({});
  const [victoryVideo, setVictoryVideo] = useState<string | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const requestRef = useRef<number>();

  const processImage = async (src: string | null, fallbackColor: string = 'gold'): Promise<HTMLCanvasElement | undefined> => {
    if (!src) return undefined;
    return new Promise((resolve) => {
      const img = new Image();
      if (src.startsWith('http')) img.crossOrigin = "anonymous";
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.width || 400;
        c.height = img.height || 400;
        const ctx = c.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        try {
          const imageData = ctx.getImageData(0, 0, c.width, c.height);
          const data = imageData.data;
          for (let i = 0; i < data.length; i += 4) {
            if (data[i] > 220 && data[i+1] > 220 && data[i+2] > 220) data[i+3] = 0;
          }
          ctx.putImageData(imageData, 0, 0);
        } catch (e) { console.warn("Canvas process failed:", e); }
        resolve(c);
      };
      img.onerror = () => {
        const c = document.createElement('canvas');
        c.width = 100; c.height = 100;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = fallbackColor; ctx.fillRect(0,0,100,100);
        resolve(c);
      };
      img.src = src;
    });
  };

  const loadRawImage = (src: string | null): Promise<HTMLImageElement | undefined> => {
    if (!src) return Promise.resolve(undefined);
    return new Promise((resolve) => {
      const img = new Image();
      if (src.startsWith('http')) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(undefined);
      img.src = src;
    });
  };

  useEffect(() => {
    const initGlobal = async () => {
      const [start, map] = await Promise.all([
        generateSpriteAsset("Epic Sun Wukong portrait against golden clouds", false),
        generateSpriteAsset("Traditional Chinese scroll map of West Heavens", false)
      ]);
      setGlobalAssets({ startBg: start || undefined, mapBg: map || undefined });
    };
    initGlobal();
  }, []);

  const selectLevel = async (level: Tribulation) => {
    setCurrentTribulation(level);
    setLoading(true);
    setProcessedAssets(null);
    try {
      const [lore, strategyData, playerImg, bossImg, impImg, bgLayers] = await Promise.all([
        generateTribulationLore(level.name),
        getDivineStrategy(level.name, level.description),
        generateSpriteAsset(`Sun Wukong character with golden staff sprite sheet`, true),
        level.type === 'boss' ? generateSpriteAsset(`${level.name} demon king sprite sheet`, true) : Promise.resolve(null),
        generateSpriteAsset(`monkey demon soldier sprite sheet`, true),
        generateParallaxLayers(level.name)
      ]);
      setLoreText(lore); setStrategy(strategyData || "");
      setLevelAssets({ player: playerImg, boss: bossImg, imp: impImg, bgLayers });
      setGameState(GameState.STORY);
      
      const [pCanvas, bCanvas, iCanvas, bgF, bgM, bgN] = await Promise.all([
        processImage(playerImg, '#fbbf24'),
        processImage(bossImg, '#ef4444'),
        processImage(impImg, '#ef4444'),
        loadRawImage(bgLayers.far),
        loadRawImage(bgLayers.mid),
        loadRawImage(bgLayers.near)
      ]);
      setProcessedAssets({ player: pCanvas, boss: bCanvas, imp: iCanvas, bgFar: bgF, bgMid: bgM, bgNear: bgN });
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleLevelComplete = async () => {
    if (currentTribulation) {
      setCompletedLevels(prev => [...new Set([...prev, currentTribulation.id])]);
      setGameState(GameState.VICTORY);
      const video = await generateVictoryCinematic(`Sun Wukong heroic victory pose in ${currentTribulation.name}`);
      setVictoryVideo(video);
    }
  };

  useEffect(() => {
    if (gameState === GameState.PLAYING && canvasRef.current && processedAssets) {
      const engine = new GameEngine(canvasRef.current, currentTribulation!, processedAssets, handleLevelComplete, () => setGameState(GameState.GAMEOVER));
      engineRef.current = engine;
      const handleKeyDown = (e: KeyboardEvent) => {
        engine.keys[e.code] = true;
        if (e.code === 'Digit1') engine.setTransformation(TransformationType.MONKEY);
        if (e.code === 'Digit2') engine.setTransformation(TransformationType.FLY);
        if (e.code === 'Digit3') engine.setTransformation(TransformationType.STONE);
        if (e.code === 'Digit4') engine.setTransformation(TransformationType.TIGER);
        if (e.code === 'Digit5') engine.setTransformation(TransformationType.FLYING_MONKEY);
      };
      const handleKeyUp = (e: KeyboardEvent) => { engine.keys[e.code] = false; };
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
      const loop = () => {
        engine.update(); engine.draw();
        setPlayerStats({ hp: engine.player.hp, maxHp: engine.player.maxHp, mana: engine.player.mana, maxMana: engine.player.maxMana, score: engine.player.score, transformation: engine.player.transformation });
        requestRef.current = requestAnimationFrame(loop);
      };
      requestRef.current = requestAnimationFrame(loop);
      return () => {
        window.removeEventListener('keydown', handleKeyDown); window.removeEventListener('keyup', handleKeyUp);
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
      };
    }
  }, [gameState, processedAssets]);

  return (
    <div className="relative w-full h-screen bg-black flex items-center justify-center overflow-hidden font-serif">
      {loading && <LoadingRitual />}
      {gameState === GameState.START && <StartScreen onStart={() => {setGameState(GameState.LEVEL_SELECT); soundManager.startBGM();}} bgImage={globalAssets.startBg} />}
      {gameState === GameState.LEVEL_SELECT && <LevelSelect onSelect={selectLevel} completedLevels={completedLevels} bgImage={globalAssets.mapBg} />}
      {gameState === GameState.STORY && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0c0a09] overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-40">
            {levelAssets.bgLayers?.mid && <img src={levelAssets.bgLayers.mid} className="w-full h-full object-cover animate-ink" alt="" />}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c0a09] via-transparent to-[#0c0a09]"></div>
          </div>
          <div className="relative z-10 w-full max-w-7xl h-full flex flex-col items-center py-12 px-6">
            <div className="mb-8 text-center">
              <div className="text-yellow-600 font-bold tracking-[1.5em] text-sm mb-4 uppercase animate-glimmer">Stage Tribulation</div>
              <h2 className="text-9xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-yellow-500 to-yellow-900 drop-shadow-[0_10px_30px_rgba(234,179,8,0.4)] px-4 italic animate-ink">
                {currentTribulation?.name}
              </h2>
            </div>
            <div className="flex-1 w-full grid md:grid-cols-12 gap-12 items-center overflow-hidden">
              <div className="md:col-span-5 flex justify-center animate-ink" style={{ animationDelay: '0.3s' }}>
                <div className="relative">
                  <div className="absolute -inset-10 bg-yellow-500/20 rounded-full blur-3xl animate-pulse"></div>
                  {levelAssets.player && <img src={levelAssets.player} className="relative z-10 w-full max-h-[450px] object-contain drop-shadow-2xl animate-float" alt="" />}
                </div>
              </div>
              <div className="md:col-span-7 flex flex-col gap-8 animate-ink" style={{ animationDelay: '0.6s' }}>
                <div className="bg-[#0c0a09]/90 border border-yellow-600/30 p-10 rounded-2xl backdrop-blur-xl shadow-2xl">
                  <p className="text-4xl text-yellow-100 font-bold italic leading-tight">{loreText}</p>
                </div>
                <div className="flex gap-6">
                  <div className="flex-1 bg-red-950/20 border border-red-900/40 p-8 rounded-2xl">
                    <div className="text-red-500 text-xs font-black tracking-widest uppercase mb-3">Divine Strategy</div>
                    <div className="text-yellow-100/70 italic text-lg line-clamp-3">{strategy}</div>
                  </div>
                  <button onClick={() => { if(processedAssets) setGameState(GameState.PLAYING); soundManager.playTransform(); }} disabled={!processedAssets} className={`w-48 flex flex-col items-center justify-center rounded-2xl transition-all shadow-2xl ${processedAssets ? 'bg-yellow-600 text-black hover:scale-105 active:scale-95' : 'bg-gray-800 text-gray-500 cursor-wait'}`}>
                    <span className="text-xs font-bold tracking-widest opacity-60 mb-1">{processedAssets ? 'READY' : 'DIVINING'}</span>
                    <span className="text-4xl font-black">{processedAssets ? '破阵' : '...'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {gameState === GameState.PLAYING && (
        <div className="relative">
          <GameHUD {...playerStats} tribulationName={currentTribulation?.name || ""} currentTransformation={playerStats.transformation} />
          <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="border-4 border-yellow-900/30 shadow-2xl rounded-sm" />
        </div>
      )}
      {gameState === GameState.VICTORY && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-yellow-950/95 p-8">
          <h2 className="text-9xl font-black text-yellow-500 mb-8 animate-pulse drop-shadow-2xl">功德圆满</h2>
          {victoryVideo ? (
            <video src={victoryVideo} autoPlay loop controls className="max-w-4xl border-2 border-yellow-500 rounded shadow-2xl mb-12" />
          ) : ( <div className="w-[800px] h-[450px] bg-black/40 flex items-center justify-center border border-yellow-500/30 rounded mb-12 text-yellow-500 font-bold animate-pulse">正在绘制西行卷轴...</div> )}
          <button onClick={() => {setGameState(GameState.LEVEL_SELECT); setVictoryVideo(null);}} className="px-16 py-5 bg-yellow-500 text-black font-black text-2xl rounded-full hover:scale-110 shadow-2xl transition-all">下一场磨难</button>
        </div>
      )}
      {gameState === GameState.GAMEOVER && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-red-950/95">
          <h2 className="text-[12rem] font-black text-white mb-12 animate-ink">形神俱灭</h2>
          <button onClick={() => setGameState(GameState.LEVEL_SELECT)} className="px-12 py-5 bg-white text-red-900 font-black text-2xl rounded-full hover:scale-110">再堕轮回</button>
        </div>
      )}
    </div>
  );
};

export default App;
