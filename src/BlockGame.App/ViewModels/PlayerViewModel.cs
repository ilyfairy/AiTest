using System;

namespace BlockGame.App.ViewModels;

public sealed class PlayerViewModel : ObservableObject
{
    private int _score;
    private int _linesCleared;
    private TimeSpan _elapsed;

    public int Score
    {
        get => _score;
        private set => SetProperty(ref _score, value);
    }

    public int LinesCleared
    {
        get => _linesCleared;
        private set => SetProperty(ref _linesCleared, value);
    }

    public TimeSpan Elapsed
    {
        get => _elapsed;
        private set
        {
            if (SetProperty(ref _elapsed, value))
            {
                OnPropertyChanged(nameof(ElapsedDisplay));
            }
        }
    }

    public string ElapsedDisplay => Elapsed.ToString("mm':'ss");

    public void Update(int score, int linesCleared, TimeSpan elapsed)
    {
        Score = score;
        LinesCleared = linesCleared;
        Elapsed = elapsed;
    }
}
