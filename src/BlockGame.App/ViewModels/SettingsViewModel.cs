using System;
using System.Collections.ObjectModel;
using System.Linq;
using BlockGame.App.Commands;
using BlockGame.App.Services;

namespace BlockGame.App.ViewModels;

public sealed class SettingsViewModel : ObservableObject
{
    private readonly IGameService _gameService;

    public SettingsViewModel(IGameService gameService)
    {
        _gameService = gameService;
        DifficultyOptions = new ObservableCollection<DifficultyOptionViewModel>(
            gameService.DifficultyOptions.Select(option => new DifficultyOptionViewModel(option)));

        ChangeSpeedCommand = new RelayCommand<DifficultyOptionViewModel>(option =>
        {
            if (option is null)
            {
                return;
            }

            _gameService.ChangeDifficulty(option.Difficulty);
            SetSelection(option.Difficulty);
        });

        ApplyDifficulty(gameService.Snapshot.Difficulty);
    }

    public ObservableCollection<DifficultyOptionViewModel> DifficultyOptions { get; }

    public RelayCommand<DifficultyOptionViewModel> ChangeSpeedCommand { get; }

    public void ApplyDifficulty(GameDifficulty difficulty)
    {
        SetSelection(difficulty);
    }

    private void SetSelection(GameDifficulty difficulty)
    {
        foreach (var option in DifficultyOptions)
        {
            option.IsSelected = option.Difficulty == difficulty;
        }
    }
}

public sealed class DifficultyOptionViewModel : ObservableObject
{
    private bool _isSelected;

    public DifficultyOptionViewModel(GameDifficultyOption option)
    {
        Difficulty = option.Difficulty;
        DisplayName = option.DisplayName;
        TickRate = option.TickRate;
    }

    public GameDifficulty Difficulty { get; }

    public string DisplayName { get; }

    public TimeSpan TickRate { get; }

    public bool IsSelected
    {
        get => _isSelected;
        set => SetProperty(ref _isSelected, value);
    }
}
