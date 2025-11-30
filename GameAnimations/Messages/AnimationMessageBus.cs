using System;
using System.Collections.Generic;
using System.Linq;

namespace GameAnimations.Messages
{
    /// <summary>
    /// Message bus for decoupled communication between ViewModels and animation services.
    /// </summary>
    public class AnimationMessageBus : IAnimationMessageBus
    {
        private class Subscription : IDisposable
        {
            private readonly AnimationMessageBus _messageBus;
            private readonly Type _messageType;
            private readonly Delegate _handler;

            public Subscription(AnimationMessageBus messageBus, Type messageType, Delegate handler)
            {
                _messageBus = messageBus;
                _messageType = messageType;
                _handler = handler;
            }

            public void Dispose()
            {
                _messageBus.RemoveSubscription(_messageType, _handler);
            }
        }

        private readonly Dictionary<Type, List<Delegate>> _subscriptions = new();
        private readonly object _syncLock = new();

        public IDisposable Subscribe<T>(Action<T> handler) where T : AnimationMessage
        {
            if (handler == null)
                throw new ArgumentNullException(nameof(handler));

            lock (_syncLock)
            {
                var messageType = typeof(T);
                if (!_subscriptions.ContainsKey(messageType))
                {
                    _subscriptions[messageType] = new List<Delegate>();
                }

                _subscriptions[messageType].Add(handler);
                return new Subscription(this, messageType, handler);
            }
        }

        public void Publish<T>(T message) where T : AnimationMessage
        {
            if (message == null)
                throw new ArgumentNullException(nameof(message));

            List<Delegate>? handlers;
            lock (_syncLock)
            {
                var messageType = typeof(T);
                if (!_subscriptions.TryGetValue(messageType, out handlers))
                    return;

                handlers = new List<Delegate>(handlers);
            }

            foreach (var handler in handlers)
            {
                try
                {
                    ((Action<T>)handler)?.Invoke(message);
                }
                catch (Exception ex)
                {
                    System.Diagnostics.Debug.WriteLine($"Error publishing animation message: {ex}");
                }
            }
        }

        public void Unsubscribe<T>() where T : AnimationMessage
        {
            lock (_syncLock)
            {
                var messageType = typeof(T);
                _subscriptions.Remove(messageType);
            }
        }

        public void Clear()
        {
            lock (_syncLock)
            {
                _subscriptions.Clear();
            }
        }

        private void RemoveSubscription(Type messageType, Delegate handler)
        {
            lock (_syncLock)
            {
                if (_subscriptions.TryGetValue(messageType, out var handlers))
                {
                    handlers.Remove(handler);
                    if (handlers.Count == 0)
                    {
                        _subscriptions.Remove(messageType);
                    }
                }
            }
        }
    }
}
