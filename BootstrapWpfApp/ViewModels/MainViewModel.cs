using System.Collections.ObjectModel;
using System.Threading.Tasks;
using BootstrapWpfApp.Core;
using BootstrapWpfApp.Services.Contracts;
using CommunityToolkit.Mvvm.Input;

namespace BootstrapWpfApp.ViewModels;

public class MainViewModel : ViewModelBase
{
    private readonly INetworkService _networkService;
    private readonly IAnimationService _animationService;

    public ObservableCollection<string> StatusMessages { get; } = new();

    public IAsyncRelayCommand RefreshCommand { get; }

    public string Title => "Bootstrap WPF Application";

    public MainViewModel(INetworkService networkService, IAnimationService animationService)
    {
        _networkService = networkService;
        _animationService = animationService;

        RefreshCommand = new AsyncRelayCommand(RefreshAsync);
    }

    private async Task RefreshAsync()
    {
        var status = await _networkService.GetStatusAsync();

        StatusMessages.Clear();
        StatusMessages.Add($"Endpoint: {status.Endpoint}");
        StatusMessages.Add($"Reachable: {status.IsReachable}");
        StatusMessages.Add($"Last Checked: {status.LastChecked:O}");
        StatusMessages.Add(_animationService.DescribeAnimation());
    }
}
