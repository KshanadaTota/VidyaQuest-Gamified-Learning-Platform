import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, X, Send, Bot, User, Sparkles, Loader2, Zap, BookOpen, Target, Brain, TrendingUp, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
  toolActions?: ToolAction[];
}

interface ToolAction {
  tool: string;
  args: any;
  result: any;
}

const toolIcons: Record<string, React.ReactNode> = {
  get_student_progress: <TrendingUp className="w-3 h-3" />,
  recommend_quizzes: <Target className="w-3 h-3" />,
  get_subjects: <BookOpen className="w-3 h-3" />,
  create_study_plan: <Brain className="w-3 h-3" />,
  explain_topic: <Zap className="w-3 h-3" />,
  generate_practice_quiz: <Target className="w-3 h-3" />,
};

const toolLabels: Record<string, string> = {
  get_student_progress: "Checking Progress",
  recommend_quizzes: "Finding Quizzes",
  get_subjects: "Loading Subjects",
  create_study_plan: "Creating Plan",
  explain_topic: "Explaining Topic",
  generate_practice_quiz: "Generating Quiz",
};

const AgentChatbot = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTools, setActiveTools] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `🤖 Hello! I'm your VidyaQuest AI Agent - your personal learning companion!\n\nI can help you with:\n• 📊 Track your learning progress\n• 🎯 Recommend quizzes for practice\n• 📅 Create personalized study plans\n• 💡 Explain any topic in simple words\n\nJust ask me anything about your studies!`,
      isBot: true,
      timestamp: new Date(),
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const userInput = input;
    setInput('');
    setIsLoading(true);
    setActiveTools([]);

    try {
      const apiMessages = messages
        .filter((m) => m.id !== '1')
        .map((m) => ({
          role: m.isBot ? 'assistant' : 'user',
          content: m.text,
        }));
      apiMessages.push({ role: 'user', content: userInput });

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/agent-chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ 
            messages: apiMessages, 
            language,
            userId: user?.id 
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get response');
      }

      // Check for tool results in header
      const toolResultsHeader = response.headers.get('X-Tool-Results');
      let toolActions: ToolAction[] = [];
      if (toolResultsHeader) {
        try {
          toolActions = JSON.parse(toolResultsHeader);
          setActiveTools(toolActions.map(t => t.tool));
        } catch (e) {
          console.log('No tool results in header');
        }
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantText = '';
      const assistantId = (Date.now() + 1).toString();

      setMessages((prev) => [
        ...prev,
        { 
          id: assistantId, 
          text: '', 
          isBot: true, 
          timestamp: new Date(),
          toolActions: toolActions.length > 0 ? toolActions : undefined
        },
      ]);

      if (reader) {
        let buffer = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          
          let newlineIndex: number;
          while ((newlineIndex = buffer.indexOf('\n')) !== -1) {
            const line = buffer.slice(0, newlineIndex);
            buffer = buffer.slice(newlineIndex + 1);

            if (line.startsWith(':') || line.trim() === '') continue;
            if (!line.startsWith('data: ')) continue;

            const jsonStr = line.slice(6).trim();
            if (jsonStr === '[DONE]') break;

            try {
              const parsed = JSON.parse(jsonStr);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                assistantText += content;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, text: assistantText } : m
                  )
                );
              }
            } catch {
              // Incomplete JSON, continue
            }
          }
        }
      }

      setActiveTools([]);

      // Save to database if user is logged in
      if (user) {
        await supabase.from('chat_messages').insert([
          { user_id: user.id, message: userInput, is_bot: false },
          { user_id: user.id, message: assistantText, is_bot: true },
        ]);
      }
    } catch (error) {
      console.error('Agent chat error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to get response';
      
      if (errorMessage.includes('Rate limit')) {
        toast({
          title: 'Too many requests',
          description: 'Please wait a moment and try again.',
          variant: 'destructive',
        });
      } else if (errorMessage.includes('credits')) {
        toast({
          title: 'AI credits exhausted',
          description: 'Please add credits to continue using the AI agent.',
          variant: 'destructive',
        });
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: "I'm having trouble connecting right now. Please try again in a moment! 🔄",
          isBot: true,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
      setActiveTools([]);
    }
  };

  const quickActions = [
    { label: "📊 My Progress", prompt: "Show me my learning progress" },
    { label: "🎯 Quiz Me", prompt: "Recommend some quizzes for me" },
    { label: "📝 Practice Quiz", prompt: "Generate a practice quiz on science" },
    { label: "📅 Study Plan", prompt: "Create a study plan to improve my grades" },
  ];

  return (
    <>
      {/* Chat Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 z-50 w-16 h-16 hero-gradient rounded-full flex items-center justify-center shadow-glow hover:scale-110 transition-transform ${
          isOpen ? 'hidden' : 'flex'
        }`}
      >
        <Bot className="w-7 h-7 text-primary-foreground" />
        <span className="absolute -top-1 -right-1 w-6 h-6 bg-secondary rounded-full flex items-center justify-center animate-pulse">
          <Zap className="w-3 h-3 text-secondary-foreground" />
        </span>
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[420px] max-w-[calc(100vw-3rem)] bg-card rounded-3xl shadow-card border border-border overflow-hidden slide-up">
          {/* Header */}
          <div className="hero-gradient p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                <Bot className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-primary-foreground">VidyaQuest Agent</h3>
                  <Badge variant="secondary" className="text-xs bg-white/20 text-primary-foreground border-0">
                    <Sparkles className="w-3 h-3 mr-1" /> AI
                  </Badge>
                </div>
                <p className="text-primary-foreground/70 text-sm">Your intelligent learning companion</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
            >
              <X className="w-5 h-5 text-primary-foreground" />
            </button>
            <button
              onClick={() => navigate('/ai-tutor')}
              className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center hover:bg-white/30 transition-colors"
              title="Open full AI Tutor"
            >
              <Maximize2 className="w-5 h-5 text-primary-foreground" />
            </button>
          </div>

          {/* Active Tools Indicator */}
          {activeTools.length > 0 && (
            <div className="px-4 py-2 bg-muted/50 border-b border-border flex items-center gap-2 overflow-x-auto">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-xs text-muted-foreground">Using:</span>
              {activeTools.map((tool) => (
                <Badge key={tool} variant="outline" className="text-xs gap-1 shrink-0">
                  {toolIcons[tool]}
                  {toolLabels[tool]}
                </Badge>
              ))}
            </div>
          )}

          {/* Messages */}
          <div className="h-80 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div key={message.id} className="space-y-2">
                {/* Tool Actions Display */}
                {message.toolActions && message.toolActions.length > 0 && (
                  <div className="flex flex-wrap gap-1 ml-11">
                    {message.toolActions.map((action, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs gap-1">
                        {toolIcons[action.tool]}
                        {toolLabels[action.tool]}
                        <span className="text-green-600">✓</span>
                      </Badge>
                    ))}
                  </div>
                )}
                
                <div className={`flex gap-3 ${message.isBot ? '' : 'flex-row-reverse'}`}>
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      message.isBot ? 'hero-gradient' : 'bg-secondary'
                    }`}
                  >
                    {message.isBot ? (
                      <Bot className="w-5 h-5 text-primary-foreground" />
                    ) : (
                      <User className="w-5 h-5 text-secondary-foreground" />
                    )}
                  </div>
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      message.isBot
                        ? 'bg-muted rounded-tl-sm'
                        : 'hero-gradient text-primary-foreground rounded-tr-sm'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && messages[messages.length - 1]?.isBot === false && activeTools.length === 0 && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 hero-gradient">
                  <Bot className="w-5 h-5 text-primary-foreground" />
                </div>
                <div className="bg-muted p-3 rounded-2xl rounded-tl-sm">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Actions */}
          {messages.length <= 2 && !isLoading && (
            <div className="px-4 pb-2 flex flex-wrap gap-2">
              {quickActions.map((action) => (
                <Button
                  key={action.label}
                  variant="outline"
                  size="sm"
                  className="text-xs rounded-full"
                  onClick={() => {
                    setInput(action.prompt);
                    setTimeout(() => handleSend(), 100);
                  }}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-border">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything about your studies..."
                className="flex-1 rounded-xl bg-muted border-0"
                disabled={isLoading}
              />
              <Button 
                type="submit" 
                size="icon" 
                className="hero-gradient rounded-xl"
                disabled={isLoading || !input.trim()}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AgentChatbot;
