using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Timers;

namespace BlockGame.App.Services;

public sealed class GameService : IGameService, IDisposable
{
    private const int RowsCount = 20;
    private const int ColumnsCount = 10;
    private const int PreviewSize = 4;

    private readonly IReadOnlyList<GameDifficultyOption> _difficultyOptions;
    private readonly Dictionary<GameDifficulty, GameDifficultyOption> _difficultyLookup;
    private readonly List<TetrominoShape> _shapes;
    private readonly Timer _timer;
    private readonly Stopwatch _stopwatch = new();
    private readonly Random _random = new();
    private readonly object _syncLock = new();

    private CellState[,] _board = new CellState[RowsCount, ColumnsCount];
    private TetrominoShape? _currentPiece;
    private TetrominoShape? _nextPiece;
    private int _rotationIndex;
    private int _currentX;
    private int _currentY;
    private bool _isRunning;
    private bool _isPaused;
    private GameDifficulty _currentDifficulty = GameDifficulty.Standard;
    private TimeSpan _elapsed = TimeSpan.Zero;
    private int _score;
    private int _linesCleared;

    public GameService()
    {
        _difficultyOptions = new[]
        {
            new GameDifficultyOption(GameDifficulty.Relaxed, "Relaxed", TimeSpan.FromMilliseconds(900)),
            new GameDifficultyOption(GameDifficulty.Standard, "Standard", TimeSpan.FromMilliseconds(550)),
            new GameDifficultyOption(GameDifficulty.Challenger, "Challenger", TimeSpan.FromMilliseconds(320)),
        };
        _difficultyLookup = _difficultyOptions.ToDictionary(option => option.Difficulty);
        _shapes = CreateShapes();
        _timer = new Timer
        {
            AutoReset = true,
            Enabled = false
        };
        _timer.Elapsed += OnTimerElapsed;
        _nextPiece = CreateRandomPiece();
        Snapshot = BuildSnapshot();
    }

    public int Rows => RowsCount;
    public int Columns => ColumnsCount;
    public IReadOnlyList<GameDifficultyOption> DifficultyOptions => _difficultyOptions;
    public GameSnapshot Snapshot { get; private set; }

    public event EventHandler<GameStateChangedEventArgs>? StateChanged;

    public void Start(GameDifficulty? difficulty = null)
    {
        GameSnapshot? snapshot = null;

        lock (_syncLock)
        {
            if (difficulty.HasValue)
            {
                ApplyDifficultyInternal(difficulty.Value);
            }

            _timer.Stop();
            ResetBoard();
            _score = 0;
            _linesCleared = 0;
            _elapsed = TimeSpan.Zero;
            _isRunning = true;
            _isPaused = false;
            _stopwatch.Restart();
            PreparePieces();
            ConfigureTimer();
            _timer.Start();
            snapshot = BuildSnapshot();
            Snapshot = snapshot;
        }

        Notify(snapshot);
    }

    public void Pause()
    {
        GameSnapshot? snapshot = null;

        lock (_syncLock)
        {
            if (!_isRunning || _isPaused)
            {
                return;
            }

            _isPaused = true;
            _elapsed = _stopwatch.Elapsed;
            _timer.Stop();
            _stopwatch.Stop();
            snapshot = BuildSnapshot();
            Snapshot = snapshot;
        }

        Notify(snapshot);
    }

    public void Resume()
    {
        GameSnapshot? snapshot = null;

        lock (_syncLock)
        {
            if (!_isRunning || !_isPaused)
            {
                return;
            }

            _isPaused = false;
            _stopwatch.Start();
            ConfigureTimer();
            _timer.Start();
            snapshot = BuildSnapshot();
            Snapshot = snapshot;
        }

        Notify(snapshot);
    }

    public void Restart()
    {
        Start(_currentDifficulty);
    }

    public void ChangeDifficulty(GameDifficulty difficulty)
    {
        GameSnapshot? snapshot = null;

        lock (_syncLock)
        {
            ApplyDifficultyInternal(difficulty);
            if (_isRunning && !_isPaused)
            {
                ConfigureTimer();
                _elapsed = _stopwatch.Elapsed;
            }

            snapshot = BuildSnapshot();
            Snapshot = snapshot;
        }

        Notify(snapshot);
    }

