import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I'm your AI study assistant. I can help you understand concepts, explain topics, create study materials, and answer questions about your uploaded documents. What would you like to learn about today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const { toast } = useToast();

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message,
          sessionId,
        }),
      });
      
      if (!response.ok) {
        throw new Error('Chat failed');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: data.response,
        timestamp: new Date()
      }]);
      if (data.sessionId && !sessionId) {
        setSessionId(data.sessionId);
      }
    },
    onError: (error) => {
      toast({
        title: "Chat failed",
        description: (error as Error).message,
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = { 
      role: 'user', 
      content: input,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    
    chatMutation.mutate(input);
    setInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: "Chat cleared! How can I help you study today?",
      timestamp: new Date()
    }]);
    setSessionId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">AI Chat Assistant</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Ask questions, get explanations, and receive personalized study help.
          </p>
        </div>
        <Button 
          variant="outline" 
          onClick={clearChat}
          data-testid="button-clear-chat"
        >
          <i className="fas fa-trash mr-2"></i>
          Clear Chat
        </Button>
      </div>

      <Card className="h-[calc(100vh-300px)]">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <i className="fas fa-robot text-primary-500"></i>
            <span>Study Assistant</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="h-full flex flex-col">
          {/* Chat Messages */}
          <ScrollArea className="flex-1 pr-4 mb-4" data-testid="chat-messages">
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'space-x-3'}`}>
                  {message.role === 'assistant' && (
                    <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <i className="fas fa-robot text-white"></i>
                    </div>
                  )}
                  
                  <div className={`max-w-3xl rounded-lg p-4 ${
                    message.role === 'user' 
                      ? 'bg-primary-500 text-white' 
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                  }`}>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    <p className={`text-xs mt-2 opacity-70 ${
                      message.role === 'user' ? 'text-primary-100' : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                  
                  {message.role === 'user' && (
                    <div className="w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <i className="fas fa-user text-white"></i>
                    </div>
                  )}
                </div>
              ))}
              
              {chatMutation.isPending && (
                <div className="flex space-x-3">
                  <div className="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-robot text-white"></i>
                  </div>
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 max-w-3xl">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          
          {/* Chat Input */}
          <div className="flex space-x-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your question here... (Press Enter to send)"
              className="flex-1"
              disabled={chatMutation.isPending}
              data-testid="input-chat"
            />
            <Button 
              onClick={handleSend}
              disabled={chatMutation.isPending || !input.trim()}
              className="bg-primary-500 hover:bg-primary-600 px-6"
              data-testid="button-send-message"
            >
              {chatMutation.isPending ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : (
                <i className="fas fa-paper-plane"></i>
              )}
            </Button>
          </div>

          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Tip: Ask me to explain concepts, help with homework, create study plans, or generate practice questions!
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
