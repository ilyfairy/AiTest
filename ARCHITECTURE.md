# Game Animations System - Architecture Overview

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Game UI (XAML Views)                      │
│          ┌────────────────────────────────────────┐          │
│          │   GameWindow.xaml                      │          │
│          │   (Canvas, Buttons, Status Text)       │          │
│          └────────────────────────────────────────┘          │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│              AnimationController (Code-Behind)              │
│   - Subscribes to ViewModel events                          │
│   - Triggers animations on target elements                  │
│   - Manages animation lifecycle                             │
└──────────────────────────┬──────────────────────────────────┘
                           │
                 ┌─────────┴─────────┐
                 ▼                   ▼
┌──────────────────────────┐ ┌──────────────────────────┐
│   GameViewModel          │ │ AnimationMessageBus      │
│  (MVVM ViewModel)        │ │  (Pub/Sub Messaging)     │
│                          │ │                          │
│ Events:                  │ │ Messages:                │
│ - BlockFalling           │ │ - BlockFallingMessage    │
│ - LineClear              │ │ - LineClearMessage       │
│ - GameState              │ │ - GameStartMessage       │
│ - UIState                │ │ - GameEndMessage         │
│                          │ │ - PauseStateMessage      │
│ State:                   │ │ - OpacityFadeMessage     │
│ - CurrentState           │ │                          │
│ - IsPaused               │ │ Thread-Safe: Yes         │
└──────────────────────────┘ └──────────────────────────┘
         │                              │
         │ Triggers                     │ Publishes
         │ Raises Events                │ Subscribes
         │                              │
         └──────────┬────────────────────┘
                    ▼
┌─────────────────────────────────────────────────────────────┐
│         AnimationService (Core Animation Engine)            │
│                                                             │
│  - CreateBlockFallingAnimation()                           │
│  - CreateLineClearAnimation()                              │
│  - CreateStartTransitionAnimation()                        │
│  - CreateEndTransitionAnimation()                          │
│  - CreateOpacityFadeAnimation()                            │
│  - PlayAnimation(), StopAnimation()                        │
│  - PauseAnimation(), ResumeAnimation()                     │
└────────────┬──────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────┐
│           WPF Storyboard Animation Engine                   │
│                                                             │
│  - DoubleAnimation with EasingFunctions                    │
│  - Storyboard.Begin(), Pause(), Resume(), Stop()          │
│  - Completion callbacks                                    │
└─────────────────────────────────────────────────────────────┘
```

## Component Interactions

### 1. User Interaction Flow

```
User Click (e.g., "Drop Block")
    ↓
GameWindow Click Handler
    ↓
ViewModel.AnimateBlockFalling(blockId, fromY, toY)
    ↓
┌─ ViewModelBase raises BlockFallingRequested event
└─ ViewModel publishes BlockFallingMessage to bus
    ↓
AnimationController receives event
    ↓
AnimationController.PlayBlockFallingAnimation()
    ↓
Create target Rectangle in Canvas
    ↓
AnimationService.CreateBlockFallingAnimation()
    ↓
AnimationService.PlayAnimation(storyboard, element)
    ↓
Storyboard animates element.Canvas.Top property
    ↓
Animation completes → Callback executed
```

### 2. State Change Flow

```
viewModel.PauseGame()
    ↓
IsPaused property changed (SetProperty())
    ↓
OnPausedChanged() triggered
    ↓
┌─ UIStateTransitionRequested event raised
└─ PauseStateMessage published to bus
    ↓
AnimationController receives event
    ↓
PlayOpacityFadeAnimation(1.0, 0.5)
    ↓
Canvas opacity animates from 1.0 to 0.5
    ↓
Visual feedback: UI dims to indicate paused state
```

## Animation Creation Patterns

### Pattern 1: Easing Function Selection

Different animation types use different easing functions for natural motion:

```
Block Falling: PowerEase (In, Power=2)
- Accelerates downward motion
- Physics-based, natural gravity feeling

Game Start: ElasticEase (Out) + QuadraticEase (Out)
- Elastic bounce on entry
- Playful, engaging feeling

Line Clear: CubicEase (In)
- Smooth deceleration
- Clean, polished effect

