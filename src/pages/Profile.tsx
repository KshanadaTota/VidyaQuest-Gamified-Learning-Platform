import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Trophy, Zap, Flame, Award, BookOpen, Edit2, LogOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ProfileData {
  full_name: string | null;
  grade: number | null;
  school_name: string | null;
  total_xp: number;
  current_level: number;
  streak_days: number;
  badges: string[];
}

interface QuizStats {
  total_quizzes: number;
  avg_score: number;
  total_xp_earned: number;
}

const Profile = () => {
  const navigate = useNavigate();
  const { user, signOut, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [quizStats, setQuizStats] = useState<QuizStats>({ total_quizzes: 0, avg_score: 0, total_xp_earned: 0 });
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    full_name: '',
    grade: '',
    school_name: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
      } else if (profileData) {
        setProfile({
          full_name: profileData.full_name,
          grade: profileData.grade,
          school_name: profileData.school_name,
          total_xp: profileData.total_xp || 0,
          current_level: profileData.current_level || 1,
          streak_days: profileData.streak_days || 0,
          badges: profileData.badges || [],
        });
      }

      // Fetch quiz stats
      const { data: attemptsData, error: attemptsError } = await supabase
        .from('quiz_attempts')
        .select('*')
        .eq('user_id', user.id);

      if (!attemptsError && attemptsData) {
        const avgScore = attemptsData.length > 0
          ? Math.round(attemptsData.reduce((sum, a) => sum + (a.score / a.total_questions) * 100, 0) / attemptsData.length)
          : 0;
        const totalXpEarned = attemptsData.reduce((sum, a) => sum + (a.xp_earned || 0), 0);

        setQuizStats({
          total_quizzes: attemptsData.length,
          avg_score: avgScore,
          total_xp_earned: totalXpEarned,
        });
      }

      setLoading(false);
    };

    if (!authLoading) {
      if (!user) {
        navigate('/signin');
      } else {
        fetchProfile();
      }
    }
  }, [user, authLoading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const openEditDialog = () => {
    setEditForm({
      full_name: profile?.full_name || '',
      grade: profile?.grade?.toString() || '',
      school_name: profile?.school_name || '',
    });
    setEditDialogOpen(true);
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: editForm.full_name || null,
        grade: editForm.grade ? parseInt(editForm.grade) : null,
        school_name: editForm.school_name || null,
      })
      .eq('user_id', user.id);

    if (error) {
      toast.error('Failed to update profile');
    } else {
      setProfile((prev) => prev ? {
        ...prev,
        full_name: editForm.full_name || null,
        grade: editForm.grade ? parseInt(editForm.grade) : null,
        school_name: editForm.school_name || null,
      } : null);
      toast.success('Profile updated!');
      setEditDialogOpen(false);
    }
    setSaving(false);
  };

  const xpForNextLevel = profile ? profile.current_level * 500 : 500;
  const xpProgress = profile ? (profile.total_xp % 500) / 5 : 0;

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Profile Header */}
          <div className="bg-card rounded-3xl border border-border shadow-card overflow-hidden mb-8">
            <div className="hero-gradient h-32" />
            <div className="px-6 pb-6">
              <div className="flex flex-col md:flex-row md:items-end gap-6 -mt-16">
                <div className="w-32 h-32 bg-card rounded-3xl border-4 border-card shadow-lg flex items-center justify-center">
                  <User className="w-16 h-16 text-primary" />
                </div>
                <div className="flex-1">
                  <h1 className="font-display font-bold text-3xl">
                    {profile?.full_name || 'Student'}
                  </h1>
                  <p className="text-muted-foreground">
                    {profile?.grade ? `Grade ${profile.grade}` : 'VidyaQuest Learner'} • {user?.email}
                  </p>
                </div>
                <div className="flex gap-3">
                  <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="rounded-xl" onClick={openEditDialog}>
                        <Edit2 className="w-5 h-5 mr-2" />
                        Edit Profile
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="full_name">Full Name</Label>
                          <Input
                            id="full_name"
                            value={editForm.full_name}
                            onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                            placeholder="Enter your full name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="grade">Grade</Label>
                          <Select
                            value={editForm.grade}
                            onValueChange={(value) => setEditForm({ ...editForm, grade: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select your grade" />
                            </SelectTrigger>
                            <SelectContent>
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((g) => (
                                <SelectItem key={g} value={g.toString()}>
                                  Grade {g}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="school_name">School Name</Label>
                          <Input
                            id="school_name"
                            value={editForm.school_name}
                            onChange={(e) => setEditForm({ ...editForm, school_name: e.target.value })}
                            placeholder="Enter your school name"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleSaveProfile} disabled={saving}>
                          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                          Save Changes
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="outline"
                    className="rounded-xl text-destructive hover:text-destructive"
                    onClick={handleSignOut}
                  >
                    <LogOut className="w-5 h-5 mr-2" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Stats Cards */}
            <div className="lg:col-span-2 space-y-6">
              {/* Level Progress */}
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-primary" />
                    Level Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 hero-gradient rounded-2xl flex items-center justify-center">
                      <span className="font-display font-bold text-3xl text-primary-foreground">
                        {profile?.current_level || 1}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between mb-2">
                        <span className="font-medium">Level {profile?.current_level || 1}</span>
                        <span className="text-muted-foreground">
                          {profile?.total_xp || 0} / {xpForNextLevel} XP
                        </span>
                      </div>
                      <Progress value={xpProgress} className="h-3" />
                      <p className="text-sm text-muted-foreground mt-2">
                        {xpForNextLevel - (profile?.total_xp || 0) % 500} XP until Level {(profile?.current_level || 1) + 1}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-border shadow-card">
                  <CardContent className="p-4 text-center">
                    <Zap className="w-8 h-8 text-primary mx-auto mb-2" />
                    <div className="font-bold text-2xl">{profile?.total_xp || 0}</div>
                    <div className="text-sm text-muted-foreground">Total XP</div>
                  </CardContent>
                </Card>
                <Card className="border-border shadow-card">
                  <CardContent className="p-4 text-center">
                    <Flame className="w-8 h-8 text-secondary mx-auto mb-2" />
                    <div className="font-bold text-2xl">{profile?.streak_days || 0}</div>
                    <div className="text-sm text-muted-foreground">Day Streak</div>
                  </CardContent>
                </Card>
                <Card className="border-border shadow-card">
                  <CardContent className="p-4 text-center">
                    <BookOpen className="w-8 h-8 text-accent mx-auto mb-2" />
                    <div className="font-bold text-2xl">{quizStats.total_quizzes}</div>
                    <div className="text-sm text-muted-foreground">Quizzes Done</div>
                  </CardContent>
                </Card>
                <Card className="border-border shadow-card">
                  <CardContent className="p-4 text-center">
                    <Award className="w-8 h-8 text-primary mx-auto mb-2" />
                    <div className="font-bold text-2xl">{quizStats.avg_score}%</div>
                    <div className="text-sm text-muted-foreground">Avg Score</div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity */}
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  {quizStats.total_quizzes === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No quizzes completed yet</p>
                      <Button
                        onClick={() => navigate('/games')}
                        className="mt-4 hero-gradient text-primary-foreground"
                      >
                        Start Learning
                      </Button>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">
                      You've completed {quizStats.total_quizzes} quizzes and earned {quizStats.total_xp_earned} XP!
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Badges Section */}
            <div>
              <Card className="border-border shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" />
                    Badges
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {profile?.badges && profile.badges.length > 0 ? (
                    <div className="grid grid-cols-3 gap-4">
                      {profile.badges.map((badge, index) => (
                        <div
                          key={index}
                          className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center"
                        >
                          <span className="text-2xl">{badge}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Complete quizzes to earn badges!</p>
                    </div>
                  )}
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

export default Profile;
