import { IGameStateService, GameEvent } from './IGameStateService';

export interface IGameLoopService {
  // Game loop control
  start(): void;
  stop(): void;
  pause(): void;
  resume(): void;
  isRunning(): boolean;
  isPaused(): boolean;

  // Update cycle
  tick(): void;
  setTargetFPS(fps: number): void;
  getTargetFPS(): number;
  getActualFPS(): number;

  // Event handling
  on(event: string, callback: (event: GameEvent) => void): void;
  off(event: string, callback: (event: GameEvent) => void): void;
  emit(event: GameEvent): void;

  // Game state access
  getGameStateService(): IGameStateService;
}