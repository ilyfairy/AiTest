import { TetrominoImpl, TetrominoType } from '../models/Tetromino';

describe('Tetromino', () => {
  describe('Creation', () => {
    it('should create tetromino with correct type and shape', () => {
      const tetromino = TetrominoImpl.create(TetrominoType.T);
      
      expect(tetromino.type).toBe(TetrominoType.T);
      expect(tetromino.color).toBe('#A000F0');
      expect(tetromino.shape).toEqual([
        [false, true, false],
        [true, true, true],
        [false, false, false]
      ]);
    });

    it('should create tetromino at specified position', () => {
      const tetromino = TetrominoImpl.create(TetrominoType.I, 3, 5);
      
      expect(tetromino.x).toBe(3);
      expect(tetromino.y).toBe(5);
    });

    it('should create tetromino with specified rotation', () => {
      const tetromino = new TetrominoImpl(TetrominoType.O, 0, 0, 2);
      
      expect(tetromino.rotation).toBe(2);
    });
  });

  describe('Rotation', () => {
    it('should rotate clockwise correctly', () => {
      const tetromino = TetrominoImpl.create(TetrominoType.T);
      const originalShape = tetromino.shape.map(row => [...row]);
      
      tetromino.rotateClockwise();
      
      expect(tetromino.rotation).toBe(1);
      expect(tetromino.shape).not.toEqual(originalShape);
    });

    it('should rotate counter-clockwise correctly', () => {
      const tetromino = TetrominoImpl.create(TetrominoType.T);
      const originalShape = tetromino.shape.map(row => [...row]);
      
      tetromino.rotateCounterClockwise();
      
      expect(tetromino.rotation).toBe(3); // -1 mod 4 = 3
      expect(tetromino.shape).not.toEqual(originalShape);
    });

    it('should handle multiple rotations correctly', () => {
      const tetromino = TetrominoImpl.create(TetrominoType.J);
      
      // Rotate 4 times clockwise - should return to original
      const originalShape = tetromino.shape.map(row => [...row]);
      
      for (let i = 0; i < 4; i++) {
        tetromino.rotateClockwise();
      }
      
      expect(tetromino.rotation).toBe(0);
      expect(tetromino.shape).toEqual(originalShape);
    });

    it('should get rotated shape without modifying original', () => {
      const tetromino = TetrominoImpl.create(TetrominoType.S);
      const originalShape = tetromino.shape.map(row => [...row]);
      
      const rotatedShape = tetromino.getRotatedShape(true);
      
      expect(rotatedShape).not.toEqual(originalShape);
      expect(tetromino.shape).toEqual(originalShape);
      expect(tetromino.rotation).toBe(0);
    });
  });

  describe('Cell positions', () => {
    it('should return correct cell positions', () => {
      const tetromino = TetrominoImpl.create(TetrominoType.L, 2, 3);
      const cells = tetromino.getCells();
      
      expect(cells).toHaveLength(4);
      expect(cells).toContainEqual({ x: 2, y: 3 });     // Bottom-left
      expect(cells).toContainEqual({ x: 3, y: 3 });     // Bottom-middle
      expect(cells).toContainEqual({ x: 4, y: 3 });     // Bottom-right
      expect(cells).toContainEqual({ x: 4, y: 4 });     // Top-right
    });

    it('should update cell positions after moving', () => {
      const tetromino = TetrominoImpl.create(TetrominoType.O, 0, 0);
      tetromino.x = 5;
      tetromino.y = 10;
      
      const cells = tetromino.getCells();
      
      expect(cells).toContainEqual({ x: 5, y: 10 });
      expect(cells).toContainEqual({ x: 6, y: 10 });
      expect(cells).toContainEqual({ x: 5, y: 11 });
      expect(cells).toContainEqual({ x: 6, y: 11 });
    });
  });

  describe('Dimensions', () => {
    it('should return correct width', () => {
      const iTetromino = TetrominoImpl.create(TetrominoType.I);
      const oTetromino = TetrominoImpl.create(TetrominoType.O);
      
      expect(iTetromino.getWidth()).toBe(4);
      expect(oTetromino.getWidth()).toBe(2);
    });

    it('should return correct height', () => {
      const iTetromino = TetrominoImpl.create(TetrominoType.I);
      const oTetromino = TetrominoImpl.create(TetrominoType.O);
      
      expect(iTetromino.getHeight()).toBe(4);
      expect(oTetromino.getHeight()).toBe(2);
    });
  });

  describe('Cloning', () => {
    it('should create independent clone', () => {
      const original = TetrominoImpl.create(TetrominoType.Z, 3, 4, 1);
      const clone = original.clone();
      
      expect(clone.type).toBe(original.type);
      expect(clone.x).toBe(original.x);
      expect(clone.y).toBe(original.y);
      expect(clone.rotation).toBe(original.rotation);
      expect(clone.shape).toEqual(original.shape);
      
      // Modify original
      original.rotateClockwise();
      original.x = 10;
      
      // Clone should be unaffected
      expect(clone.rotation).toBe(1);
      expect(clone.x).toBe(3);
    });
  });

  describe('All tetromino types', () => {
    it('should create all seven tetromino types correctly', () => {
      const types = Object.values(TetrominoType);
      
      for (const type of types) {
        const tetromino = TetrominoImpl.create(type);
        
        expect(tetromino.type).toBe(type);
        expect(tetromino.shape).toBeDefined();
        expect(tetromino.color).toBeDefined();
        expect(tetromino.getCells()).toHaveLength(4);
      }
    });
  });
});