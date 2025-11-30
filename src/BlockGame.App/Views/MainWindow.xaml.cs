using BlockGame.App.ViewModels;
using System;
using System.Windows;
using System.Windows.Input;

namespace BlockGame.App.Views;

public partial class MainWindow : Window
{
    private readonly GameViewModel _viewModel;

    public MainWindow(GameViewModel viewModel)
    {
        InitializeComponent();
        _viewModel = viewModel;
        DataContext = _viewModel;
        PreviewKeyDown += OnPreviewKeyDown;
    }

    protected override void OnClosed(EventArgs e)
    {
        base.OnClosed(e);
        PreviewKeyDown -= OnPreviewKeyDown;
        _viewModel.Dispose();
    }

    private void OnPreviewKeyDown(object sender, KeyEventArgs e)
    {
        if (_viewModel.HandleKey(e.Key))
        {
            e.Handled = true;
        }
    }
}
