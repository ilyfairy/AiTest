# Quick Start Guide - Game Animations System

## 5-Minute Setup

### Prerequisites
- .NET 6.0 SDK
- Visual Studio 2022 or VS Code with C# extension
- Windows (for WPF)

### Clone and Build
```bash
# Clone repository
git clone <repo-url>
cd GameAnimations

# Build solution
dotnet build GameAnimations.sln

# Run tests
dotnet test GameAnimations.Tests
```

### Run the Demo Application
```bash
# Navigate to main project
cd GameAnimations

# Run the WPF application
dotnet run
```

## Basic Usage

### 1. Setup Services

```csharp
// In your Application or ViewModel initialization code
var animationService = new AnimationService();
var messageBus = new AnimationMessageBus();
var viewModel = new GameViewModel(animationService, messageBus);
var controller = new AnimationController(animationService);

controller.AttachToViewModel(viewModel);
```

### 2. Subscribe to Events

```csharp
// In your View's code-behind
viewModel.BlockFallingRequested += (s, e) => {
    // Create a rectangle for the falling block
    var block = new Rectangle { 
        Width = 40, 
        Height = 40, 
        Fill = new SolidColorBrush(Colors.Cyan) 
    };
    
    Canvas.SetLeft(block, 100);
    Canvas.SetTop(block, e.FromY);
    GameCanvas.Children.Add(block);
    
    // Play the animation
    controller.PlayBlockFallingAnimation(
        e.BlockId, e.FromY, e.ToY, e.Duration, block);
};

viewModel.LineClearRequested += (s, e) => {
    // Handle line clear animation
    var line = GetLineElement(e.LineIndices[0]);
    controller.PlayLineClearAnimation(e.LineIndices, e.Duration, line);
};

viewModel.GameStateTransitionRequested += (s, e) => {
    if (e.StateName == "Start") {
        controller.PlayStartTransitionAnimation(GameCanvas, e.Duration);
    } else if (e.StateName == "End") {
        controller.PlayEndTransitionAnimation(GameCanvas, e.Duration);
    }
};

viewModel.UIStateTransitionRequested += (s, e) => {
    var fromOpacity = e.FromState == "Active" ? 1.0 : 0.5;
    var toOpacity = e.ToState == "Active" ? 1.0 : 0.5;
    controller.PlayOpacityFadeAnimation(fromOpacity, toOpacity, GameCanvas, e.Duration);
};
```

### 3. Trigger Animations from ViewModel

```csharp
// Start game
viewModel.StartGame();  // Triggers start transition animation

// Drop a block
viewModel.AnimateBlockFalling(blockId: 1, fromY: 0, toY: 300, duration: 300);

// Clear lines
viewModel.AnimateLineClear(lineIndices: new[] { 0, 1, 2 }, duration: 400);

// Pause game
viewModel.PauseGame();  // Triggers UI fade animation

// Resume game
viewModel.ResumeGame();  // Triggers UI fade animation

// End game
viewModel.EndGame();  // Triggers end transition animation
```

## Animation Parameters

### Block Falling
```csharp
viewModel.AnimateBlockFalling(
    blockId: 1,           // Unique block identifier
    fromY: 0.0,           // Starting Y position
    toY: 300.0,           // Ending Y position
    duration: 300         // Duration in milliseconds (default: 300)
);
```

### Line Clear
```csharp
viewModel.AnimateLineClear(
    lineIndices: new[] { 0, 1, 2 },  // Lines to clear
    duration: 400                     // Duration in milliseconds (default: 400)
);
```

## Common Patterns

### Pattern 1: Block Drop Sequence
```csharp
var blockId = 1;
var element = CreateBlockElement();
GameCanvas.Children.Add(element);

// Drop block
viewModel.AnimateBlockFalling(blockId, 0, 300, 300);

// After drop completes, check for line clears
// In AnimationController completion callback
controller.PlayBlockFallingAnimation(blockId, 0, 300, 300, element, () => {
    // Block landed
    CheckForLineClears();
});
```

### Pattern 2: Line Clear with Feedback
```csharp
var clearLines = new[] { 5, 6, 7 };
viewModel.AnimateLineClear(clearLines, 400);

// Subscribe to completion
viewModel.LineClearRequested += async (s, e) => {
    var line = GetLineElement(e.LineIndices[0]);
    controller.PlayLineClearAnimation(e.LineIndices, e.Duration, line);
    
    // Wait for animation to complete
    await Task.Delay(e.Duration);
    
    // Remove lines and drop blocks above
    RemoveLines(e.LineIndices);
    DropBlocksAbove(e.LineIndices);
};
```

