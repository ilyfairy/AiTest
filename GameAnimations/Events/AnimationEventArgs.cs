using System;

namespace GameAnimations.Events
{
    /// <summary>
    /// Event arguments for animation-related events.
    /// </summary>
    public class AnimationEventArgs : EventArgs
    {
        public AnimationEventArgs(string animationType)
        {
            AnimationType = animationType;
            Timestamp = DateTime.UtcNow;
        }

        public string AnimationType { get; }
        public DateTime Timestamp { get; }
    }

    /// <summary>
    /// Event arguments for block falling animation.
    /// </summary>
    public class BlockFallingAnimationEventArgs : AnimationEventArgs
    {
        public BlockFallingAnimationEventArgs(int blockId, double fromY, double toY, int duration)
            : base("BlockFalling")
        {
            BlockId = blockId;
            FromY = fromY;
            ToY = toY;
            Duration = duration;
        }

        public int BlockId { get; }
        public double FromY { get; }
        public double ToY { get; }
        public int Duration { get; }
    }

    /// <summary>
    /// Event arguments for line clear animation.
    /// </summary>
    public class LineClearAnimationEventArgs : AnimationEventArgs
    {
        public LineClearAnimationEventArgs(int[] lineIndices, int duration)
            : base("LineClear")
        {
            LineIndices = lineIndices;
            Duration = duration;
        }

        public int[] LineIndices { get; }
        public int Duration { get; }
    }

    /// <summary>
    /// Event arguments for game state transition animations.
    /// </summary>
    public class GameStateTransitionEventArgs : AnimationEventArgs
    {
        public GameStateTransitionEventArgs(string stateName, int duration)
            : base(stateName)
        {
            StateName = stateName;
            Duration = duration;
        }

        public string StateName { get; }
        public int Duration { get; }
    }

    /// <summary>
    /// Event arguments for UI state transitions like pause/resume.
    /// </summary>
    public class UIStateTransitionEventArgs : AnimationEventArgs
    {
        public UIStateTransitionEventArgs(string fromState, string toState, int duration)
            : base($"{fromState}To{toState}")
        {
            FromState = fromState;
            ToState = toState;
            Duration = duration;
        }

        public string FromState { get; }
        public string ToState { get; }
        public int Duration { get; }
    }
}
