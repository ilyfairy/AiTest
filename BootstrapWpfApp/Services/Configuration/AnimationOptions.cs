namespace BootstrapWpfApp.Services.Configuration;

public class AnimationOptions
{
    public int PreferredDurationMilliseconds { get; init; } = 250;

    public string Easing { get; init; } = "Cubic";
}
