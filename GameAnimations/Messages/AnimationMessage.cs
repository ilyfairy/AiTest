using System;

namespace GameAnimations.Messages
{
    /// <summary>
    /// Base class for animation messages sent through the messaging system.
    /// </summary>
    public abstract class AnimationMessage
    {
        protected AnimationMessage(string messageType)
        {
            MessageType = messageType;
            CreatedAt = DateTime.UtcNow;
        }

        public string MessageType { get; }
        public DateTime CreatedAt { get; }
    }

    /// <summary>
    /// Message to trigger block falling animation.
    /// </summary>
    public class BlockFallingMessage : AnimationMessage
    {
        public BlockFallingMessage(int blockId, double fromY, double toY, int duration = 300)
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
    /// Message to trigger line clear animation.
    /// </summary>
    public class LineClearMessage : AnimationMessage
    {
        public LineClearMessage(int[] lineIndices, int duration = 400)
            : base("LineClear")
        {
            LineIndices = lineIndices;
            Duration = duration;
        }

        public int[] LineIndices { get; }
        public int Duration { get; }
    }

    /// <summary>
    /// Message to trigger game start transition animation.
    /// </summary>
    public class GameStartMessage : AnimationMessage
    {
        public GameStartMessage(int duration = 500)
            : base("GameStart")
        {
            Duration = duration;
        }

        public int Duration { get; }
    }

    /// <summary>
    /// Message to trigger game end transition animation.
    /// </summary>
    public class GameEndMessage : AnimationMessage
    {
        public GameEndMessage(int duration = 500)
            : base("GameEnd")
        {
            Duration = duration;
        }

        public int Duration { get; }
    }

    /// <summary>
    /// Message to trigger pause state transition.
    /// </summary>
    public class PauseStateMessage : AnimationMessage
    {
        public PauseStateMessage(bool isPaused, int duration = 300)
            : base("PauseState")
        {
            IsPaused = isPaused;
            Duration = duration;
        }

        public bool IsPaused { get; }
        public int Duration { get; }
    }

    /// <summary>
    /// Message to trigger opacity fade animation for UI state changes.
    /// </summary>
    public class OpacityFadeMessage : AnimationMessage
    {
        public OpacityFadeMessage(double fromOpacity, double toOpacity, int duration = 300)
            : base("OpacityFade")
        {
            FromOpacity = fromOpacity;
            ToOpacity = toOpacity;
            Duration = duration;
        }

        public double FromOpacity { get; }
        public double ToOpacity { get; }
        public int Duration { get; }
    }
}
