using BlockGame.App.Services;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Windows.Data;
using System.Windows.Media;

namespace BlockGame.App.Converters;

public sealed class CellStateToBrushConverter : IValueConverter
{
    private static readonly IReadOnlyDictionary<CellState, SolidColorBrush> BrushMap;

    static CellStateToBrushConverter()
    {
        BrushMap = new Dictionary<CellState, SolidColorBrush>
        {
            { CellState.Empty, CreateBrush(Color.FromRgb(25, 27, 38)) },
            { CellState.Cyan, CreateBrush(Color.FromRgb(45, 196, 233)) },
            { CellState.Yellow, CreateBrush(Color.FromRgb(247, 224, 90)) },
            { CellState.Purple, CreateBrush(Color.FromRgb(156, 99, 226)) },
            { CellState.Green, CreateBrush(Color.FromRgb(119, 221, 119)) },
            { CellState.Red, CreateBrush(Color.FromRgb(240, 90, 90)) },
            { CellState.Blue, CreateBrush(Color.FromRgb(96, 151, 255)) },
            { CellState.Orange, CreateBrush(Color.FromRgb(255, 153, 85)) },
            { CellState.Shadow, CreateBrush(Color.FromRgb(80, 80, 80)) }
        };
    }

    public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
    {
        if (value is CellState cellState && BrushMap.TryGetValue(cellState, out var brush))
        {
            return brush;
        }

        return BrushMap[CellState.Empty];
    }

    public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture)
    {
        throw new NotSupportedException();
    }

    private static SolidColorBrush CreateBrush(Color color)
    {
        var brush = new SolidColorBrush(color);
        brush.Freeze();
        return brush;
    }
}
