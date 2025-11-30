using GameAnimations.Animations;
using GameAnimations.Events;
using GameAnimations.Messages;
using GameAnimations.ViewModels;
using System;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;

namespace GameAnimations.Views
{
    public partial class GameWindow : Window
    {
        private readonly GameViewModel _viewModel;
        private readonly AnimationService _animationService;
        private readonly AnimationMessageBus _messageBus;
        private readonly AnimationController _animationController;
        private int _blockCounter = 0;

        public GameWindow()
        {
            InitializeComponent();

            // Initialize services
            _animationService = new AnimationService();
            _messageBus = new AnimationMessageBus();
            _viewModel = new GameViewModel(_animationService, _messageBus);
            _animationController = new AnimationController(_animationService);

            // Attach to ViewModel events
            _animationController.AttachToViewModel(_viewModel);
            _viewModel.BlockFallingRequested += ViewModel_BlockFallingRequested;
            _viewModel.LineClearRequested += ViewModel_LineClearRequested;
            _viewModel.GameStateTransitionRequested += ViewModel_GameStateTransitionRequested;
            _viewModel.UIStateTransitionRequested += ViewModel_UIStateTransitionRequested;

            DataContext = _viewModel;
        }

        private void StartButton_Click(object sender, RoutedEventArgs e)
        {
            _viewModel.StartGame();
            StartButton.IsEnabled = false;
            EndButton.IsEnabled = true;
            PauseButton.IsEnabled = true;
            PauseButton.Content = "Pause";
            ClearLineButton.IsEnabled = true;
            DropBlockButton.IsEnabled = true;
        }

        private void EndButton_Click(object sender, RoutedEventArgs e)
        {
            _viewModel.EndGame();
            StartButton.IsEnabled = true;
            EndButton.IsEnabled = false;
            PauseButton.IsEnabled = false;
            ClearLineButton.IsEnabled = false;
            DropBlockButton.IsEnabled = false;
        }

        private void PauseButton_Click(object sender, RoutedEventArgs e)
        {
            if (_viewModel.IsPaused)
            {
                _viewModel.ResumeGame();
                PauseButton.Content = "Pause";
            }
            else
            {
                _viewModel.PauseGame();
                PauseButton.Content = "Resume";
            }
        }

        private void ClearLineButton_Click(object sender, RoutedEventArgs e)
        {
            var lineIndices = new[] { 0, 1, 2 };
            _viewModel.AnimateLineClear(lineIndices, 400);
        }

        private void DropBlockButton_Click(object sender, RoutedEventArgs e)
        {
            var blockId = _blockCounter++;
            var fromY = 0.0;
            var toY = 300.0;
            _viewModel.AnimateBlockFalling(blockId, fromY, toY, 300);
        }

        private void ViewModel_BlockFallingRequested(object? sender, BlockFallingAnimationEventArgs e)
        {
            var block = new Rectangle
            {
                Width = 40,
                Height = 40,
                Fill = new SolidColorBrush(Colors.Cyan),
                Opacity = 1.0
            };

            Canvas.SetLeft(block, 100 + (e.BlockId % 5) * 50);
            Canvas.SetTop(block, e.FromY);
            GameCanvas.Children.Add(block);

            var animator = new AnimationController(_animationService);
            animator.PlayBlockFallingAnimation(e.BlockId, e.FromY, e.ToY, e.Duration, block);

            UpdateStatus($"Block {e.BlockId} falling animation started");
        }

        private void ViewModel_LineClearRequested(object? sender, LineClearAnimationEventArgs e)
        {
            // Create visual elements for line clear effect
            for (int i = 0; i < e.LineIndices.Length; i++)
            {
                var line = new Rectangle
                {
                    Width = GameCanvas.ActualWidth,
                    Height = 40,
                    Fill = new SolidColorBrush(Colors.LimeGreen),
                    Opacity = 1.0
                };

                Canvas.SetLeft(line, 0);
                Canvas.SetTop(line, 50 + (e.LineIndices[i] * 40));
                GameCanvas.Children.Add(line);

                var animator = new AnimationController(_animationService);
                animator.PlayLineClearAnimation(e.LineIndices, e.Duration, line);
            }

            UpdateStatus($"Line clear animation started for {e.LineIndices.Length} lines");
        }

        private void ViewModel_GameStateTransitionRequested(object? sender, GameStateTransitionEventArgs e)
        {
            var element = GameCanvas;
            var animator = new AnimationController(_animationService);

            if (e.StateName == "Start")
            {
                animator.PlayStartTransitionAnimation(element, e.Duration);
                UpdateStatus("Game started with transition animation");
            }
            else if (e.StateName == "End")
            {
                animator.PlayEndTransitionAnimation(element, e.Duration);
                UpdateStatus("Game ended with transition animation");
            }
        }

        private void ViewModel_UIStateTransitionRequested(object? sender, UIStateTransitionEventArgs e)
        {
            var element = GameCanvas;
            var animator = new AnimationController(_animationService);

            var fromOpacity = e.FromState == "Active" ? 1.0 : 0.5;
            var toOpacity = e.ToState == "Active" ? 1.0 : 0.5;

            animator.PlayOpacityFadeAnimation(fromOpacity, toOpacity, element, e.Duration);
            UpdateStatus($"UI state changed from {e.FromState} to {e.ToState}");
        }

        private void UpdateStatus(string message)
        {
            StatusText.Text = $"Status: {message}";
        }
    }
}
