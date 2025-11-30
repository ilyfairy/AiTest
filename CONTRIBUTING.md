# Contributing to Game Animations

## Code Style

- Use PascalCase for class and method names
- Use camelCase for parameters and private fields
- Prefix private fields with underscore (e.g., `_field`)
- Use explicit access modifiers (public, private, internal)
- Use full names instead of abbreviations where possible
- Include XML documentation comments on public members

## Architecture Principles

1. **Separation of Concerns**: Keep animation logic separate from game logic
2. **MVVM Pattern**: ViewModels manage state, Views handle rendering
3. **Dependency Injection**: Inject services, don't create them
4. **Async/Non-Blocking**: All animations must not block game logic
5. **Thread Safety**: Consider multi-threaded access patterns

## Adding New Animation Types

1. Create a new animation method in `IAnimationService`
2. Implement in `AnimationService` class
3. Add corresponding message type in `AnimationMessage.cs`
4. Add ViewModel method to trigger the animation
5. Create event args in `AnimationEventArgs.cs`
6. Add unit tests
7. Update documentation

## Testing

- Write unit tests for new features
- Ensure all public methods have test coverage
- Test both success and error cases
- Use xUnit and follow AAA (Arrange-Act-Assert) pattern

## Git Workflow

- Create feature branches from `main`
- Follow branch naming: `feat-`, `fix-`, `refactor-`
- Write clear commit messages
- Push to remote and create PR for review

## Performance Considerations

- Use storyboard animations for UI smoothness
- Avoid creating unnecessary animations
- Clean up completed animations
- Consider memory impact of many concurrent animations

## Nullable Reference Types

- Enable nullable reference types in projects
- Use `?` annotation for nullable types
- Avoid `#nullable disable` unless necessary

## Code Review Checklist

- [ ] Code follows style guidelines
- [ ] All public methods have XML docs
- [ ] Tests pass locally
- [ ] No TODO comments left
- [ ] Error handling is appropriate
- [ ] No hardcoded values
