using GameAnimations.Animations;
using GameAnimations.Messages;
using GameAnimations.ViewModels;
using Xunit;

namespace GameAnimations.Tests.ViewModels
{
    public class GameViewModelTests
    {
        private readonly AnimationService _animationService;
        private readonly AnimationMessageBus _messageBus;

        public GameViewModelTests()
        {
            _animationService = new AnimationService();
            _messageBus = new AnimationMessageBus();
        }

        [Fact]
        public void StartGame_ChangesStateToActive()
        {
            // Arrange
            var viewModel = new GameViewModel(_animationService, _messageBus);

            // Act
            viewModel.StartGame();

            // Assert
            Assert.Equal(GameState.Active, viewModel.CurrentState);
        }

        [Fact]
        public void EndGame_ChangesStateToEnded()
        {
            // Arrange
            var viewModel = new GameViewModel(_animationService, _messageBus);
            viewModel.StartGame();

            // Act
            viewModel.EndGame();

            // Assert
            Assert.Equal(GameState.Ended, viewModel.CurrentState);
        }

        [Fact]
        public void PauseGame_SetsIsPausedTrue()
        {
            // Arrange
            var viewModel = new GameViewModel(_animationService, _messageBus);
            viewModel.StartGame();

            // Act
            viewModel.PauseGame();

            // Assert
            Assert.True(viewModel.IsPaused);
        }

        [Fact]
        public void ResumeGame_SetsIsPausedFalse()
        {
            // Arrange
            var viewModel = new GameViewModel(_animationService, _messageBus);
            viewModel.StartGame();
            viewModel.PauseGame();

            // Act
            viewModel.ResumeGame();

            // Assert
            Assert.False(viewModel.IsPaused);
        }

        [Fact]
        public void StartGame_RaisesGameStateTransitionRequested()
        {
            // Arrange
            var viewModel = new GameViewModel(_animationService, _messageBus);
            var eventRaised = false;

            // Act
            viewModel.GameStateTransitionRequested += (s, e) => eventRaised = true;
            viewModel.StartGame();

            // Assert
            Assert.True(eventRaised);
        }

        [Fact]
        public void AnimateBlockFalling_RaisesBlockFallingRequested()
        {
            // Arrange
            var viewModel = new GameViewModel(_animationService, _messageBus);
            var eventRaised = false;

            // Act
            viewModel.BlockFallingRequested += (s, e) => eventRaised = true;
            viewModel.AnimateBlockFalling(1, 0, 100, 300);

            // Assert
            Assert.True(eventRaised);
        }

        [Fact]
        public void AnimateLineClear_RaisesLineClearRequested()
        {
            // Arrange
            var viewModel = new GameViewModel(_animationService, _messageBus);
            var eventRaised = false;

            // Act
            viewModel.LineClearRequested += (s, e) => eventRaised = true;
            viewModel.AnimateLineClear(new[] { 0, 1, 2 }, 400);

            // Assert
            Assert.True(eventRaised);
        }

        [Fact]
        public void PauseGame_RaisesUIStateTransitionRequested()
        {
            // Arrange
            var viewModel = new GameViewModel(_animationService, _messageBus);
            var eventRaised = false;
            viewModel.StartGame();

            // Act
            viewModel.UIStateTransitionRequested += (s, e) => eventRaised = true;
            viewModel.PauseGame();

            // Assert
            Assert.True(eventRaised);
        }

        [Fact]
        public void ViewModel_PublishesMessagesToBus()
        {
            // Arrange
            var viewModel = new GameViewModel(_animationService, _messageBus);
            var messageReceived = false;

            // Act
            _messageBus.Subscribe<GameStartMessage>(msg => messageReceived = true);
            viewModel.StartGame();

            // Assert
            Assert.True(messageReceived);
        }
    }
}
