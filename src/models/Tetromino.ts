import { Cell, CellState } from './Cell';

export enum TetrominoType {
  I = 'I',
  O = 'O',
  T = 'T',
  S = 'S',
  Z = 'Z',
  J = 'J',
  L = 'L'
}

export interface TetrominoShape {
  pattern: boolean[][];
  color: string;
}

export const TETROMINO_SHAPES: Record<TetrominoType, TetrominoShape> = {
  [TetrominoType.I]: {
    pattern: [
      [false, false, false, false],
      [true, true, true, true],
      [false, false, false, false],
      [false, false, false, false]
    ],
    color: '#00F0F0'
  },
  [TetrominoType.O]: {
    pattern: [
      [true, true],
      [true, true]
    ],
    color: '#F0F000'
  },
  [TetrominoType.T]: {
    pattern: [
      [false, true, false],
      [true, true, true],
      [false, false, false]
    ],
    color: '#A000F0'
  },
  [TetrominoType.S]: {
    pattern: [
      [false, true, true],
      [true, true, false],
      [false, false, false]
    ],
    color: '#00F000'
  },
  [TetrominoType.Z]: {
    pattern: [
      [true, true, false],
      [false, true, true],
      [false, false, false]
    ],
    color: '#F00000'
  },
  [TetrominoType.J]: {
    pattern: [
      [true, false, false],
      [true, true, true],
      [false, false, false]
    ],
    color: '#0000F0'
  },
  [TetrominoType.L]: {
    pattern: [
      [false, false, true],
      [true, true, true],
      [false, false, false]
    ],
    color: '#F0A000'
  }
};

export interface Tetromino {
  type: TetrominoType;
  shape: boolean[][];
  color: string;
  x: number;
  y: number;
  rotation: number;

  // Methods
  clone(): Tetromino;
  rotateClockwise(): void;
  rotateCounterClockwise(): void;
  getRotatedShape(clockwise?: boolean): boolean[][];
  getCells(): { x: number; y: number }[];
  getWidth(): number;
  getHeight(): number;
}

export class TetrominoImpl implements Tetromino {
  type: TetrominoType;
  shape: boolean[][];
  color: string;
  x: number;
  y: number;
  rotation: number;

  constructor(type: TetrominoType, x: number = 0, y: number = 0, rotation: number = 0) {
    this.type = type;
    const shapeData = TETROMINO_SHAPES[type];
    this.shape = shapeData.pattern;
    this.color = shapeData.color;
    this.x = x;
    this.y = y;
    this.rotation = rotation;
  }

  static create(type: TetrominoType, x: number = 0, y: number = 0): Tetromino {
    return new TetrominoImpl(type, x, y);
  }

  clone(): Tetromino {
    const cloned = new TetrominoImpl(this.type, this.x, this.y, this.rotation);
    cloned.shape = this.shape.map(row => [...row]);
    return cloned;
  }

  rotateClockwise(): void {
    const n = this.shape.length;
    const rotated = Array(n).fill(null).map(() => Array(n).fill(false));
    
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        rotated[j][n - 1 - i] = this.shape[i][j];
      }
    }
    
    this.shape = rotated;
    this.rotation = (this.rotation + 1) % 4;
  }

  rotateCounterClockwise(): void {
    const n = this.shape.length;
    const rotated = Array(n).fill(null).map(() => Array(n).fill(false));
    
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        rotated[n - 1 - j][i] = this.shape[i][j];
      }
    }
    
    this.shape = rotated;
    this.rotation = (this.rotation - 1 + 4) % 4;
  }

  getRotatedShape(clockwise: boolean = true): boolean[][] {
    const temp = new TetrominoImpl(this.type, this.x, this.y, this.rotation);
    temp.shape = this.shape.map(row => [...row]);
    
    if (clockwise) {
      temp.rotateClockwise();
    } else {
      temp.rotateCounterClockwise();
    }
    
    return temp.shape;
  }

  getCells(): { x: number; y: number }[] {
    const cells: { x: number; y: number }[] = [];
    
    for (let row = 0; row < this.shape.length; row++) {
      for (let col = 0; col < this.shape[row].length; col++) {
        if (this.shape[row][col]) {
          cells.push({
            x: this.x + col,
            y: this.y + row
          });
        }
      }
    }
    
    return cells;
  }

  getWidth(): number {
    return this.shape[0].length;
  }

  getHeight(): number {
    return this.shape.length;
  }
}