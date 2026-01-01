import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, Flame, Trophy, Target, BookOpen, Clock, 
  ArrowLeft, Zap, Award, Calendar, BarChart3, Star
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AgentChatbot from '@/components/AgentChatbot';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

interface Profile {
  full_name: string | null;
  total_xp: number;
  current_level: number;
  streak_days: number;
  badges: string[];
}

interface QuizAttempt {
  id: string;
  score: number;
  total_questions: number;
  xp_earned: number;
  completed_at: string;
  quizzes: { title: string; subject_id: string } | null;
}

interface SubjectStats {
  name: string;
  attempts: number;
  avgScore: number;
  totalXP: number;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { language } = useLanguage();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      const [profileRes, attemptsRes] = await Promise.all([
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
          .limit(50)
      ]);

      if (profileRes.data) {
        setProfile(profileRes.data as Profile);
      }
      if (attemptsRes.data) {
        setAttempts(attemptsRes.data as QuizAttempt[]);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats
  const totalQuizzes = attempts.length;
  const totalXPEarned = attempts.reduce((sum, a) => sum + (a.xp_earned || 0), 0);
  const avgScore = totalQuizzes > 0 
    ? Math.round(attempts.reduce((sum, a) => sum + (a.score / a.total_questions) * 100, 0) / totalQuizzes)
    : 0;
  const perfectScores = attempts.filter(a => a.score === a.total_questions).length;

  // XP over time (last 7 days)
  const xpOverTime = React.useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() - (6 - i));
      return {
        day: days[date.getDay()],
        date: date.toISOString().split('T')[0],
        xp: 0,
        quizzes: 0
      };
    });

    attempts.forEach(attempt => {
      const attemptDate = new Date(attempt.completed_at).toISOString().split('T')[0];
      const dayData = last7Days.find(d => d.date === attemptDate);
      if (dayData) {
        dayData.xp += attempt.xp_earned || 0;
        dayData.quizzes += 1;
      }
    });

    return last7Days;
  }, [attempts]);

  // Score distribution
  const scoreDistribution = React.useMemo(() => {
    const ranges = [
      { name: '0-50%', count: 0, color: 'hsl(var(--destructive))' },
      { name: '51-70%', count: 0, color: 'hsl(var(--warning, 45 93% 47%))' },
      { name: '71-90%', count: 0, color: 'hsl(var(--secondary))' },
      { name: '91-100%', count: 0, color: 'hsl(var(--primary))' }
    ];

    attempts.forEach(attempt => {
      const pct = (attempt.score / attempt.total_questions) * 100;
      if (pct <= 50) ranges[0].count++;
      else if (pct <= 70) ranges[1].count++;
      else if (pct <= 90) ranges[2].count++;
      else ranges[3].count++;
    });

    return ranges.filter(r => r.count > 0);
  }, [attempts]);

  // Subject performance
  const subjectPerformance = React.useMemo(() => {
    const subjectMap: Record<string, { attempts: number; totalScore: number; totalQuestions: number; xp: number }> = {};

    attempts.forEach(attempt => {
      const subjectId = attempt.quizzes?.subject_id || 'unknown';
      if (!subjectMap[subjectId]) {
        subjectMap[subjectId] = { attempts: 0, totalScore: 0, totalQuestions: 0, xp: 0 };
      }
      subjectMap[subjectId].attempts++;
      subjectMap[subjectId].totalScore += attempt.score;
      subjectMap[subjectId].totalQuestions += attempt.total_questions;
      subjectMap[subjectId].xp += attempt.xp_earned || 0;
    });

    return Object.entries(subjectMap).map(([id, data]) => ({
      subject: id.substring(0, 8),
      avgScore: Math.round((data.totalScore / data.totalQuestions) * 100),
      attempts: data.attempts,
      xp: data.xp
    })).slice(0, 5);
  }, [attempts]);

  const xpToNextLevel = (profile?.current_level || 1) * 500;
  const currentLevelProgress = ((profile?.total_xp || 0) % 500) / 5;

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(262 83% 58%)', 'hsl(var(--accent))'];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="font-display text-3xl font-bold">Progress Dashboard</h1>
            <p className="text-muted-foreground">Track your learning journey</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-primary/20">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{profile?.total_xp || 0}</p>
                  <p className="text-sm text-muted-foreground">Total XP</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-500/10 to-orange-500/5 border-orange-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-orange-500/20">
                  <Flame className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{profile?.streak_days || 0}</p>
                  <p className="text-sm text-muted-foreground">Day Streak</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-green-500/20">
                  <Target className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{totalQuizzes}</p>
                  <p className="text-sm text-muted-foreground">Quizzes Done</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-purple-500/20">
                  <Trophy className="w-6 h-6 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{avgScore}%</p>
                  <p className="text-sm text-muted-foreground">Avg Score</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Level Progress */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl hero-gradient flex items-center justify-center">
                  <span className="text-2xl font-bold text-primary-foreground">{profile?.current_level || 1}</span>
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg">Level {profile?.current_level || 1}</h3>
                  <p className="text-sm text-muted-foreground">
                    {(profile?.total_xp || 0) % 500} / 500 XP to Level {(profile?.current_level || 1) + 1}
                  </p>
                </div>
              </div>
              <Badge variant="secondary" className="gap-1">
                <Star className="w-3 h-3" /> {perfectScores} Perfect Scores
              </Badge>
            </div>
            <Progress value={currentLevelProgress} className="h-3" />
          </CardContent>
        </Card>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* XP Over Time */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                XP Earned (Last 7 Days)
              </CardTitle>
              <CardDescription>Your daily XP progress</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={xpOverTime}>
                    <defs>
                      <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="xp" 
                      stroke="hsl(var(--primary))" 
                      fillOpacity={1} 
                      fill="url(#xpGradient)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Score Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-secondary" />
                Score Distribution
              </CardTitle>
              <CardDescription>How you perform on quizzes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                {scoreDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={scoreDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="count"
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      >
                        {scoreDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    <p>Complete quizzes to see your score distribution</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quizzes Per Day & Subject Performance */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-orange-500" />
                Activity (Last 7 Days)
              </CardTitle>
              <CardDescription>Quizzes completed each day</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={xpOverTime}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="day" className="text-xs" />
                    <YAxis className="text-xs" allowDecimals={false} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }} 
                    />
                    <Bar dataKey="quizzes" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-purple-500" />
                Recent Activity
              </CardTitle>
              <CardDescription>Your latest quiz attempts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {attempts.length > 0 ? (
                  attempts.slice(0, 5).map((attempt) => (
                    <div key={attempt.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                          <BookOpen className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{attempt.quizzes?.title || 'Quiz'}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(attempt.completed_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-sm">{attempt.score}/{attempt.total_questions}</p>
                        <Badge variant="secondary" className="text-xs">
                          +{attempt.xp_earned} XP
                        </Badge>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Target className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No quizzes completed yet</p>
                    <Button 
                      variant="link" 
                      onClick={() => navigate('/subjects')}
                      className="mt-2"
                    >
                      Start learning →
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Badges */}
        {profile?.badges && profile.badges.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-500" />
                Earned Badges
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {profile.badges.map((badge, idx) => (
                  <Badge key={idx} variant="outline" className="py-2 px-4 text-base gap-2">
                    🏆 {badge}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      <Footer />
      <AgentChatbot />
    </div>
  );
};

export default Dashboard;
