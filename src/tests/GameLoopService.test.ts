import { GameLoopService } from '../services/GameLoopService';
import { GameStateService } from '../services/GameStateService';
import { GameStatus } from '../models/GameState';

// Mock performance.now for consistent testing
const mockPerformanceNow = jest.fn();
Object.defineProperty(global, 'performance', {
  value: {
    now: mockPerformanceNow
  },
  writable: true
});

// Mock requestAnimationFrame and cancelAnimationFrame
const mockRequestAnimationFrame = jest.fn();
const mockCancelAnimationFrame = jest.fn();
Object.defineProperty(global, 'requestAnimationFrame', {
  value: mockRequestAnimationFrame
});
Object.defineProperty(global, 'cancelAnimationFrame', {
  value: mockCancelAnimationFrame
});

describe('GameLoopService', () => {
  let gameStateService: GameStateService;
  let gameLoopService: GameLoopService;
  let currentTime: number;

  beforeEach(() => {
    jest.clearAllMocks();
    gameStateService = new GameStateService();
    gameLoopService = new GameLoopService(gameStateService);
    currentTime = 1000;
    mockPerformanceNow.mockReturnValue(currentTime);
  });

  afterEach(() => {
    gameLoopService.stop();
  });

  describe('Game loop control', () => {
    it('should start in stopped state', () => {
      expect(gameLoopService.isRunning()).toBe(false);
      expect(gameLoopService.isPaused()).toBe(false);
    });

    it('should start game loop', () => {
      gameLoopService.start();
      
      expect(gameLoopService.isRunning()).toBe(true);
      expect(gameLoopService.isPaused()).toBe(false);
      expect(mockRequestAnimationFrame).toHaveBeenCalled();
    });

    it('should not start if already running', () => {
      gameLoopService.start();
      const initialCalls = mockRequestAnimationFrame.mock.calls.length;
      
      gameLoopService.start();
      
      expect(mockRequestAnimationFrame.mock.calls.length).toBe(initialCalls);
    });

    it('should stop game loop', () => {
      gameLoopService.start();
      gameLoopService.stop();
      
      expect(gameLoopService.isRunning()).toBe(false);
      expect(gameLoopService.isPaused()).toBe(false);
      expect(mockCancelAnimationFrame).toHaveBeenCalled();
    });

    it('should pause game loop', () => {
      gameLoopService.start();
      gameLoopService.pause();
      
      expect(gameLoopService.isRunning()).toBe(true);
      expect(gameLoopService.isPaused()).toBe(true);
      expect(mockCancelAnimationFrame).toHaveBeenCalled();
    });

    it('should resume paused game loop', () => {
      gameLoopService.start();
      gameLoopService.pause();
      
      mockRequestAnimationFrame.mockClear();
      
      gameLoopService.resume();
      
      expect(gameLoopService.isRunning()).toBe(true);
      expect(gameLoopService.isPaused()).toBe(false);
      expect(mockRequestAnimationFrame).toHaveBeenCalled();
    });

    it('should not pause if not running', () => {
      gameLoopService.pause();
      
      expect(gameLoopService.isPaused()).toBe(false);
    });

    it('should not resume if not paused', () => {
      gameLoopService.start();
      
      mockRequestAnimationFrame.mockClear();
      
      gameLoopService.resume();
      
      expect(mockRequestAnimationFrame).not.toHaveBeenCalled();
    });
  });

  describe('Frame rate control', () => {
    it('should have default target FPS', () => {
      expect(gameLoopService.getTargetFPS()).toBe(60);
    });

    it('should set target FPS', () => {
      gameLoopService.setTargetFPS(30);
      
      expect(gameLoopService.getTargetFPS()).toBe(30);
    });

    it('should clamp target FPS to valid range', () => {
      gameLoopService.setTargetFPS(-10);
      expect(gameLoopService.getTargetFPS()).toBe(1);
      
      gameLoopService.setTargetFPS(200);
      expect(gameLoopService.getTargetFPS()).toBe(120);
    });

    it('should initialize with zero actual FPS', () => {
      expect(gameLoopService.getActualFPS()).toBe(0);
    });
  });

  describe('Game updates', () => {
    beforeEach(() => {
      gameStateService.createNewGame();
      gameStateService.startGame();
    });

    it('should update game state when running', () => {
      const events: any[] = [];
      gameLoopService.on('PIECE_DROP', (event) => events.push(event));
      
      gameLoopService.start();
      
      // Simulate time passing
      currentTime += 500; // 500ms should trigger at least one drop at normal gravity
      mockPerformanceNow.mockReturnValue(currentTime);
      
      // Manually call the game loop function to simulate frame
      const gameLoopFunction = mockRequestAnimationFrame.mock.calls[0][0];
      gameLoopFunction();
      
      expect(events.length).toBeGreaterThan(0);
    });

    it('should not update when paused', () => {
      const events: any[] = [];
      gameLoopService.on('PIECE_DROP', (event) => events.push(event));
      
      gameLoopService.start();
      gameLoopService.pause();
      
      // Simulate time passing
      currentTime += 500;
      mockPerformanceNow.mockReturnValue(currentTime);
      
      const gameLoopFunction = mockRequestAnimationFrame.mock.calls[0][0];
      gameLoopFunction();
      
      expect(events).toHaveLength(0);
    });

    it('should not update when stopped', () => {
      const events: any[] = [];
      gameLoopService.on('PIECE_DROP', (event) => events.push(event));
      
      // Don't start the game loop
      
      currentTime += 500;
      mockPerformanceNow.mockReturnValue(currentTime);
      
      gameLoopService.tick();
      
      expect(events).toHaveLength(0);
    });

    it('should respect frame timing', () => {
      const events: any[] = [];
      gameLoopService.on('PIECE_DROP', (event) => events.push(event));
      
      gameLoopService.setTargetFPS(30); // 33.33ms per frame
      gameLoopService.start();
      
      // Simulate less than one frame time
      currentTime += 16; // Half of 33.33ms
      mockPerformanceNow.mockReturnValue(currentTime);
      
      const gameLoopFunction = mockRequestAnimationFrame.mock.calls[0][0];
      gameLoopFunction();
      
      // Should not update yet
      expect(events).toHaveLength(0);
      
      // Simulate enough time for one frame
      currentTime += 20; // Total 36ms > 33.33ms
      mockPerformanceNow.mockReturnValue(currentTime);
      
      gameLoopFunction();
      
      // Should update now
      expect(events.length).toBeGreaterThan(0);
    });
  });

  describe('Event system', () => {
    beforeEach(() => {
      gameStateService.createNewGame();
      gameStateService.startGame();
    });

    it('should add and remove event listeners', () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();
      
      gameLoopService.on('TEST_EVENT', callback1);
      gameLoopService.on('TEST_EVENT', callback2);
      
      gameLoopService.emit({ type: 'TEST_EVENT', timestamp: Date.now() });
      
      expect(callback1).toHaveBeenCalled();
      expect(callback2).toHaveBeenCalled();
      
      gameLoopService.off('TEST_EVENT', callback1);
      
      gameLoopService.emit({ type: 'TEST_EVENT', timestamp: Date.now() });
      
      expect(callback1).toHaveBeenCalledTimes(1); // Only called once
      expect(callback2).toHaveBeenCalledTimes(2); // Called twice
    });

    it('should handle multiple event types', () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();
      
      gameLoopService.on('EVENT_1', callback1);
      gameLoopService.on('EVENT_2', callback2);
      
      gameLoopService.emit({ type: 'EVENT_1', timestamp: Date.now() });
      
      expect(callback1).toHaveBeenCalled();
      expect(callback2).not.toHaveBeenCalled();
      
      gameLoopService.emit({ type: 'EVENT_2', timestamp: Date.now() });
      
      expect(callback2).toHaveBeenCalled();
    });

    it('should not call removed listeners', () => {
      const callback = jest.fn();
      
      gameLoopService.on('TEST_EVENT', callback);
      gameLoopService.off('TEST_EVENT', callback);
      
      gameLoopService.emit({ type: 'TEST_EVENT', timestamp: Date.now() });
      
      expect(callback).not.toHaveBeenCalled();
    });

    it('should handle listeners that throw errors', () => {
      const errorCallback = jest.fn(() => {
        throw new Error('Test error');
      });
      const normalCallback = jest.fn();
      
      gameLoopService.on('TEST_EVENT', errorCallback);
      gameLoopService.on('TEST_EVENT', normalCallback);
      
      // Should not throw and other listeners should still be called
      expect(() => {
        gameLoopService.emit({ type: 'TEST_EVENT', timestamp: Date.now() });
      }).not.toThrow();
      
      expect(errorCallback).toHaveBeenCalled();
      expect(normalCallback).toHaveBeenCalled();
    });
  });

  describe('Integration with GameStateService', () => {
    it('should provide access to game state service', () => {
      const retrievedService = gameLoopService.getGameStateService();
      
      expect(retrievedService).toBe(gameStateService);
    });

    it('should emit events from game state updates', () => {
      const events: any[] = [];
      gameLoopService.on('PIECE_LOCKED', (event) => events.push(event));
      
      gameStateService.createNewGame();
      gameStateService.startGame();
      
      gameLoopService.start();
      
      // Simulate enough time for piece to lock
      currentTime += 2000;
      mockPerformanceNow.mockReturnValue(currentTime);
      
      const gameLoopFunction = mockRequestAnimationFrame.mock.calls[0][0];
      gameLoopFunction();
      
      expect(events.some(e => e.type === 'PIECE_LOCKED')).toBe(true);
    });
  });

  describe('Manual tick', () => {
    beforeEach(() => {
      gameStateService.createNewGame();
      gameStateService.startGame();
    });

    it('should update game on manual tick', () => {
      const events: any[] = [];
      gameLoopService.on('PIECE_DROP', (event) => events.push(event));
      
      gameLoopService.tick();
      
      expect(events.length).toBeGreaterThan(0);
    });

    it('should not update when game is not playing', () => {
      gameStateService.pauseGame();
      
      const events: any[] = [];
      gameLoopService.on('PIECE_DROP', (event) => events.push(event));
      
      gameLoopService.tick();
      
      expect(events).toHaveLength(0);
    });
  });
});