    public void MoveLeft() => MovePiece(-1, 0);

    public void MoveRight() => MovePiece(1, 0);

    public void Rotate()
    {
        GameSnapshot? snapshot = null;

        lock (_syncLock)
        {
            if (!CanInteract())
            {
                return;
            }

            var piece = _currentPiece;
            if (piece is null)
            {
                return;
            }

            var nextRotation = (_rotationIndex + 1) % piece.RotationCount;
            if (CanPlace(piece, nextRotation, _currentX, _currentY))
            {
                _rotationIndex = nextRotation;
                Snapshot = snapshot = BuildSnapshot();
            }
        }

        Notify(snapshot);
    }

    public void SoftDrop()
    {
        GameSnapshot? snapshot = null;

        lock (_syncLock)
        {
            if (!CanInteract())
            {
                return;
            }

            if (!TryMoveInternal(0, 1))
            {
                LockPiece();
                ClearLines();
                SpawnPiece();
            }

            _elapsed = _stopwatch.Elapsed;
            snapshot = BuildSnapshot();
            Snapshot = snapshot;
        }

        Notify(snapshot);
    }

    public void HardDrop()
    {
        GameSnapshot? snapshot = null;

        lock (_syncLock)
        {
            if (!CanInteract())
            {
                return;
            }

            var moved = false;
            while (TryMoveInternal(0, 1))
            {
                moved = true;
                _score += 2;
            }

            if (moved)
            {
                LockPiece();
                ClearLines();
                SpawnPiece();
            }

            _elapsed = _stopwatch.Elapsed;
            snapshot = BuildSnapshot();
            Snapshot = snapshot;
        }

        Notify(snapshot);
    }

    public void Dispose()
    {
        _timer.Elapsed -= OnTimerElapsed;
        _timer.Dispose();
    }

    private void MovePiece(int dx, int dy)
    {
        GameSnapshot? snapshot = null;

        lock (_syncLock)
        {
            if (!CanInteract())
            {
                return;
            }

            if (TryMoveInternal(dx, dy))
            {
                _elapsed = _stopwatch.Elapsed;
                snapshot = BuildSnapshot();
                Snapshot = snapshot;
            }
        }

        Notify(snapshot);
    }

    private void OnTimerElapsed(object? sender, ElapsedEventArgs e)
    {
        GameSnapshot? snapshot = null;

        lock (_syncLock)
        {
            if (!_isRunning || _isPaused)
            {
                return;
            }

            _elapsed = _stopwatch.Elapsed;

            if (!TryMoveInternal(0, 1))
            {
                LockPiece();
                ClearLines();
                SpawnPiece();
            }

            snapshot = BuildSnapshot();
            Snapshot = snapshot;
        }

        Notify(snapshot);
    }

    private void Notify(GameSnapshot? snapshot)
    {
        if (snapshot is null)
        {
            return;
        }

        StateChanged?.Invoke(this, new GameStateChangedEventArgs(snapshot));
    }

    private bool TryMoveInternal(int dx, int dy)
    {
        var piece = _currentPiece;
        if (piece is null)
        {
            return false;
        }

        var newX = _currentX + dx;
        var newY = _currentY + dy;
        if (!CanPlace(piece, _rotationIndex, newX, newY))
        {
            return false;
        }

        _currentX = newX;
        _currentY = newY;
        return true;
    }

    private void LockPiece()
    {
        var piece = _currentPiece;
        if (piece is null)
        {
            return;
        }

        foreach (var offset in piece.GetOffsets(_rotationIndex))
        {
            var boardX = _currentX + offset.X;
            var boardY = _currentY + offset.Y;
            if (boardX >= 0 && boardX < ColumnsCount && boardY >= 0 && boardY < RowsCount)
            {
                _board[boardY, boardX] = piece.Cell;
            }
        }
    }

    private void ClearLines()
    {
        var cleared = 0;

        for (var row = RowsCount - 1; row >= 0; row--)
        {
            if (IsRowComplete(row))
            {
                RemoveRow(row);
                cleared++;
                row++; // re-check row after collapsing
            }
        }

        if (cleared > 0)
        {
            _linesCleared += cleared;
            _score += cleared * 100;
            if (cleared > 1)
            {
                _score += (cleared - 1) * 50;
            }
        }
    }

