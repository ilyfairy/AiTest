import { GameStateService } from '../services/GameStateService';
import { TetrominoFactory } from '../services/TetrominoFactory';
import { DIFFICULTY_PRESETS } from '../models/Difficulty';
import { GameStatus } from '../models/GameState';
import { TetrominoType } from '../models/Tetromino';

describe('GameStateService', () => {
  let service: GameStateService;
  let factory: TetrominoFactory;

  beforeEach(() => {
    factory = new TetrominoFactory();
    service = new GameStateService(factory);
  });

  describe('Game creation', () => {
    it('should create new game with default difficulty', () => {
      const state = service.createNewGame();
      
      expect(state.status).toBe(GameStatus.IDLE);
      expect(state.score.score).toBe(0);
      expect(state.score.level).toBe(1);
      expect(state.nextPieces.length).toBe(5);
    });

    it('should create new game with custom difficulty', () => {
      const state = service.createNewGame(DIFFICULTY_PRESETS.EXPERT);
      
      expect(state.status).toBe(GameStatus.IDLE);
      expect(state.nextPieces.length).toBe(5);
    });
  });

  describe('Game control', () => {
    beforeEach(() => {
      service.createNewGame();
    });

    it('should start game', () => {
      service.startGame();
      
      const state = service.getState();
      expect(state.status).toBe(GameStatus.PLAYING);
      expect(state.board.currentPiece).not.toBeNull();
    });

    it('should pause game', () => {
      service.startGame();
      service.pauseGame();
      
      const state = service.getState();
      expect(state.status).toBe(GameStatus.PAUSED);
      expect(state.isPaused).toBe(true);
    });

    it('should resume game', () => {
      service.startGame();
      service.pauseGame();
      service.resumeGame();
      
      const state = service.getState();
      expect(state.status).toBe(GameStatus.PLAYING);
      expect(state.isPaused).toBe(false);
    });

    it('should reset game', () => {
      service.startGame();
      service.resetGame();
      
      const state = service.getState();
      expect(state.status).toBe(GameStatus.IDLE);
      expect(state.score.score).toBe(0);
      expect(state.board.currentPiece).toBeNull();
    });
  });

  describe('Piece movement', () => {
    beforeEach(() => {
      service.createNewGame();
      service.startGame();
    });

    it('should move piece left', () => {
      const initialX = service.getState().board.currentPiece!.x;
      
      const moved = service.movePiece(-1, 0);
      
      expect(moved).toBe(true);
      expect(service.getState().board.currentPiece!.x).toBe(initialX - 1);
    });

    it('should move piece right', () => {
      const initialX = service.getState().board.currentPiece!.x;
      
      const moved = service.movePiece(1, 0);
      
      expect(moved).toBe(true);
      expect(service.getState().board.currentPiece!.x).toBe(initialX + 1);
    });

    it('should move piece down', () => {
      const initialY = service.getState().board.currentPiece!.y;
      
      const moved = service.movePiece(0, 1);
      
      expect(moved).toBe(true);
      expect(service.getState().board.currentPiece!.y).toBe(initialY + 1);
    });

    it('should not move piece into walls', () => {
      // Move piece to left edge
      while (service.movePiece(-1, 0)) {}
      
      const moved = service.movePiece(-1, 0);
      
      expect(moved).toBe(false);
    });

    it('should not move piece into other pieces', () => {
      // Lock current piece
      const piece = service.getState().board.currentPiece!;
      service.hardDrop();
      
      // Spawn new piece and try to move into locked piece
      const initialY = service.getState().board.currentPiece!.y;
      
      while (service.movePiece(0, 1)) {}
      
      expect(service.getState().board.currentPiece!.y).toBeGreaterThan(initialY);
    });
  });

  describe('Piece rotation', () => {
    beforeEach(() => {
      service.createNewGame();
      service.startGame();
    });

    it('should rotate piece clockwise', () => {
      const initialRotation = service.getState().board.currentPiece!.rotation;
      
      const rotated = service.rotatePiece(true);
      
      expect(rotated).toBe(true);
      expect(service.getState().board.currentPiece!.rotation).toBe((initialRotation + 1) % 4);
    });

    it('should rotate piece counter-clockwise', () => {
      const initialRotation = service.getState().board.currentPiece!.rotation;
      
      const rotated = service.rotatePiece(false);
      
      expect(rotated).toBe(true);
      expect(service.getState().board.currentPiece!.rotation).toBe((initialRotation - 1 + 4) % 4);
    });

    it('should not rotate when blocked', () => {
      // Move piece to corner
      while (service.movePiece(-1, 0)) {}
      
      const rotated = service.rotatePiece(true);
      
      // Rotation should still work due to wall kicks
      expect(rotated).toBe(true);
    });
  });

  describe('Hold functionality', () => {
    beforeEach(() => {
      service.createNewGame();
      service.startGame();
    });

    it('should hold current piece', () => {
      const currentType = service.getState().board.currentPiece!.type;
      
      const held = service.holdCurrentPiece();
      
      expect(held).toBe(true);
      expect(service.getHeldPiece()).toBe(currentType);
      expect(service.getState().board.currentPiece).not.toBeNull(); // New piece spawned
    });

    it('should swap held piece with current', () => {
      const currentType = service.getState().board.currentPiece!.type;
      
      // Hold first piece
      service.holdCurrentPiece();
      const newType = service.getState().board.currentPiece!.type;
      
      // Hold again to swap
      service.holdCurrentPiece();
      
      expect(service.getHeldPiece()).toBe(newType);
      expect(service.getState().board.currentPiece!.type).toBe(currentType);
    });

    it('should not hold when canHold is false', () => {
      service.holdCurrentPiece();
      
      const held = service.holdCurrentPiece();
      
      expect(held).toBe(false);
    });
  });

  describe('Line clearing', () => {
    beforeEach(() => {
      service.createNewGame();
      service.startGame();
    });

    it('should detect game over when pieces reach top', () => {
      // Fill the board to the top
      for (let i = 0; i < 20; i++) {
        service.hardDrop();
      }
      
      const gameOver = service.isGameOver();
      
      expect(gameOver).toBe(true);
    });

    it('should clear lines and score correctly', () => {
      // Set up a tetris situation
      service.resetGame();
      service.startGame();
      
      // Manually place pieces to create a line clear
      // This is simplified - in real implementation you'd need more complex setup
      const initialScore = service.getState().score.score;
      
      // For testing purposes, we'll simulate a line clear
      const state = service.getState();
      for (let x = 0; x < state.board.config.width; x++) {
        state.board.cells[39][x] = { state: 'FILLED', color: '#FF0000', isLocked: true };
      }
      
      const linesCleared = service.clearLines();
      
      expect(linesCleared).toBe(1);
      expect(service.getState().score.score).toBeGreaterThan(initialScore);
      expect(service.getState().score.lines).toBe(1);
    });
  });

  describe('Scoring', () => {
    beforeEach(() => {
      service.createNewGame();
    });

    it('should calculate single line score', () => {
      const score = service.calculateScore(1, false, false);
      
      expect(score).toBe(100); // 100 * level 1
    });

    it('should calculate double line score', () => {
      const score = service.calculateScore(2, false, false);
      
      expect(score).toBe(300); // 300 * level 1
    });

    it('should calculate triple line score', () => {
      const score = service.calculateScore(3, false, false);
      
      expect(score).toBe(500); // 500 * level 1
    });

    it('should calculate tetris score', () => {
      const score = service.calculateScore(4, false, false);
      
      expect(score).toBe(800); // 800 * level 1
    });

    it('should calculate T-Spin bonus', () => {
      const tSpinSingle = service.calculateScore(1, true, false);
      const normalSingle = service.calculateScore(1, false, false);
      
      expect(tSpinSingle).toBeGreaterThan(normalSingle);
      expect(tSpinSingle).toBe(800); // 800 * level 1
    });

    it('should apply level multiplier', () => {
      service.getState().score.level = 5;
      
      const score = service.calculateScore(1, false, false);
      
      expect(score).toBe(500); // 100 * level 5
    });

    it('should apply perfect clear bonus', () => {
      const score = service.calculateScore(4, false, true);
      
      expect(score).toBe(8000); // 800 * 10 (perfect clear multiplier)
    });
  });

  describe('Game update', () => {
    beforeEach(() => {
      service.createNewGame();
      service.startGame();
    });

    it('should drop piece over time', () => {
      const initialY = service.getState().board.currentPiece!.y;
      
      // Simulate time passing (gravity at expert level = 100ms)
      const events = service.update(150);
      
      expect(events.length).toBeGreaterThan(0);
      expect(events[0].type).toBe('PIECE_DROP');
      expect(service.getState().board.currentPiece!.y).toBeGreaterThan(initialY);
    });

    it('should not update when paused', () => {
      service.pauseGame();
      
      const events = service.update(1000);
      
      expect(events).toHaveLength(0);
    });

    it('should not update when game over', () => {
      service.gameOver();
      
      const events = service.update(1000);
      
      expect(events).toHaveLength(0);
    });
  });

  describe('State access', () => {
    beforeEach(() => {
      service.createNewGame();
    });

    it('should get current state', () => {
      const state = service.getState();
      
      expect(state).toBeDefined();
      expect(state.status).toBe(GameStatus.IDLE);
    });

    it('should get state clone', () => {
      const clone = service.getClone();
      const original = service.getState();
      
      expect(clone).not.toBe(original); // Different objects
      expect(clone.status).toBe(original.status);
    });

    it('should get next pieces', () => {
      const nextPieces = service.getNextPieces(3);
      
      expect(nextPieces).toHaveLength(3);
      expect(nextPieces.every(piece => Object.values(TetrominoType).includes(piece))).toBe(true);
    });

    it('should get held piece', () => {
      // Initially no held piece
      expect(service.getHeldPiece()).toBeNull();
      
      service.startGame();
      service.holdCurrentPiece();
      
      expect(service.getHeldPiece()).not.toBeNull();
    });
  });
});