using BlockGame.App.Services;

namespace BlockGame.App.ViewModels;

public sealed class CellViewModel : ObservableObject
{
    private CellState _state;

    public CellViewModel(int row, int column)
    {
        Row = row;
        Column = column;
    }

    public int Row { get; }

    public int Column { get; }

    public CellState State
    {
        get => _state;
        set => SetProperty(ref _state, value);
    }
}
