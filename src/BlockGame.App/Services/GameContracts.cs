using System;
using System.Collections.Generic;

namespace BlockGame.App.Services;

public enum CellState
{
    Empty = 0,
    Cyan,
    Yellow,
    Purple,
    Green,
    Red,
    Blue,
    Orange,
    Shadow
}

public enum GameDifficulty
{
    Relaxed,
    Standard,
    Challenger
}

public record GameDifficultyOption(GameDifficulty Difficulty, string DisplayName, TimeSpan TickRate);

public sealed class GameSnapshot
{
    public GameSnapshot(CellState[,] board, CellState[,] nextPiece, int score, int linesCleared, TimeSpan elapsed,
        GameDifficulty difficulty, bool isRunning, bool isPaused)
    {
        Board = board;
        NextPiece = nextPiece;
        Score = score;
        LinesCleared = linesCleared;
        Elapsed = elapsed;
        Difficulty = difficulty;
        IsRunning = isRunning;
        IsPaused = isPaused;
    }

    public CellState[,] Board { get; }
    public CellState[,] NextPiece { get; }
    public int Score { get; }
    public int LinesCleared { get; }
    public TimeSpan Elapsed { get; }
    public GameDifficulty Difficulty { get; }
    public bool IsRunning { get; }
    public bool IsPaused { get; }
}

public sealed class GameStateChangedEventArgs : EventArgs
{
    public GameStateChangedEventArgs(GameSnapshot snapshot)
    {
        Snapshot = snapshot;
    }

    public GameSnapshot Snapshot { get; }
}

public interface IGameService
{
    int Rows { get; }
    int Columns { get; }
    IReadOnlyList<GameDifficultyOption> DifficultyOptions { get; }
    GameSnapshot Snapshot { get; }

    event EventHandler<GameStateChangedEventArgs>? StateChanged;

    void Start(GameDifficulty? difficulty = null);
    void Pause();
    void Resume();
    void Restart();
    void ChangeDifficulty(GameDifficulty difficulty);
    void MoveLeft();
    void MoveRight();
    void Rotate();
    void SoftDrop();
    void HardDrop();
}
