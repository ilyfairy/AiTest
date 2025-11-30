using BlockGame.App.Commands;
using BlockGame.App.Services;
using System;
using System.Windows.Input;

namespace BlockGame.App.ViewModels;

public sealed class GameViewModel : ObservableObject, IDisposable
{
    private readonly IGameService _gameService;
    private readonly IDispatcherService _dispatcherService;
    private bool _isRunning;
    private bool _isPaused;

    public GameViewModel(IGameService gameService, IDispatcherService dispatcherService)
    {
        _gameService = gameService;
        _dispatcherService = dispatcherService;
        Board = new BoardViewModel(gameService.Rows, gameService.Columns, dispatcherService);
        NextPiece = new BoardViewModel(4, 4, dispatcherService);
        Player = new PlayerViewModel();
        Settings = new SettingsViewModel(gameService);

        StartCommand = new RelayCommand(StartGame, () => !IsRunning);
        PauseCommand = new RelayCommand(PauseGame, () => IsRunning && !IsPaused);
        ResumeCommand = new RelayCommand(ResumeGame, () => IsRunning && IsPaused);
        RestartCommand = new RelayCommand(RestartGame);

        _gameService.StateChanged += OnGameStateChanged;
        ApplySnapshot(gameService.Snapshot);
    }

    public BoardViewModel Board { get; }

    public BoardViewModel NextPiece { get; }

    public PlayerViewModel Player { get; }

    public SettingsViewModel Settings { get; }

    public RelayCommand StartCommand { get; }

    public RelayCommand PauseCommand { get; }

    public RelayCommand ResumeCommand { get; }

    public RelayCommand RestartCommand { get; }

    public bool IsRunning
    {
        get => _isRunning;
        private set
        {
            if (SetProperty(ref _isRunning, value))
            {
                RefreshCommandStates();
                OnPropertyChanged(nameof(IsIdle));
            }
        }
    }

    public bool IsPaused
    {
        get => _isPaused;
        private set
        {
            if (SetProperty(ref _isPaused, value))
            {
                RefreshCommandStates();
            }
        }
    }

    public bool IsIdle => !IsRunning;

    public bool HandleKey(Key key)
    {
        if (!IsRunning || IsPaused)
        {
            return false;
        }

        switch (key)
        {
            case Key.Left:
                _gameService.MoveLeft();
                return true;
            case Key.Right:
                _gameService.MoveRight();
                return true;
            case Key.Up:
                _gameService.Rotate();
                return true;
            case Key.Down:
                _gameService.SoftDrop();
                return true;
            case Key.Space:
                _gameService.HardDrop();
                return true;
            default:
                return false;
        }
    }

    public void Dispose()
    {
        _gameService.StateChanged -= OnGameStateChanged;
    }

    private void StartGame()
    {
        _gameService.Start();
    }

    private void PauseGame()
    {
        _gameService.Pause();
    }

    private void ResumeGame()
    {
        _gameService.Resume();
    }

    private void RestartGame()
    {
        _gameService.Restart();
    }

    private void OnGameStateChanged(object? sender, GameStateChangedEventArgs e)
    {
        ApplySnapshot(e.Snapshot);
    }

    private void ApplySnapshot(GameSnapshot snapshot)
    {
        _dispatcherService.Dispatch(() =>
        {
            Board.Update(snapshot.Board);
            NextPiece.Update(snapshot.NextPiece);
            Player.Update(snapshot.Score, snapshot.LinesCleared, snapshot.Elapsed);
            Settings.ApplyDifficulty(snapshot.Difficulty);
            IsRunning = snapshot.IsRunning;
            IsPaused = snapshot.IsPaused;
        });
    }

    private void RefreshCommandStates()
    {
        StartCommand.RaiseCanExecuteChanged();
        PauseCommand.RaiseCanExecuteChanged();
        ResumeCommand.RaiseCanExecuteChanged();
        RestartCommand.RaiseCanExecuteChanged();
    }
}
