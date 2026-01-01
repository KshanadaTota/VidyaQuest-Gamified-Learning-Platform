import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, Flame, Trophy, Target, BookOpen, Clock, 
  ArrowLeft, Zap, Award, Calendar, BarChart3, Star,
  Download, Share2, CheckCircle, XCircle, Percent
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AgentChatbot from '@/components/AgentChatbot';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

interface Profile {
  full_name: string | null;
  total_xp: number;
  current_level: number;
  streak_days: number;
  badges: string[];
  grade: number | null;
  school_name: string | null;
}

interface QuizAttempt {
  id: string;
  score: number;
  total_questions: number;
  xp_earned: number;
  completed_at: string;
  time_taken_seconds: number | null;
  quizzes: { title: string; subject_id: string } | null;
}

interface Subject {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      const [profileRes, attemptsRes, subjectsRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('quiz_attempts')
          .select('*, quizzes(title, subject_id)')
          .eq('user_id', user.id)
          .order('completed_at', { ascending: false })
          .limit(100),
        supabase
          .from('subjects')
          .select('*')
      ]);

      if (profileRes.data) setProfile(profileRes.data as Profile);
      if (attemptsRes.data) setAttempts(attemptsRes.data as QuizAttempt[]);
      if (subjectsRes.data) setSubjects(subjectsRes.data as Subject[]);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate comprehensive stats
  const stats = React.useMemo(() => {
    const totalQuizzes = attempts.length;
    const totalXP = attempts.reduce((sum, a) => sum + (a.xp_earned || 0), 0);
    const totalCorrect = attempts.reduce((sum, a) => sum + a.score, 0);
    const totalQuestions = attempts.reduce((sum, a) => sum + a.total_questions, 0);
    const avgScore = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    const perfectScores = attempts.filter(a => a.score === a.total_questions).length;
    const totalTime = attempts.reduce((sum, a) => sum + (a.time_taken_seconds || 0), 0);
    
    // Weekly stats
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weeklyAttempts = attempts.filter(a => new Date(a.completed_at) >= oneWeekAgo);
    const weeklyXP = weeklyAttempts.reduce((sum, a) => sum + (a.xp_earned || 0), 0);
    const weeklyQuizzes = weeklyAttempts.length;

    return {
      totalQuizzes,
      totalXP,
      avgScore,
      perfectScores,
      totalCorrect,
      totalQuestions,
      totalTime,
      weeklyXP,
      weeklyQuizzes
    };
  }, [attempts]);

  // XP and quiz activity over last 14 days
  const activityData = React.useMemo(() => {
    const days: { date: string; label: string; xp: number; quizzes: number }[] = [];
    const today = new Date();
    
    for (let i = 13; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        label: date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
        xp: 0,
        quizzes: 0
      });
    }

    attempts.forEach(attempt => {
      const attemptDate = new Date(attempt.completed_at).toISOString().split('T')[0];
      const dayData = days.find(d => d.date === attemptDate);
      if (dayData) {
        dayData.xp += attempt.xp_earned || 0;
        dayData.quizzes += 1;
      }
    });

    return days;
  }, [attempts]);

  // Subject performance breakdown
  const subjectStats = React.useMemo(() => {
    const subjectMap: Record<string, { 
      name: string; 
      attempts: number; 
      correct: number; 
      total: number; 
      xp: number 
    }> = {};

    attempts.forEach(attempt => {
      const subjectId = attempt.quizzes?.subject_id;
      if (!subjectId) return;
      
      const subject = subjects.find(s => s.id === subjectId);
      const name = subject?.name || 'Unknown';
      
      if (!subjectMap[subjectId]) {
        subjectMap[subjectId] = { name, attempts: 0, correct: 0, total: 0, xp: 0 };
      }
      subjectMap[subjectId].attempts++;
      subjectMap[subjectId].correct += attempt.score;
      subjectMap[subjectId].total += attempt.total_questions;
      subjectMap[subjectId].xp += attempt.xp_earned || 0;
    });

    return Object.values(subjectMap).map(s => ({
      ...s,
      accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0
    })).sort((a, b) => b.attempts - a.attempts);
  }, [attempts, subjects]);

  // Progress report data
  const progressReport = React.useMemo(() => {
    const now = new Date();
    const thisMonth = attempts.filter(a => {
      const d = new Date(a.completed_at);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    
    const lastMonth = attempts.filter(a => {
      const d = new Date(a.completed_at);
      const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return d.getMonth() === lastMonthDate.getMonth() && d.getFullYear() === lastMonthDate.getFullYear();
    });

    const thisMonthXP = thisMonth.reduce((sum, a) => sum + (a.xp_earned || 0), 0);
    const lastMonthXP = lastMonth.reduce((sum, a) => sum + (a.xp_earned || 0), 0);
    const xpGrowth = lastMonthXP > 0 ? Math.round(((thisMonthXP - lastMonthXP) / lastMonthXP) * 100) : 100;

    const thisMonthAvg = thisMonth.length > 0 
      ? Math.round(thisMonth.reduce((sum, a) => sum + (a.score / a.total_questions) * 100, 0) / thisMonth.length)
      : 0;
    const lastMonthAvg = lastMonth.length > 0 
      ? Math.round(lastMonth.reduce((sum, a) => sum + (a.score / a.total_questions) * 100, 0) / lastMonth.length)
      : 0;

    return {
      thisMonth: { quizzes: thisMonth.length, xp: thisMonthXP, avgScore: thisMonthAvg },
      lastMonth: { quizzes: lastMonth.length, xp: lastMonthXP, avgScore: lastMonthAvg },
      xpGrowth,
      scoreImprovement: thisMonthAvg - lastMonthAvg
    };
  }, [attempts]);

  const xpToNextLevel = (profile?.current_level || 1) * 500;
  const currentXPInLevel = (profile?.total_xp || 0) % 500;
  const levelProgress = (currentXPInLevel / 500) * 100;

  const generateReport = () => {
    const reportData = {
      student: profile?.full_name || 'Student',
      grade: profile?.grade,
      school: profile?.school_name,
      generatedAt: new Date().toLocaleDateString(),
      stats,
      subjectStats,
      progressReport
    };
    
    const reportText = `
VidyaQuest Progress Report
==========================
Student: ${reportData.student}
${reportData.grade ? `Grade: ${reportData.grade}` : ''}
${reportData.school ? `School: ${reportData.school}` : ''}
Generated: ${reportData.generatedAt}

OVERALL PERFORMANCE
-------------------
Total XP: ${stats.totalXP}
Current Level: ${profile?.current_level || 1}
Streak: ${profile?.streak_days || 0} days
Quizzes Completed: ${stats.totalQuizzes}
Average Score: ${stats.avgScore}%
Perfect Scores: ${stats.perfectScores}

THIS MONTH
----------
Quizzes: ${progressReport.thisMonth.quizzes}
XP Earned: ${progressReport.thisMonth.xp}
Average Score: ${progressReport.thisMonth.avgScore}%

SUBJECT BREAKDOWN
-----------------
${subjectStats.map(s => `${s.name}: ${s.attempts} quizzes, ${s.accuracy}% accuracy, ${s.xp} XP`).join('\n')}

Keep learning and growing! 🎓
    `.trim();

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VidyaQuest_Report_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: 'Report Downloaded',
      description: 'Your progress report has been saved.',
    });
  };

  const shareReport = async () => {
    const shareText = `📚 My VidyaQuest Progress:\n🎯 Level ${profile?.current_level || 1}\n⚡ ${stats.totalXP} XP\n🔥 ${profile?.streak_days || 0} day streak\n📊 ${stats.avgScore}% average score\n\nJoin me on VidyaQuest!`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My VidyaQuest Progress', text: shareText });
      } catch (e) {
        console.log('Share cancelled');
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      toast({ title: 'Copied!', description: 'Progress summary copied to clipboard.' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20 flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 pt-24">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-display text-3xl font-bold">My Dashboard</h1>
              <p className="text-muted-foreground">
                Welcome back, {profile?.full_name || 'Learner'}! 
                {profile?.grade && ` • Grade ${profile.grade}`}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={generateReport} className="gap-2">
              <Download className="w-4 h-4" />
              Download Report
            </Button>
            <Button variant="outline" size="sm" onClick={shareReport} className="gap-2">
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </div>
        </div>

        {/* Level & XP Banner */}
        <Card className="mb-8 overflow-hidden">
          <div className="hero-gradient p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                  <span className="text-4xl font-bold text-primary-foreground">{profile?.current_level || 1}</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-primary-foreground">Level {profile?.current_level || 1}</h2>
                  <p className="text-primary-foreground/80">
                    {currentXPInLevel} / 500 XP to Level {(profile?.current_level || 1) + 1}
                  </p>
                </div>
              </div>
              <div className="flex gap-6 text-primary-foreground">
                <div className="text-center">
                  <p className="text-3xl font-bold">{profile?.total_xp || 0}</p>
                  <p className="text-sm opacity-80">Total XP</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold">{profile?.streak_days || 0}</p>
                  <p className="text-sm opacity-80">Day Streak</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold">{stats.perfectScores}</p>
                  <p className="text-sm opacity-80">Perfect</p>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <Progress value={levelProgress} className="h-3 bg-white/20" />
            </div>
          </div>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="subjects">Subjects</TabsTrigger>
            <TabsTrigger value="report">Progress Report</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-green-500/20">
                      <Target className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.totalQuizzes}</p>
                      <p className="text-sm text-muted-foreground">Quizzes Done</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-blue-500/20">
                      <Percent className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.avgScore}%</p>
                      <p className="text-sm text-muted-foreground">Avg Score</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-purple-500/20">
                      <CheckCircle className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{stats.totalCorrect}</p>
                      <p className="text-sm text-muted-foreground">Correct Answers</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-orange-500/20">
                      <Clock className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold">{Math.round(stats.totalTime / 60)}</p>
                      <p className="text-sm text-muted-foreground">Minutes Spent</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Activity Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Learning Activity (Last 14 Days)
                </CardTitle>
                <CardDescription>Your daily XP and quiz completion</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activityData}>
                      <defs>
                        <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="label" 
                        tick={{ fontSize: 12 }} 
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis 
                        tick={{ fontSize: 12 }} 
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number, name: string) => [
                          value,
                          name === 'xp' ? 'XP Earned' : 'Quizzes'
                        ]}
                      />
                      <Area
                        type="monotone"
                        dataKey="xp"
                        stroke="hsl(var(--primary))"
                        fill="url(#xpGradient)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-secondary" />
                  Recent Quizzes
                </CardTitle>
              </CardHeader>
              <CardContent>
                {attempts.length > 0 ? (
                  <div className="space-y-3">
                    {attempts.slice(0, 6).map((attempt) => {
                      const percentage = Math.round((attempt.score / attempt.total_questions) * 100);
                      return (
                        <div key={attempt.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                              percentage >= 80 ? 'bg-green-500/20' : percentage >= 50 ? 'bg-yellow-500/20' : 'bg-red-500/20'
                            }`}>
                              {percentage >= 80 ? (
                                <CheckCircle className="w-6 h-6 text-green-600" />
                              ) : percentage >= 50 ? (
                                <Target className="w-6 h-6 text-yellow-600" />
                              ) : (
                                <XCircle className="w-6 h-6 text-red-600" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium">{attempt.quizzes?.title || 'Quiz'}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(attempt.completed_at).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">{attempt.score}/{attempt.total_questions}</p>
                            <Badge variant={percentage >= 80 ? 'default' : 'secondary'}>
                              +{attempt.xp_earned} XP
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-muted-foreground mb-4">No quizzes completed yet</p>
                    <Button onClick={() => navigate('/subjects')}>Start Learning</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subjects Tab */}
          <TabsContent value="subjects" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              {subjectStats.length > 0 ? (
                subjectStats.map((subject, idx) => (
                  <Card key={idx}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-bold text-lg">{subject.name}</h3>
                          <p className="text-sm text-muted-foreground">{subject.attempts} quizzes attempted</p>
                        </div>
                        <Badge variant="outline" className="text-lg px-3 py-1">
                          {subject.accuracy}%
                        </Badge>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Accuracy</span>
                            <span className="font-medium">{subject.accuracy}%</span>
                          </div>
                          <Progress value={subject.accuracy} className="h-2" />
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Correct Answers</span>
                          <span className="font-medium">{subject.correct} / {subject.total}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">XP Earned</span>
                          <span className="font-medium text-primary">{subject.xp} XP</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="md:col-span-2">
                  <CardContent className="py-12 text-center">
                    <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                    <p className="text-muted-foreground">Complete quizzes to see subject breakdown</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Subject Activity Bar Chart */}
            {subjectStats.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>XP by Subject</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={subjectStats}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                        />
                        <Bar dataKey="xp" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Progress Report Tab */}
          <TabsContent value="report" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Monthly Progress Report
                </CardTitle>
                <CardDescription>
                  Compare your performance this month vs last month
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Monthly Comparison */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="p-6 bg-primary/5 rounded-xl border border-primary/20">
                    <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      This Month
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Quizzes Completed</span>
                        <span className="font-bold">{progressReport.thisMonth.quizzes}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">XP Earned</span>
                        <span className="font-bold text-primary">{progressReport.thisMonth.xp}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Average Score</span>
                        <span className="font-bold">{progressReport.thisMonth.avgScore}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-muted/50 rounded-xl border">
                    <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Last Month
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Quizzes Completed</span>
                        <span className="font-bold">{progressReport.lastMonth.quizzes}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">XP Earned</span>
                        <span className="font-bold">{progressReport.lastMonth.xp}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Average Score</span>
                        <span className="font-bold">{progressReport.lastMonth.avgScore}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Growth Indicators */}
                <div className="grid md:grid-cols-2 gap-4">
                  <Card className="border-0 bg-muted/30">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${progressReport.xpGrowth >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                          <TrendingUp className={`w-6 h-6 ${progressReport.xpGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                        </div>
                        <div>
                          <p className={`text-2xl font-bold ${progressReport.xpGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {progressReport.xpGrowth >= 0 ? '+' : ''}{progressReport.xpGrowth}%
                          </p>
                          <p className="text-sm text-muted-foreground">XP Growth</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-0 bg-muted/30">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${progressReport.scoreImprovement >= 0 ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                          <Target className={`w-6 h-6 ${progressReport.scoreImprovement >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                        </div>
                        <div>
                          <p className={`text-2xl font-bold ${progressReport.scoreImprovement >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {progressReport.scoreImprovement >= 0 ? '+' : ''}{progressReport.scoreImprovement}%
                          </p>
                          <p className="text-sm text-muted-foreground">Score Improvement</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Summary */}
                <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-0">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-xl bg-primary/20">
                        <Award className="w-8 h-8 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-bold text-lg mb-2">Summary</h4>
                        <p className="text-muted-foreground">
                          {progressReport.xpGrowth > 0 
                            ? `Great job! You've earned ${progressReport.xpGrowth}% more XP this month. ` 
                            : progressReport.thisMonth.quizzes > 0 
                              ? `You're making progress! ` 
                              : `Start taking quizzes to track your progress. `}
                          {progressReport.scoreImprovement > 0 
                            ? `Your accuracy improved by ${progressReport.scoreImprovement}%!` 
                            : progressReport.thisMonth.avgScore >= 70 
                              ? `Keep up the good work with ${progressReport.thisMonth.avgScore}% average.` 
                              : `Focus on reviewing topics to improve your scores.`}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  <Button onClick={generateReport} className="gap-2">
                    <Download className="w-4 h-4" />
                    Download Full Report
                  </Button>
                  <Button variant="outline" onClick={shareReport} className="gap-2">
                    <Share2 className="w-4 h-4" />
                    Share with Parents/Teachers
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Badges Section */}
            {profile?.badges && profile.badges.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    Earned Badges
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {profile.badges.map((badge, idx) => (
                      <Badge key={idx} variant="outline" className="py-3 px-5 text-base gap-2">
                        🏆 {badge}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
      <AgentChatbot />
    </div>
  );
};

export default Dashboard;
