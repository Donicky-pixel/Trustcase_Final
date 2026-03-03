import asyncio
from typing import Dict, List, Callable, Any
import logging

logger = logging.getLogger(__name__)

class EventBus:
    _instance = None
    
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
        return await asyncio.gather(*tasks, return_exceptions=True)

event_bus = EventBus()
