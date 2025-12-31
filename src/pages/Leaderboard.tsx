import React, { useState } from 'react';
import { Trophy, Medal, Star, Flame, Crown, ChevronUp, ChevronDown, Minus } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Chatbot from '@/components/Chatbot';
import { useLanguage } from '@/contexts/LanguageContext';

const Leaderboard = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'weekly' | 'monthly' | 'allTime'>('weekly');

  const leaderboardData = [
    { rank: 1, name: 'Priya Sharma', avatar: '👧', xp: 12500, level: 15, streak: 42, change: 0 },
    { rank: 2, name: 'Rahul Kumar', avatar: '👦', xp: 11200, level: 14, streak: 38, change: 1 },
    { rank: 3, name: 'Ananya Patel', avatar: '👧', xp: 10800, level: 13, streak: 35, change: -1 },
    { rank: 4, name: 'Arjun Singh', avatar: '👦', xp: 9500, level: 12, streak: 28, change: 2 },
    { rank: 5, name: 'Sneha Reddy', avatar: '👧', xp: 8900, level: 11, streak: 25, change: 0 },
    { rank: 6, name: 'Vikram Joshi', avatar: '👦', xp: 8200, level: 10, streak: 22, change: -2 },
    { rank: 7, name: 'Kavya Nair', avatar: '👧', xp: 7800, level: 10, streak: 20, change: 1 },
    { rank: 8, name: 'Amit Gupta', avatar: '👦', xp: 7200, level: 9, streak: 18, change: 0 },
    { rank: 9, name: 'Divya Rao', avatar: '👧', xp: 6800, level: 9, streak: 15, change: 3 },
    { rank: 10, name: 'Karthik Menon', avatar: '👦', xp: 6500, level: 8, streak: 14, change: -1 },
  ];

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return <span className="font-bold text-muted-foreground">{rank}</span>;
  };

  const getChangeIcon = (change: number) => {
    if (change > 0) return <ChevronUp className="w-4 h-4 text-green-500" />;
    if (change < 0) return <ChevronDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-muted-foreground" />;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20 mb-4">
              <Trophy className="w-5 h-5 text-primary" />
              <span className="text-primary font-medium">Top Learners</span>
            </div>
            <h1 className="font-display font-bold text-4xl md:text-5xl mb-4">
              {t('leaderboard')}
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              See how you compare with other students. Keep learning to climb the ranks!
            </p>
          </div>

          {/* Top 3 Podium */}
          <div className="flex justify-center items-end gap-4 mb-12">
            {/* 2nd Place */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center text-4xl mb-3 shadow-lg">
                {leaderboardData[1].avatar}
              </div>
              <div className="bg-card rounded-t-2xl p-4 text-center border border-border shadow-card w-32">
                <Medal className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <div className="font-display font-bold">{leaderboardData[1].name.split(' ')[0]}</div>
                <div className="text-primary font-bold">{leaderboardData[1].xp.toLocaleString()} XP</div>
              </div>
              <div className="w-32 h-20 bg-gray-300 rounded-b-lg" />
            </div>

            {/* 1st Place */}
            <div className="flex flex-col items-center -mb-4">
              <div className="w-24 h-24 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full flex items-center justify-center text-5xl mb-3 shadow-lg ring-4 ring-yellow-200">
                {leaderboardData[0].avatar}
              </div>
              <div className="bg-card rounded-t-2xl p-4 text-center border border-border shadow-card w-36">
                <Crown className="w-10 h-10 text-yellow-500 mx-auto mb-2" />
                <div className="font-display font-bold text-lg">{leaderboardData[0].name.split(' ')[0]}</div>
                <div className="text-primary font-bold text-lg">{leaderboardData[0].xp.toLocaleString()} XP</div>
              </div>
              <div className="w-36 h-28 hero-gradient rounded-b-lg" />
            </div>

            {/* 3rd Place */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-4xl mb-3 shadow-lg">
                {leaderboardData[2].avatar}
              </div>
              <div className="bg-card rounded-t-2xl p-4 text-center border border-border shadow-card w-32">
                <Medal className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                <div className="font-display font-bold">{leaderboardData[2].name.split(' ')[0]}</div>
                <div className="text-primary font-bold">{leaderboardData[2].xp.toLocaleString()} XP</div>
              </div>
              <div className="w-32 h-16 bg-amber-400 rounded-b-lg" />
            </div>
          </div>

          {/* Tabs */}
          <div className="flex justify-center gap-2 mb-8">
            {(['weekly', 'monthly', 'allTime'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-xl font-medium transition-colors ${
                  activeTab === tab
                    ? 'hero-gradient text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                {tab === 'weekly' ? 'This Week' : tab === 'monthly' ? 'This Month' : 'All Time'}
              </button>
            ))}
          </div>

          {/* Leaderboard Table */}
          <div className="bg-card rounded-3xl border border-border shadow-card overflow-hidden max-w-3xl mx-auto">
            <div className="p-6 border-b border-border">
              <div className="flex items-center justify-between text-sm font-medium text-muted-foreground">
                <span className="w-16">Rank</span>
                <span className="flex-1">Student</span>
                <span className="w-24 text-center">Level</span>
                <span className="w-24 text-center">Streak</span>
                <span className="w-24 text-right">XP</span>
              </div>
            </div>

            <div className="divide-y divide-border">
              {leaderboardData.map((student) => (
                <div
                  key={student.rank}
                  className={`p-4 flex items-center hover:bg-muted/50 transition-colors ${
                    student.rank <= 3 ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className="w-16 flex items-center gap-2">
                    <div className="w-8 h-8 flex items-center justify-center">
                      {getRankBadge(student.rank)}
                    </div>
                    {getChangeIcon(student.change)}
                  </div>

                  <div className="flex-1 flex items-center gap-3">
                    <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center text-xl">
                      {student.avatar}
                    </div>
                    <span className="font-medium">{student.name}</span>
                  </div>

                  <div className="w-24 flex justify-center">
                    <div className="flex items-center gap-1 bg-primary/10 px-3 py-1 rounded-full">
                      <Star className="w-4 h-4 text-primary" />
                      <span className="font-medium text-sm">{student.level}</span>
                    </div>
                  </div>

                  <div className="w-24 flex justify-center">
                    <div className="flex items-center gap-1 text-orange-500">
                      <Flame className="w-4 h-4" />
                      <span className="font-medium text-sm">{student.streak}</span>
                    </div>
                  </div>

                  <div className="w-24 text-right">
                    <span className="font-display font-bold text-primary">
                      {student.xp.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Your Rank Card */}
          <div className="mt-8 max-w-3xl mx-auto">
            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-6 border border-primary/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-card rounded-full flex items-center justify-center text-3xl border-2 border-primary">
                    🧑‍🎓
                  </div>
                  <div>
                    <div className="font-display font-bold text-lg">Your Rank: #24</div>
                    <div className="text-muted-foreground">Keep learning to climb higher!</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display font-bold text-2xl text-primary">2,830 XP</div>
                  <div className="text-sm text-muted-foreground">3,670 XP to next rank</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <Chatbot />
    </div>
  );
};

export default Leaderboard;