End Game: CubicEase (In), QuadraticEase (In)
- Smooth, calm fade
- Natural conclusion feeling
```

### Pattern 2: Multiple Animation Targets

A single storyboard can animate multiple properties:

```csharp
storyboard.Children.Add(opacityAnimation);    // Target: Opacity
storyboard.Children.Add(scaleXAnimation);     // Target: RenderTransform.ScaleX
storyboard.Children.Add(scaleYAnimation);     // Target: RenderTransform.ScaleY
```

### Pattern 3: Completion Handling

Animations can trigger actions on completion for sequencing:

```csharp
PlayAnimation(storyboard, element, () => {
    // Animation complete - trigger next action
    RemoveElement(element);
    TriggerNextAnimation();
});
```

## Event-Driven Architecture

### Event vs. Message Pattern

**Events (Direct):**
- Synchronous notification
- Tight coupling between publisher and subscriber
- Used for immediate UI response
- Example: ViewModel emits BlockFallingRequested, view handles it

**Messages (Decoupled):**
- Asynchronous notification (logically)
- Loose coupling via message bus
- Enables plugin architecture
- Example: ViewModel publishes BlockFallingMessage, any subscriber handles it

## Thread Safety Considerations

### AnimationMessageBus Thread Safety

```csharp
private readonly object _syncLock = new();

public void Publish<T>(T message) where T : AnimationMessage
{
    List<Delegate> handlers;
    lock (_syncLock)  // Thread-safe read
    {
        if (!_subscriptions.TryGetValue(messageType, out handlers))
            return;
        handlers = new List<Delegate>(handlers);  // Copy to avoid modification
    }
    
    foreach (var handler in handlers)
    {
        ((Action<T>)handler)?.Invoke(message);  // Invoke outside lock
    }
}
```

### ViewModelBase PropertyChanged

```csharp
protected bool SetProperty<T>(ref T field, T value)
{
    if (Equals(field, value))
        return false;
    
    field = value;
    OnPropertyChanged();  // Raises on UI thread
    return true;
}
```

## Non-Blocking Gameplay

All animations are designed to be non-blocking:

1. **Async Animation Playback**: Storyboard.Begin() returns immediately
2. **No Wait/Sleep Calls**: Game logic continues while animations run
3. **Pause Support**: Animations can be paused without affecting game state
4. **Completion Callbacks**: Allow sequencing without blocking

Example:
```csharp
// This returns immediately - doesn't wait for animation
controller.PlayBlockFallingAnimation(blockId, 0, 100, 300, element);

// Game continues processing input and logic
ProcessGameTick();
HandleUserInput();
```

## Extensibility Points

### Adding New Animation Types

1. Add method to IAnimationService:
```csharp
Storyboard CreateRotationAnimation(double fromAngle, double toAngle, int duration);
```

2. Implement in AnimationService:
```csharp
public Storyboard CreateRotationAnimation(double fromAngle, double toAngle, int duration)
{
    var animation = new DoubleAnimation { From = fromAngle, To = toAngle, ... };
    // Configure animation
    return storyboard;
}
```

3. Add message type:
```csharp
public class RotationMessage : AnimationMessage
{
    public double FromAngle { get; }
    public double ToAngle { get; }
}
```

4. Add ViewModel method:
```csharp
public void AnimateRotation(double fromAngle, double toAngle)
{
    var msg = new RotationMessage(fromAngle, toAngle);
    _messageBus.Publish(msg);
    RotationRequested?.Invoke(this, new RotationEventArgs(...));
}
```

### Dependency Injection Integration

Current implementation uses constructor injection:

```csharp
public GameViewModel(IAnimationService animationService, IAnimationMessageBus messageBus)
{
    _animationService = animationService;
    _messageBus = messageBus;
}
```

Easy to integrate with DI containers (Autofac, Unity, etc.):

```csharp
var builder = new ContainerBuilder();
builder.RegisterType<AnimationService>().As<IAnimationService>();
builder.RegisterType<AnimationMessageBus>().As<IAnimationMessageBus>();
builder.RegisterType<GameViewModel>();
```

## Performance Considerations

1. **Storyboard Reuse**: Consider caching storyboards for frequently used animations
2. **Element Pooling**: Reuse UI elements instead of creating/destroying
3. **Animation Limits**: Cap concurrent animations to maintain performance
4. **Memory Cleanup**: Remove completed animation storyboards
5. **Garbage Collection**: Use weak event patterns for long-lived subscriptions

## Testing Strategy

### Unit Test Layers

```
ViewModels Layer
├─ GameViewModelTests
│  └─ Test state changes, event raising, message publishing

Messages Layer
├─ AnimationMessageBusTests
│  └─ Test pub/sub, subscriptions, thread safety

Animations Layer
├─ AnimationServiceTests
│  └─ Test storyboard creation, animation configuration
```

### Integration Testing

View (XAML) integration requires:
- WPF Test Automation (UIAutomation)
- Visual Studio CodedUI
- Custom test harness for storyboard playback

## Future Enhancements

1. **Particle Effects**: Add particle animation system
2. **Sound Effects**: Synchronize animations with audio
3. **Timeline Editor**: Visual storyboard creation tool
4. **Performance Profiler**: Animation timing analysis
5. **Keyframe System**: Support for more complex animations
6. **Animation Recording**: Record and replay animations
7. **Curve Editor**: Custom easing function creation
