using System;

namespace BootstrapWpfApp.Models;

public class NetworkStatus
{
    public string Endpoint { get; set; } = string.Empty;

    public bool IsReachable { get; set; }

    public DateTimeOffset LastChecked { get; set; } = DateTimeOffset.Now;
}
