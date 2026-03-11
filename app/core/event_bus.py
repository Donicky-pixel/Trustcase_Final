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
# Singleton instance
from typing import Dict, List, Callable, Any
import logging
import asyncio
import logging
from collections import defaultdict
from typing import Any, Callable, Awaitable

logger = logging.getLogger(__name__)

Handler = Callable[[dict], Awaitable[None]]


class EventBus:
    _instance = None

<<<<<<< HEAD
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(EventBus, cls).__new__(cls)
            cls._instance._subscribers: dict[str, list] = defaultdict(list)
        return cls._instance

    def __init__(self):
        # _subscribers already initialised in __new__; nothing else needed
        pass

    def subscribe(self, event_name: str, handler: Callable):
        """訂閱特定事件"""
        self._subscribers[event_name].append(handler)
        logger.info(f"Handler {handler.__name__} subscribed to {event_name}")

    async def publish(self, event: str, payload: Any) -> None:
        """Dispatch event to all registered handlers (dict payload)."""
=======
    def __init__(self):
        self._subscribers: dict[str, list[Handler]] = defaultdict(list)

    async def publish(self, event: str, payload: Any) -> None:
        """Dispatch event to all registered handlers."""
>>>>>>> origin/trustcase_dev_v2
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

<<<<<<< HEAD
    async def emit(self, event_name: str, *args, **kwargs):
        """發布事件（keyword args 版），非同步執行所有訂閱者"""
        handlers = self._subscribers.get(event_name, [])
        if not handlers:
            return

        logger.info(f"Emitting event {event_name} to {len(handlers)} handlers")
        tasks = [handler(*args, **kwargs) for handler in handlers]
=======
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(EventBus, cls).__new__(cls)
            cls._instance.subscribers: Dict[str, List[Callable]] = {}
        return cls._instance

    def subscribe(self, event_name: str, handler: Callable):
        """訂閱特定事件"""
        if event_name not in self.subscribers:
            self.subscribers[event_name] = []
        self.subscribers[event_name].append(handler)
        logger.info(f"Handler {handler.__name__} subscribed to {event_name}")

    async def emit(self, event_name: str, *args, **kwargs):
        """發布事件，非同步執行所有訂閱者"""
        if event_name not in self.subscribers:
            return

        handlers = self.subscribers[event_name]
        logger.info(f"Emitting event {event_name} to {len(handlers)} handlers")

        # 建立所有處理器的非同步任務
        tasks = [handler(*args, **kwargs) for handler in handlers]

        # 並行執行所有 handlers，不阻塞主流程
        # 注意：這裡使用 asyncio.create_task 或 gather
        # gather 會等待所有任務完成，若要完全不等待可改用 create_task (視需求而定)
        # 這裡為了簡單示範並行，使用 gather
>>>>>>> origin/trustcase_dev_v2
        return await asyncio.gather(*tasks, return_exceptions=True)


event_bus = EventBus()
