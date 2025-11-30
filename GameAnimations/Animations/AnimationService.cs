using System;
using System.Collections.Generic;
using System.Windows;
using System.Windows.Media.Animation;

namespace GameAnimations.Animations
{
    /// <summary>
    /// Service for managing game animations and storyboards.
    /// </summary>
    public class AnimationService : IAnimationService
    {
        public Storyboard CreateBlockFallingAnimation(double fromY, double toY, int duration = 300)
        {
            var storyboard = new Storyboard();
            storyboard.Duration = new Duration(TimeSpan.FromMilliseconds(duration));

            var animation = new DoubleAnimation
            {
                From = fromY,
                To = toY,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration)),
                EasingFunction = new PowerEase { EasingMode = EasingMode.In, Power = 2 }
            };

            Storyboard.SetTargetProperty(animation, new PropertyPath("(Canvas.Top)"));
            storyboard.Children.Add(animation);

            return storyboard;
        }

        public Storyboard CreateLineClearAnimation(IEnumerable<int> lineIndices, int duration = 400)
        {
            var storyboard = new Storyboard();
            storyboard.Duration = new Duration(TimeSpan.FromMilliseconds(duration));

            // Opacity fade out animation
            var opacityAnimation = new DoubleAnimation
            {
                From = 1.0,
                To = 0.0,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration / 2)),
                EasingFunction = new CubicEase { EasingMode = EasingMode.In }
            };
            Storyboard.SetTargetProperty(opacityAnimation, new PropertyPath("Opacity"));
            storyboard.Children.Add(opacityAnimation);

            // Scale animation for visual effect
            var scaleXAnimation = new DoubleAnimation
            {
                From = 1.0,
                To = 0.8,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration / 2)),
                EasingFunction = new CubicEase { EasingMode = EasingMode.In }
            };
            Storyboard.SetTargetProperty(scaleXAnimation, new PropertyPath("RenderTransform.(ScaleTransform.ScaleX)"));
            storyboard.Children.Add(scaleXAnimation);

            var scaleYAnimation = new DoubleAnimation
            {
                From = 1.0,
                To = 0.8,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration / 2)),
                EasingFunction = new CubicEase { EasingMode = EasingMode.In }
            };
            Storyboard.SetTargetProperty(scaleYAnimation, new PropertyPath("RenderTransform.(ScaleTransform.ScaleY)"));
            storyboard.Children.Add(scaleYAnimation);

            return storyboard;
        }

        public Storyboard CreateStartTransitionAnimation(int duration = 500)
        {
            var storyboard = new Storyboard();
            storyboard.Duration = new Duration(TimeSpan.FromMilliseconds(duration));

            // Fade in animation
            var opacityAnimation = new DoubleAnimation
            {
                From = 0.0,
                To = 1.0,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration)),
                EasingFunction = new QuadraticEase { EasingMode = EasingMode.Out }
            };
            Storyboard.SetTargetProperty(opacityAnimation, new PropertyPath("Opacity"));
            storyboard.Children.Add(opacityAnimation);

            // Scale from center animation
            var scaleXAnimation = new DoubleAnimation
            {
                From = 0.95,
                To = 1.0,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration)),
                EasingFunction = new ElasticEase { EasingMode = EasingMode.Out, Oscillations = 1 }
            };
            Storyboard.SetTargetProperty(scaleXAnimation, new PropertyPath("RenderTransform.(ScaleTransform.ScaleX)"));
            storyboard.Children.Add(scaleXAnimation);

            var scaleYAnimation = new DoubleAnimation
            {
                From = 0.95,
                To = 1.0,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration)),
                EasingFunction = new ElasticEase { EasingMode = EasingMode.Out, Oscillations = 1 }
            };
            Storyboard.SetTargetProperty(scaleYAnimation, new PropertyPath("RenderTransform.(ScaleTransform.ScaleY)"));
            storyboard.Children.Add(scaleYAnimation);

            return storyboard;
        }

        public Storyboard CreateEndTransitionAnimation(int duration = 500)
        {
            var storyboard = new Storyboard();
            storyboard.Duration = new Duration(TimeSpan.FromMilliseconds(duration));

            // Fade out animation
            var opacityAnimation = new DoubleAnimation
            {
                From = 1.0,
                To = 0.3,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration)),
                EasingFunction = new QuadraticEase { EasingMode = EasingMode.In }
            };
            Storyboard.SetTargetProperty(opacityAnimation, new PropertyPath("Opacity"));
            storyboard.Children.Add(opacityAnimation);

            // Scale down animation
            var scaleXAnimation = new DoubleAnimation
            {
                From = 1.0,
                To = 0.95,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration)),
                EasingFunction = new CubicEase { EasingMode = EasingMode.In }
            };
            Storyboard.SetTargetProperty(scaleXAnimation, new PropertyPath("RenderTransform.(ScaleTransform.ScaleX)"));
            storyboard.Children.Add(scaleXAnimation);

            var scaleYAnimation = new DoubleAnimation
            {
                From = 1.0,
                To = 0.95,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration)),
                EasingFunction = new CubicEase { EasingMode = EasingMode.In }
            };
            Storyboard.SetTargetProperty(scaleYAnimation, new PropertyPath("RenderTransform.(ScaleTransform.ScaleY)"));
            storyboard.Children.Add(scaleYAnimation);

            return storyboard;
        }

        public Storyboard CreateOpacityFadeAnimation(double fromOpacity, double toOpacity, int duration = 300)
        {
            var storyboard = new Storyboard();
            storyboard.Duration = new Duration(TimeSpan.FromMilliseconds(duration));

            var animation = new DoubleAnimation
            {
                From = fromOpacity,
                To = toOpacity,
                Duration = new Duration(TimeSpan.FromMilliseconds(duration)),
                EasingFunction = new CubicEase { EasingMode = EasingMode.InOut }
            };

            Storyboard.SetTargetProperty(animation, new PropertyPath("Opacity"));
            storyboard.Children.Add(animation);

            return storyboard;
        }

        public void PlayAnimation(Storyboard storyboard, UIElement targetElement, Action? onCompleted = null)
        {
            if (storyboard == null)
                throw new ArgumentNullException(nameof(storyboard));

            if (targetElement == null)
                throw new ArgumentNullException(nameof(targetElement));

            if (onCompleted != null)
            {
                EventHandler? completedHandler = null;
                completedHandler = (s, e) =>
                {
                    storyboard.Completed -= completedHandler;
                    onCompleted();
                };
                storyboard.Completed += completedHandler;
            }

            storyboard.Begin(targetElement);
        }

        public void StopAnimation(Storyboard storyboard)
        {
            if (storyboard == null)
                throw new ArgumentNullException(nameof(storyboard));

            storyboard.Stop();
        }

        public void PauseAnimation(Storyboard storyboard)
        {
            if (storyboard == null)
                throw new ArgumentNullException(nameof(storyboard));

            storyboard.Pause();
        }

        public void ResumeAnimation(Storyboard storyboard)
        {
            if (storyboard == null)
                throw new ArgumentNullException(nameof(storyboard));

            storyboard.Resume();
        }
    }
}
