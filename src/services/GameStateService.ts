import { IGameStateService, GameEvent } from './IGameStateService';
import { GameState, GameStatus, GameStateImpl } from '../models/GameState';
import { GameBoard, GameBoardImpl, DEFAULT_BOARD_CONFIG } from '../models/GameBoard';
import { Tetromino, TetrominoType, TetrominoImpl } from '../models/Tetromino';
import { ITetrominoFactory, TetrominoFactory } from './TetrominoFactory';
import { DifficultySettings, DIFFICULTY_PRESETS, SpeedSettingsImpl } from '../models/Difficulty';
import { CellState } from '../models/Cell';

export class GameStateService implements IGameStateService {
  private state: GameState;
  private tetrominoFactory: ITetrominoFactory;
  private speedSettings: SpeedSettingsImpl;
  private lastUpdateTime: number = 0;
  private lockTimer: number = 0;

  constructor(tetrominoFactory?: ITetrominoFactory) {
    this.tetrominoFactory = tetrominoFactory || TetrominoFactory.create();
    const board = GameBoardImpl.create();
    this.state = GameStateImpl.create(board);
    this.speedSettings = SpeedSettingsImpl.create(DIFFICULTY_PRESETS.NORMAL);
  }

  createNewGame(difficulty: DifficultySettings = DIFFICULTY_PRESETS.NORMAL): GameState {
    const board = GameBoardImpl.create();
    this.state = GameStateImpl.create(board);
    this.speedSettings = SpeedSettingsImpl.create(difficulty);
    this.lastUpdateTime = 0;
    this.lockTimer = 0;
    
    // Generate initial piece sequence
    this.state.nextPieces = this.tetrominoFactory.generateSequence(5);
    
    return this.state;
  }

  startGame(): void {
    this.state.start();
    this.lastUpdateTime = Date.now();
    this.spawnNextPiece();
  }

  pauseGame(): void {
    this.state.pause();
  }

  resumeGame(): void {
    this.state.resume();
    this.lastUpdateTime = Date.now();
  }

  resetGame(): void {
    this.state.reset();
    this.lockTimer = 0;
    this.lastMoveTime = 0;
    this.state.nextPieces = this.tetrominoFactory.generateSequence(5);
  }

  gameOver(): void {
    this.state.gameOver();
  }

  spawnNextPiece(): boolean {
    if (this.state.nextPieces.length === 0) {
      this.state.nextPieces = this.tetrominoFactory.generateSequence(5);
    }

    const nextType = this.state.nextPieces.shift()!;
    const newPiece = this.tetrominoFactory.createTetromino(nextType);
    
    // Position piece at spawn location
    newPiece.x = Math.floor(this.state.board.config.width / 2) - Math.floor(newPiece.getWidth() / 2);
    newPiece.y = 0;

    // Check if spawn position is valid
    if (!this.state.board.isValidPosition(newPiece)) {
      this.gameOver();
      return false;
    }

    this.state.board.currentPiece = newPiece;
    this.state.board.updateGhostPiece();
    this.state.board.canHold = true;
    this.lockTimer = 0;

    // Refill next pieces if needed
    while (this.state.nextPieces.length < 5) {
      const additionalPieces = this.tetrominoFactory.generateSequence(5 - this.state.nextPieces.length);
      this.state.nextPieces.push(...additionalPieces);
    }

    return true;
  }

  holdCurrentPiece(): boolean {
    if (!this.state.board.holdPiece()) {
      return false;
    }

    // If we have a held piece, spawn it
    if (this.state.board.currentPiece === null) {
      return this.spawnNextPiece();
    }

    this.state.board.updateGhostPiece();
    this.lockTimer = 0;
    return true;
  }

  movePiece(dx: number, dy: number): boolean {
    if (!this.state.board.currentPiece) {
      return false;
    }

    const testPiece = this.state.board.currentPiece.clone();
    testPiece.x += dx;
    testPiece.y += dy;

    if (this.state.board.isValidPosition(testPiece)) {
      this.state.board.currentPiece.x = testPiece.x;
      this.state.board.currentPiece.y = testPiece.y;
      this.state.board.updateGhostPiece();
      
      if (dy > 0) {
        this.lockTimer = 0;
      }
      
      return true;
    }

    return false;
  }

  rotatePiece(clockwise: boolean = true): boolean {
    if (!this.state.board.currentPiece) {
      return false;
    }

    const testPiece = this.state.board.currentPiece.clone();
    
    if (clockwise) {
      testPiece.rotateClockwise();
    } else {
      testPiece.rotateCounterClockwise();
    }

    // Try basic rotation
    if (this.state.board.isValidPosition(testPiece)) {
      this.state.board.currentPiece.shape = testPiece.shape;
      this.state.board.currentPiece.rotation = testPiece.rotation;
      this.state.board.updateGhostPiece();
      return true;
    }

    // Try wall kicks (SRS)
    const kicks = this.getWallKicks(this.state.board.currentPiece.type, this.state.board.currentPiece.rotation, testPiece.rotation);
    
    for (const kick of kicks) {
      const kickTestPiece = testPiece.clone();
      kickTestPiece.x += kick[0];
      kickTestPiece.y += kick[1];
      
      if (this.state.board.isValidPosition(kickTestPiece)) {
        this.state.board.currentPiece.shape = testPiece.shape;
        this.state.board.currentPiece.rotation = testPiece.rotation;
        this.state.board.currentPiece.x = kickTestPiece.x;
        this.state.board.currentPiece.y = kickTestPiece.y;
        this.state.board.updateGhostPiece();
        return true;
      }
    }

    return false;
  }

