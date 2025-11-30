using BootstrapWpfApp.Services.Configuration;
using BootstrapWpfApp.Services.Contracts;
using Microsoft.Extensions.Options;

namespace BootstrapWpfApp.Services;

public class AnimationService : IAnimationService
{
    private readonly AnimationOptions _options;

    public AnimationService(IOptions<AnimationOptions> options)
    {
        _options = options.Value;
    }

    public string DescribeAnimation()
    {
        return $"Animation: {_options.Easing} easing over {_options.PreferredDurationMilliseconds}ms";
    }
}
