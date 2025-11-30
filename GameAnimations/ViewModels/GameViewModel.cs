using GameAnimations.Animations;
using GameAnimations.Events;
using GameAnimations.Messages;
using System;
using System.Collections.Generic;

namespace GameAnimations.ViewModels
{
    /// <summary>
    /// View model for game state management with animation events and messaging.
    /// </summary>
    public class GameViewModel : ViewModelBase
    {
        private readonly IAnimationService _animationService;
        private readonly IAnimationMessageBus _messageBus;
        private GameState _currentState;
        private bool _isPaused;

        public GameViewModel(IAnimationService animationService, IAnimationMessageBus messageBus)
        {
            _animationService = animationService ?? throw new ArgumentNullException(nameof(animationService));
            _messageBus = messageBus ?? throw new ArgumentNullException(nameof(messageBus));
            _currentState = GameState.Idle;
            _isPaused = false;

            SubscribeToMessages();
        }

        public event EventHandler<BlockFallingAnimationEventArgs>? BlockFallingRequested;
        public event EventHandler<LineClearAnimationEventArgs>? LineClearRequested;
        public event EventHandler<GameStateTransitionEventArgs>? GameStateTransitionRequested;
        public event EventHandler<UIStateTransitionEventArgs>? UIStateTransitionRequested;

        public GameState CurrentState
        {
            get => _currentState;
            set => SetProperty(ref _currentState, value);
        }

        public bool IsPaused
        {
            get => _isPaused;
            set
            {
                if (SetProperty(ref _isPaused, value))
                {
                    OnPausedChanged();
                }
            }
        }

        public void StartGame()
        {
            CurrentState = GameState.Active;
            RaiseGameStateTransitionRequested("Start", 500);
            PublishGameStartMessage();
        }

        public void EndGame()
        {
            CurrentState = GameState.Ended;
            RaiseGameStateTransitionRequested("End", 500);
            PublishGameEndMessage();
        }

        public void PauseGame()
        {
            if (CurrentState == GameState.Active)
            {
                IsPaused = true;
            }
        }

        public void ResumeGame()
        {
            if (CurrentState == GameState.Active)
            {
                IsPaused = false;
            }
        }

        public void AnimateBlockFalling(int blockId, double fromY, double toY, int duration = 300)
        {
            RaiseBlockFallingRequested(blockId, fromY, toY, duration);
            PublishBlockFallingMessage(blockId, fromY, toY, duration);
        }

        public void AnimateLineClear(int[] lineIndices, int duration = 400)
        {
            if (lineIndices == null || lineIndices.Length == 0)
                throw new ArgumentException("Line indices cannot be empty", nameof(lineIndices));

            RaiseLineClearRequested(lineIndices, duration);
            PublishLineClearMessage(lineIndices, duration);
        }

        private void OnPausedChanged()
        {
            var fromState = IsPaused ? "Active" : "Paused";
            var toState = IsPaused ? "Paused" : "Active";
            RaiseUIStateTransitionRequested(fromState, toState, 300);
            PublishPauseStateMessage(IsPaused, 300);
        }

        private void SubscribeToMessages()
        {
            _messageBus.Subscribe<BlockFallingMessage>(msg =>
            {
                RaiseBlockFallingRequested(msg.BlockId, msg.FromY, msg.ToY, msg.Duration);
            });

            _messageBus.Subscribe<LineClearMessage>(msg =>
            {
                RaiseLineClearRequested(msg.LineIndices, msg.Duration);
            });

            _messageBus.Subscribe<GameStartMessage>(msg =>
            {
                RaiseGameStateTransitionRequested("Start", msg.Duration);
            });

            _messageBus.Subscribe<GameEndMessage>(msg =>
            {
                RaiseGameStateTransitionRequested("End", msg.Duration);
            });

            _messageBus.Subscribe<PauseStateMessage>(msg =>
            {
                RaiseUIStateTransitionRequested(
                    msg.IsPaused ? "Active" : "Paused",
                    msg.IsPaused ? "Paused" : "Active",
                    msg.Duration);
            });

            _messageBus.Subscribe<OpacityFadeMessage>(msg =>
            {
                // Opacity fade will be handled by the view
            });
        }

        private void RaiseBlockFallingRequested(int blockId, double fromY, double toY, int duration)
        {
            BlockFallingRequested?.Invoke(this, new BlockFallingAnimationEventArgs(blockId, fromY, toY, duration));
        }

        private void RaiseLineClearRequested(int[] lineIndices, int duration)
        {
            LineClearRequested?.Invoke(this, new LineClearAnimationEventArgs(lineIndices, duration));
        }

        private void RaiseGameStateTransitionRequested(string stateName, int duration)
        {
            GameStateTransitionRequested?.Invoke(this, new GameStateTransitionEventArgs(stateName, duration));
        }

        private void RaiseUIStateTransitionRequested(string fromState, string toState, int duration)
        {
            UIStateTransitionRequested?.Invoke(this, new UIStateTransitionEventArgs(fromState, toState, duration));
        }

        private void PublishBlockFallingMessage(int blockId, double fromY, double toY, int duration)
        {
            _messageBus.Publish(new BlockFallingMessage(blockId, fromY, toY, duration));
        }

        private void PublishLineClearMessage(int[] lineIndices, int duration)
        {
            _messageBus.Publish(new LineClearMessage(lineIndices, duration));
        }

        private void PublishGameStartMessage()
        {
            _messageBus.Publish(new GameStartMessage());
        }

        private void PublishGameEndMessage()
        {
            _messageBus.Publish(new GameEndMessage());
        }

        private void PublishPauseStateMessage(bool isPaused, int duration)
        {
            _messageBus.Publish(new PauseStateMessage(isPaused, duration));
        }
    }

    /// <summary>
    /// Enumeration for game states.
    /// </summary>
    public enum GameState
    {
        Idle,
        Active,
        Paused,
        Ended
    }
}
