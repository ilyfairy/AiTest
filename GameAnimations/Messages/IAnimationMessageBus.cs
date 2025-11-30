using System;

namespace GameAnimations.Messages
{
    /// <summary>
    /// Interface for animation message bus for decoupled communication between ViewModels and animation services.
    /// </summary>
    public interface IAnimationMessageBus
    {
        /// <summary>
        /// Subscribes to animation messages of a specific type.
        /// </summary>
        /// <typeparam name="T">Type of animation message</typeparam>
        /// <param name="handler">Handler to invoke when message is published</param>
        /// <returns>Disposable subscription token</returns>
        IDisposable Subscribe<T>(Action<T> handler) where T : AnimationMessage;

        /// <summary>
        /// Publishes an animation message to all subscribers.
        /// </summary>
        /// <typeparam name="T">Type of animation message</typeparam>
        /// <param name="message">Message to publish</param>
        void Publish<T>(T message) where T : AnimationMessage;

        /// <summary>
        /// Unsubscribes all handlers of a specific message type.
        /// </summary>
        /// <typeparam name="T">Type of animation message</typeparam>
        void Unsubscribe<T>() where T : AnimationMessage;

        /// <summary>
        /// Clears all subscriptions.
        /// </summary>
        void Clear();
    }
}
