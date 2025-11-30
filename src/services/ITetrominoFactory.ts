import { Tetromino, TetrominoType } from '../models/Tetromino';

export interface ITetrominoFactory {
  createTetromino(type: TetrominoType): Tetromino;
  getRandomTetromino(): Tetromino;
  generateSequence(count: number): TetrominoType[];
  shuffleSequence(): TetrominoType[];
}