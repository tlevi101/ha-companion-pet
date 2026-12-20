"""Which of the animations a pet was asked for it plays."""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta

from homeassistant.const import STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import (
    CALLBACK_TYPE,
    Event,
    EventStateChangedData,
    HomeAssistant,
    callback,
)
from homeassistant.helpers.event import (
    async_call_later,
    async_track_point_in_utc_time,
    async_track_state_change_event,
)
from homeassistant.util import dt as dt_util

from .const import (
    ANIMATIONS,
    ATTR_ANIMATION,
    ATTR_UNTIL,
    ATTR_WHILE_ON,
    DEFAULT_ANIMATION,
    DURATION_TURN,
    PLAYED_AS_MOMENT,
    PLAYED_AS_QUEUE,
    PLAYED_AS_ROUTINE,
)
from .slot import Slot


def as_text(moment: datetime | None) -> str | None:
    """Return a time as the attributes show it: local, to the second."""
    return moment and dt_util.as_local(moment).isoformat(timespec="seconds")


@dataclass
class Request:
    """An animation in the queue, and what makes it leave."""

    animation: str
    while_on: str | None = None
    until: datetime | None = None

    def as_dict(self) -> dict[str, str | None]:
        """Return it for the storage and the attributes."""
        return {
            ATTR_ANIMATION: self.animation,
            ATTR_WHILE_ON: self.while_on,
            ATTR_UNTIL: as_text(self.until),
        }


