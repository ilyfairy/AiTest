using GameAnimations.Animations;
using Xunit;

namespace GameAnimations.Tests.Animations
{
    public class AnimationServiceTests
    {
        [Fact]
        public void CreateBlockFallingAnimation_CreatesValidStoryboard()
        {
            // Arrange
            var service = new AnimationService();

            // Act
            var storyboard = service.CreateBlockFallingAnimation(0, 100, 300);

            // Assert
            Assert.NotNull(storyboard);
            Assert.NotEmpty(storyboard.Children);
        }

        [Fact]
        public void CreateLineClearAnimation_CreatesValidStoryboard()
        {
            // Arrange
            var service = new AnimationService();
            var lineIndices = new[] { 0, 1, 2 };

            // Act
            var storyboard = service.CreateLineClearAnimation(lineIndices, 400);

            // Assert
            Assert.NotNull(storyboard);
            Assert.NotEmpty(storyboard.Children);
        }

        [Fact]
        public void CreateStartTransitionAnimation_CreatesValidStoryboard()
        {
            // Arrange
            var service = new AnimationService();

            // Act
            var storyboard = service.CreateStartTransitionAnimation(500);

            // Assert
            Assert.NotNull(storyboard);
            Assert.NotEmpty(storyboard.Children);
        }

        [Fact]
        public void CreateEndTransitionAnimation_CreatesValidStoryboard()
        {
            // Arrange
            var service = new AnimationService();

            // Act
            var storyboard = service.CreateEndTransitionAnimation(500);

            // Assert
            Assert.NotNull(storyboard);
            Assert.NotEmpty(storyboard.Children);
        }

        [Fact]
        public void CreateOpacityFadeAnimation_CreatesValidStoryboard()
        {
            // Arrange
            var service = new AnimationService();

            // Act
            var storyboard = service.CreateOpacityFadeAnimation(1.0, 0.0, 300);

            // Assert
            Assert.NotNull(storyboard);
            Assert.NotEmpty(storyboard.Children);
        }

        [Fact]
        public void CreateBlockFallingAnimation_WithCustomDuration_SetsCorrectDuration()
        {
            // Arrange
            var service = new AnimationService();
            var duration = 500;

            // Act
            var storyboard = service.CreateBlockFallingAnimation(0, 100, duration);

            // Assert
            Assert.Equal(duration, storyboard.Duration.TimeSpan.TotalMilliseconds);
        }
    }
}
