import { IGameLoopService } from './IGameLoopService';
import { IGameStateService, GameEvent } from './IGameStateService';

export class GameLoopService implements IGameLoopService {
  private gameStateService: IGameStateService;
  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private targetFPS: number = 60;
  private actualFPS: number = 0;
  private lastFrameTime: number = 0;
  private frameCount: number = 0;
  private fpsUpdateTime: number = 0;
  private animationId: number | null = null;
  private eventListeners: Map<string, Set<(event: GameEvent) => void>> = new Map();

  constructor(gameStateService: IGameStateService) {
    this.gameStateService = gameStateService;
  }

  start(): void {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.isPaused = false;
    this.lastFrameTime = performance.now();
    this.frameCount = 0;
    this.fpsUpdateTime = this.lastFrameTime;
    
    this.gameLoop();
  }

  stop(): void {
    this.isRunning = false;
    this.isPaused = false;
    
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  pause(): void {
    if (!this.isRunning || this.isPaused) {
      return;
    }

    this.isPaused = true;
    this.gameStateService.pauseGame();
    
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  resume(): void {
    if (!this.isRunning || !this.isPaused) {
      return;
    }

    this.isPaused = false;
    this.lastFrameTime = performance.now();
    this.gameStateService.resumeGame();
    this.gameLoop();
  }

  isRunning(): boolean {
    return this.isRunning;
  }

  isPaused(): boolean {
    return this.isPaused;
  }

  private gameLoop = (): void => {
    if (!this.isRunning || this.isPaused) {
      return;
    }

    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastFrameTime;
    const targetFrameTime = 1000 / this.targetFPS;

    if (deltaTime >= targetFrameTime) {
      this.tick();
      
      // Update FPS calculation
      this.frameCount++;
      if (currentTime - this.fpsUpdateTime >= 1000) {
        this.actualFPS = this.frameCount;
        this.frameCount = 0;
        this.fpsUpdateTime = currentTime;
      }
      
      this.lastFrameTime = currentTime - (deltaTime % targetFrameTime);
    }

    this.animationId = requestAnimationFrame(this.gameLoop);
  };

  tick(): void {
    if (!this.isRunning || this.isPaused) {
      return;
    }

    const deltaTime = 16.67; // Approximate 60 FPS frame time in milliseconds
    const events = this.gameStateService.update(deltaTime);
    
    // Emit all game events
    for (const event of events) {
      this.emit(event);
    }
  }

  setTargetFPS(fps: number): void {
    this.targetFPS = Math.max(1, Math.min(120, fps));
  }

  getTargetFPS(): number {
    return this.targetFPS;
  }

  getActualFPS(): number {
    return this.actualFPS;
  }

  on(event: string, callback: (event: GameEvent) => void): void {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, new Set());
    }
    this.eventListeners.get(event)!.add(callback);
  }

  off(event: string, callback: (event: GameEvent) => void): void {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.delete(callback);
      if (listeners.size === 0) {
        this.eventListeners.delete(event);
      }
    }
  }

  emit(event: GameEvent): void {
    const listeners = this.eventListeners.get(event.type);
    if (listeners) {
      for (const callback of listeners) {
        callback(event);
      }
    }
  }

  getGameStateService(): IGameStateService {
    return this.gameStateService;
  }

  static create(gameStateService: IGameStateService): IGameLoopService {
    return new GameLoopService(gameStateService);
  }
}