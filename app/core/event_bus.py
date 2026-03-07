# -*- coding: utf-8 -*-
"""
Lightweight synchronous Event Bus (matches classmate's core.event_bus pattern).
Usage:
    from core.event_bus import event_bus

    # Subscribe (in main.py lifespan):
    event_bus.subscribe("milestone_released", my_handler)

    # Publish (in service files):
    await event_bus.publish("milestone_released", {"freelancer_id": "..."})
"""
import asyncio
import logging
from collections import defaultdict
from typing import Any, Callable, Awaitable

logger = logging.getLogger(__name__)

Handler = Callable[[dict], Awaitable[None]]


class EventBus:
    def __init__(self):
        self._subscribers: dict[str, list[Handler]] = defaultdict(list)

    def subscribe(self, event: str, handler: Handler) -> None:
        """Register a handler for an event."""
        self._subscribers[event].append(handler)
        logger.info(f"[EventBus] Subscribed '{handler.__name__}' to '{event}'")

    async def publish(self, event: str, payload: Any) -> None:
        """Dispatch event to all registered handlers."""
        handlers = self._subscribers.get(event, [])
        if not handlers:
            logger.debug(f"[EventBus] No handlers for event '{event}'")
            return
        for handler in handlers:
            try:
                await handler(payload)
            except Exception as e:
                logger.error(
                    f"[EventBus] Handler '{handler.__name__}' failed for '{event}': {e}"
                )


# Singleton instance
event_bus = EventBus()