    private bool IsRowComplete(int row)
    {
        for (var col = 0; col < ColumnsCount; col++)
        {
            if (_board[row, col] == CellState.Empty)
            {
                return false;
            }
        }

        return true;
    }

    private void RemoveRow(int row)
    {
        for (var r = row; r > 0; r--)
        {
            for (var col = 0; col < ColumnsCount; col++)
            {
                _board[r, col] = _board[r - 1, col];
            }
        }

        for (var col = 0; col < ColumnsCount; col++)
        {
            _board[0, col] = CellState.Empty;
        }
    }

    private void PreparePieces()
    {
        _currentPiece = _nextPiece ?? CreateRandomPiece();
        _nextPiece = CreateRandomPiece();
        _rotationIndex = 0;
        _currentX = ColumnsCount / 2 - 2;
        _currentY = -1;
        if (!CanPlace(_currentPiece!, _rotationIndex, _currentX, _currentY))
        {
            GameOver();
        }
    }

    private void SpawnPiece()
    {
        _currentPiece = _nextPiece ?? CreateRandomPiece();
        _nextPiece = CreateRandomPiece();
        _rotationIndex = 0;
        _currentX = ColumnsCount / 2 - 2;
        _currentY = -1;

        if (!CanPlace(_currentPiece!, _rotationIndex, _currentX, _currentY))
        {
            GameOver();
        }
    }

    private TetrominoShape CreateRandomPiece() => _shapes[_random.Next(_shapes.Count)];

    private bool CanPlace(TetrominoShape piece, int rotation, int x, int y)
    {
        foreach (var offset in piece.GetOffsets(rotation))
        {
            var targetX = x + offset.X;
            var targetY = y + offset.Y;
            if (targetX < 0 || targetX >= ColumnsCount)
            {
                return false;
            }

            if (targetY >= RowsCount)
            {
                return false;
            }

            if (targetY >= 0 && _board[targetY, targetX] != CellState.Empty)
            {
                return false;
            }
        }

        return true;
    }

    private void ResetBoard()
    {
        for (var row = 0; row < RowsCount; row++)
        {
            for (var col = 0; col < ColumnsCount; col++)
            {
                _board[row, col] = CellState.Empty;
            }
        }
    }

    private void ConfigureTimer()
    {
        if (_difficultyLookup.TryGetValue(_currentDifficulty, out var option))
        {
            _timer.Interval = option.TickRate.TotalMilliseconds;
        }
    }

    private void ApplyDifficultyInternal(GameDifficulty difficulty)
    {
        _currentDifficulty = difficulty;
    }

    private void GameOver()
    {
        _isRunning = false;
        _isPaused = false;
        _timer.Stop();
        _stopwatch.Stop();
        _currentPiece = null;
    }

    private bool CanInteract() => _isRunning && !_isPaused && _currentPiece is not null;

    private GameSnapshot BuildSnapshot()
    {
        var boardCopy = ComposeBoard();
        var preview = ComposePreview();
        return new GameSnapshot(boardCopy, preview, _score, _linesCleared, _elapsed, _currentDifficulty, _isRunning, _isPaused);
    }

    private CellState[,] ComposeBoard()
    {
        var snapshot = (CellState[,])_board.Clone();
        var piece = _currentPiece;
        if (piece is not null)
        {
            foreach (var offset in piece.GetOffsets(_rotationIndex))
            {
                var x = _currentX + offset.X;
                var y = _currentY + offset.Y;
                if (x >= 0 && x < ColumnsCount && y >= 0 && y < RowsCount)
                {
                    snapshot[y, x] = piece.Cell;
                }
            }
        }

        return snapshot;
    }

    private CellState[,] ComposePreview()
    {
        var preview = new CellState[PreviewSize, PreviewSize];
        var piece = _nextPiece;
        if (piece is null)
        {
            return preview;
        }

        foreach (var offset in piece.GetOffsets(0))
        {
            var x = offset.X;
            var y = offset.Y;
            if (x >= 0 && x < PreviewSize && y >= 0 && y < PreviewSize)
            {
                preview[y, x] = piece.Cell;
            }
        }

        return preview;
    }

