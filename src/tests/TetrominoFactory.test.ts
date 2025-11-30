import { TetrominoFactory } from '../services/TetrominoFactory';
import { TetrominoType } from '../models/Tetromino';

describe('TetrominoFactory', () => {
  let factory: TetrominoFactory;

  beforeEach(() => {
    factory = new TetrominoFactory();
  });

  describe('Tetromino creation', () => {
    it('should create tetromino of specified type', () => {
      const tetromino = factory.createTetromino(TetrominoType.T);
      
      expect(tetromino.type).toBe(TetrominoType.T);
      expect(tetromino.x).toBe(0);
      expect(tetromino.y).toBe(0);
      expect(tetromino.rotation).toBe(0);
    });

    it('should create random tetromino', () => {
      const tetromino = factory.getRandomTetromino();
      
      expect(Object.values(TetrominoType)).toContain(tetromino.type);
      expect(tetromino.x).toBe(0);
      expect(tetromino.y).toBe(0);
    });

    it('should create all tetromino types', () => {
      const types = Object.values(TetrominoType);
      
      for (const type of types) {
        const tetromino = factory.createTetromino(type);
        expect(tetromino.type).toBe(type);
      }
    });
  });

  describe('Sequence generation', () => {
    it('should generate sequence of specified length', () => {
      const sequence = factory.generateSequence(7);
      
      expect(sequence).toHaveLength(7);
      expect(sequence.every(type => Object.values(TetrominoType).includes(type))).toBe(true);
    });

    it('should generate all seven types in sequence', () => {
      const sequence = factory.generateSequence(7);
      const uniqueTypes = new Set(sequence);
      
      expect(uniqueTypes.size).toBe(7);
      expect(Array.from(uniqueTypes).sort()).toEqual(Object.values(TetrominoType).sort());
    });

    it('should generate longer sequences correctly', () => {
      const sequence = factory.generateSequence(14);
      
      expect(sequence).toHaveLength(14);
      
      // Should contain each type exactly twice
      const typeCounts: Record<string, number> = {};
      for (const type of sequence) {
        typeCounts[type] = (typeCounts[type] || 0) + 1;
      }
      
      for (const type of Object.values(TetrominoType)) {
        expect(typeCounts[type]).toBe(2);
      }
    });

    it('should generate different sequences on subsequent calls', () => {
      const sequence1 = factory.generateSequence(7);
      // We'll use this to check that shuffling works
      const factory2 = new TetrominoFactory();
      const sequence3 = factory2.generateSequence(7);
      
      expect(sequence1).not.toEqual(sequence3);
    });
  });

  describe('Shuffling', () => {
    it('should shuffle complete set of tetrominos', () => {
      const shuffled = factory.shuffleSequence();
      
      expect(shuffled).toHaveLength(7);
      expect(shuffled.every(type => Object.values(TetrominoType).includes(type))).toBe(true);
      
      const uniqueTypes = new Set(shuffled);
      expect(uniqueTypes.size).toBe(7);
    });

    it('should produce different shuffle results', () => {
      const shuffle1 = factory.shuffleSequence();
      // Generate multiple shuffles to test randomness
      let differentShuffles = 0;
      for (let i = 0; i < 10; i++) {
        const tempShuffle = factory.shuffleSequence();
        if (JSON.stringify(tempShuffle) !== JSON.stringify(shuffle1)) {
          differentShuffles++;
        }
      }
      
      expect(differentShuffles).toBeGreaterThan(0);
    });
  });

  describe('Next piece management', () => {
    beforeEach(() => {
      factory.reset();
    });

    it('should get next piece from sequence', () => {
      const nextPiece = factory.getNextPiece();
      
      expect(Object.values(TetrominoType)).toContain(nextPiece);
    });

    it('should get different pieces sequentially', () => {
      const pieces: TetrominoType[] = [];
      
      for (let i = 0; i < 7; i++) {
        pieces.push(factory.getNextPiece());
      }
      
      const uniquePieces = new Set(pieces);
      expect(uniquePieces.size).toBe(7);
    });

    it('should reshuffle when bag is empty', () => {
      // Get all 7 pieces
      const firstBag: TetrominoType[] = [];
      for (let i = 0; i < 7; i++) {
        firstBag.push(factory.getNextPiece());
      }
      
      // Get next 7 pieces (should be new bag)
      const secondBag: TetrominoType[] = [];
      for (let i = 0; i < 7; i++) {
        secondBag.push(factory.getNextPiece());
      }
      
      expect(firstBag).not.toEqual(secondBag);
      expect(new Set(firstBag).size).toBe(7);
      expect(new Set(secondBag).size).toBe(7);
    });

    it('should peek next pieces without consuming them', () => {
      const nextPieces = factory.peekNextPieces(3);
      
      expect(nextPieces).toHaveLength(3);
      
      // Peek again should return same pieces
      const nextPieces2 = factory.peekNextPieces(3);
      expect(nextPieces).toEqual(nextPieces2);
      
      // Actually getting a piece should advance the sequence
      const actualNext = factory.getNextPiece();
      expect(actualNext).toBe(nextPieces[0]);
      
      // Now peeking should show different first piece
      const nextPieces3 = factory.peekNextPieces(3);
      expect(nextPieces3[0]).not.toBe(nextPieces[0]);
      expect(nextPieces3[0]).toBe(actualNext);
    });
  });

  describe('Bag management', () => {
    beforeEach(() => {
      factory.reset();
    });

    it('should track remaining pieces in bag', () => {
      expect(factory.getRemainingPiecesInBag()).toBe(0); // Initially empty
      
      factory.generateSequence(5);
      expect(factory.getRemainingPiecesInBag()).toBe(0); // Still empty after generation
      
      factory.getNextPiece();
      expect(factory.getRemainingPiecesInBag()).toBe(6); // 7 total - 1 taken
    });

    it('should reset correctly', () => {
      factory.getNextPiece();
      expect(factory.getRemainingPiecesInBag()).toBe(6);
      
      factory.reset();
      expect(factory.getRemainingPiecesInBag()).toBe(0);
    });
  });

  describe('Edge cases', () => {
    it('should handle zero length sequence', () => {
      const sequence = factory.generateSequence(0);
      expect(sequence).toHaveLength(0);
    });

    it('should handle negative length sequence', () => {
      const sequence = factory.generateSequence(-5);
      expect(sequence).toHaveLength(0);
    });

    it('should handle very large sequences', () => {
      const sequence = factory.generateSequence(100);
      expect(sequence).toHaveLength(100);
      
      // Should have roughly equal distribution
      const typeCounts: Record<string, number> = {};
      for (const type of sequence) {
        typeCounts[type] = (typeCounts[type] || 0) + 1;
      }
      
      for (const type of Object.values(TetrominoType)) {
        expect(typeCounts[type]).toBeGreaterThan(10); // At least 10 of each type
      }
    });

    it('should peek more pieces than available', () => {
      factory.getNextPiece(); // Take 1 piece, 6 remaining
      
      const nextPieces = factory.peekNextPieces(10); // Ask for 10
      
      expect(nextPieces).toHaveLength(10);
      // Should include remaining 6 from current bag + 4 from next bag
      expect(new Set(nextPieces.slice(0, 6)).size).toBe(6); // All different
    });
  });

  describe('Static factory method', () => {
    it('should create instance via static method', () => {
      const factory = TetrominoFactory.create();
      
      expect(factory).toBeInstanceOf(TetrominoFactory);
      
      const tetromino = factory.createTetromino(TetrominoType.I);
      expect(tetromino.type).toBe(TetrominoType.I);
    });
  });
});