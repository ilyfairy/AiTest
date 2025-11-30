using GameAnimations.Messages;
using Xunit;

namespace GameAnimations.Tests.Messages
{
    public class AnimationMessageBusTests
    {
        [Fact]
        public void Subscribe_AddsHandlerSuccessfully()
        {
            // Arrange
            var bus = new AnimationMessageBus();
            var handled = false;

            // Act
            bus.Subscribe<BlockFallingMessage>(msg => handled = true);
            bus.Publish(new BlockFallingMessage(1, 0, 100, 300));

            // Assert
            Assert.True(handled);
        }

        [Fact]
        public void Publish_CallsAllSubscribedHandlers()
        {
            // Arrange
            var bus = new AnimationMessageBus();
            var count = 0;

            // Act
            bus.Subscribe<BlockFallingMessage>(msg => count++);
            bus.Subscribe<BlockFallingMessage>(msg => count++);
            bus.Publish(new BlockFallingMessage(1, 0, 100, 300));

            // Assert
            Assert.Equal(2, count);
        }

        [Fact]
        public void Unsubscribe_RemovesAllHandlersOfType()
        {
            // Arrange
            var bus = new AnimationMessageBus();
            var handled = false;

            // Act
            bus.Subscribe<BlockFallingMessage>(msg => handled = true);
            bus.Unsubscribe<BlockFallingMessage>();
            bus.Publish(new BlockFallingMessage(1, 0, 100, 300));

            // Assert
            Assert.False(handled);
        }

        [Fact]
        public void Dispose_Subscription_RemovesHandler()
        {
            // Arrange
            var bus = new AnimationMessageBus();
            var handled = false;

            // Act
            var subscription = bus.Subscribe<BlockFallingMessage>(msg => handled = true);
            subscription.Dispose();
            bus.Publish(new BlockFallingMessage(1, 0, 100, 300));

            // Assert
            Assert.False(handled);
        }

        [Fact]
        public void Publish_ToMultipleMessageTypes_HandlesCorrectly()
        {
            // Arrange
            var bus = new AnimationMessageBus();
            var blockHandled = false;
            var lineClearHandled = false;

            // Act
            bus.Subscribe<BlockFallingMessage>(msg => blockHandled = true);
            bus.Subscribe<LineClearMessage>(msg => lineClearHandled = true);
            
            bus.Publish(new BlockFallingMessage(1, 0, 100, 300));
            bus.Publish(new LineClearMessage(new[] { 0, 1 }, 400));

            // Assert
            Assert.True(blockHandled);
            Assert.True(lineClearHandled);
        }

        [Fact]
        public void Clear_RemovesAllSubscriptions()
        {
            // Arrange
            var bus = new AnimationMessageBus();
            var blockHandled = false;
            var lineClearHandled = false;

            // Act
            bus.Subscribe<BlockFallingMessage>(msg => blockHandled = true);
            bus.Subscribe<LineClearMessage>(msg => lineClearHandled = true);
            bus.Clear();

            bus.Publish(new BlockFallingMessage(1, 0, 100, 300));
            bus.Publish(new LineClearMessage(new[] { 0, 1 }, 400));

            // Assert
            Assert.False(blockHandled);
            Assert.False(lineClearHandled);
        }
    }
}
