export interface DifficultySettings {
  name: string;
  gravity: number;
  lockDelay: number;
  das: number; // Delayed Auto Shift
  arr: number; // Auto Repeat Rate
  garbageRate: number;
  speedMultiplier: number;
}

export const DIFFICULTY_PRESETS: Record<string, DifficultySettings> = {
  BEGINNER: {
    name: 'Beginner',
    gravity: 800,
    lockDelay: 500,
    das: 150,
    arr: 50,
    garbageRate: 0,
    speedMultiplier: 0.5
  },
  EASY: {
    name: 'Easy',
    gravity: 600,
    lockDelay: 400,
    das: 120,
    arr: 40,
    garbageRate: 0.1,
    speedMultiplier: 0.75
  },
  NORMAL: {
    name: 'Normal',
    gravity: 400,
    lockDelay: 300,
    das: 100,
    arr: 30,
    garbageRate: 0.2,
    speedMultiplier: 1.0
  },
  HARD: {
    name: 'Hard',
    gravity: 200,
    lockDelay: 200,
    das: 80,
    arr: 20,
    garbageRate: 0.3,
    speedMultiplier: 1.5
  },
  EXPERT: {
    name: 'Expert',
    gravity: 100,
    lockDelay: 150,
    das: 60,
    arr: 15,
    garbageRate: 0.4,
    speedMultiplier: 2.0
  }
};

export interface SpeedSettings {
  baseGravity: number;
  currentGravity: number;
  lockDelay: number;
  das: number;
  arr: number;
  speedMultiplier: number;

  // Methods
  updateGravity(level: number): void;
  setSpeedMultiplier(multiplier: number): void;
  getEffectiveGravity(): number;
  getEffectiveLockDelay(): number;
  getEffectiveDAS(): number;
  getEffectiveARR(): number;
  clone(): SpeedSettings;
}

export class SpeedSettingsImpl implements SpeedSettings {
  baseGravity: number;
  currentGravity: number;
  lockDelay: number;
  das: number;
  arr: number;
  speedMultiplier: number;

  constructor(difficulty: DifficultySettings) {
    this.baseGravity = difficulty.gravity;
    this.currentGravity = difficulty.gravity;
    this.lockDelay = difficulty.lockDelay;
    this.das = difficulty.das;
    this.arr = difficulty.arr;
    this.speedMultiplier = difficulty.speedMultiplier;
  }

  static create(difficulty: DifficultySettings): SpeedSettings {
    return new SpeedSettingsImpl(difficulty);
  }

  updateGravity(level: number): void {
    // Standard gravity curve: gravity decreases as level increases
    // Level 1: 800ms, Level 10: 400ms, Level 20: 200ms, Level 30+: 50ms
    if (level <= 10) {
      this.currentGravity = Math.max(800 - (level - 1) * 40, 400);
    } else if (level <= 20) {
      this.currentGravity = Math.max(400 - (level - 10) * 20, 200);
    } else if (level <= 30) {
      this.currentGravity = Math.max(200 - (level - 20) * 15, 50);
    } else {
      this.currentGravity = 50;
    }

    // Apply speed multiplier
    this.currentGravity = Math.floor(this.currentGravity / this.speedMultiplier);
  }

  setSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = Math.max(0.5, Math.min(2.0, multiplier));
    this.updateGravity(1); // Recalculate with new multiplier
  }

  getEffectiveGravity(): number {
    return this.currentGravity;
  }

  getEffectiveLockDelay(): number {
    return Math.floor(this.lockDelay / this.speedMultiplier);
  }

  getEffectiveDAS(): number {
    return Math.floor(this.das / this.speedMultiplier);
  }

  getEffectiveARR(): number {
    return Math.floor(this.arr / this.speedMultiplier);
  }

  clone(): SpeedSettings {
    const cloned = new SpeedSettingsImpl({
      name: '',
      gravity: this.baseGravity,
      lockDelay: this.lockDelay,
      das: this.das,
      arr: this.arr,
      garbageRate: 0,
      speedMultiplier: this.speedMultiplier
    });
    cloned.currentGravity = this.currentGravity;
    return cloned;
  }
}