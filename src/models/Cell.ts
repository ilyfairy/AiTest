export enum CellState {
  EMPTY = 'EMPTY',
  FILLED = 'FILLED',
  GHOST = 'GHOST',
  GARBAGE = 'GARBAGE'
}

export interface Cell {
  state: CellState;
  color?: string;
  isLocked?: boolean;

  // Methods
  clone(): Cell;
}

export class CellImpl implements Cell {
  state: CellState;
  color?: string;
  isLocked: boolean;

  constructor(state: CellState = CellState.EMPTY, color?: string, isLocked: boolean = false) {
    this.state = state;
    this.color = color;
    this.isLocked = isLocked;
  }

  static empty(): Cell {
    return new CellImpl(CellState.EMPTY);
  }

  static filled(color: string, isLocked: boolean = false): Cell {
    return new CellImpl(CellState.FILLED, color, isLocked);
  }

  static ghost(color: string): Cell {
    return new CellImpl(CellState.GHOST, color);
  }

  static garbage(): Cell {
    return new CellImpl(CellState.GARBAGE, '#808080', true);
  }

  clone(): Cell {
    return new CellImpl(this.state, this.color, this.isLocked);
  }
}