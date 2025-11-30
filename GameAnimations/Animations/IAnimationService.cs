using System;
using System.Collections.Generic;
using System.Windows.Media.Animation;

namespace GameAnimations.Animations
{
    /// <summary>
    /// Interface for animation service that manages game animations and storyboards.
    /// </summary>
    public interface IAnimationService
    {
        /// <summary>
        /// Creates a falling block animation storyboard.
        /// </summary>
        /// <param name="fromY">Starting Y position</param>
        /// <param name="toY">Ending Y position</param>
        /// <param name="duration">Animation duration in milliseconds</param>
        /// <returns>Configured storyboard for block falling animation</returns>
        Storyboard CreateBlockFallingAnimation(double fromY, double toY, int duration = 300);

        /// <summary>
        /// Creates a line clear animation storyboard with fade and scale effects.
        /// </summary>
        /// <param name="lineIndices">Indices of lines to clear</param>
        /// <param name="duration">Animation duration in milliseconds</param>
        /// <returns>Configured storyboard for line clear animation</returns>
        Storyboard CreateLineClearAnimation(IEnumerable<int> lineIndices, int duration = 400);

        /// <summary>
        /// Creates a start transition animation storyboard.
        /// </summary>
        /// <param name="duration">Animation duration in milliseconds</param>
        /// <returns>Configured storyboard for start transition</returns>
        Storyboard CreateStartTransitionAnimation(int duration = 500);

        /// <summary>
        /// Creates an end/game over transition animation storyboard.
        /// </summary>
        /// <param name="duration">Animation duration in milliseconds</param>
        /// <returns>Configured storyboard for end transition</returns>
        Storyboard CreateEndTransitionAnimation(int duration = 500);

        /// <summary>
        /// Creates an opacity fade animation between two states.
        /// </summary>
        /// <param name="fromOpacity">Starting opacity (0.0 - 1.0)</param>
        /// <param name="toOpacity">Ending opacity (0.0 - 1.0)</param>
        /// <param name="duration">Animation duration in milliseconds</param>
        /// <returns>Configured storyboard for opacity fade</returns>
        Storyboard CreateOpacityFadeAnimation(double fromOpacity, double toOpacity, int duration = 300);

        /// <summary>
        /// Plays the storyboard on the specified target element.
        /// </summary>
        /// <param name="storyboard">Storyboard to play</param>
        /// <param name="targetElement">WPF element to animate</param>
        /// <param name="onCompleted">Optional callback when animation completes</param>
        void PlayAnimation(Storyboard storyboard, System.Windows.UIElement targetElement, Action? onCompleted = null);

        /// <summary>
        /// Stops the specified storyboard.
        /// </summary>
        /// <param name="storyboard">Storyboard to stop</param>
        void StopAnimation(Storyboard storyboard);

        /// <summary>
        /// Pauses the specified storyboard.
        /// </summary>
        /// <param name="storyboard">Storyboard to pause</param>
        void PauseAnimation(Storyboard storyboard);

        /// <summary>
        /// Resumes a paused storyboard.
        /// </summary>
        /// <param name="storyboard">Storyboard to resume</param>
        void ResumeAnimation(Storyboard storyboard);
    }
}
