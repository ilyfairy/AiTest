using System;
using System.Threading;
using System.Threading.Tasks;
using BootstrapWpfApp.Models;
using BootstrapWpfApp.Services.Configuration;
using BootstrapWpfApp.Services.Contracts;
using Microsoft.Extensions.Options;

namespace BootstrapWpfApp.Services;

public class NetworkService : INetworkService
{
    private readonly NetworkOptions _options;

    public NetworkService(IOptions<NetworkOptions> options)
    {
        _options = options.Value;
    }

    public Task<NetworkStatus> GetStatusAsync(CancellationToken cancellationToken = default)
    {
        var status = new NetworkStatus
        {
            Endpoint = _options.BaseUrl,
            IsReachable = true,
            LastChecked = DateTimeOffset.Now
        };

        return Task.FromResult(status);
    }
}
