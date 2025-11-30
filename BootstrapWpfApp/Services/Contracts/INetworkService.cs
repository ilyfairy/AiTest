using System.Threading;
using System.Threading.Tasks;
using BootstrapWpfApp.Models;

namespace BootstrapWpfApp.Services.Contracts;

public interface INetworkService
{
    Task<NetworkStatus> GetStatusAsync(CancellationToken cancellationToken = default);
}
