namespace BootstrapWpfApp.Services.Configuration;

public class NetworkOptions
{
    public string BaseUrl { get; init; } = string.Empty;

    public int TimeoutSeconds { get; init; } = 30;
}
