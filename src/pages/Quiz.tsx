import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Timer, CheckCircle, XCircle, Trophy, ArrowRight, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';

interface Question {
  id: string;
  question: string;
  question_hi: string | null;
  question_te: string | null;
  options: string[];
  order_index: number;
}

interface AnswerResult {
  is_correct: boolean;
  correct_answer: number;
  explanation: string | null;
  explanation_hi: string | null;
  explanation_te: string | null;
}

interface Quiz {
  id: string;
  title: string;
  title_hi: string | null;
  title_te: string | null;
  xp_reward: number;
  time_limit_seconds: number;
}

const QuizPage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const { toast } = useToast();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [answerResult, setAnswerResult] = useState<AnswerResult | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ type: 'quiz_not_found' | 'questions_failed' | 'network' | null; message: string } | null>(null);
  const [checkingAnswer, setCheckingAnswer] = useState(false);
  const [startTime] = useState(Date.now());

  const fetchQuiz = async () => {
    if (!quizId) {
      setError({ type: 'quiz_not_found', message: 'No quiz ID provided' });
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data: quizData, error: quizError } = await supabase
        .from('quizzes')
        .select('*')
        .eq('id', quizId)
        .maybeSingle();

      if (quizError) {
        console.error('Error fetching quiz:', quizError);
        if (quizError.message.includes('network') || quizError.message.includes('fetch')) {
          setError({ type: 'network', message: 'Unable to connect. Please check your internet connection.' });
        } else {
          setError({ type: 'quiz_not_found', message: 'Failed to load quiz data. Please try again.' });
        }
        setLoading(false);
        return;
      }

      if (!quizData) {
        setError({ type: 'quiz_not_found', message: 'This quiz does not exist or may have been removed.' });
        setLoading(false);
        return;
      }

      // Fetch questions via secure RPC that excludes correct_answer
      const { data: questionsData, error: questionsError } = await supabase
        .rpc('get_quiz_questions_for_student', { _quiz_id: quizId });

      if (questionsError) {
        console.error('Error fetching questions:', questionsError);
        setError({ type: 'questions_failed', message: 'Failed to load quiz questions. The quiz may not be ready yet.' });
        setLoading(false);
        return;
      }

      if (!questionsData || questionsData.length === 0) {
        setError({ type: 'questions_failed', message: 'This quiz has no questions yet. Please check back later.' });
        setLoading(false);
        return;
      }

      setQuiz(quizData);
      setQuestions(questionsData.map((q: { id: string; quiz_id: string; question: string; question_hi: string | null; question_te: string | null; options: unknown; order_index: number }) => ({
        ...q,
        options: Array.isArray(q.options) ? q.options : JSON.parse(q.options as string)
      })));
      setTimeLeft(quizData.time_limit_seconds);
      setLoading(false);
    } catch (err) {
      console.error('Unexpected error:', err);
      setError({ type: 'network', message: 'An unexpected error occurred. Please try again.' });
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (timeLeft > 0 && !isComplete) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft, isComplete]);

  const getLocalizedText = (en: string | null, hi: string | null, te: string | null) => {
    if (!en) return '';
    if (language === 'hi' && hi) return hi;
    if (language === 'te' && te) return te;
    return en;
  };

  const handleAnswer = async (index: number) => {
    if (showResult || checkingAnswer) return;
    
    setSelectedAnswer(index);
    setCheckingAnswer(true);
    
    // Use server-side function to check the answer securely
    const { data, error } = await supabase.rpc('check_quiz_answer', {
      _question_id: questions[currentIndex].id,
      _selected_answer: index
    });

    if (error) {
      console.error('Error checking answer:', error);
      setCheckingAnswer(false);
      return;
    }

    const result = data as unknown as AnswerResult;
    setAnswerResult(result);
    setShowResult(true);
    setCheckingAnswer(false);

    if (result.is_correct) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setAnswerResult(null);
    } else {
      handleComplete();
    }
  };

  const handleComplete = async () => {
    setIsComplete(true);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    const xpEarned = Math.floor((score / questions.length) * (quiz?.xp_reward || 50));

    if (user && quiz) {
      const { error } = await supabase.from('quiz_attempts').insert({
        user_id: user.id,
        quiz_id: quiz.id,
        score,
        total_questions: questions.length,
        time_taken_seconds: timeTaken,
        xp_earned: xpEarned,
      });

      if (error) {
        console.error('Error saving attempt:', error);
      } else {
        // Fetch current XP and update
        const { data: profileData } = await supabase
          .from('profiles')
          .select('total_xp')
          .eq('user_id', user.id)
          .single();
        
        if (profileData) {
          const newXp = (profileData.total_xp || 0) + xpEarned;
          const newLevel = Math.floor(newXp / 500) + 1;
          
          await supabase
            .from('profiles')
            .update({ total_xp: newXp, current_level: newLevel })
            .eq('user_id', user.id);
        }
      }
    }

    toast({
      title: `Quiz Complete! 🎉`,
      description: `You scored ${score}/${questions.length} and earned ${xpEarned} XP!`,
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24 pb-12">
          <div className="max-w-md mx-auto text-center">
            <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-10 h-10 text-destructive" />
            </div>
            <h1 className="font-display font-bold text-2xl mb-2">
              {error.type === 'quiz_not_found' && 'Quiz Not Found'}
              {error.type === 'questions_failed' && 'No Questions Available'}
              {error.type === 'network' && 'Connection Error'}
            </h1>
            <p className="text-muted-foreground mb-8">{error.message}</p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => navigate('/games')} variant="outline">
                Back to Games
              </Button>
              {error.type !== 'quiz_not_found' && (
                <Button onClick={fetchQuiz} className="gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isComplete) {
    const percentage = Math.round((score / questions.length) * 100);
    const xpEarned = Math.floor((score / questions.length) * (quiz?.xp_reward || 50));

    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24 pb-12">
          <div className="max-w-lg mx-auto text-center">
            <div className="w-24 h-24 hero-gradient rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-12 h-12 text-primary-foreground" />
            </div>
            <h1 className="font-display font-bold text-4xl mb-4">Quiz Complete!</h1>
            <p className="text-muted-foreground text-lg mb-8">
              Great job completing the quiz!
            </p>

            <div className="bg-card rounded-3xl border border-border p-8 mb-8">
              <div className="text-6xl font-bold text-primary mb-2">{percentage}%</div>
              <p className="text-muted-foreground mb-6">
                {score} out of {questions.length} correct
              </p>

              <div className="flex justify-center gap-4">
                <div className="bg-muted rounded-2xl px-6 py-4">
                  <div className="text-2xl font-bold text-primary">+{xpEarned}</div>
                  <div className="text-sm text-muted-foreground">XP Earned</div>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <Button
                onClick={() => navigate('/games')}
                variant="outline"
                className="flex-1 py-6 rounded-xl"
              >
                Back to Games
              </Button>
              <Button
                onClick={() => window.location.reload()}
                className="flex-1 hero-gradient text-primary-foreground py-6 rounded-xl"
              >
                Play Again
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 pt-24 pb-12 text-center">
          <h1 className="font-display font-bold text-2xl mb-4">No questions found</h1>
          <p className="text-muted-foreground mb-6">This quiz doesn't have any questions yet.</p>
          <Button onClick={() => navigate('/games')} variant="outline">
            Back to Games
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-12">
        <div className="max-w-2xl mx-auto">
          {/* Progress Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Timer className="w-5 h-5 text-primary" />
              <span className={`font-bold ${timeLeft < 60 ? 'text-destructive' : 'text-primary'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
            <div className="text-muted-foreground">
              Question {currentIndex + 1} of {questions.length}
            </div>
          </div>

          <Progress value={((currentIndex + 1) / questions.length) * 100} className="h-2 mb-8" />

          {/* Question Card */}
          <div className="bg-card rounded-3xl border border-border shadow-card p-8 mb-6">
            <h2 className="font-display font-bold text-2xl mb-8">
              {getLocalizedText(
                currentQuestion.question,
                currentQuestion.question_hi,
                currentQuestion.question_te
              )}
            </h2>

            <div className="space-y-4">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrect = answerResult && index === answerResult.correct_answer;
                const showCorrect = showResult && isCorrect;
                const showWrong = showResult && isSelected && !isCorrect;

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswer(index)}
                    disabled={showResult || checkingAnswer}
                    className={`w-full p-4 rounded-2xl text-left transition-all ${
                      showCorrect
                        ? 'bg-green-100 border-2 border-green-500 dark:bg-green-900/30'
                        : showWrong
                        ? 'bg-red-100 border-2 border-red-500 dark:bg-red-900/30'
                        : isSelected && checkingAnswer
                        ? 'bg-primary/10 border-2 border-primary animate-pulse'
                        : isSelected
                        ? 'bg-primary/10 border-2 border-primary'
                        : 'bg-muted hover:bg-primary/5 border-2 border-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{option}</span>
                      {checkingAnswer && isSelected && <Loader2 className="w-5 h-5 animate-spin" />}
                      {showCorrect && <CheckCircle className="w-6 h-6 text-green-500" />}
                      {showWrong && <XCircle className="w-6 h-6 text-red-500" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {showResult && answerResult?.explanation && (
              <div className="mt-6 p-4 bg-muted rounded-2xl">
                <p className="text-sm text-muted-foreground">
                  <strong>Explanation:</strong>{' '}
                  {getLocalizedText(
                    answerResult.explanation,
                    answerResult.explanation_hi,
                    answerResult.explanation_te
                  )}
                </p>
              </div>
            )}
          </div>

          {showResult && (
            <Button
              onClick={handleNext}
              className="w-full hero-gradient text-primary-foreground py-6 rounded-xl"
            >
              {currentIndex < questions.length - 1 ? (
                <>
                  Next Question <ArrowRight className="w-5 h-5 ml-2" />
                </>
              ) : (
                <>
                  See Results <Trophy className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizPage;