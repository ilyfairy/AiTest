import { ITetrominoFactory } from './ITetrominoFactory';
import { Tetromino, TetrominoType, TetrominoImpl } from '../models/Tetromino';

export class TetrominoFactory implements ITetrominoFactory {
  private static readonly SEVEN_BAG: TetrominoType[] = [
    TetrominoType.I,
    TetrominoType.O,
    TetrominoType.T,
    TetrominoType.S,
    TetrominoType.Z,
    TetrominoType.J,
    TetrominoType.L
  ];

  private currentBag: TetrominoType[] = [];
  private bagIndex: number = 0;

  createTetromino(type: TetrominoType): Tetromino {
    return TetrominoImpl.create(type);
  }

  getRandomTetromino(): Tetromino {
    // Simple random selection (for testing or non-standard modes)
    const types = Object.values(TetrominoType);
    const randomType = types[Math.floor(Math.random() * types.length)];
    return this.createTetromino(randomType);
  }

  generateSequence(count: number): TetrominoType[] {
    const sequence: TetrominoType[] = [];
    
    while (sequence.length < count) {
      if (this.bagIndex >= this.currentBag.length) {
        this.currentBag = this.shuffleSequence();
        this.bagIndex = 0;
      }
      
      sequence.push(this.currentBag[this.bagIndex]);
      this.bagIndex++;
    }
    
    return sequence;
  }

  shuffleSequence(): TetrominoType[] {
    const bag = [...TetrominoFactory.SEVEN_BAG];
    
    // Fisher-Yates shuffle
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    
    return bag;
  }

  getNextPiece(): TetrominoType {
    if (this.bagIndex >= this.currentBag.length) {
      this.currentBag = this.shuffleSequence();
      this.bagIndex = 0;
    }
    
    const piece = this.currentBag[this.bagIndex];
    this.bagIndex++;
    return piece;
  }

  peekNextPieces(count: number): TetrominoType[] {
    const nextPieces: TetrominoType[] = [];
    let tempIndex = this.bagIndex;
    let tempBag = [...this.currentBag];
    
    while (nextPieces.length < count) {
      if (tempIndex >= tempBag.length) {
        tempBag = this.shuffleSequence();
        tempIndex = 0;
      }
      
      nextPieces.push(tempBag[tempIndex]);
      tempIndex++;
    }
    
    return nextPieces;
  }

  reset(): void {
    this.currentBag = [];
    this.bagIndex = 0;
  }

  getRemainingPiecesInBag(): number {
    return this.currentBag.length - this.bagIndex;
  }

  static create(): ITetrominoFactory {
    return new TetrominoFactory();
  }
}