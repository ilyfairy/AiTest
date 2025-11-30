using System;

namespace BlockGame.App.Services;

public interface IDispatcherService
{
    void Dispatch(Action action);
}
