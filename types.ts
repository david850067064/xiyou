
export enum GameState {
  START = 'START',
  LEVEL_SELECT = 'LEVEL_SELECT',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER',
  STORY = 'STORY',
  VICTORY = 'VICTORY'
}

export enum TransformationType {
  MONKEY = 'MONKEY',
  FLY = 'FLY',
  STONE = 'STONE',
  TIGER = 'TIGER',
  FLYING_MONKEY = 'FLYING_MONKEY'
}

export interface Tribulation {
  id: number;
  name: string;
  description: string;
  difficulty: number;
  unlocked: boolean;
  completed: boolean;
  type?: 'normal' | 'boss' | 'hazard';
}

export interface Vector2D {
  x: number;
  y: number;
}
