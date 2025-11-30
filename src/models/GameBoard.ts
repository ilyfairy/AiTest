import { Cell, CellImpl, CellState } from './Cell';
import { Tetromino } from './Tetromino';

export interface GameBoardConfig {
  width: number;
  height: number;
  visibleHeight: number;
}

export const DEFAULT_BOARD_CONFIG: GameBoardConfig = {
  width: 10,
  height: 40,
  visibleHeight: 20
};

export interface GameBoard {
  config: GameBoardConfig;
  cells: Cell[][];
  currentPiece: Tetromino | null;
  ghostPiece: Tetromino | null;
  heldPiece: Tetromino | null;
  canHold: boolean;

  // Methods
  clone(): GameBoard;
  isValidPosition(piece: Tetromino, offsetX?: number, offsetY?: number): boolean;
  placePiece(piece: Tetromino, lock?: boolean): boolean;
  lockPiece(piece: Tetromino): boolean;
  updateGhostPiece(): void;
  clearLines(): number;
  addGarbageLines(lines: number, hasHole?: boolean): void;
  holdPiece(): boolean;
  getVisibleCells(): Cell[][];
  getCell(x: number, y: number): Cell;
  setCell(x: number, y: number, cell: Cell): void;
  clear(): void;
}

export class GameBoardImpl implements GameBoard {
  config: GameBoardConfig;
  cells: Cell[][];
  currentPiece: Tetromino | null;
  ghostPiece: Tetromino | null;
  heldPiece: Tetromino | null;
  canHold: boolean;

  constructor(config: GameBoardConfig = DEFAULT_BOARD_CONFIG) {
    this.config = config;
    this.cells = this.initializeBoard();
    this.currentPiece = null;
    this.ghostPiece = null;
    this.heldPiece = null;
    this.canHold = true;
  }

  private initializeBoard(): Cell[][] {
    return Array(this.config.height)
      .fill(null)
      .map(() => 
        Array(this.config.width)
          .fill(null)
          .map(() => CellImpl.empty())
      );
  }

  static create(config: GameBoardConfig = DEFAULT_BOARD_CONFIG): GameBoard {
    return new GameBoardImpl(config);
  }

  clone(): GameBoard {
    const cloned = new GameBoardImpl(this.config);
    cloned.cells = this.cells.map(row => row.map(cell => cell.clone()));
    cloned.currentPiece = this.currentPiece?.clone() || null;
    cloned.ghostPiece = this.ghostPiece?.clone() || null;
    cloned.heldPiece = this.heldPiece?.clone() || null;
    cloned.canHold = this.canHold;
    return cloned;
  }

  isValidPosition(piece: Tetromino, offsetX: number = 0, offsetY: number = 0): boolean {
    const cells = piece.getCells();
    
    for (const cell of cells) {
      const newX = cell.x + offsetX;
      const newY = cell.y + offsetY;
      
      // Check boundaries
      if (newX < 0 || newX >= this.config.width || newY >= this.config.height) {
        return false;
      }
      
      // Check collision with existing cells (only if within bounds)
      if (newY >= 0 && this.cells[newY][newX].state !== CellState.EMPTY) {
        return false;
      }
    }
    
    return true;
  }

  placePiece(piece: Tetromino, lock: boolean = false): boolean {
    if (!this.isValidPosition(piece)) {
      return false;
    }

    const cells = piece.getCells();
    
    for (const cell of cells) {
      if (cell.y >= 0) {
        this.cells[cell.y][cell.x] = CellImpl.filled(piece.color, lock);
      }
    }
    
    return true;
  }

  lockPiece(piece: Tetromino): boolean {
    return this.placePiece(piece, true);
  }

  updateGhostPiece(): void {
    if (!this.currentPiece) {
      this.ghostPiece = null;
      return;
    }

    this.ghostPiece = this.currentPiece.clone();
    
    // Move ghost piece down until it hits something
    while (this.isValidPosition(this.ghostPiece, 0, 1)) {
      this.ghostPiece.y++;
    }
  }

  clearLines(): number {
    const linesToClear: number[] = [];
    
    // Find full lines
    for (let row = 0; row < this.config.height; row++) {
      if (this.cells[row].every(cell => cell.state !== CellState.EMPTY)) {
        linesToClear.push(row);
      }
    }
    
    // Clear lines and shift down
    for (const row of linesToClear) {
      // Remove the line
      this.cells.splice(row, 1);
      // Add empty line at top
      this.cells.unshift(Array(this.config.width).fill(null).map(() => CellImpl.empty()));
    }
    
    return linesToClear.length;
  }

  addGarbageLines(lines: number, hasHole: boolean = true): void {
    // Remove top lines
    this.cells.splice(0, lines);
    
    // Add garbage lines at bottom
    for (let i = 0; i < lines; i++) {
      const garbageLine = Array(this.config.width).fill(null).map(() => CellImpl.garbage());
      
      if (hasHole) {
        const holePosition = Math.floor(Math.random() * this.config.width);
        garbageLine[holePosition] = CellImpl.empty();
      }
      
      this.cells.push(garbageLine);
    }
  }

  holdPiece(): boolean {
    if (!this.currentPiece || !this.canHold) {
      return false;
    }

    const temp = this.heldPiece?.clone() || null;
    this.heldPiece = this.currentPiece.clone();
    
    if (temp) {
      this.currentPiece = temp;
      this.currentPiece.x = Math.floor(this.config.width / 2) - Math.floor(temp.getWidth() / 2);
      this.currentPiece.y = 0;
    } else {
      this.currentPiece = null;
    }
    
    this.canHold = false;
    return true;
  }

  getVisibleCells(): Cell[][] {
    const startRow = this.config.height - this.config.visibleHeight;
    return this.cells.slice(startRow);
  }

  getCell(x: number, y: number): Cell {
    if (x < 0 || x >= this.config.width || y < 0 || y >= this.config.height) {
      return CellImpl.empty();
    }
    return this.cells[y][x];
  }

  setCell(x: number, y: number, cell: Cell): void {
    if (x >= 0 && x < this.config.width && y >= 0 && y < this.config.height) {
      this.cells[y][x] = cell;
    }
  }

  clear(): void {
    this.cells = this.initializeBoard();
    this.currentPiece = null;
    this.ghostPiece = null;
    this.heldPiece = null;
    this.canHold = true;
  }
}