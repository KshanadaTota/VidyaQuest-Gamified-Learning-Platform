import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bot, Send, User, Sparkles, Loader2, Zap, BookOpen, Target, Brain, 
  TrendingUp, ArrowLeft, Mic, MicOff, Play, GraduationCap, Lightbulb,
  FileQuestion, Clock, Trophy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
  toolActions?: ToolAction[];
  quiz?: GeneratedQuiz;
}

interface ToolAction {
  tool: string;
  args: any;
  result: any;
}

interface GeneratedQuiz {
  topic: string;
  questions: {
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  }[];
}

const toolIcons: Record<string, React.ReactNode> = {
  get_student_progress: <TrendingUp className="w-3 h-3" />,
  recommend_quizzes: <Target className="w-3 h-3" />,
  get_subjects: <BookOpen className="w-3 h-3" />,
  create_study_plan: <Brain className="w-3 h-3" />,
  explain_topic: <Zap className="w-3 h-3" />,
  generate_practice_quiz: <FileQuestion className="w-3 h-3" />,
};

const toolLabels: Record<string, string> = {
  get_student_progress: "Checking Progress",
  recommend_quizzes: "Finding Quizzes",
  get_subjects: "Loading Subjects",
  create_study_plan: "Creating Plan",
  explain_topic: "Explaining Topic",
  generate_practice_quiz: "Generating Quiz",
};

const lessonRecommendations = [
  { icon: "🧮", title: "Mathematics Basics", description: "Fractions, Decimals & Percentages", difficulty: "Easy", duration: "20 min" },
  { icon: "🔬", title: "Science Fundamentals", description: "Matter and Its Properties", difficulty: "Medium", duration: "25 min" },
  { icon: "📚", title: "English Grammar", description: "Parts of Speech Mastery", difficulty: "Easy", duration: "15 min" },
  { icon: "🌍", title: "Social Studies", description: "Indian Geography Overview", difficulty: "Medium", duration: "30 min" },
];

