import { Tetromino, TetrominoImpl } from '../models/Tetromino';
import { GameBoard } from '../models/GameBoard';
import { CellState } from '../models/Cell';

export interface Position {
  x: number;
  y: number;
}

export class CollisionDetector {
  static checkCollision(board: GameBoard, piece: Tetromino, offsetX: number = 0, offsetY: number = 0): boolean {
    const cells = piece.getCells();
    
    for (const cell of cells) {
      const newX = cell.x + offsetX;
      const newY = cell.y + offsetY;
      
      // Check boundaries
      if (newX < 0 || newX >= board.config.width || newY >= board.config.height) {
        return true;
      }
      
      // Check collision with existing cells (only if within bounds)
      if (newY >= 0 && board.cells[newY] && board.cells[newY][newX] && board.cells[newY][newX].state !== CellState.EMPTY) {
        return true;
      }
    }
    
    return false;
  }

  static isValidPosition(board: GameBoard, piece: Tetromino, offsetX: number = 0, offsetY: number = 0): boolean {
    return !this.checkCollision(board, piece, offsetX, offsetY);
  }

  static getKickPositions(pieceType: string, fromRotation: number, toRotation: number): Position[] {
    // Simplified SRS wall kick data
    // Returns positions to try in order
    const kicks: Position[] = [];
    
    if (pieceType === 'I') {
      // I-piece kicks
      switch (fromRotation) {
        case 0:
          if (toRotation === 1) kicks.push({ x: -2, y: 0 }, { x: 1, y: 0 }, { x: -2, y: -1 }, { x: 1, y: 2 });
          break;
        case 1:
          if (toRotation === 0) kicks.push({ x: 2, y: 0 }, { x: -1, y: 0 }, { x: 2, y: 1 }, { x: -1, y: -2 });
          break;
        case 2:
          if (toRotation === 1) kicks.push({ x: -1, y: 0 }, { x: 2, y: 0 }, { x: -1, y: 2 }, { x: 2, y: -1 });
          break;
        case 3:
          if (toRotation === 2) kicks.push({ x: 1, y: 0 }, { x: -2, y: 0 }, { x: 1, y: -2 }, { x: -2, y: 1 });
          break;
      }
    } else {
      // All other pieces
      switch (fromRotation) {
        case 0:
          if (toRotation === 1) kicks.push({ x: -1, y: 0 }, { x: -1, y: 1 }, { x: 0, y: -2 }, { x: -1, y: -2 });
          break;
        case 1:
          if (toRotation === 0) kicks.push({ x: 1, y: 0 }, { x: 1, y: -1 }, { x: 0, y: 2 }, { x: 1, y: 2 });
          break;
        case 2:
          if (toRotation === 1) kicks.push({ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: -2 }, { x: 1, y: -2 });
          break;
        case 3:
          if (toRotation === 2) kicks.push({ x: -1, y: 0 }, { x: -1, y: -1 }, { x: 0, y: 2 }, { x: -1, y: 2 });
          break;
      }
    }
    
    // Always try no kick first
    kicks.unshift({ x: 0, y: 0 });
    
    return kicks;
  }

  static canRotate(board: GameBoard, piece: Tetromino, clockwise: boolean = true): boolean {
    const testPiece = piece.clone();
    
    if (clockwise) {
      testPiece.rotateClockwise();
    } else {
      testPiece.rotateCounterClockwise();
    }

    // Try basic rotation first
    if (this.isValidPosition(board, testPiece)) {
      return true;
    }

    // Try wall kicks
    const kicks = this.getKickPositions(piece.type, piece.rotation, testPiece.rotation);
    
    for (const kick of kicks) {
      const kickTestPiece = testPiece.clone();
      kickTestPiece.x += kick.x;
      kickTestPiece.y += kick.y;
      
      if (this.isValidPosition(board, kickTestPiece)) {
        return true;
      }
    }

    return false;
  }

  static getGhostPosition(board: GameBoard, piece: Tetromino): { x: number; y: number } {
    let ghostY = piece.y;
    
    while (this.isValidPosition(board, piece, 0, ghostY - piece.y + 1)) {
      ghostY++;
    }
    
    return { x: piece.x, y: ghostY };
  }

  static isTSpin(board: GameBoard, piece: Tetromino, lastMove: string): { isTSpin: boolean; isMiniTSpin: boolean } {
    if (piece.type !== 'T') {
      return { isTSpin: false, isMiniTSpin: false };
    }

    // Check if the last move was a rotation
    if (!['rotate', 'kick'].includes(lastMove)) {
      return { isTSpin: false, isMiniTSpin: false };
    }

    // Get the T-piece's center and surrounding cells
    const center = { x: piece.x + 1, y: piece.y + 1 };
    const corners = [
      { x: center.x - 1, y: center.y - 1 }, // Top-left
      { x: center.x + 1, y: center.y - 1 }, // Top-right
      { x: center.x - 1, y: center.y + 1 }, // Bottom-left
      { x: center.x + 1, y: center.y + 1 }  // Bottom-right
    ];

    let filledCorners = 0;
    
    for (const corner of corners) {
      if (corner.x < 0 || corner.x >= board.config.width || 
          corner.y < 0 || corner.y >= board.config.height ||
          (board.cells[corner.y] && board.cells[corner.y][corner.x] && board.cells[corner.y][corner.x].state !== CellState.EMPTY)) {
        filledCorners++;
      }
    }

    // T-Spin if 3+ corners are filled and the last move was a rotation
    // Mini T-Spin if exactly 2 corners are filled in a specific pattern
    if (filledCorners >= 3) {
      return { isTSpin: true, isMiniTSpin: false };
    } else if (filledCorners === 2) {
      // Check for mini T-spin pattern
      const frontCorners = piece.rotation === 0 || piece.rotation === 2 
        ? [corners[0], corners[1]] // Top corners for flat orientation
        : [corners[0], corners[2]]; // Left corners for vertical orientation
      
      const frontCornersFilled = frontCorners.every(corner => 
        corner.x < 0 || corner.x >= board.config.width || 
        corner.y < 0 || corner.y >= board.config.height ||
        (board.cells[corner.y] && board.cells[corner.y][corner.x] && board.cells[corner.y][corner.x].state !== CellState.EMPTY)
      );

      if (frontCornersFilled) {
        return { isTSpin: false, isMiniTSpin: true };
      }
    }

    return { isTSpin: false, isMiniTSpin: false };
  }
}