
export class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmStarted: boolean = false;

  constructor() {
    // 延迟初始化，等待用户交互
  }

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      // 将主音量从 0.3 提高到 0.8
      this.masterGain.gain.value = 0.8;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // 模拟金箍棒挥舞 (破空声) - 增强震撼感
  playStaffSwing() {
    this.init();
    const ctx = this.ctx!;
    const noise = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    noise.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3000, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.12);

    // 提高音量增益
    gain.gain.setValueAtTime(1.0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);

    noise.start();
    noise.stop(ctx.currentTime + 0.15);
  }

  // 模拟金属打击声 (金箍棒击中敌人) - 更加清脆有力
  playStaffHit() {
    this.init();
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.08);

    // 提高打击感音量
    gain.gain.setValueAtTime(1.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain!);

    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  }

  // 模拟变身音效 (仙气/烟雾升腾) - 增加音层丰富度
  playTransform() {
    this.init();
    const ctx = this.ctx!;
    for (let i = 0; i < 8; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const startTime = ctx.currentTime + i * 0.03;
      osc.frequency.setValueAtTime(300 + i * 150, startTime);
      osc.frequency.exponentialRampToValueAtTime(1500 + i * 120, startTime + 0.25);
      
      // 增加法术变身的存在感
      gain.gain.setValueAtTime(0.25, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(startTime);
      osc.stop(startTime + 0.5);
    }
  }

  // 模拟受击音效 (重击) - 更加沉重
  playDamage() {
    this.init();
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(20, ctx.currentTime + 0.25);

    // 强化受击时的痛感反馈
    gain.gain.setValueAtTime(1.0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.masterGain!);

    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  }

  // 启动背景音乐 - 调高背景音乐融合度
  startBGM() {
    this.init();
    if (this.bgmStarted) return;
    this.bgmStarted = true;
    
    const ctx = this.ctx!;
    const pentatonic = [196.00, 220.00, 261.63, 293.66, 329.63, 392.00]; // G3, A3, C4, D4, E4, G4
    
    const playNote = () => {
      if (!this.bgmStarted) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freq = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      // 适度提高 BGM 响度
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 3);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 8);
      
      osc.connect(gain);
      gain.connect(this.masterGain!);
      
      osc.start();
      osc.stop(ctx.currentTime + 8);
      
      setTimeout(() => {
        playNote();
      }, 5000 + Math.random() * 3000);
    };

    playNote();
  }
}

export const soundManager = new SoundManager();
