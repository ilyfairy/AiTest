using System.Collections.Generic;
using System.Collections.ObjectModel;
using BlockGame.App.Services;

namespace BlockGame.App.ViewModels;

public sealed class BoardViewModel
{
    private readonly IDispatcherService _dispatcherService;

    public BoardViewModel(int rows, int columns, IDispatcherService dispatcherService)
    {
        Rows = rows;
        Columns = columns;
        _dispatcherService = dispatcherService;
        Cells = new ObservableCollection<CellViewModel>(CreateCells());
    }

    public int Rows { get; }

    public int Columns { get; }

    public ObservableCollection<CellViewModel> Cells { get; }

    public void Update(CellState[,] board)
    {
        if (board.GetLength(0) != Rows || board.GetLength(1) != Columns)
        {
            return;
        }

        _dispatcherService.Dispatch(() =>
        {
            for (var row = 0; row < Rows; row++)
            {
                for (var column = 0; column < Columns; column++)
                {
                    var index = row * Columns + column;
                    Cells[index].State = board[row, column];
                }
            }
        });
    }

    private IEnumerable<CellViewModel> CreateCells()
    {
        for (var row = 0; row < Rows; row++)
        {
            for (var column = 0; column < Columns; column++)
            {
                yield return new CellViewModel(row, column);
            }
        }
    }
}
