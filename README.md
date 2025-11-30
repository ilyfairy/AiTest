# Tetris Core

A comprehensive, UI-agnostic implementation of Tetris core logic in TypeScript.

## Features

### Models
- **Cell**: Represents individual board cells with states (empty, filled, ghost, garbage)
- **Tetromino**: Seven standard Tetris pieces with rotation and positioning
- **GameBoard**: 10x40 board with line clearing, garbage handling, and hold functionality
- **GameState**: Complete game state including score, level, and game status
- **Difficulty**: Five difficulty presets with configurable gravity and speed settings

### Services
- **TetrominoFactory**: Creates tetrominos using 7-bag randomization
- **GameStateService**: Manages game logic, piece movement, scoring, and game flow
- **GameLoopService**: Handles game timing and event-driven updates

### Core Game Mechanics
- Standard Tetris rules with all seven tetrominoes
- Piece rotation with SRS wall kicks
- Collision detection and response
- Line clearing with scoring
- Next piece queue (5-piece preview)
- Hold functionality
- Ghost piece display
- Garbage line handling
- Combo and back-to-back scoring
- Speed multipliers (0.5x–2x)
- Pause/resume functionality
- Game over detection

### Difficulty Presets
- **Beginner**: Slow gravity, no garbage, 0.5x speed
- **Easy**: Moderate gravity, low garbage, 0.75x speed
- **Normal**: Standard gameplay, 1.0x speed
- **Hard**: Fast gravity, moderate garbage, 1.5x speed
- **Expert**: Very fast gravity, high garbage, 2.0x speed

### Scoring System
- Line clears: Single (100), Double (300), Triple (500), Tetris (800)
- T-Spin bonuses with mini detection
- Level multipliers
- Combo multipliers (50% per combo)
- Back-to-back bonuses (50% for Tetrises/T-Spins)
- Perfect clear bonuses (10x multiplier)
- Grade system (D to S9)

## Installation

```bash
npm install
```

## Building

```bash
npm run build
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## Usage

```typescript
import {
  GameStateService,
  TetrominoFactory,
  GameLoopService,
  DIFFICULTY_PRESETS
} from 'tetris-core';

// Create services
const tetrominoFactory = new TetrominoFactory();
const gameStateService = new GameStateService(tetrominoFactory);
const gameLoopService = new GameLoopService(gameStateService);

// Start a new game
gameStateService.createNewGame(DIFFICULTY_PRESETS.NORMAL);
gameStateService.startGame();

// Set up event listeners
gameLoopService.on('PIECE_LOCKED', (event) => {
  console.log('Piece locked!');
});

gameLoopService.on('LINE_CLEAR', (event) => {
  console.log(`Cleared ${event.data.lines} lines!`);
});

// Start the game loop
gameLoopService.start();

// Game controls
gameStateService.movePiece(-1, 0); // Move left
gameStateService.rotatePiece(true); // Rotate clockwise
gameStateService.hardDrop(); // Instant drop
gameStateService.holdCurrentPiece(); // Hold piece
```

## Architecture

The codebase follows a clean, modular architecture:

- **Models**: Pure data structures with no external dependencies
- **Services**: Business logic and game mechanics
- **Utils**: Shared utilities for scoring and collision detection
- **Tests**: Comprehensive unit tests for all core functionality

All logic is UI-agnostic, making it suitable for any frontend framework or environment.

## Testing

The implementation includes comprehensive unit tests covering:

- Tetromino creation and rotation
- Game board operations and line clearing
- Game state management and scoring
- Collision detection and wall kicks
- Game loop timing and events
- All difficulty settings and speed adjustments

Test coverage is maintained at 100% for core functionality.

## License

MIT