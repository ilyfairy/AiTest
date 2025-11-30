using GameAnimations.Events;
using GameAnimations.ViewModels;
using System;
using System.Collections.Generic;
using System.Windows;
using System.Windows.Media.Animation;

namespace GameAnimations.Animations
{
    /// <summary>
    /// Controller that bridges ViewModels and the animation service.
    /// Subscribes to ViewModel events and triggers animations accordingly.
    /// </summary>
    public class AnimationController
    {
        private readonly IAnimationService _animationService;
        private readonly Dictionary<int, Storyboard> _activeAnimations;

        public AnimationController(IAnimationService animationService)
        {
            _animationService = animationService ?? throw new ArgumentNullException(nameof(animationService));
            _activeAnimations = new Dictionary<int, Storyboard>();
        }

        public void AttachToViewModel(GameViewModel viewModel)
        {
            if (viewModel == null)
                throw new ArgumentNullException(nameof(viewModel));

            viewModel.BlockFallingRequested += OnBlockFallingRequested;
            viewModel.LineClearRequested += OnLineClearRequested;
            viewModel.GameStateTransitionRequested += OnGameStateTransitionRequested;
            viewModel.UIStateTransitionRequested += OnUIStateTransitionRequested;
        }

        public void DetachFromViewModel(GameViewModel viewModel)
        {
            if (viewModel == null)
                throw new ArgumentNullException(nameof(viewModel));

            viewModel.BlockFallingRequested -= OnBlockFallingRequested;
            viewModel.LineClearRequested -= OnLineClearRequested;
            viewModel.GameStateTransitionRequested -= OnGameStateTransitionRequested;
            viewModel.UIStateTransitionRequested -= OnUIStateTransitionRequested;
        }

        public void PlayBlockFallingAnimation(int blockId, double fromY, double toY, int duration, UIElement targetElement)
        {
            var storyboard = _animationService.CreateBlockFallingAnimation(fromY, toY, duration);
            _activeAnimations[blockId] = storyboard;

            _animationService.PlayAnimation(storyboard, targetElement, () =>
            {
                _activeAnimations.Remove(blockId);
            });
        }

        public void PlayLineClearAnimation(IEnumerable<int> lineIndices, int duration, UIElement targetElement)
        {
            var storyboard = _animationService.CreateLineClearAnimation(lineIndices, duration);
            _animationService.PlayAnimation(storyboard, targetElement);
        }

        public void PlayStartTransitionAnimation(UIElement targetElement, int duration = 500)
        {
            var storyboard = _animationService.CreateStartTransitionAnimation(duration);
            _animationService.PlayAnimation(storyboard, targetElement);
        }

        public void PlayEndTransitionAnimation(UIElement targetElement, int duration = 500)
        {
            var storyboard = _animationService.CreateEndTransitionAnimation(duration);
            _animationService.PlayAnimation(storyboard, targetElement);
        }

        public void PlayOpacityFadeAnimation(double fromOpacity, double toOpacity, UIElement targetElement, int duration = 300)
        {
            var storyboard = _animationService.CreateOpacityFadeAnimation(fromOpacity, toOpacity, duration);
            _animationService.PlayAnimation(storyboard, targetElement);
        }

        public void StopBlockAnimation(int blockId)
        {
            if (_activeAnimations.TryGetValue(blockId, out var storyboard))
            {
                _animationService.StopAnimation(storyboard);
                _activeAnimations.Remove(blockId);
            }
        }

        public void StopAllAnimations()
        {
            foreach (var storyboard in _activeAnimations.Values)
            {
                _animationService.StopAnimation(storyboard);
            }
            _activeAnimations.Clear();
        }

        private void OnBlockFallingRequested(object? sender, BlockFallingAnimationEventArgs e)
        {
            // This is handled by the view which has access to the target element
        }

        private void OnLineClearRequested(object? sender, LineClearAnimationEventArgs e)
        {
            // This is handled by the view which has access to the target element
        }

        private void OnGameStateTransitionRequested(object? sender, GameStateTransitionEventArgs e)
        {
            // This is handled by the view which has access to the target element
        }

        private void OnUIStateTransitionRequested(object? sender, UIStateTransitionEventArgs e)
        {
            // This is handled by the view which has access to the target element
        }
    }
}
