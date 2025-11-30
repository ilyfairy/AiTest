import {
  GameStateService,
  TetrominoFactory,
  GameLoopService,
  DIFFICULTY_PRESETS,
  GameStatus
} from '../src';

// Basic example of how to use the Tetris core

function runBasicGameDemo() {
  console.log('=== Tetris Core Demo ===\n');

  // Create services
  const tetrominoFactory = new TetrominoFactory();
  const gameStateService = new GameStateService(tetrominoFactory);
  const gameLoopService = new GameLoopService(gameStateService);

  // Set up event listeners
  gameLoopService.on('PIECE_DROP', (event) => {
    console.log('Piece dropped (soft drop)');
  });

  gameLoopService.on('PIECE_LOCKED', (event) => {
    console.log('Piece locked');
  });

  gameLoopService.on('GAME_OVER', (event) => {
    console.log('Game Over!');
    const state = gameStateService.getState();
    console.log(`Final Score: ${state.score.score}`);
    console.log(`Lines Cleared: ${state.score.lines}`);
    console.log(`Level: ${state.score.level}`);
    gameLoopService.stop();
  });

  // Create and start new game
  console.log('Starting new game on Normal difficulty...');
  gameStateService.createNewGame(DIFFICULTY_PRESETS.NORMAL);
  gameStateService.startGame();

  // Display initial state
  let state = gameStateService.getState();
  console.log(`Current piece: ${state.board.currentPiece?.type}`);
  console.log(`Next pieces: ${state.nextPieces.slice(0, 3).join(', ')}`);

  // Simulate some game actions
  console.log('\n=== Simulating Game Actions ===');

  // Move piece left
  console.log('Moving piece left...');
  gameStateService.movePiece(-1, 0);

  // Rotate piece
  console.log('Rotating piece clockwise...');
  gameStateService.rotatePiece(true);

  // Hold current piece
  console.log('Holding current piece...');
  gameStateService.holdCurrentPiece();
  console.log(`Held piece: ${gameStateService.getHeldPiece()}`);

  // Hard drop
  console.log('Hard dropping piece...');
  const dropDistance = gameStateService.hardDrop();
  console.log(`Dropped ${dropDistance} lines`);

  // Start game loop for automatic gravity
  console.log('\nStarting game loop (will run for 3 seconds)...');
  gameLoopService.start();

  // Let it run for 3 seconds
  setTimeout(() => {
    console.log('\n=== Game State After 3 Seconds ===');
    state = gameStateService.getState();
    console.log(`Score: ${state.score.score}`);
    console.log(`Lines: ${state.score.lines}`);
    console.log(`Level: ${state.score.level}`);
    console.log(`Combo: ${state.score.combo}`);
    console.log(`Status: ${state.status}`);
    console.log(`Current piece: ${state.board.currentPiece?.type}`);

    // Pause the game
    console.log('\nPausing game...');
    gameLoopService.pause();
    gameStateService.pauseGame();

    setTimeout(() => {
      // Resume the game
      console.log('Resuming game...');
      gameLoopService.resume();
      gameStateService.resumeGame();

      // Let it run a bit more
      setTimeout(() => {
        console.log('\nStopping game loop...');
        gameLoopService.stop();
        console.log('Demo completed!');
      }, 2000);
    }, 1000);
  }, 3000);
}

// Run the demo if this file is executed directly
if (require.main === module) {
  runBasicGameDemo();
}

export { runBasicGameDemo };