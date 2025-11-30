import { GameState, GameStatus } from '../models/GameState';
import { Tetromino, TetrominoType } from '../models/Tetromino';
import { DifficultySettings } from '../models/Difficulty';

export interface GameEvent {
  type: string;
  data?: any;
  timestamp: number;
}

export interface IGameStateService {
  // Game state management
  createNewGame(difficulty?: DifficultySettings): GameState;
  startGame(): void;
  pauseGame(): void;
  resumeGame(): void;
  resetGame(): void;
  gameOver(): void;

  // Piece management
  spawnNextPiece(): boolean;
  holdCurrentPiece(): boolean;
  movePiece(dx: number, dy: number): boolean;
  rotatePiece(clockwise: boolean): boolean;
  hardDrop(): number;
  softDrop(): boolean;

  // Game logic
  update(deltaTime: number): GameEvent[];
  clearLines(): number;
  calculateScore(linesCleared: number, isTSpin: boolean, isPerfectClear: boolean): number;
  isGameOver(): boolean;

  // State access
  getState(): GameState;
  getClone(): GameState;
  getNextPieces(count?: number): TetrominoType[];
  getHeldPiece(): TetrominoType | null;
}