### Pattern 3: Pause/Resume Toggle
```csharp
private bool _isPaused = false;

private void OnPauseButtonClick()
{
    if (_isPaused) {
        viewModel.ResumeGame();
    } else {
        viewModel.PauseGame();
    }
    _isPaused = !_isPaused;
}
```

## Key Classes Reference

| Class | Purpose | Key Methods |
|-------|---------|-------------|
| **AnimationService** | Creates animations | CreateBlockFallingAnimation(), CreateLineClearAnimation(), PlayAnimation() |
| **GameViewModel** | Game state + events | StartGame(), EndGame(), AnimateBlockFalling(), AnimateLineClear() |
| **AnimationController** | Bridges views and service | AttachToViewModel(), PlayBlockFallingAnimation(), PlayLineClearAnimation() |
| **AnimationMessageBus** | Pub/sub messaging | Publish(), Subscribe(), Unsubscribe() |

## Debugging Tips

### Check Animation Events
```csharp
viewModel.BlockFallingRequested += (s, e) => {
    Debug.WriteLine($"Block falling: ID={e.BlockId}, FromY={e.FromY}, ToY={e.ToY}");
};

viewModel.LineClearRequested += (s, e) => {
    Debug.WriteLine($"Lines cleared: {string.Join(",", e.LineIndices)}");
};
```

### Monitor Message Bus
```csharp
_messageBus.Subscribe<BlockFallingMessage>(msg => {
    Debug.WriteLine($"BlockFallingMessage published: {msg.BlockId}");
});
```

### Verify Animation Completion
```csharp
var storyboard = _animationService.CreateBlockFallingAnimation(0, 100, 300);
storyboard.Completed += (s, e) => {
    Debug.WriteLine("Animation completed");
};
```

## Unit Testing Example

```csharp
[Fact]
public void AnimateBlockFalling_RaisesEvent()
{
    // Arrange
    var service = new AnimationService();
    var bus = new AnimationMessageBus();
    var vm = new GameViewModel(service, bus);
    var eventRaised = false;

    // Act
    vm.BlockFallingRequested += (s, e) => eventRaised = true;
    vm.AnimateBlockFalling(1, 0, 100, 300);

    // Assert
    Assert.True(eventRaised);
}
```

## Performance Optimization

### Reuse Storyboards
```csharp
private readonly Dictionary<string, Storyboard> _storyboardCache = new();

public Storyboard GetBlockFallingStoryboard(double fromY, double toY, int duration)
{
    var key = $"fall_{fromY}_{toY}_{duration}";
    if (!_storyboardCache.TryGetValue(key, out var sb)) {
        sb = _animationService.CreateBlockFallingAnimation(fromY, toY, duration);
        _storyboardCache[key] = sb;
    }
    return sb;
}
```

### Limit Concurrent Animations
```csharp
private const int MaxConcurrentAnimations = 10;
private int _activeAnimationCount = 0;

public void PlayAnimation(Storyboard sb, UIElement element)
{
    if (_activeAnimationCount >= MaxConcurrentAnimations) {
        return;  // Skip animation if too many active
    }
    
    _activeAnimationCount++;
    _animationService.PlayAnimation(sb, element, () => {
        _activeAnimationCount--;
    });
}
```

## Troubleshooting

### Animation Not Playing
- Check that element has a RenderTransform set
- Verify Storyboard.Target is set correctly
- Ensure element is part of the visual tree

### Event Not Raised
- Verify ViewModel is subscribed to
- Check that event handler is not disposed
- Enable Debug output to trace event flow

### Performance Issues
- Reduce animation duration
- Limit number of concurrent animations
- Use element pooling/recycling
- Profile with Visual Studio Profiler

## Next Steps

1. Read [README.md](README.md) for complete feature overview
2. Review [ARCHITECTURE.md](ARCHITECTURE.md) for design details
3. Check [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines
4. Run the sample demo application to see animations in action

## Support Resources

- **Unit Tests**: See `GameAnimations.Tests/` for implementation examples
- **Sample App**: Check `GameAnimations/Views/GameWindow.xaml.cs` for usage patterns
- **API Documentation**: Inline XML comments in all public classes
