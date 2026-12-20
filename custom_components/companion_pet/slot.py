"""A value that can be replaced for a while."""

from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.event import async_call_later
from homeassistant.util import dt as dt_util


class Slot:
    """A value that can be replaced for a while.

    A value set without a time limit stays until the next change. One set with
    a limit is shown for that long, after which the slot falls back to the last
    value that had none.
    """

    def __init__(
        self, hass: HomeAssistant, value: str, on_change: Callable[[], None]
    ) -> None:
        """Initialize the slot."""
        self._hass = hass
        self._on_change = on_change
        self._cancel: CALLBACK_TYPE | None = None
        self._waiting = 0.0
        self.value = value
        self.lasting = value
        # When the value is over, once its time runs.
        self.ends: datetime | None = None

    @callback
    def set(self, value: str, duration: float, *, start: bool = True) -> None:
        """Show a value for a number of seconds, or until changed if 0.

        The time can be started later, for a value that is not visible yet.
        """
        self.stop()
        self.value = value
        if duration:
            self._waiting = duration
        else:
            self.lasting = value
        if start:
            self.start()
        self._on_change()

    @callback
    def start(self) -> None:
        """Start the time of the value, unless it already runs."""
        if self._waiting:
            self.ends = dt_util.utcnow() + timedelta(seconds=self._waiting)
            self._cancel = async_call_later(self._hass, self._waiting, self._expire)
            self._waiting = 0

    @callback
    def stop(self) -> None:
        """Cancel the pending fallback."""
        self._waiting = 0
        self.ends = None
        if self._cancel:
            self._cancel()
            self._cancel = None

    @callback
    def _expire(self, _now: Any) -> None:
        """Fall back to the lasting value."""
        self._cancel = None
        self.ends = None
        self.value = self.lasting
        self._on_change()