  private getWallKicks(type: TetrominoType, fromRotation: number, toRotation: number): [number, number][] {
    // Simplified SRS wall kick data
    if (type === TetrominoType.I) {
      return [
        [0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]
      ];
    } else {
      return [
        [0, 0], [-1, 0], [1, 0], [0, -1], [-1, -1], [1, -1]
      ];
    }
  }

  hardDrop(): number {
    if (!this.state.board.currentPiece) {
      return 0;
    }

    let dropDistance = 0;
    while (this.movePiece(0, 1)) {
      dropDistance++;
    }
    
    this.lockPiece();
    return dropDistance;
  }

  softDrop(): boolean {
    return this.movePiece(0, 1);
  }

  private lockPiece(): void {
    if (!this.state.board.currentPiece) {
      return;
    }

    this.state.board.lockPiece(this.state.board.currentPiece);
    this.state.board.currentPiece = null;
    this.state.board.ghostPiece = null;
    this.lockTimer = 0;

    // Check for line clears
    const linesCleared = this.clearLines();
    
    if (linesCleared > 0) {
      this.handleLineClear(linesCleared);
    } else {
      this.state.resetCombo();
    }

    // Spawn next piece
    this.spawnNextPiece();
  }

  private handleLineClear(linesCleared: number): void {
    const score = this.calculateScore(linesCleared, false, false);
    this.state.addScore(score);
    this.state.addLines(linesCleared);
    
    if (linesCleared === 4) {
      this.state.setBackToBack();
    }
    
    this.state.incrementCombo();
    
    // Update gravity based on new level
    this.speedSettings.updateGravity(this.state.score.level);
  }

  clearLines(): number {
    return this.state.board.clearLines();
  }

  calculateScore(linesCleared: number, isTSpin: boolean = false, isPerfectClear: boolean = false): number {
    let baseScore = 0;
    
    // Line clear scoring (standard Tetris guidelines)
    switch (linesCleared) {
      case 1:
        baseScore = isTSpin ? 800 : 100;
        break;
      case 2:
        baseScore = isTSpin ? 1200 : 300;
        break;
      case 3:
        baseScore = isTSpin ? 1600 : 500;
        break;
      case 4:
        baseScore = isTSpin ? 2000 : 800;
        break;
    }

    // Apply multipliers
    const levelMultiplier = this.state.score.level;
    const comboMultiplier = 1 + (this.state.score.combo * 0.5);
    const backToBackMultiplier = this.state.score.backToBack ? 1.5 : 1;
    const perfectClearMultiplier = isPerfectClear ? 10 : 1;

    return Math.floor(baseScore * levelMultiplier * comboMultiplier * backToBackMultiplier * perfectClearMultiplier);
  }

  isGameOver(): boolean {
    // Game over if any piece is locked in the spawn area (top 3 rows)
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < this.state.board.config.width; x++) {
        if (this.state.board.cells[y][x].state !== CellState.EMPTY) {
          return true;
        }
      }
    }
    return false;
  }

  update(deltaTime: number): GameEvent[] {
    const events: GameEvent[] = [];
    
    if (this.state.status !== GameStatus.PLAYING || this.state.isGameOver) {
      return events;
    }

    // Update gravity timer
    this.state.dropTimer += deltaTime;
    
    if (this.state.dropTimer >= this.speedSettings.getEffectiveGravity()) {
      if (this.softDrop()) {
        events.push({
          type: 'PIECE_DROP',
          data: { soft: true },
          timestamp: Date.now()
        });
      } else {
        // Piece can't move down, start lock timer
        this.lockTimer += deltaTime;
        
        if (this.lockTimer >= this.speedSettings.getEffectiveLockDelay()) {
          this.lockPiece();
          events.push({
            type: 'PIECE_LOCKED',
            timestamp: Date.now()
          });
        }
      }
      
      this.state.dropTimer = 0;
    }

    // Check for game over
    if (this.isGameOver()) {
      this.gameOver();
      events.push({
        type: 'GAME_OVER',
        timestamp: Date.now()
      });
    }

    return events;
  }

  getState(): GameState {
    return this.state;
  }

  getClone(): GameState {
    return this.state.clone();
  }

  getNextPieces(count: number = 5): TetrominoType[] {
    return this.state.nextPieces.slice(0, count);
  }

  getHeldPiece(): TetrominoType | null {
    return this.state.board.heldPiece?.type || null;
  }

  static create(tetrominoFactory?: ITetrominoFactory): IGameStateService {
    return new GameStateService(tetrominoFactory);
  }
}