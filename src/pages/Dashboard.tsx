import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, Flame, Trophy, Target, BookOpen, Clock, 
  ArrowLeft, Zap, Award, Calendar, BarChart3, Star,
  Download, Share2, CheckCircle, XCircle, Percent, FileText, Printer
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AgentChatbot from '@/components/AgentChatbot';
import {
  AreaChart, Area, BarChart, Bar,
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

interface Certificate {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: string;
  earned: boolean;
  earnedDate?: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const certificateRef = useRef<HTMLDivElement>(null);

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

  // Certificates based on achievements
  const certificates = React.useMemo((): Certificate[] => {
    const totalXP = profile?.total_xp || 0;
    const level = profile?.current_level || 1;
    const streak = profile?.streak_days || 0;
    
    return [
      {
        id: 'first-quiz',
        title: 'First Steps',
        description: 'Completed your first quiz',
        icon: '🎯',
        requirement: 'Complete 1 quiz',
        earned: stats.totalQuizzes >= 1,
        earnedDate: stats.totalQuizzes >= 1 ? attempts[attempts.length - 1]?.completed_at : undefined
      },
      {
        id: 'quiz-master',
        title: 'Quiz Master',
        description: 'Completed 10 quizzes',
        icon: '📚',
        requirement: 'Complete 10 quizzes',
        earned: stats.totalQuizzes >= 10,
      },
      {
        id: 'perfect-score',
        title: 'Perfectionist',
        description: 'Achieved a perfect score',
        icon: '⭐',
        requirement: 'Get 100% on any quiz',
        earned: stats.perfectScores >= 1,
      },
      {
        id: 'xp-500',
        title: 'Rising Star',
        description: 'Earned 500 XP',
        icon: '🌟',
        requirement: 'Earn 500 XP total',
        earned: totalXP >= 500,
      },
      {
        id: 'xp-1000',
        title: 'XP Champion',
        description: 'Earned 1000 XP',
        icon: '🏆',
        requirement: 'Earn 1000 XP total',
        earned: totalXP >= 1000,
      },
      {
        id: 'level-5',
        title: 'Level 5 Scholar',
        description: 'Reached Level 5',
        icon: '🎓',
        requirement: 'Reach Level 5',
        earned: level >= 5,
      },
      {
        id: 'streak-7',
        title: 'Weekly Warrior',
        description: '7 day learning streak',
        icon: '🔥',
        requirement: 'Maintain 7 day streak',
        earned: streak >= 7,
      },
      {
        id: 'streak-30',
        title: 'Dedicated Learner',
        description: '30 day learning streak',
        icon: '💪',
        requirement: 'Maintain 30 day streak',
        earned: streak >= 30,
      },
    ];
  }, [profile, stats, attempts]);

  const earnedCertificates = certificates.filter(c => c.earned);

  // Activity data for charts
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

  // Subject performance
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

  // Progress report calculations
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

  const printCertificate = () => {
    if (!certificateRef.current) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast({ title: 'Error', description: 'Please allow popups to print certificate', variant: 'destructive' });
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>VidyaQuest Certificate</title>
        <style>
          @page { size: landscape; margin: 0; }
          body { 
            margin: 0; 
            padding: 40px; 
            font-family: 'Georgia', serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .certificate {
            background: white;
            padding: 60px 80px;
            border-radius: 20px;
            box-shadow: 0 25px 50px rgba(0,0,0,0.3);
            text-align: center;
            max-width: 900px;
            border: 8px solid #667eea;
            position: relative;
          }
          .certificate::before {
            content: '';
            position: absolute;
            top: 20px;
            left: 20px;
            right: 20px;
            bottom: 20px;
            border: 2px solid #e0e0e0;
            border-radius: 10px;
            pointer-events: none;
          }
          .logo { font-size: 28px; color: #667eea; margin-bottom: 20px; font-weight: bold; }
          .title { font-size: 48px; color: #333; margin: 20px 0; font-weight: bold; }
          .subtitle { font-size: 20px; color: #666; margin: 10px 0; }
          .recipient { font-size: 36px; color: #667eea; margin: 30px 0; font-style: italic; }
          .achievement { font-size: 24px; color: #333; margin: 20px 0; }
          .icon { font-size: 80px; margin: 20px 0; }
          .date { font-size: 16px; color: #888; margin-top: 40px; }
          .footer { display: flex; justify-content: space-between; margin-top: 50px; padding-top: 30px; border-top: 2px solid #eee; }
          .signature { text-align: center; }
          .signature-line { width: 200px; border-bottom: 2px solid #333; margin: 0 auto 10px; }
          .signature-text { font-size: 14px; color: #666; }
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="logo">🎮 VidyaQuest</div>
          <div class="title">Certificate of Achievement</div>
          <div class="subtitle">This is to certify that</div>
          <div class="recipient">${profile?.full_name || 'Student'}</div>
          <div class="subtitle">has successfully earned the</div>
          <div class="icon">${selectedCertificate?.icon}</div>
          <div class="achievement">"${selectedCertificate?.title}"</div>
          <div class="subtitle">${selectedCertificate?.description}</div>
          <div class="date">Awarded on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
          <div class="footer">
            <div class="signature">
              <div class="signature-line"></div>
              <div class="signature-text">VidyaQuest Academy</div>
            </div>
            <div class="signature">
              <div class="signature-line"></div>
              <div class="signature-text">Date of Issue</div>
            </div>
          </div>
        </div>
        <script>
          window.onload = function() { window.print(); window.close(); }
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const generateReport = () => {
    const reportText = `
VidyaQuest Progress Report
==========================
Student: ${profile?.full_name || 'Student'}
${profile?.grade ? `Grade: ${profile.grade}` : ''}
${profile?.school_name ? `School: ${profile.school_name}` : ''}
Generated: ${new Date().toLocaleDateString()}

OVERALL PERFORMANCE
-------------------
Total XP: ${profile?.total_xp || 0}
Current Level: ${profile?.current_level || 1}
Streak: ${profile?.streak_days || 0} days
Quizzes Completed: ${stats.totalQuizzes}
Average Score: ${stats.avgScore}%
Perfect Scores: ${stats.perfectScores}

CERTIFICATES EARNED
-------------------
${earnedCertificates.map(c => `${c.icon} ${c.title} - ${c.description}`).join('\n') || 'No certificates earned yet'}

THIS MONTH
----------
Quizzes: ${progressReport.thisMonth.quizzes}
XP Earned: ${progressReport.thisMonth.xp}
Average Score: ${progressReport.thisMonth.avgScore}%

Keep learning and growing! 🎓
    `.trim();

    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VidyaQuest_Report_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast({ title: 'Report Downloaded', description: 'Your progress report has been saved.' });
  };

  const shareReport = async () => {
    const shareText = `📚 My VidyaQuest Progress:\n🎯 Level ${profile?.current_level || 1}\n⚡ ${profile?.total_xp || 0} XP\n🔥 ${profile?.streak_days || 0} day streak\n📊 ${stats.avgScore}% avg score\n🏆 ${earnedCertificates.length} certificates\n\nJoin me on VidyaQuest!`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My VidyaQuest Progress', text: shareText });
      } catch {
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
        <div className="container mx-auto px-4 pt-24 pb-8 flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 pt-20 pb-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 mt-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold">My Dashboard</h1>
              <p className="text-muted-foreground text-sm md:text-base">
                Welcome, {profile?.full_name || 'Learner'}! 
                {profile?.grade && ` • Grade ${profile.grade}`}
              </p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={generateReport} className="gap-2">
              <Download className="w-4 h-4" />
              Report
            </Button>
            <Button variant="outline" size="sm" onClick={shareReport} className="gap-2">
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </div>
        </div>

        {/* Level & XP Banner */}
        <Card className="mb-6 overflow-hidden">
          <div className="hero-gradient p-4 md:p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                  <span className="text-2xl md:text-4xl font-bold text-primary-foreground">{profile?.current_level || 1}</span>
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-primary-foreground">Level {profile?.current_level || 1}</h2>
                  <p className="text-primary-foreground/80 text-sm md:text-base">
                    {currentXPInLevel} / 500 XP to next level
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 md:gap-6 text-primary-foreground">
                <div className="text-center">
                  <p className="text-xl md:text-3xl font-bold">{profile?.total_xp || 0}</p>
                  <p className="text-xs md:text-sm opacity-80">Total XP</p>
                </div>
                <div className="text-center">
                  <p className="text-xl md:text-3xl font-bold">{profile?.streak_days || 0}</p>
                  <p className="text-xs md:text-sm opacity-80">Day Streak</p>
                </div>
                <div className="text-center">
                  <p className="text-xl md:text-3xl font-bold">{earnedCertificates.length}</p>
                  <p className="text-xs md:text-sm opacity-80">Certificates</p>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <Progress value={levelProgress} className="h-3 bg-white/20" />
            </div>
          </div>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full max-w-lg grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="subjects">Subjects</TabsTrigger>
            <TabsTrigger value="certificates">Certificates</TabsTrigger>
            <TabsTrigger value="report">Report</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              <Card>
                <CardContent className="pt-4 md:pt-6">
                  <div className="flex items-center gap-2 md:gap-3">
                    <div className="p-2 md:p-3 rounded-xl bg-green-500/20">
                      <Target className="w-5 h-5 md:w-6 md:h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-lg md:text-2xl font-bold">{stats.totalQuizzes}</p>
                      <p className="text-xs md:text-sm text-muted-foreground">Quizzes</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-4 md:pt-6">
                  <div className="flex items-center gap-2 md:gap-3">
                    <div className="p-2 md:p-3 rounded-xl bg-blue-500/20">
                      <Percent className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-lg md:text-2xl font-bold">{stats.avgScore}%</p>
                      <p className="text-xs md:text-sm text-muted-foreground">Avg Score</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-4 md:pt-6">
                  <div className="flex items-center gap-2 md:gap-3">
                    <div className="p-2 md:p-3 rounded-xl bg-purple-500/20">
                      <CheckCircle className="w-5 h-5 md:w-6 md:h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-lg md:text-2xl font-bold">{stats.totalCorrect}</p>
                      <p className="text-xs md:text-sm text-muted-foreground">Correct</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-4 md:pt-6">
                  <div className="flex items-center gap-2 md:gap-3">
                    <div className="p-2 md:p-3 rounded-xl bg-orange-500/20">
                      <Star className="w-5 h-5 md:w-6 md:h-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-lg md:text-2xl font-bold">{stats.perfectScores}</p>
                      <p className="text-xs md:text-sm text-muted-foreground">Perfect</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Activity Chart */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Learning Activity (14 Days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-56 md:h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activityData}>
                      <defs>
                        <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="label" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px'
                        }}
                        formatter={(value: number) => [`${value} XP`, 'XP Earned']}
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
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                  <Clock className="w-5 h-5 text-secondary" />
                  Recent Quizzes
                </CardTitle>
              </CardHeader>
              <CardContent>
                {attempts.length > 0 ? (
                  <div className="space-y-2 md:space-y-3">
                    {attempts.slice(0, 5).map((attempt) => {
                      const percentage = Math.round((attempt.score / attempt.total_questions) * 100);
                      return (
                        <div key={attempt.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              percentage >= 80 ? 'bg-green-500/20' : percentage >= 50 ? 'bg-yellow-500/20' : 'bg-red-500/20'
                            }`}>
                              {percentage >= 80 ? (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              ) : percentage >= 50 ? (
                                <Target className="w-5 h-5 text-yellow-600" />
                              ) : (
                                <XCircle className="w-5 h-5 text-red-600" />
                              )}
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
                            <Badge variant="secondary" className="text-xs">+{attempt.xp_earned} XP</Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground text-sm mb-3">No quizzes completed yet</p>
                    <Button size="sm" onClick={() => navigate('/subjects')}>Start Learning</Button>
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
                          <p className="text-sm text-muted-foreground">{subject.attempts} quizzes</p>
                        </div>
                        <Badge variant="outline" className="text-lg px-3 py-1">{subject.accuracy}%</Badge>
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

            {subjectStats.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>XP by Subject</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-56 md:h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={subjectStats}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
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

          {/* Certificates Tab */}
          <TabsContent value="certificates" className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {certificates.map((cert) => (
                <Card 
                  key={cert.id} 
                  className={`transition-all ${cert.earned ? 'border-primary/50 bg-primary/5' : 'opacity-60 grayscale'}`}
                >
                  <CardContent className="pt-6 text-center">
                    <div className="text-5xl mb-3">{cert.icon}</div>
                    <h3 className="font-bold text-lg mb-1">{cert.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{cert.description}</p>
                    <p className="text-xs text-muted-foreground mb-4">{cert.requirement}</p>
                    
                    {cert.earned ? (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            className="gap-2"
                            onClick={() => setSelectedCertificate(cert)}
                          >
                            <Printer className="w-4 h-4" />
                            Print Certificate
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Certificate Preview</DialogTitle>
                          </DialogHeader>
                          <div 
                            ref={certificateRef}
                            className="bg-gradient-to-br from-primary/10 to-secondary/10 p-8 rounded-xl border-4 border-primary/30 text-center"
                          >
                            <p className="text-primary font-bold text-xl mb-2">🎮 VidyaQuest</p>
                            <h2 className="text-3xl font-bold mb-2">Certificate of Achievement</h2>
                            <p className="text-muted-foreground mb-4">This is to certify that</p>
                            <p className="text-2xl font-bold text-primary mb-4">{profile?.full_name || 'Student'}</p>
                            <p className="text-muted-foreground mb-2">has successfully earned</p>
                            <div className="text-6xl my-4">{cert.icon}</div>
                            <h3 className="text-2xl font-bold mb-2">"{cert.title}"</h3>
                            <p className="text-muted-foreground mb-4">{cert.description}</p>
                            <p className="text-sm text-muted-foreground">
                              Awarded on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                          </div>
                          <div className="flex justify-end gap-2 mt-4">
                            <Button onClick={printCertificate} className="gap-2">
                              <Printer className="w-4 h-4" />
                              Print
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    ) : (
                      <Badge variant="secondary">Locked</Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-0">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <Trophy className="w-12 h-12 text-yellow-500" />
                  <div>
                    <h3 className="font-bold text-lg">
                      {earnedCertificates.length} of {certificates.length} Certificates Earned
                    </h3>
                    <p className="text-muted-foreground">
                      Keep learning to unlock more achievements!
                    </p>
                  </div>
                </div>
                <Progress value={(earnedCertificates.length / certificates.length) * 100} className="mt-4 h-3" />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Progress Report Tab */}
          <TabsContent value="report" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Monthly Progress Report
                </CardTitle>
                <CardDescription>Compare this month vs last month</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 md:p-6 bg-primary/5 rounded-xl border border-primary/20">
                    <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      This Month
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Quizzes</span>
                        <span className="font-bold">{progressReport.thisMonth.quizzes}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">XP Earned</span>
                        <span className="font-bold text-primary">{progressReport.thisMonth.xp}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Avg Score</span>
                        <span className="font-bold">{progressReport.thisMonth.avgScore}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 md:p-6 bg-muted/50 rounded-xl border">
                    <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Last Month
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Quizzes</span>
                        <span className="font-bold">{progressReport.lastMonth.quizzes}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">XP Earned</span>
                        <span className="font-bold">{progressReport.lastMonth.xp}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Avg Score</span>
                        <span className="font-bold">{progressReport.lastMonth.avgScore}%</span>
                      </div>
                    </div>
                  </div>
                </div>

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
                          <p className="text-sm text-muted-foreground">Score Change</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button onClick={generateReport} className="gap-2">
                    <Download className="w-4 h-4" />
                    Download Report
                  </Button>
                  <Button variant="outline" onClick={shareReport} className="gap-2">
                    <Share2 className="w-4 h-4" />
                    Share Progress
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
      <AgentChatbot />
    </div>
  );
};

export default Dashboard;
