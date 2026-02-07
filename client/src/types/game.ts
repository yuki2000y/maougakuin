export interface GameState {
  currentScene: string;
  chapter: number;
  magicPower: number;
  maxMagicPower: number;
  location: string;
  inventory: string[];
  flags: Record<string, boolean>;
  relationships: {
    trust: number;
    friendship: number;
    respect: number;
  };
  conversationHistory: Array<{
    action: string;
    result: string;
  }>;
  customActions: Array<{
    scene: string;
    action: string;
    timestamp: number;
  }>;
}

export interface Choice {
  text: string;
  next: string;
  magicCost?: number;
  location?: string;
}

export interface Scene {
  text: string;
  choices: Choice[];
  magicCost?: number;
  flags?: Record<string, boolean>;
  location?: string;
  chapterTitle?: string;
}

export interface Scenes {
  [key: string]: Scene;
}
