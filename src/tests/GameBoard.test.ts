import { GameBoardImpl, DEFAULT_BOARD_CONFIG } from '../models/GameBoard';
import { TetrominoImpl, TetrominoType } from '../models/Tetromino';
import { CellImpl, CellState } from '../models/Cell';

describe('GameBoard', () => {
  let board: GameBoardImpl;

  beforeEach(() => {
    board = new GameBoardImpl();
  });

  describe('Initialization', () => {
    it('should create board with default config', () => {
      expect(board.config.width).toBe(DEFAULT_BOARD_CONFIG.width);
      expect(board.config.height).toBe(DEFAULT_BOARD_CONFIG.height);
      expect(board.config.visibleHeight).toBe(DEFAULT_BOARD_CONFIG.visibleHeight);
    });

    it('should initialize with empty cells', () => {
      for (let y = 0; y < board.config.height; y++) {
        for (let x = 0; x < board.config.width; x++) {
          expect(board.cells[y][x].state).toBe(CellState.EMPTY);
        }
      }
    });

    it('should start with no pieces', () => {
      expect(board.currentPiece).toBeNull();
      expect(board.ghostPiece).toBeNull();
      expect(board.heldPiece).toBeNull();
      expect(board.canHold).toBe(true);
    });
  });

  describe('Position validation', () => {
    it('should validate valid positions', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, 4, 18);
      
      expect(board.isValidPosition(piece)).toBe(true);
    });

    it('should reject positions outside left boundary', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, -1, 18);
      
      expect(board.isValidPosition(piece)).toBe(false);
    });

    it('should reject positions outside right boundary', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, 9, 18);
      
      expect(board.isValidPosition(piece)).toBe(false);
    });

    it('should reject positions below bottom boundary', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, 4, 39);
      
      expect(board.isValidPosition(piece)).toBe(false);
    });

    it('should allow positions above top boundary', () => {
      const piece = TetrominoImpl.create(TetrominoType.I, 4, -2);
      
      expect(board.isValidPosition(piece)).toBe(true);
    });

    it('should reject positions with collision', () => {
      // Place a piece first
      const placedPiece = TetrominoImpl.create(TetrominoType.O, 4, 18);
      board.lockPiece(placedPiece);
      
      // Try to place another piece in the same position
      const collidingPiece = TetrominoImpl.create(TetrominoType.O, 4, 18);
      
      expect(board.isValidPosition(collidingPiece)).toBe(false);
    });
  });

  describe('Piece placement', () => {
    it('should place piece correctly', () => {
      const piece = TetrominoImpl.create(TetrominoType.I, 3, 38);
      
      const placed = board.placePiece(piece);
      
      expect(placed).toBe(true);
      expect(board.cells[38][3].state).toBe(CellState.FILLED);
      expect(board.cells[38][4].state).toBe(CellState.FILLED);
      expect(board.cells[38][5].state).toBe(CellState.FILLED);
      expect(board.cells[38][6].state).toBe(CellState.FILLED);
    });

    it('should not place invalid piece', () => {
      const piece = TetrominoImpl.create(TetrominoType.O, -1, 18);
      
      const placed = board.placePiece(piece);
      
      expect(placed).toBe(false);
    });

    it('should lock piece correctly', () => {
      const piece = TetrominoImpl.create(TetrominoType.T, 4, 37);
      
      const locked = board.lockPiece(piece);
      
      expect(locked).toBe(true);
      expect(board.cells[37][4].state).toBe(CellState.FILLED);
      expect(board.cells[37][4].isLocked).toBe(true);
    });
  });

  describe('Line clearing', () => {
    it('should clear single line', () => {
      // Fill bottom line completely
      for (let x = 0; x < board.config.width; x++) {
        board.cells[39][x] = CellImpl.filled('#FF0000', true);
      }
      
      const clearedLines = board.clearLines();
      
      expect(clearedLines).toBe(1);
      expect(board.cells[39][0].state).toBe(CellState.EMPTY);
    });

    it('should clear multiple lines', () => {
      // Fill two bottom lines completely
      for (let x = 0; x < board.config.width; x++) {
        board.cells[38][x] = CellImpl.filled('#FF0000', true);
        board.cells[39][x] = CellImpl.filled('#FF0000', true);
      }
      
      const clearedLines = board.clearLines();
      
      expect(clearedLines).toBe(2);
      expect(board.cells[38][0].state).toBe(CellState.EMPTY);
      expect(board.cells[39][0].state).toBe(CellState.EMPTY);
    });

    it('should not clear incomplete lines', () => {
      // Fill bottom line with one empty cell
      for (let x = 0; x < board.config.width - 1; x++) {
        board.cells[39][x] = CellImpl.filled('#FF0000', true);
      }
      
      const clearedLines = board.clearLines();
      
      expect(clearedLines).toBe(0);
    });

    it('should shift lines down after clearing', () => {
      // Place a line at row 37
      for (let x = 0; x < board.config.width; x++) {
        board.cells[37][x] = CellImpl.filled('#00FF00', true);
      }
      
      // Clear bottom line (row 39)
      for (let x = 0; x < board.config.width; x++) {
        board.cells[39][x] = CellImpl.filled('#FF0000', true);
      }
      
      board.clearLines();
      
      // The green line should have moved down to row 39
      expect(board.cells[39][0].color).toBe('#00FF00');
    });
  });

  describe('Ghost piece', () => {
    it('should update ghost piece correctly', () => {
      const piece = TetrominoImpl.create(TetrominoType.I, 3, 10);
      board.currentPiece = piece;
      
      board.updateGhostPiece();
      
      expect(board.ghostPiece).not.toBeNull();
      expect(board.ghostPiece!.x).toBe(3);
      expect(board.ghostPiece!.y).toBe(38); // Should be at bottom
    });

    it('should clear ghost piece when no current piece', () => {
      board.updateGhostPiece();
      
      expect(board.ghostPiece).toBeNull();
    });
  });

  describe('Hold functionality', () => {
    it('should hold current piece', () => {
      const piece = TetrominoImpl.create(TetrominoType.T, 4, 10);
      board.currentPiece = piece;
      
      const held = board.holdPiece();
      
      expect(held).toBe(true);
      expect(board.heldPiece).not.toBeNull();
      expect(board.heldPiece!.type).toBe(TetrominoType.T);
      expect(board.currentPiece).toBeNull();
      expect(board.canHold).toBe(false);
    });

    it('should swap held piece with current piece', () => {
      const heldPiece = TetrominoImpl.create(TetrominoType.I);
      const currentPiece = TetrominoImpl.create(TetrominoType.O, 4, 10);
      
      board.heldPiece = heldPiece;
      board.currentPiece = currentPiece;
      
      const swapped = board.holdPiece();
      
      expect(swapped).toBe(true);
      expect(board.heldPiece!.type).toBe(TetrominoType.O);
      expect(board.currentPiece!.type).toBe(TetrominoType.I);
    });

    it('should not hold when no current piece', () => {
      const held = board.holdPiece();
      
      expect(held).toBe(false);
    });

    it('should not hold when canHold is false', () => {
      const piece = TetrominoImpl.create(TetrominoType.T, 4, 10);
      board.currentPiece = piece;
      board.canHold = false;
      
      const held = board.holdPiece();
      
      expect(held).toBe(false);
    });
  });

  describe('Garbage lines', () => {
    it('should add garbage lines', () => {
      const originalTopRow = [...board.cells[0]];
      
      board.addGarbageLines(2, false);
      
      // Top 2 rows should be removed
      expect(board.cells[0]).not.toEqual(originalTopRow);
      expect(board.cells[1]).not.toEqual(originalTopRow);
      
      // Bottom 2 rows should be garbage
      expect(board.cells[38].every(cell => cell.state === CellState.GARBAGE)).toBe(true);
      expect(board.cells[39].every(cell => cell.state === CellState.GARBAGE)).toBe(true);
    });

    it('should add garbage lines with hole', () => {
      board.addGarbageLines(1, true);
      
      const bottomRow = board.cells[39];
      const garbageCount = bottomRow.filter(cell => cell.state === CellState.GARBAGE).length;
      const emptyCount = bottomRow.filter(cell => cell.state === CellState.EMPTY).length;
      
      expect(garbageCount).toBe(board.config.width - 1);
      expect(emptyCount).toBe(1);
    });
  });

  describe('Cloning', () => {
    it('should create independent clone', () => {
      const piece = TetrominoImpl.create(TetrominoType.S, 3, 4);
      board.currentPiece = piece;
      board.heldPiece = TetrominoImpl.create(TetrominoType.Z);
      board.canHold = false;
      
      const clone = board.clone();
      
      expect(clone.config).toEqual(board.config);
      expect(clone.currentPiece!.type).toBe(TetrominoType.S);
      expect(clone.heldPiece!.type).toBe(TetrominoType.Z);
      expect(clone.canHold).toBe(false);
      
      // Modify original
      board.currentPiece = null;
      board.canHold = true;
      
      // Clone should be unaffected
      expect(clone.currentPiece).not.toBeNull();
      expect(clone.canHold).toBe(false);
    });
  });

  describe('Clear', () => {
    it('should reset board to initial state', () => {
      // Place some pieces
      board.currentPiece = TetrominoImpl.create(TetrominoType.T);
      board.heldPiece = TetrominoImpl.create(TetrominoType.I);
      board.canHold = false;
      board.cells[39][0] = CellImpl.filled('#FF0000', true);
      
      board.clear();
      
      expect(board.currentPiece).toBeNull();
      expect(board.ghostPiece).toBeNull();
      expect(board.heldPiece).toBeNull();
      expect(board.canHold).toBe(true);
      
      for (let y = 0; y < board.config.height; y++) {
        for (let x = 0; x < board.config.width; x++) {
          expect(board.cells[y][x].state).toBe(CellState.EMPTY);
        }
      }
    });
  });
});