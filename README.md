# Game Animations System

A comprehensive WPF-based animation system for game UI with support for block falling, line clearing, and game state transitions.

## Features

- **Block Falling Animation**: Smooth interpolation for falling blocks with acceleration
- **Line Clear Effects**: Distinct fade and scale animations for cleared lines
- **Game State Transitions**: Smooth start/end transition animations
- **UI State Transitions**: Opacity fades for pause/resume and active/inactive states
- **Event-Driven Architecture**: ViewModels emit events that trigger animations
- **Message Bus**: Decoupled communication between ViewModels and animation services
- **Non-Blocking Gameplay**: All animations run asynchronously without blocking game logic

## Project Structure

```
GameAnimations/
├── Animations/
│   ├── IAnimationService.cs          # Interface for animation services
│   ├── AnimationService.cs           # Core animation service implementation
│   └── AnimationController.cs        # Bridge between ViewModels and animations
├── Events/
│   └── AnimationEventArgs.cs         # Event argument classes for animations
├── Messages/
│   ├── AnimationMessage.cs           # Message types for animation triggers
│   ├── IAnimationMessageBus.cs       # Interface for message bus
│   └── AnimationMessageBus.cs        # Message bus implementation
├── ViewModels/
│   ├── ViewModelBase.cs              # Base class with INotifyPropertyChanged
│   └── GameViewModel.cs              # Game state ViewModel with animation events
├── Views/
│   ├── GameWindow.xaml               # Sample game window UI
│   └── GameWindow.xaml.cs            # Code-behind with animation integration
├── App.xaml                          # WPF application definition
└── App.xaml.cs                       # Application code-behind

GameAnimations.Tests/
├── Animations/
│   └── AnimationServiceTests.cs      # Unit tests for animation service
├── Messages/
│   └── AnimationMessageBusTests.cs   # Unit tests for message bus
└── ViewModels/
    └── GameViewModelTests.cs         # Unit tests for ViewModel
```

## Key Components

### IAnimationService
Defines the contract for creating and managing animations:
- `CreateBlockFallingAnimation()` - Creates block falling animation with easing
- `CreateLineClearAnimation()` - Creates line clear effect with fade and scale
- `CreateStartTransitionAnimation()` - Creates game start transition
- `CreateEndTransitionAnimation()` - Creates game end transition
- `CreateOpacityFadeAnimation()` - Creates opacity transitions for UI state changes
- `PlayAnimation()` - Plays animation on target element
- `StopAnimation()`, `PauseAnimation()`, `ResumeAnimation()` - Animation control

### AnimationService
Implementation of IAnimationService:
- Uses WPF Storyboards and DoubleAnimation for smooth transitions
- Applies appropriate easing functions for natural motion
  - PowerEase for block falling (In mode, Power=2)
  - ElasticEase for game start transition (Out mode)
  - CubicEase for line clear effects (In mode)
  - QuadraticEase for start/end transitions
- Thread-safe animation playback
- Completion callbacks for animation sequencing

### GameViewModel
Manages game state and animation events:
- Exposes events: `BlockFallingRequested`, `LineClearRequested`, `GameStateTransitionRequested`, `UIStateTransitionRequested`
- Publishes messages to the message bus
- Handles state changes: Idle → Active → Ended
- Manages pause/resume with UI transitions
- Non-blocking async animation support

### AnimationMessageBus
Decoupled message communication:
- Type-safe message subscriptions
- Thread-safe publish/subscribe pattern
- Disposable subscriptions for cleanup
- Support for multiple message types

### AnimationController
Bridges ViewModels and animation services:
- Attaches to ViewModel events
- Triggers animations in response to ViewModel state changes
- Manages active animations
- Provides non-blocking animation playback

## Usage Example

```csharp
// Initialize services
var animationService = new AnimationService();
var messageBus = new AnimationMessageBus();
var viewModel = new GameViewModel(animationService, messageBus);
var controller = new AnimationController(animationService);

// Attach controller to ViewModel
controller.AttachToViewModel(viewModel);

// Subscribe to ViewModel events
viewModel.BlockFallingRequested += (s, e) => {
    controller.PlayBlockFallingAnimation(e.BlockId, e.FromY, e.ToY, e.Duration, targetElement);
};

viewModel.LineClearRequested += (s, e) => {
    controller.PlayLineClearAnimation(e.LineIndices, e.Duration, targetElement);
};

viewModel.UIStateTransitionRequested += (s, e) => {
    var fromOpacity = e.FromState == "Active" ? 1.0 : 0.5;
    var toOpacity = e.ToState == "Active" ? 1.0 : 0.5;
    controller.PlayOpacityFadeAnimation(fromOpacity, toOpacity, targetElement, e.Duration);
};

// Trigger animations through ViewModel
viewModel.StartGame();                    // Plays start transition
viewModel.AnimateBlockFalling(1, 0, 100, 300);  // Plays block falling
viewModel.AnimateLineClear(new[] { 0, 1, 2 }, 400);  // Plays line clear
viewModel.PauseGame();                   // Plays pause transition
viewModel.EndGame();                     // Plays end transition
```

## Animation Specifications

### Block Falling Animation
- **Duration**: 300ms (default, configurable)
- **Easing**: PowerEase (In, Power=2)
- **Effect**: Accelerating downward motion
- **Property**: Canvas.Top Y-coordinate

### Line Clear Animation
- **Duration**: 400ms (default, configurable)
- **Easing**: CubicEase (In)
- **Effects**: 
  - Opacity fade: 1.0 → 0.0 (200ms)
  - Scale: 1.0 → 0.8 (200ms)
- **Properties**: Opacity, ScaleX, ScaleY

### Start Transition Animation
- **Duration**: 500ms (default, configurable)
- **Easing**: ElasticEase (Out, 1 oscillation), QuadraticEase (Out)
- **Effects**:
  - Opacity fade: 0.0 → 1.0
  - Scale: 0.95 → 1.0 (elastic bounce)
- **Properties**: Opacity, ScaleX, ScaleY

### End Transition Animation
- **Duration**: 500ms (default, configurable)
- **Easing**: CubicEase (In), QuadraticEase (In)
- **Effects**:
  - Opacity fade: 1.0 → 0.3
  - Scale: 1.0 → 0.95
- **Properties**: Opacity, ScaleX, ScaleY

### UI State Transitions (Pause/Resume)
- **Duration**: 300ms (default, configurable)
- **Easing**: CubicEase (InOut)
- **Effects**: Opacity fade between states
  - Active state: Opacity 1.0
  - Paused state: Opacity 0.5

## Event Architecture

The system uses a dual event/message pattern:

1. **Events**: Direct EventHandler notifications from ViewModel
   - Immediate subscribers get notified
   - Used for UI element animation triggering

2. **Message Bus**: Decoupled pub/sub messaging
   - Services can subscribe without tight coupling
   - Enables plugin architecture
   - Supports persistence and logging

## Non-Blocking Gameplay

All animations:
- Run asynchronously on the UI thread
- Don't block game logic or input processing
- Support pause/resume without stopping game state
- Provide completion callbacks for sequencing

## Thread Safety

- AnimationMessageBus uses thread-safe locking
- AnimationService is stateless and thread-safe
- ViewModels follow standard .NET patterns

## Testing

Run unit tests:
```bash
dotnet test GameAnimations.Tests
```

Tests cover:
- AnimationService storyboard creation and duration
- AnimationMessageBus subscription and publishing
- GameViewModel state changes and event raising
- Message publishing through bus

## Requirements

- .NET 6.0 or later
- WPF (Windows Presentation Foundation)
- Visual Studio 2022 or VS Code with C# extension
