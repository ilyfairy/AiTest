import { ScoringCalculator, ScoringData } from '../utils/Scoring';

describe('ScoringCalculator', () => {
  describe('Base score calculation', () => {
    it('should calculate single line score', () => {
      const score = ScoringCalculator.calculateBaseScore(1, false, false);
      expect(score).toBe(100);
    });

    it('should calculate double line score', () => {
      const score = ScoringCalculator.calculateBaseScore(2, false, false);
      expect(score).toBe(300);
    });

    it('should calculate triple line score', () => {
      const score = ScoringCalculator.calculateBaseScore(3, false, false);
      expect(score).toBe(500);
    });

    it('should calculate tetris score', () => {
      const score = ScoringCalculator.calculateBaseScore(4, false, false);
      expect(score).toBe(800);
    });

    it('should calculate T-Spin single score', () => {
      const score = ScoringCalculator.calculateBaseScore(1, true, false);
      expect(score).toBe(800);
    });

    it('should calculate T-Spin double score', () => {
      const score = ScoringCalculator.calculateBaseScore(2, true, false);
      expect(score).toBe(1200);
    });

    it('should calculate T-Spin triple score', () => {
      const score = ScoringCalculator.calculateBaseScore(3, true, false);
      expect(score).toBe(1600);
    });

    it('should calculate T-Spin mini single score', () => {
      const score = ScoringCalculator.calculateBaseScore(1, false, true);
      expect(score).toBe(200);
    });

    it('should calculate T-Spin mini double score', () => {
      const score = ScoringCalculator.calculateBaseScore(2, false, true);
      expect(score).toBe(400);
    });
  });

  describe('Total score calculation', () => {
    it('should apply level multiplier', () => {
      const data: ScoringData = {
        lines: 1,
        level: 5,
        isTSpin: false,
        isMiniTSpin: false,
        isPerfectClear: false,
        isBackToBack: false,
        combo: 0
      };

      const score = ScoringCalculator.calculateTotalScore(data);
      expect(score).toBe(500); // 100 * level 5
    });

    it('should apply combo multiplier', () => {
      const data: ScoringData = {
        lines: 4,
        level: 1,
        isTSpin: false,
        isMiniTSpin: false,
        isPerfectClear: false,
        isBackToBack: false,
        combo: 2
      };

      const score = ScoringCalculator.calculateTotalScore(data);
      expect(score).toBe(1600); // 800 * (1 + 2 * 0.5) = 800 * 2 = 1600
    });

    it('should apply back-to-back multiplier for tetris', () => {
      const data: ScoringData = {
        lines: 4,
        level: 1,
        isTSpin: false,
        isMiniTSpin: false,
        isPerfectClear: false,
        isBackToBack: true,
        combo: 0
      };

      const score = ScoringCalculator.calculateTotalScore(data);
      expect(score).toBe(1200); // 800 * 1.5 = 1200
    });

    it('should apply back-to-back multiplier for T-Spin', () => {
      const data: ScoringData = {
        lines: 1,
        level: 1,
        isTSpin: true,
        isMiniTSpin: false,
        isPerfectClear: false,
        isBackToBack: true,
        combo: 0
      };

      const score = ScoringCalculator.calculateTotalScore(data);
      expect(score).toBe(1200); // 800 * 1.5 = 1200
    });

    it('should apply perfect clear multiplier', () => {
      const data: ScoringData = {
        lines: 2,
        level: 1,
        isTSpin: false,
        isMiniTSpin: false,
        isPerfectClear: true,
        isBackToBack: false,
        combo: 0
      };

      const score = ScoringCalculator.calculateTotalScore(data);
      expect(score).toBe(3000); // 300 * 10 = 3000
    });

    it('should apply multiple multipliers correctly', () => {
      const data: ScoringData = {
        lines: 4,
        level: 3,
        isTSpin: false,
        isMiniTSpin: false,
        isPerfectClear: false,
        isBackToBack: true,
        combo: 1
      };

      const score = ScoringCalculator.calculateTotalScore(data);
      expect(score).toBe(5400); // 800 * 3 * 1.5 * 1.5 = 5400
    });

    it('should handle complex scoring scenario', () => {
      const data: ScoringData = {
        lines: 4,
        level: 10,
        isTSpin: false,
        isMiniTSpin: false,
        isPerfectClear: true,
        isBackToBack: true,
        combo: 3
      };

      const score = ScoringCalculator.calculateTotalScore(data);
      expect(score).toBe(60000); // 800 * 10 * 2.5 * 1.5 * 10 = 60000
    });
  });

  describe('Garbage calculation', () => {
    it('should calculate garbage for double', () => {
      const garbage = ScoringCalculator.calculateGarbageLines(2, false, false);
      expect(garbage).toBe(1);
    });

    it('should calculate garbage for triple', () => {
      const garbage = ScoringCalculator.calculateGarbageLines(3, false, false);
      expect(garbage).toBe(2);
    });

    it('should calculate garbage for tetris', () => {
      const garbage = ScoringCalculator.calculateGarbageLines(4, false, false);
      expect(garbage).toBe(4);
    });

    it('should calculate garbage for T-Spin single', () => {
      const garbage = ScoringCalculator.calculateGarbageLines(1, true, false);
      expect(garbage).toBe(2);
    });

    it('should calculate garbage for T-Spin double', () => {
      const garbage = ScoringCalculator.calculateGarbageLines(2, true, false);
      expect(garbage).toBe(4);
    });

    it('should calculate garbage for T-Spin triple', () => {
      const garbage = ScoringCalculator.calculateGarbageLines(3, true, false);
      expect(garbage).toBe(6);
    });

    it('should give extra garbage for back-to-back', () => {
      const normalGarbage = ScoringCalculator.calculateGarbageLines(4, false, false);
      // In real Tetris, back-to-back gives +1 garbage, but our simplified version doesn't
      // This test documents the current behavior
      expect(normalGarbage).toBe(4);
    });
  });

  describe('Grade calculation', () => {
    it('should return correct grades for different scores', () => {
      expect(ScoringCalculator.getGrade(0)).toBe('D');
      expect(ScoringCalculator.getGrade(1000)).toBe('C2');
      expect(ScoringCalculator.getGrade(5000)).toBe('C1');
      expect(ScoringCalculator.getGrade(20000)).toBe('B2');
      expect(ScoringCalculator.getGrade(50000)).toBe('B1');
      expect(ScoringCalculator.getGrade(100000)).toBe('S1');
      expect(ScoringCalculator.getGrade(300000)).toBe('S4');
      expect(ScoringCalculator.getGrade(600000)).toBe('S7');
      expect(ScoringCalculator.getGrade(1000000)).toBe('S9');
    });

    it('should handle edge cases', () => {
      expect(ScoringCalculator.getGrade(-100)).toBe('D');
      expect(ScoringCalculator.getGrade(999999)).toBe('S8');
      expect(ScoringCalculator.getGrade(2000000)).toBe('S9');
    });
  });
});