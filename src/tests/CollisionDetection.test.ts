import { CollisionDetector } from '../utils/CollisionDetection';
import { GameBoardImpl } from '../models/GameBoard';
import { TetrominoImpl, TetrominoType } from '../models/Tetromino';
import { CellImpl, CellState } from '../models/Cell';

describe('CollisionDetection', () => {
  let board: GameBoardImpl;

  beforeEach(() => {
    board = new GameBoardImpl();
  });

  describe('Basic collision detection', () => {
    it('should detect no collision in empty space', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, 4, 18);
      
      const hasCollision = CollisionDetector.checkCollision(board, piece);
      
      expect(hasCollision).toBe(false);
    });

    it('should detect collision with left wall', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, -1, 18);
      
      const hasCollision = CollisionDetector.checkCollision(board, piece);
      
      expect(hasCollision).toBe(true);
    });

    it('should detect collision with right wall', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, 9, 18);
      
      const hasCollision = CollisionDetector.checkCollision(board, piece);
      
      expect(hasCollision).toBe(true);
    });

    it('should detect collision with bottom', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, 4, 39);
      
      const hasCollision = CollisionDetector.checkCollision(board, piece);
      
      expect(hasCollision).toBe(true);
    });

    it('should allow piece above board', () => {
      const piece = TetrominoImpl.create(TetrominoType.I, 3, -3);
      
      const hasCollision = CollisionDetector.checkCollision(board, piece);
      
      expect(hasCollision).toBe(false);
    });
  });

  describe('Collision with placed pieces', () => {
    it('should detect collision with locked piece', () => {
      // Place a locked piece
      const lockedPiece = TetrominoImpl.create(TetrominoType.O, 4, 18);
      board.lockPiece(lockedPiece);
      
      // Try to place another piece in the same position
      const movingPiece = TetrominoImpl.create(TetrominoType.O, 4, 18);
      
      const hasCollision = CollisionDetector.checkCollision(board, movingPiece);
      
      expect(hasCollision).toBe(true);
    });

    it('should detect partial collision', () => {
      // Place a locked piece
      const lockedPiece = TetrominoImpl.create(TetrominoType.I, 0, 38);
      board.lockPiece(lockedPiece);
      
      // Try to place overlapping piece
      const movingPiece = TetrominoImpl.create(TetrominoType.O, 1, 37);
      
      const hasCollision = CollisionDetector.checkCollision(board, movingPiece);
      
      expect(hasCollision).toBe(true);
    });

    it('should allow placement next to locked piece', () => {
      // Place a locked piece
      const lockedPiece = TetrominoImpl.create(TetrominoType.O, 2, 38);
      board.lockPiece(lockedPiece);
      
      // Place piece next to it
      const movingPiece = TetrominoImpl.create(TetrominoType.O, 4, 38);
      
      const hasCollision = CollisionDetector.checkCollision(board, movingPiece);
      
      expect(hasCollision).toBe(false);
    });
  });

  describe('Position validation', () => {
    it('should validate valid positions', () => {
      const piece = TetrominoImpl.create(TetrominoType.T, 4, 10);
      
      const isValid = CollisionDetector.isValidPosition(board, piece);
      
      expect(isValid).toBe(true);
    });

    it('should reject invalid positions', () => {
      const piece = TetrominoImpl.create(TetrominoType.T, -1, 10);
      
      const isValid = CollisionDetector.isValidPosition(board, piece);
      
      expect(isValid).toBe(false);
    });

    it('should validate with offset', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, 4, 18);
      
      // Valid offset
      expect(CollisionDetector.isValidPosition(board, piece, 0, 1)).toBe(true);
      
      // Invalid offset (into wall)
      expect(CollisionDetector.isValidPosition(board, piece, -4, 0)).toBe(false);
    });
  });

  describe('Rotation validation', () => {
    beforeEach(() => {
      // Place blocks to test wall kicks
      for (let x = 0; x < 3; x++) {
        board.cells[38][x] = CellImpl.filled('#FF0000', true);
      }
    });

    it('should allow rotation in open space', () => {
      const piece = TetrominoImpl.create(TetrominoType.T, 5, 36);
      
      const canRotate = CollisionDetector.canRotate(board, piece, true);
      
      expect(canRotate).toBe(true);
    });

    it('should use wall kicks when needed', () => {
      // Place piece against wall
      const piece = TetrominoImpl.create(TetrominoType.I, 0, 35);
      
      const canRotate = CollisionDetector.canRotate(board, piece, true);
      
      // Should be able to rotate with wall kicks
      expect(canRotate).toBe(true);
    });

    it('should prevent impossible rotation', () => {
      // Surround piece with blocks
      for (let x = 4; x < 7; x++) {
        for (let y = 37; y < 39; y++) {
          board.cells[y][x] = CellImpl.filled('#FF0000', true);
        }
      }
      
      const piece = TetrominoImpl.create(TetrominoType.O, 5, 36);
      
      const canRotate = CollisionDetector.canRotate(board, piece, true);
      
      expect(canRotate).toBe(false);
    });
  });

  describe('Ghost piece positioning', () => {
    it('should calculate ghost position correctly', () => {
      const piece = TetrominoImpl.create(TetrominoType.I, 3, 10);
      
      const ghostPos = CollisionDetector.getGhostPosition(board, piece);
      
      expect(ghostPos.x).toBe(3);
      expect(ghostPos.y).toBe(38); // Should be at bottom
    });

    it('should account for obstacles', () => {
      // Place blocks in the way
      for (let x = 3; x < 7; x++) {
        board.cells[37][x] = CellImpl.filled('#FF0000', true);
      }
      
      const piece = TetrominoImpl.create(TetrominoType.I, 3, 10);
      
      const ghostPos = CollisionDetector.getGhostPosition(board, piece);
      
      expect(ghostPos.x).toBe(3);
      expect(ghostPos.y).toBe(36); // Should stop above obstacles
    });

    it('should handle pieces above board', () => {
      const piece = TetrominoImpl.create(TetrominoType.T, 4, -2);
      
      const ghostPos = CollisionDetector.getGhostPosition(board, piece);
      
      expect(ghostPos.x).toBe(4);
      expect(ghostPos.y).toBe(38); // Should still find bottom
    });
  });

  describe('T-Spin detection', () => {
    it('should detect T-Spin with 3 corners filled', () => {
      // Set up T-Spin situation
      const piece = TetrominoImpl.create(TetrominoType.T, 4, 37);
      
      // Fill 3 corners around T-piece
      board.cells[36][4] = CellImpl.filled('#FF0000', true); // Top-left
      board.cells[36][6] = CellImpl.filled('#FF0000', true); // Top-right
      board.cells[38][4] = CellImpl.filled('#FF0000', true); // Bottom-left
      
      const result = CollisionDetector.isTSpin(board, piece, 'rotate');
      
      expect(result.isTSpin).toBe(true);
      expect(result.isMiniTSpin).toBe(false);
    });

    it('should detect mini T-Spin with 2 corners', () => {
      const piece = TetrominoImpl.create(TetrominoType.T, 4, 37);
      
      // Fill 2 corners in front pattern
      board.cells[36][4] = CellImpl.filled('#FF0000', true); // Top-left
      board.cells[36][6] = CellImpl.filled('#FF0000', true); // Top-right
      
      const result = CollisionDetector.isTSpin(board, piece, 'rotate');
      
      expect(result.isTSpin).toBe(false);
      expect(result.isMiniTSpin).toBe(true);
    });

    it('should not detect T-Spin for non-T pieces', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, 4, 37);
      
      const result = CollisionDetector.isTSpin(board, piece, 'rotate');
      
      expect(result.isTSpin).toBe(false);
      expect(result.isMiniTSpin).toBe(false);
    });

    it('should not detect T-Spin without rotation', () => {
      const piece = TetrominoImpl.create(TetrominoType.T, 4, 37);
      
      // Fill corners
      board.cells[36][4] = CellImpl.filled('#FF0000', true);
      board.cells[36][6] = CellImpl.filled('#FF0000', true);
      board.cells[38][4] = CellImpl.filled('#FF0000', true);
      
      const result = CollisionDetector.isTSpin(board, piece, 'move');
      
      expect(result.isTSpin).toBe(false);
      expect(result.isMiniTSpin).toBe(false);
    });

    it('should not detect T-Spin with insufficient corners', () => {
      const piece = TetrominoImpl.create(TetrominoType.T, 4, 37);
      
      // Fill only 1 corner
      board.cells[36][4] = CellImpl.filled('#FF0000', true);
      
      const result = CollisionDetector.isTSpin(board, piece, 'rotate');
      
      expect(result.isTSpin).toBe(false);
      expect(result.isMiniTSpin).toBe(false);
    });
  });

  describe('Wall kick positions', () => {
    it('should return kick positions for I-piece', () => {
      const kicks = CollisionDetector.getKickPositions('I', 0, 1);
      
      expect(kicks).toHaveLength(5);
      expect(kicks[0]).toEqual({ x: 0, y: 0 }); // Always try no kick first
    });

    it('should return kick positions for other pieces', () => {
      const kicks = CollisionDetector.getKickPositions('T', 0, 1);
      
      expect(kicks).toHaveLength(5);
      expect(kicks[0]).toEqual({ x: 0, y: 0 }); // Always try no kick first
    });

    it('should handle different rotation transitions', () => {
      const kicks1 = CollisionDetector.getKickPositions('O', 0, 1);
      const kicks2 = CollisionDetector.getKickPositions('O', 1, 2);
      const kicks3 = CollisionDetector.getKickPositions('O', 2, 3);
      
      expect(kicks1).toHaveLength(5);
      expect(kicks2).toHaveLength(5);
      expect(kicks3).toHaveLength(5);
    });
  });
});