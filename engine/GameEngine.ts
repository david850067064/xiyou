
import { CANVAS_WIDTH, CANVAS_HEIGHT, GRAVITY, PLAYER_SPEED, JUMP_FORCE, COLORS } from '../constants';
import { TransformationType, Tribulation } from '../types';
import { soundManager } from './SoundManager';

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  level: Tribulation;
  assets: any;
  
  player = {
    x: 100, y: 400, width: 85, height: 110,
    vx: 0, vy: 0,
    grounded: false,
    hp: 100, maxHp: 100,
    mana: 100, maxMana: 100,
    attacking: false, attackCooldown: 0,
    score: 0, facing: 1,
    transformation: TransformationType.MONKEY,
    invulnerable: 0,
    animTimer: 0,
    currentFrame: 0,
    currentRow: 0,
    trails: [] as {x: number, y: number, frame: number, row: number, facing: number, alpha: number}[]
  };

  platforms: any[] = [];
  enemies: any[] = [];
  particles: any[] = [];
  keys: { [key: string]: boolean } = {};
  shake = 0;
  mistOffset = 0;
  
  onLevelComplete: () => void;
  onGameOver: () => void;

  constructor(canvas: HTMLCanvasElement, level: Tribulation, assets: any, onLevelComplete: () => void, onGameOver: () => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.level = level;
    this.assets = assets || {};
    this.onLevelComplete = onLevelComplete;
    this.onGameOver = onGameOver;
    this.initLevel();
  }

  setTransformation(type: TransformationType) {
    if (this.player.transformation !== type) {
      this.player.transformation = type;
      soundManager.playTransform();
      this.createParticles(this.player.x + 40, this.player.y + 50, COLORS.GOLD, 15);
    }
  }

  initLevel() {
    this.player.x = 100;
    this.player.y = 300;
    this.platforms = [
      { x: 0, y: 540, w: 5000, h: 100 },
      { x: 500, y: 420, w: 250, h: 30 },
      { x: 900, y: 340, w: 250, h: 30 },
      { x: 1300, y: 420, w: 300, h: 30 }
    ];
    
    if (this.level.type === 'boss') {
      this.enemies = [{ 
        x: 1400, y: 280, w: 220, h: 260, 
        type: 'boss', hp: 1200, maxHp: 1200, 
        vx: -2, range: 600, originX: 1400,
        currentFrame: 0, currentRow: 0
      }];
    } else {
      this.enemies = [
        { x: 800, y: 440, w: 90, h: 100, type: 'imp', hp: 50, vx: -2, range: 300, originX: 800, currentFrame: 0, currentRow: 1 },
        { x: 1800, y: 440, w: 90, h: 100, type: 'imp', hp: 50, vx: -2.5, range: 400, originX: 1800, currentFrame: 0, currentRow: 1 },
        { x: 2600, y: 440, w: 90, h: 100, type: 'imp', hp: 50, vx: -2, range: 350, originX: 2600, currentFrame: 0, currentRow: 1 }
      ];
    }
  }

  update() {
    // 动作逻辑切换
    if (this.player.attacking) {
      this.player.currentRow = 3;
      this.player.animTimer += 0.25;
    } else if (!this.player.grounded) {
      this.player.currentRow = 2;
      this.player.animTimer += 0.15; 
    } else if (Math.abs(this.player.vx) > 0.5) {
      this.player.currentRow = 1;
      this.player.animTimer += 0.2;
    } else {
      this.player.currentRow = 0;
      this.player.animTimer += 0.08; 
    }
    this.player.currentFrame = Math.floor(this.player.animTimer) % 4;

    // 残影特效更新
    if (Math.abs(this.player.vx) > 3 || this.player.attacking) {
      this.player.trails.push({
        x: this.player.x, y: this.player.y, 
        frame: this.player.currentFrame, row: this.player.currentRow, 
        facing: this.player.facing, alpha: 0.6
      });
    }
    this.player.trails.forEach(t => t.alpha -= 0.04);
    this.player.trails = this.player.trails.filter(t => t.alpha > 0);

    // 控制响应
    if (this.keys['ArrowRight'] || this.keys['KeyD']) {
      this.player.vx = PLAYER_SPEED;
      this.player.facing = 1;
    } else if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
      this.player.vx = -PLAYER_SPEED;
      this.player.facing = -1;
    } else {
      this.player.vx *= 0.85;
    }

    if ((this.keys['Space'] || this.keys['KeyW']) && this.player.grounded) {
      this.player.vy = JUMP_FORCE;
      this.player.grounded = false;
      this.createParticles(this.player.x + 40, this.player.y + 110, '#FFFFFF', 5);
    }

    if ((this.keys['KeyJ'] || this.keys['Enter']) && this.player.attackCooldown <= 0) {
      this.player.attacking = true;
      this.player.attackCooldown = 28;
      this.checkAttack();
      soundManager.playStaffSwing();
    }

    this.player.vy += GRAVITY;
    this.player.x += this.player.vx;
    this.player.y += this.player.vy;

    if (this.player.attackCooldown > 0) this.player.attackCooldown--;
    if (this.player.attackCooldown < 15) this.player.attacking = false;
    if (this.player.invulnerable > 0) this.player.invulnerable--;
    if (this.shake > 0) this.shake *= 0.85;

    // 碰撞与物理
    this.player.grounded = false;
    for (const p of this.platforms) {
      if (this.checkCollision(this.player, p)) {
        if (this.player.vy > 0 && this.player.y + this.player.height * 0.8 < p.y) {
          this.player.y = p.y - this.player.height;
          this.player.vy = 0;
          this.player.grounded = true;
        }
      }
    }

    for (const e of this.enemies) {
      e.x += e.vx;
      if (Math.abs(e.x - e.originX) > e.range) e.vx *= -1;
      if (this.checkCollision(this.player, e) && this.player.invulnerable <= 0) {
        this.player.hp -= 15;
        this.player.invulnerable = 60;
        this.shake = 15;
        soundManager.playDamage();
        if (this.player.hp <= 0) this.onGameOver();
      }
    }

    this.mistOffset += 0.6;
    if (this.player.x > 4500) this.onLevelComplete();
    if (this.player.y > CANVAS_HEIGHT + 200) this.onGameOver();
  }

  checkCollision(a: any, b: any) {
    const aw = a.w || a.width;
    const ah = a.h || a.height;
    return a.x < b.x + b.w && a.x + aw > b.x && a.y < b.y + b.h && a.y + ah > b.y;
  }

  checkAttack() {
    this.shake = 10;
    const range = 220;
    const area = { 
      x: this.player.facing === 1 ? this.player.x + 40 : this.player.x - 160, 
      y: this.player.y - 20, w: range, h: this.player.height + 40 
    };
    for (const e of this.enemies) {
      if (this.checkCollision({...area, width: area.w, height: area.h}, e)) {
        e.hp -= 50;
        this.shake = 18;
        this.createParticles(e.x + e.w/2, e.y + e.h/2, COLORS.GOLD, 15);
        soundManager.playStaffHit();
        if (e.hp <= 0) {
          this.enemies = this.enemies.filter(en => en !== e);
          this.createParticles(e.x + e.w/2, e.y + e.h/2, '#ef4444', 25);
        }
      }
    }
  }

  createParticles(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({ 
        x, y, 
        vx: (Math.random() - 0.5) * 10, 
        vy: (Math.random() - 0.5) * 10, 
        life: 25 + Math.random() * 20, 
        color 
      });
    }
  }

  private drawCoverBg(img: HTMLImageElement | undefined, speed: number, camX: number) {
    if (!img || img.width <= 0 || img.height <= 0) {
      // 没有任何图片时的渐变底色
      const g = this.ctx.createLinearGradient(0,0,0,CANVAS_HEIGHT);
      g.addColorStop(0, '#1c1917'); g.addColorStop(1, '#0c0a09');
      this.ctx.fillStyle = g;
      this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      return;
    }
    const drawHeight = CANVAS_HEIGHT;
    const drawWidth = (img.width / img.height) * drawHeight;
    let x = -(camX * speed) % drawWidth;
    if (x > 0) x -= drawWidth;
    while (x < CANVAS_WIDTH) {
      this.ctx.drawImage(img, x, 0, drawWidth, drawHeight);
      x += drawWidth;
      if (drawWidth <= 0) break; // 预防死循环
    }
  }

  private drawSprite(spriteCanvas: HTMLCanvasElement | undefined, x: number, y: number, w: number, h: number, frame: number, row: number, flip: boolean, fallbackColor: string, alpha: number = 1) {
    this.ctx.globalAlpha = alpha;
    if (!spriteCanvas || spriteCanvas.width < 10) {
      // 华丽降级渲染：如果图片没加载，大圣是个会呼吸的金球，怪物是红球
      this.ctx.save();
      const glow = this.ctx.createRadialGradient(x+w/2, y+h/2, 5, x+w/2, y+h/2, w/2);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.4, fallbackColor);
      glow.addColorStop(1, 'transparent');
      this.ctx.fillStyle = glow;
      this.ctx.beginPath();
      this.ctx.arc(x+w/2, y+h/2, w/2, 0, Math.PI*2);
      this.ctx.fill();
      // 加个核心
      this.ctx.fillStyle = fallbackColor;
      this.ctx.beginPath();
      this.ctx.arc(x+w/2, y+h/2, w/5, 0, Math.PI*2);
      this.ctx.fill();
      this.ctx.restore();
    } else {
      const sw = spriteCanvas.width / 4;
      const sh = spriteCanvas.height / 4;
      this.ctx.save();
      if (flip) {
        this.ctx.translate(x + w, y);
        this.ctx.scale(-1, 1);
        this.ctx.drawImage(spriteCanvas, (frame%4)*sw, (row%4)*sh, sw, sh, 0, 0, w, h);
      } else {
        this.ctx.drawImage(spriteCanvas, (frame%4)*sw, (row%4)*sh, sw, sh, x, y, w, h);
      }
      this.ctx.restore();
    }
    this.ctx.globalAlpha = 1;
  }

  draw() {
    const ctx = this.ctx;
    // 1. 清空画布 (核心修复)
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    const camX = Math.max(0, this.player.x - CANVAS_WIDTH / 3);
    const sX = (Math.random()-0.5) * this.shake;
    const sY = (Math.random()-0.5) * this.shake;

    ctx.save();
    ctx.translate(sX, sY);

    // 2. 视差背景层 (由远及近)
    this.drawCoverBg(this.assets.bgFar, 0.15, camX);
    this.drawCoverBg(this.assets.bgMid, 0.45, camX);
    this.drawCoverBg(this.assets.bgNear, 0.75, camX);

    ctx.save();
    ctx.translate(-camX, 0);

    // 3. 平台层
    ctx.fillStyle = '#0c0a09';
    for (const p of this.platforms) {
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#44403c';
      ctx.lineWidth = 3;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }

    // 4. 角色与怪物层
    for (const e of this.enemies) {
      const sprite = e.type === 'boss' ? this.assets.boss : this.assets.imp;
      this.drawSprite(sprite, e.x, e.y, e.w, e.h, e.currentFrame, e.currentRow || 0, e.vx > 0, '#ef4444');
      // 血条
      ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(e.x, e.y - 15, e.w, 10);
      ctx.fillStyle = '#ef4444'; ctx.fillRect(e.x, e.y - 15, (e.hp/e.maxHp) * e.w, 10);
    }

    // 绘制残影
    this.player.trails.forEach(t => {
      this.drawSprite(this.assets.player, t.x, t.y, this.player.width, this.player.height, t.frame, t.row, t.facing === -1, 'rgba(251,191,36,0.2)', t.alpha);
    });

    // 绘制大圣
    const isInvul = this.player.invulnerable > 0 && Math.floor(this.player.invulnerable / 5) % 2 === 0;
    if (!isInvul) {
      ctx.save();
      ctx.shadowBlur = 25; ctx.shadowColor = 'gold';
      this.drawSprite(this.assets.player, this.player.x, this.player.y, this.player.width, this.player.height, this.player.currentFrame, this.player.currentRow, this.player.facing === -1, COLORS.GOLD);
      ctx.restore();
    }

    // 5. 特效层 (金箍棒)
    if (this.player.attacking) {
      ctx.save();
      ctx.shadowBlur = 50; ctx.shadowColor = '#fbbf24';
      ctx.strokeStyle = 'rgba(251,191,36,0.9)';
      ctx.lineWidth = 20; ctx.lineCap = 'round';
      const ax = this.player.facing === 1 ? this.player.x + 80 : this.player.x + 10;
      ctx.beginPath();
      ctx.moveTo(ax, this.player.y - 10);
      ctx.lineTo(ax + (this.player.facing * 180), this.player.y + 120);
      ctx.stroke();
      ctx.restore();
    }

    // 6. 粒子层
    for (const p of this.particles) {
      ctx.fillStyle = p.color; ctx.globalAlpha = p.life / 50;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI*2); ctx.fill();
      p.x += p.vx; p.y += p.vy; p.life--;
    }

    ctx.restore();

    // 7. 前景氛围层 (水墨雾气)
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#44403c';
    const mX = -(this.mistOffset % CANVAS_WIDTH);
    ctx.fillRect(mX, CANVAS_HEIGHT - 120, CANVAS_WIDTH, 120);
    ctx.fillRect(mX + CANVAS_WIDTH, CANVAS_HEIGHT - 120, CANVAS_WIDTH, 120);
    ctx.globalAlpha = 1;

    ctx.restore();
  }
}
