import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, Trophy, TrendingUp, Clock, Target, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface StudentProgress {
  id: string;
  full_name: string;
  grade: number;
  total_xp: number;
  current_level: number;
  quizzes_completed: number;
  avg_score: number;
}

interface SubjectStats {
  name: string;
  students: number;
  avgScore: number;
  color: string;
}

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [isTeacher, setIsTeacher] = useState(false);
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<StudentProgress[]>([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalQuizzes: 0,
    avgScore: 0,
    totalXpEarned: 0,
  });

  useEffect(() => {
    const checkTeacherRole = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'teacher')
        .maybeSingle();

      if (error) {
        console.error('Error checking role:', error);
        return;
      }

      if (!data) {
        toast({
          title: 'Access Denied',
          description: 'You need teacher permissions to access this page.',
          variant: 'destructive',
        });
        navigate('/');
        return;
      }

      setIsTeacher(true);
      fetchDashboardData();
    };

    if (!authLoading) {
      if (!user) {
        navigate('/signin');
      } else {
        checkTeacherRole();
      }
    }
  }, [user, authLoading, navigate, toast]);

  const fetchDashboardData = async () => {
    try {
      // Fetch all student profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*');

      if (profilesError) throw profilesError;

      // Fetch quiz attempts
      const { data: attemptsData, error: attemptsError } = await supabase
        .from('quiz_attempts')
        .select('*');

      if (attemptsError) throw attemptsError;

      // Process student data with their quiz stats
      const studentProgress: StudentProgress[] = profilesData.map(profile => {
        const studentAttempts = attemptsData.filter(a => a.user_id === profile.user_id);
        const avgScore = studentAttempts.length > 0
          ? Math.round(studentAttempts.reduce((sum, a) => sum + (a.score / a.total_questions) * 100, 0) / studentAttempts.length)
          : 0;

        return {
          id: profile.user_id,
          full_name: profile.full_name || 'Unknown Student',
          grade: profile.grade || 6,
          total_xp: profile.total_xp || 0,
          current_level: profile.current_level || 1,
          quizzes_completed: studentAttempts.length,
          avg_score: avgScore,
        };
      });

      // Calculate overall stats
      const totalXp = attemptsData.reduce((sum, a) => sum + (a.xp_earned || 0), 0);
      const overallAvgScore = attemptsData.length > 0
        ? Math.round(attemptsData.reduce((sum, a) => sum + (a.score / a.total_questions) * 100, 0) / attemptsData.length)
        : 0;

      setStudents(studentProgress);
      setStats({
        totalStudents: profilesData.length,
        totalQuizzes: attemptsData.length,
        avgScore: overallAvgScore,
        totalXpEarned: totalXp,
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const subjectStats: SubjectStats[] = [
    { name: 'Mathematics', students: 45, avgScore: 78, color: 'bg-blue-500' },
    { name: 'Science', students: 38, avgScore: 82, color: 'bg-green-500' },
    { name: 'English', students: 52, avgScore: 75, color: 'bg-purple-500' },
    { name: 'Computer Science', students: 28, avgScore: 85, color: 'bg-orange-500' },
  ];

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  if (!isTeacher) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <h1 className="font-display font-bold text-4xl mb-2">Teacher Dashboard</h1>
            <p className="text-muted-foreground">Track student progress and engagement</p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="border-border shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Students
                </CardTitle>
                <Users className="w-5 h-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalStudents}</div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Quizzes Completed
                </CardTitle>
                <BookOpen className="w-5 h-5 text-secondary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalQuizzes}</div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Average Score
                </CardTitle>
                <Target className="w-5 h-5 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.avgScore}%</div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total XP Earned
                </CardTitle>
                <Trophy className="w-5 h-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalXpEarned.toLocaleString()}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Student Progress Table */}
            <div className="lg:col-span-2">
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Student Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-3 px-4 text-muted-foreground font-medium">Student</th>
                          <th className="text-left py-3 px-4 text-muted-foreground font-medium">Grade</th>
                          <th className="text-left py-3 px-4 text-muted-foreground font-medium">Level</th>
                          <th className="text-left py-3 px-4 text-muted-foreground font-medium">XP</th>
                          <th className="text-left py-3 px-4 text-muted-foreground font-medium">Quizzes</th>
                          <th className="text-left py-3 px-4 text-muted-foreground font-medium">Avg Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center py-8 text-muted-foreground">
                              No students found
                            </td>
                          </tr>
                        ) : (
                          students.slice(0, 10).map((student) => (
                            <tr key={student.id} className="border-b border-border hover:bg-muted/50">
                              <td className="py-3 px-4 font-medium">{student.full_name}</td>
                              <td className="py-3 px-4">{student.grade}</td>
                              <td className="py-3 px-4">
                                <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-sm">
                                  Lvl {student.current_level}
                                </span>
                              </td>
                              <td className="py-3 px-4">{student.total_xp.toLocaleString()}</td>
                              <td className="py-3 px-4">{student.quizzes_completed}</td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <Progress value={student.avg_score} className="w-16 h-2" />
                                  <span className="text-sm">{student.avg_score}%</span>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Subject Performance */}
            <div>
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary" />
                    Subject Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {subjectStats.map((subject) => (
                      <div key={subject.name} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{subject.name}</span>
                          <span className="text-sm text-muted-foreground">{subject.avgScore}%</span>
                        </div>
                        <Progress value={subject.avgScore} className="h-2" />
                        <p className="text-xs text-muted-foreground">{subject.students} students enrolled</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="border-border shadow-card mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Quick Stats
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-muted rounded-xl">
                      <span className="text-sm">Active Today</span>
                      <span className="font-bold text-primary">12</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-xl">
                      <span className="text-sm">Quizzes Today</span>
                      <span className="font-bold text-primary">28</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted rounded-xl">
                      <span className="text-sm">Avg Time/Quiz</span>
                      <span className="font-bold text-primary">4:32</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TeacherDashboard;
