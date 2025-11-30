import { GameBoard } from './GameBoard';
import { TetrominoType } from './Tetromino';

export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER',
  FINISHED = 'FINISHED'
}

export interface ScoreData {
  score: number;
  lines: number;
  level: number;
  combo: number;
  backToBack: boolean;
  startTime: number;
  endTime?: number;
}

export interface GameState {
  status: GameStatus;
  board: GameBoard;
  score: ScoreData;
  nextPieces: TetrominoType[];
  currentPieceIndex: number;
  isGameOver: boolean;
  isPaused: boolean;
  dropTimer: number;
  lastDropTime: number;

  // Methods
  clone(): GameState;
  start(): void;
  pause(): void;
  resume(): void;
  gameOver(): void;
  finish(): void;
  addScore(points: number): void;
  addLines(lines: number): void;
  incrementCombo(): void;
  resetCombo(): void;
  setBackToBack(): void;
  getPlayTime(): number;
  reset(): void;
}

export class GameStateImpl implements GameState {
  status: GameStatus;
  board: GameBoard;
  score: ScoreData;
  nextPieces: TetrominoType[];
  currentPieceIndex: number;
  isGameOver: boolean;
  isPaused: boolean;
  dropTimer: number;
  lastDropTime: number;

  constructor(board: GameBoard) {
    this.status = GameStatus.IDLE;
    this.board = board;
    this.score = {
      score: 0,
      lines: 0,
      level: 1,
      combo: 0,
      backToBack: false,
      startTime: Date.now()
    };
    this.nextPieces = [];
    this.currentPieceIndex = 0;
    this.isGameOver = false;
    this.isPaused = false;
    this.dropTimer = 0;
    this.lastDropTime = 0;
  }

  static create(board: GameBoard): GameState {
    return new GameStateImpl(board);
  }

  clone(): GameState {
    const cloned = new GameStateImpl(this.board.clone());
    cloned.status = this.status;
    cloned.score = { ...this.score };
    cloned.nextPieces = [...this.nextPieces];
    cloned.currentPieceIndex = this.currentPieceIndex;
    cloned.isGameOver = this.isGameOver;
    cloned.isPaused = this.isPaused;
    cloned.dropTimer = this.dropTimer;
    cloned.lastDropTime = this.lastDropTime;
    return cloned;
  }

  start(): void {
    this.status = GameStatus.PLAYING;
    this.isGameOver = false;
    this.isPaused = false;
    this.score.startTime = Date.now();
    this.score.endTime = undefined;
  }

  pause(): void {
    this.status = GameStatus.PAUSED;
    this.isPaused = true;
  }

  resume(): void {
    this.status = GameStatus.PLAYING;
    this.isPaused = false;
  }

  gameOver(): void {
    this.status = GameStatus.GAME_OVER;
    this.isGameOver = true;
    this.score.endTime = Date.now();
  }

  finish(): void {
    this.status = GameStatus.FINISHED;
    this.score.endTime = Date.now();
  }

  addScore(points: number): void {
    this.score.score += points;
  }

  addLines(lines: number): void {
    this.score.lines += lines;
    
    // Level up every 10 lines
    const newLevel = Math.floor(this.score.lines / 10) + 1;
    if (newLevel > this.score.level) {
      this.score.level = newLevel;
    }
  }

  incrementCombo(): void {
    this.score.combo++;
  }

  resetCombo(): void {
    this.score.combo = 0;
    this.score.backToBack = false;
  }

  setBackToBack(): void {
    this.score.backToBack = true;
  }

  getPlayTime(): number {
    const endTime = this.score.endTime || Date.now();
    return endTime - this.score.startTime;
  }

  reset(): void {
    this.status = GameStatus.IDLE;
    this.board.clear();
    this.score = {
      score: 0,
      lines: 0,
      level: 1,
      combo: 0,
      backToBack: false,
      startTime: Date.now()
    };
    this.nextPieces = [];
    this.currentPieceIndex = 0;
    this.isGameOver = false;
    this.isPaused = false;
    this.dropTimer = 0;
    this.lastDropTime = 0;
  }
}