const AITutor = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTools, setActiveTools] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `🎓 Welcome to your Personal AI Tutor!\n\nI'm here to help you learn and grow. I can:\n\n• 📊 Track your progress & celebrate achievements\n• 🎯 Recommend personalized quizzes\n• 📝 Generate practice quizzes on any topic\n• 📅 Create custom study plans\n• 💡 Explain complex topics simply\n\nWhat would you like to learn today?`,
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

  const handleSend = async (customInput?: string) => {
    const messageText = customInput || input;
    if (!messageText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!customInput) setInput('');
    setIsLoading(true);
    setActiveTools([]);

    try {
      const apiMessages = messages
        .filter((m) => m.id !== '1')
        .map((m) => ({
          role: m.isBot ? 'assistant' : 'user',
          content: m.text,
        }));
      apiMessages.push({ role: 'user', content: messageText });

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
      let generatedQuiz: GeneratedQuiz | undefined;
      
      if (toolResultsHeader) {
        try {
          toolActions = JSON.parse(toolResultsHeader);
          setActiveTools(toolActions.map(t => t.tool));
          
          // Check for generated quiz
          const quizAction = toolActions.find(t => t.tool === 'generate_practice_quiz');
          if (quizAction?.result?.quiz) {
            generatedQuiz = quizAction.result.quiz;
          }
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
          toolActions: toolActions.length > 0 ? toolActions : undefined,
          quiz: generatedQuiz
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
          { user_id: user.id, message: messageText, is_bot: false },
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
          text: "I'm having trouble connecting right now. Please try again! 🔄",
          isBot: true,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
      setActiveTools([]);
    }
  };

  const toggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({
        title: 'Voice input not supported',
        description: 'Your browser does not support voice input.',
        variant: 'destructive',
      });
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => {
      setIsListening(false);
      toast({
        title: 'Voice input error',
        description: 'Could not understand audio. Please try again.',
        variant: 'destructive',
      });
    };
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };

    recognition.start();
  };

  const quickActions = [
    { label: "📊 Check Progress", prompt: "Show me my learning progress and stats" },
    { label: "🎯 Recommend Quizzes", prompt: "Recommend some quizzes for me to practice" },
    { label: "📝 Practice Quiz", prompt: "Generate a practice quiz on photosynthesis" },
    { label: "📅 Study Plan", prompt: "Create a 7-day study plan to prepare for exams" },
    { label: "💡 Explain Fractions", prompt: "Explain fractions with simple examples" },
    { label: "🔬 Science Help", prompt: "Help me understand Newton's laws of motion" },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-card border-b border-border p-4">
          <div className="container mx-auto flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 hero-gradient rounded-xl flex items-center justify-center">
                <Bot className="w-7 h-7 text-primary-foreground" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display font-bold text-xl">AI Tutor</h1>
                  <Badge className="bg-primary/20 text-primary border-0">
                    <Sparkles className="w-3 h-3 mr-1" /> Powered by AI
                  </Badge>
                </div>
                <p className="text-muted-foreground text-sm">Your personal learning assistant</p>
              </div>
            </div>
          </div>
        </header>

        {/* Active Tools Indicator */}
        {activeTools.length > 0 && (
          <div className="px-4 py-2 bg-muted/50 border-b border-border flex items-center gap-2 overflow-x-auto">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <span className="text-xs text-muted-foreground">Working on:</span>
            {activeTools.map((tool) => (
              <Badge key={tool} variant="outline" className="text-xs gap-1 shrink-0">
                {toolIcons[tool]}
                {toolLabels[tool]}
              </Badge>
            ))}
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((message) => (
              <div key={message.id} className="space-y-3">
                {/* Tool Actions Display */}
                {message.toolActions && message.toolActions.length > 0 && (
                  <div className="flex flex-wrap gap-1 ml-12">
                    {message.toolActions.map((action, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs gap-1">
                        {toolIcons[action.tool]}
                        {toolLabels[action.tool]}
                        <span className="text-green-600">✓</span>
                      </Badge>
                    ))}
                  </div>
                )}
                
                <div className={`flex gap-4 ${message.isBot ? '' : 'flex-row-reverse'}`}>
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      message.isBot ? 'hero-gradient' : 'bg-secondary'
                    }`}
                  >
                    {message.isBot ? (
                      <Bot className="w-6 h-6 text-primary-foreground" />
                    ) : (
                      <User className="w-6 h-6 text-secondary-foreground" />
                    )}
                  </div>
                  <div
                    className={`max-w-[85%] p-4 rounded-2xl ${
                      message.isBot
                        ? 'bg-card border border-border rounded-tl-sm'
                        : 'hero-gradient text-primary-foreground rounded-tr-sm'
                    }`}
                  >
                    <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{message.text}</p>
                  </div>
                </div>

                {/* Generated Quiz Display */}
                {message.quiz && (
                  <div className="ml-14 mt-4">
                    <Card className="border-primary/30 bg-primary/5">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <FileQuestion className="w-5 h-5 text-primary" />
                          Practice Quiz: {message.quiz.topic}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {message.quiz.questions.map((q, idx) => (
                          <div key={idx} className="p-3 bg-card rounded-lg border">
                            <p className="font-medium text-sm mb-2">Q{idx + 1}: {q.question}</p>
                            <div className="space-y-1">
                              {q.options.map((opt, optIdx) => (
                                <div 
                                  key={optIdx} 
                                  className={`text-xs p-2 rounded ${
                                    optIdx === q.correctAnswer 
                                      ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' 
                                      : 'bg-muted'
                                  }`}
                                >
                                  {String.fromCharCode(65 + optIdx)}. {opt}
                                </div>
                              ))}
                            </div>
                            <p className="text-xs text-muted-foreground mt-2 italic">
                              💡 {q.explanation}
                            </p>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            ))}
            
            {isLoading && messages[messages.length - 1]?.isBot === false && activeTools.length === 0 && (
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 hero-gradient">
                  <Bot className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="bg-card border border-border p-4 rounded-2xl rounded-tl-sm">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Quick Actions */}
        {messages.length <= 2 && !isLoading && (
          <div className="px-4 py-3 border-t border-border bg-muted/30">
            <div className="max-w-3xl mx-auto">
              <p className="text-xs text-muted-foreground mb-2">Quick actions:</p>
              <div className="flex flex-wrap gap-2">
                {quickActions.map((action) => (
                  <Button
                    key={action.label}
                    variant="outline"
                    size="sm"
                    className="text-xs rounded-full"
                    onClick={() => handleSend(action.prompt)}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="border-t border-border bg-card p-4">
          <div className="max-w-3xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-3"
            >
              <Button
                type="button"
                variant={isListening ? 'default' : 'outline'}
                size="icon"
                className={`shrink-0 rounded-xl ${isListening ? 'animate-pulse bg-red-500 hover:bg-red-600' : ''}`}
                onClick={toggleVoiceInput}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </Button>
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything about your studies..."
                className="flex-1 rounded-xl bg-muted border-0 h-12"
                disabled={isLoading}
              />
              <Button 
                type="submit" 
                size="icon" 
                className="hero-gradient rounded-xl h-12 w-12"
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
      </div>

      {/* Sidebar - Lesson Recommendations */}
      <aside className="hidden lg:flex flex-col w-80 border-l border-border bg-card/50">
        <div className="p-4 border-b border-border">
          <h2 className="font-display font-bold flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            Recommended Lessons
          </h2>
          <p className="text-xs text-muted-foreground mt-1">Based on your progress</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {lessonRecommendations.map((lesson, idx) => (
            <Card 
              key={idx} 
              className="cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => handleSend(`Tell me about ${lesson.title}: ${lesson.description}`)}
            >
              <CardContent className="p-4">
                <div className="flex gap-3">
                  <span className="text-2xl">{lesson.icon}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm truncate">{lesson.title}</h3>
                    <p className="text-xs text-muted-foreground truncate">{lesson.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-xs">
                        {lesson.difficulty}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {lesson.duration}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="p-4 border-t border-border">
          <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-0">
            <CardContent className="p-4 text-center">
              <Trophy className="w-8 h-8 mx-auto text-yellow-500 mb-2" />
              <p className="font-medium text-sm">Daily Goal</p>
              <p className="text-xs text-muted-foreground">Complete 3 lessons today!</p>
              <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full w-1/3 hero-gradient rounded-full" />
              </div>
              <p className="text-xs text-muted-foreground mt-1">1 of 3 completed</p>
            </CardContent>
          </Card>
        </div>
      </aside>
    </div>
  );
};

export default AITutor;
