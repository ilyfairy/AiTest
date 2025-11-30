using BootstrapWpfApp.ViewModels;
using System.Windows;

namespace BootstrapWpfApp.Views;

public partial class MainWindow : Window
{
    public MainWindow(MainViewModel viewModel)
    {
        InitializeComponent();
        DataContext = viewModel;
    }
}
