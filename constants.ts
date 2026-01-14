
import { Tribulation, TransformationType } from './types';

export const GRAVITY = 0.5;
export const PLAYER_SPEED = 5;
export const JUMP_FORCE = -12;
export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 600;

export const TRIBULATIONS: Tribulation[] = [
  { id: 1, name: "两界山脱困", description: "五行山下五百年，待得金蝉解真言。", difficulty: 1, unlocked: true, completed: false },
  { id: 6, name: "盘丝洞斗蛛", description: "七情迷乱盘丝洞，金箍棒打蜘蛛精。", difficulty: 4, unlocked: true, completed: false, type: 'boss' },
  { id: 15, name: "火焰山受阻", description: "热浪滔天，铁扇公主芭蕉扇何在？", difficulty: 5, unlocked: true, completed: false, type: 'hazard' },
  { id: 31, name: "积雷山寻王", description: "牛魔王法力无边，平天大圣显神威。", difficulty: 7, unlocked: true, completed: false, type: 'boss' },
];

export const TRANSFORMATIONS = [
  { type: TransformationType.MONKEY, name: "大圣本相", icon: "🐒", desc: "能力均衡" },
  { type: TransformationType.FLY, name: "金蝉变", icon: "🪰", desc: "身轻如燕，可穿窄缝" },
  { type: TransformationType.STONE, name: "顽石变", icon: "🪨", desc: "金刚不坏，无惧烈火" },
  { type: TransformationType.TIGER, name: "猛虎变", icon: "🐅", desc: "咆哮山林，迅捷如风" },
  { type: TransformationType.FLYING_MONKEY, name: "飞天大圣", icon: "🦅", desc: "御风而行，俯冲一击" },
];

export const COLORS = {
  GOLD: '#FFD700',
  RED: '#CC0000',
  CLOUD: '#F8F8FF',
  DARK: '#0c0a09',
  JADE: '#00A86B',
  LAVA: '#FF4500'
};
