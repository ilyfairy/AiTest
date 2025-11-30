export interface ScoringData {
  lines: number;
  level: number;
  isTSpin: boolean;
  isMiniTSpin: boolean;
  isPerfectClear: boolean;
  isBackToBack: boolean;
  combo: number;
}

export class ScoringCalculator {
  static calculateBaseScore(lines: number, isTSpin: boolean, isMiniTSpin: boolean): number {
    if (isTSpin) {
      switch (lines) {
        case 0: return 400;  // TSpin Mini no lines
        case 1: return 800;  // TSpin Single
        case 2: return 1200; // TSpin Double
        case 3: return 1600; // TSpin Triple
        default: return 2000; // TSpin (shouldn't happen)
      }
    } else if (isMiniTSpin) {
      switch (lines) {
        case 0: return 100;  // TSpin Mini no lines
        case 1: return 200;  // TSpin Mini Single
        case 2: return 400;  // TSpin Mini Double
        default: return 0;
      }
    } else {
      switch (lines) {
        case 1: return 100;  // Single
        case 2: return 300;  // Double
        case 3: return 500;  // Triple
        case 4: return 800;  // Tetris
        default: return 0;
      }
    }
  }

  static calculateTotalScore(data: ScoringData): number {
    const baseScore = this.calculateBaseScore(data.lines, data.isTSpin, data.isMiniTSpin);
    
    // Apply multipliers
    let totalScore = baseScore;
    
    // Level multiplier
    totalScore *= data.level;
    
    // Combo multiplier (50% per combo)
    if (data.combo > 0) {
      totalScore *= (1 + (data.combo * 0.5));
    }
    
    // Back-to-back multiplier (50% bonus for Tetrises and TSpins)
    if (data.isBackToBack && (data.lines === 4 || data.isTSpin)) {
      totalScore *= 1.5;
    }
    
    // Perfect clear multiplier (10x bonus)
    if (data.isPerfectClear) {
      totalScore *= 10;
    }
    
    // Soft drop bonus (1 point per cell)
    // Hard drop bonus (2 points per cell)
    // These are handled separately in the game state service
    
    return Math.floor(totalScore);
  }

  static calculateGarbageLines(lines: number, isTSpin: boolean, _isBackToBack: boolean): number {
    if (isTSpin) {
      switch (lines) {
        case 1: return 2;
        case 2: return 4;
        case 3: return 6;
        default: return 0;
      }
    } else {
      switch (lines) {
        case 2: return 1;
        case 3: return 2;
        case 4: return 4;
        default: return 0;
      }
    }
  }

  static getGrade(score: number): string {
    // Simplified grading system
    if (score >= 1000000) return 'S9';
    if (score >= 800000) return 'S8';
    if (score >= 600000) return 'S7';
    if (score >= 500000) return 'S6';
    if (score >= 400000) return 'S5';
    if (score >= 300000) return 'S4';
    if (score >= 200000) return 'S3';
    if (score >= 150000) return 'S2';
    if (score >= 100000) return 'S1';
    if (score >= 80000) return 'A1';
    if (score >= 60000) return 'A2';
    if (score >= 40000) return 'A3';
    if (score >= 30000) return 'B1';
    if (score >= 20000) return 'B2';
    if (score >= 10000) return 'B3';
    if (score >= 5000) return 'C1';
    if (score >= 2000) return 'C2';
    return 'D';
  }
}