    private List<TetrominoShape> CreateShapes() => new()
    {
        new TetrominoShape(CellState.Cyan, new[]
        {
            new[] { new BlockOffset(0, 1), new BlockOffset(1, 1), new BlockOffset(2, 1), new BlockOffset(3, 1) },
            new[] { new BlockOffset(2, 0), new BlockOffset(2, 1), new BlockOffset(2, 2), new BlockOffset(2, 3) },
            new[] { new BlockOffset(0, 2), new BlockOffset(1, 2), new BlockOffset(2, 2), new BlockOffset(3, 2) },
            new[] { new BlockOffset(1, 0), new BlockOffset(1, 1), new BlockOffset(1, 2), new BlockOffset(1, 3) }
        }),
        new TetrominoShape(CellState.Yellow, new[]
        {
            new[] { new BlockOffset(1, 0), new BlockOffset(2, 0), new BlockOffset(1, 1), new BlockOffset(2, 1) }
        }),
        new TetrominoShape(CellState.Purple, new[]
        {
            new[] { new BlockOffset(1, 0), new BlockOffset(0, 1), new BlockOffset(1, 1), new BlockOffset(2, 1) },
            new[] { new BlockOffset(1, 0), new BlockOffset(1, 1), new BlockOffset(1, 2), new BlockOffset(2, 1) },
            new[] { new BlockOffset(0, 1), new BlockOffset(1, 1), new BlockOffset(2, 1), new BlockOffset(1, 2) },
            new[] { new BlockOffset(0, 1), new BlockOffset(1, 0), new BlockOffset(1, 1), new BlockOffset(1, 2) }
        }),
        new TetrominoShape(CellState.Green, new[]
        {
            new[] { new BlockOffset(1, 0), new BlockOffset(2, 0), new BlockOffset(0, 1), new BlockOffset(1, 1) },
            new[] { new BlockOffset(1, 0), new BlockOffset(1, 1), new BlockOffset(2, 1), new BlockOffset(2, 2) }
        }),
        new TetrominoShape(CellState.Red, new[]
        {
            new[] { new BlockOffset(0, 0), new BlockOffset(1, 0), new BlockOffset(1, 1), new BlockOffset(2, 1) },
            new[] { new BlockOffset(2, 0), new BlockOffset(2, 1), new BlockOffset(1, 1), new BlockOffset(1, 2) }
        }),
        new TetrominoShape(CellState.Blue, new[]
        {
            new[] { new BlockOffset(0, 0), new BlockOffset(0, 1), new BlockOffset(1, 1), new BlockOffset(2, 1) },
            new[] { new BlockOffset(1, 0), new BlockOffset(2, 0), new BlockOffset(1, 1), new BlockOffset(1, 2) },
            new[] { new BlockOffset(0, 1), new BlockOffset(1, 1), new BlockOffset(2, 1), new BlockOffset(2, 2) },
            new[] { new BlockOffset(1, 0), new BlockOffset(1, 1), new BlockOffset(1, 2), new BlockOffset(0, 2) }
        }),
        new TetrominoShape(CellState.Orange, new[]
        {
            new[] { new BlockOffset(2, 0), new BlockOffset(0, 1), new BlockOffset(1, 1), new BlockOffset(2, 1) },
            new[] { new BlockOffset(1, 0), new BlockOffset(1, 1), new BlockOffset(1, 2), new BlockOffset(2, 2) },
            new[] { new BlockOffset(0, 1), new BlockOffset(1, 1), new BlockOffset(2, 1), new BlockOffset(0, 2) },
            new[] { new BlockOffset(0, 0), new BlockOffset(1, 0), new BlockOffset(1, 1), new BlockOffset(1, 2) }
        })
    };
}

file readonly record struct BlockOffset(int X, int Y);

file sealed class TetrominoShape
{
    private readonly BlockOffset[][] _rotations;

    public TetrominoShape(CellState cell, BlockOffset[][] rotations)
    {
        Cell = cell;
        _rotations = rotations;
    }

    public CellState Cell { get; }

    public int RotationCount => _rotations.Length;

    public IEnumerable<BlockOffset> GetOffsets(int rotation)
    {
        if (_rotations.Length == 0)
        {
            return Array.Empty<BlockOffset>();
        }

        var index = rotation % _rotations.Length;
        return _rotations[index];
    }
}