class Playlist:
    """The animations a pet was asked for, in three layers.

    A moment, like waving, is shown at once and for a short time. Below it the
    requests in the queue take turns. The routine is what the pet does when
    nothing happens: it has a turn after every round, so that no request keeps
    the pet busy for hours.
    """

    def __init__(
        self,
        hass: HomeAssistant,
        durations: dict[str, int],
        on_change: Callable[[], None],
    ) -> None:
        """Initialize a pet that does nothing in particular."""
        self._hass = hass
        self._durations = durations
        self._on_change = on_change
        self._moment = Slot(hass, "", self._changed)
        self._routine = Slot(hass, DEFAULT_ANIMATION, self._changed)
        # In the order of their turns, the first one has it now. None stands
        # for the routine.
        self._turns: list[Request | None] = [None]
        self._cancel_turn: CALLBACK_TYPE | None = None
        self._turn_ends: datetime | None = None
        self._cancel_until: CALLBACK_TYPE | None = None
        self._cancel_watch: CALLBACK_TYPE | None = None

    @property
    def animation(self) -> str:
        """Return the animation to show."""
        if self._moment.value:
            return self._moment.value
        if request := self._turns[0]:
            return request.animation
        return self._routine.value

    @property
    def playing(self) -> tuple[str, datetime | None, str | None]:
        """Return how the animation is played, when it ends and what comes then.

        As things stand now. Whatever changes it first, like a moment or an
        entity that turns off, makes the pet tell it again.
        """
        turn = self._turns[0]
        following = next(
            (other for other in self._turns[1:] if self._is_active(other)), turn
        )
        if self._moment.value:
            return PLAYED_AS_MOMENT, self._moment.ends, self._shown(turn)
        if turn:
            ends = min(
                (end for end in (self._turn_ends, turn.until) if end), default=None
            )
            return PLAYED_AS_QUEUE, ends, self._shown(following)
        changes = []
        if self._routine.ends:
            changes.append((self._routine.ends, self._routine.lasting))
        if following and self._turn_ends:
            changes.append((self._turn_ends, following.animation))
        if not changes:
            return PLAYED_AS_ROUTINE, None, None
        return PLAYED_AS_ROUTINE, *min(changes)

    @property
    def lasting(self) -> str:
        """Return what the pet goes back to when everything else is over."""
        return self._routine.lasting

    @property
    def queue(self) -> list[dict[str, str | None]]:
        """Return the requests, in the order of their turns."""
        return [request.as_dict() for request in self._requests]

    @property
    def _requests(self) -> list[Request]:
        return [request for request in self._turns if request]

    def _shown(self, turn: Request | None) -> str:
        """Return what is shown when it is the turn of a request or the routine."""
        return turn.animation if turn else self._routine.value

    @callback
    def restore(self, lasting: str, queue: list[dict[str, str | None]]) -> None:
        """Continue as it was stored."""
        if lasting in ANIMATIONS:
            self._routine.value = self._routine.lasting = lasting
        requests = [
            Request(
                item[ATTR_ANIMATION],
                item[ATTR_WHILE_ON],
                item[ATTR_UNTIL] and dt_util.parse_datetime(item[ATTR_UNTIL]),
            )
            for item in queue
            if item[ATTR_ANIMATION] in ANIMATIONS
        ]
        self._turns = [*requests, None]
        self._leave(
            [request for request in requests if self._is_over(request)], notify=False
        )
        self._skip_inactive()
        self._start_turn()
        self._follow()

    @callback
    def stop(self) -> None:
        """Cancel everything that is scheduled."""
        self._moment.stop()
        self._routine.stop()
        for name in ("_cancel_turn", "_cancel_until", "_cancel_watch"):
            self._cancel(name)

    @callback
    def play(self, animation: str, duration: float) -> None:
        """Play an animation at once.

        Without a time limit it becomes the routine, and has a turn now.
        """
        if duration:
            self._moment.set(animation, duration)
            return
        self._moment.stop()
        self._moment.value = ""
        self._give_turn(None)
        self._routine.set(animation, 0)

    @callback
    def play_routine(self, animation: str, duration: float) -> None:
        """Play an animation when nothing else is to be shown."""
        self._routine.set(animation, duration, start=False)

    @callback
    def add(self, animation: str, while_on: str | None, duration: float) -> None:
        """Put an animation in the queue, or renew the request for it."""
        until = dt_util.utcnow() + timedelta(seconds=duration) if duration else None
        request = Request(animation, while_on, until)
        for i, other in enumerate(self._turns):
            if other and other.animation == animation:
                self._turns[i] = request
                break
        else:
            self._insert(request)
        self._skip_inactive()
        self._follow()
        self._changed()

    @callback
    def remove(self, animation: str | None = None) -> None:
        """Take an animation out of the queue, or all of them."""
        self._leave(
            [
                request
                for request in self._requests
                if animation in (None, request.animation)
            ]
        )

    @callback
    def _insert(self, request: Request) -> None:
        """Let a new request interrupt the routine, or have the next turn."""
        if self._turns[0]:
            self._turns.insert(1, request)
        else:
            self._turns.insert(0, request)
            self._start_turn()

    @callback
    def _leave(self, requests: list[Request], *, notify: bool = True) -> None:
        """Take requests out of the queue."""
        if not requests:
            return
        first = self._turns[0]
        self._turns = [turn for turn in self._turns if turn not in requests]
        if self._turns[0] is not first:
            self._skip_inactive(restart=True)
        if notify:
            self._follow()
            self._changed()

    def _is_active(self, turn: Request | None) -> bool:
        """Return if there is something to show: a sensor may be unavailable."""
        if not turn or not turn.while_on:
            return True
        state = self._hass.states.get(turn.while_on)
        return state is not None and state.state == STATE_ON

    def _is_over(self, request: Request) -> bool:
        """Return if a request has to leave the queue."""
        if request.until and request.until <= dt_util.utcnow():
            return True
        if not request.while_on or not (
            state := self._hass.states.get(request.while_on)
        ):
            return False
        return state.state not in (STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN)

    @callback
    def _give_turn(self, turn: Request | None) -> None:
        """Continue the round from here."""
        i = self._turns.index(turn)
        self._turns = self._turns[i:] + self._turns[:i]
        self._start_turn()

    @callback
    def _skip_inactive(self, *, restart: bool = False) -> None:
        """Move on to the first one that has something to show."""
        turn = next(turn for turn in self._turns if self._is_active(turn))
        if restart or turn is not self._turns[0]:
            self._give_turn(turn)

    @callback
    def _start_turn(self) -> None:
        """Let the next one have a turn after a while, if there is any."""
        self._cancel("_cancel_turn")
        self._turn_ends = None
        if len(self._turns) > 1:
            duration = self._durations[DURATION_TURN]
            self._turn_ends = dt_util.utcnow() + timedelta(seconds=duration)
            self._cancel_turn = async_call_later(self._hass, duration, self._end_turn)

    @callback
    def _end_turn(self, _now: datetime) -> None:
        """Let the next one have a turn."""
        self._cancel_turn = None
        self._turn_ends = None
        self._turns.append(self._turns.pop(0))
        self._skip_inactive(restart=True)
        self._changed()

    @callback
    def _follow(self) -> None:
        """Watch for what ends the requests in the queue."""
        self._cancel("_cancel_until")
        self._cancel("_cancel_watch")
        if ends := [request.until for request in self._requests if request.until]:
            self._cancel_until = async_track_point_in_utc_time(
                self._hass, self._time_is_up, min(ends)
            )
        if entities := {
            request.while_on for request in self._requests if request.while_on
        }:
            self._cancel_watch = async_track_state_change_event(
                self._hass, entities, self._watched_changed
            )

    @callback
    def _time_is_up(self, _now: datetime) -> None:
        """Take out what has been in the queue for long enough."""
        self._cancel_until = None
        self._leave([request for request in self._requests if self._is_over(request)])

    @callback
    def _watched_changed(self, event: Event[EventStateChangedData]) -> None:
        """Take out what is over, and bring back what is available again."""
        old, new = event.data["old_state"], event.data["new_state"]
        if old and new and old.state == new.state:
            return
        requests = [
            request
            for request in self._requests
            if request.while_on == event.data["entity_id"]
        ]
        if over := [request for request in requests if self._is_over(request)]:
            self._leave(over)
            return
        for request in requests:
            if self._is_active(request) and self._turns[0] is not request:
                self._turns.remove(request)
                self._insert(request)
        self._skip_inactive()
        self._changed()

    @callback
    def _cancel(self, name: str) -> None:
        """Cancel something that is scheduled."""
        if cancel := getattr(self, name):
            cancel()
            setattr(self, name, None)

    @callback
    def _changed(self) -> None:
        """Let the time of a routine run from when it is first seen."""
        if not self._moment.value and not self._turns[0]:
            self._routine.start()
        self._on_change()
