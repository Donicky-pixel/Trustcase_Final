import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Smile } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useUser } from '@/contexts/UserContext';
import { useNotifications } from '@/contexts/NotificationContext';
import { Message, mockMessages, formatMessageTime } from '@/lib/notificationData';
import { mockClient, mockFreelancer } from '@/lib/mockData';

interface ChatRoomProps {
  contractId: string;
}

export function ChatRoom({ contractId }: ChatRoomProps) {
  const { currentRole, currentUser } = useUser();
  const { addNotification } = useNotifications();
  const [messages, setMessages] = useState<Message[]>(
    mockMessages.filter(m => m.contractId === contractId)
  );
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const otherParty = currentRole === 'client' ? mockFreelancer : mockClient;

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message: Message = {
      id: `msg-${Date.now()}`,
      contractId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      content: newMessage.trim(),
      timestamp: new Date().toISOString(),
      isOwn: true,
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');
    inputRef.current?.focus();

    // Simulate receiving a reply after 2 seconds
    setTimeout(() => {
      const replyMessage: Message = {
        id: `msg-${Date.now()}-reply`,
        contractId,
        senderId: otherParty.id,
        senderName: otherParty.name,
        senderAvatar: otherParty.avatar,
        content: getAutoReply(),
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, replyMessage]);
      
      // Add notification for the reply
      addNotification({
        type: 'new_message',
        title: '新訊息',
        message: `${otherParty.name}：${replyMessage.content.substring(0, 30)}...`,
        contractId,
        senderId: otherParty.id,
        senderName: otherParty.name,
        senderAvatar: otherParty.avatar,
      });
    }, 2000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Card className="shadow-card h-full flex flex-col">
      <CardHeader className="border-b border-border py-4">
        <CardTitle className="flex items-center gap-3 text-base">
          <Avatar className="h-8 w-8">
            <AvatarImage src={otherParty.avatar} alt={otherParty.name} />
            <AvatarFallback>{otherParty.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{otherParty.name}</div>
            <div className="text-xs text-muted-foreground font-normal">{otherParty.title}</div>
          </div>
          <div className="ml-auto flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-status-funded" />
            <span className="text-xs text-muted-foreground">線上</span>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwn = message.senderId === currentUser.id;
              
              return (
                <div
                  key={message.id}
                  className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}
                >
                  {!isOwn && (
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarImage src={message.senderAvatar} alt={message.senderName} />
                      <AvatarFallback>{message.senderName[0]}</AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} max-w-[70%]`}>
                    <div
                      className={`rounded-2xl px-4 py-2 ${
                        isOwn
                          ? 'bg-primary text-primary-foreground rounded-br-md'
                          : 'bg-muted rounded-bl-md'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap break-words">
                        {message.content}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground mt-1 px-1">
                      {formatMessageTime(message.timestamp)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t border-border p-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="flex-shrink-0 text-muted-foreground">
              <Paperclip className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="flex-shrink-0 text-muted-foreground">
              <Smile className="w-5 h-5" />
            </Button>
            <Input
              ref={inputRef}
              placeholder="輸入訊息..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              size="icon"
              className="flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Auto-reply messages for demo
function getAutoReply(): string {
  const replies = [
    '好的，我了解了！',
    '收到，我會盡快處理。',
    '謝謝您的回覆！',
    '沒問題，我會在今天完成這個部分。',
    '好的，如果有任何問題我會再跟您確認。',
  ];
  return replies[Math.floor(Math.random() * replies.length)];
}
