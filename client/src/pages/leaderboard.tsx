import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import type { LeaderboardEntry } from "@/types";

export default function Leaderboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'points' | 'calories' | 'streak'>('points');

  const { data: leaderboard, isLoading: leaderboardLoading } = useQuery({
    queryKey: ["/api/leaderboard", activeTab, { limit: 50 }],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const { data: userRank } = useQuery({
    queryKey: ["/api/leaderboard", activeTab, "rank"],
    enabled: !!user,
    refetchInterval: 30000,
  });

  useEffect(() => {
    if (!isLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <i className="fas fa-crown text-primary text-2xl"></i>
          </div>
          <p className="text-muted-foreground">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const leaderboardData = leaderboard as LeaderboardEntry[] || [];
  const currentUserRank = userRank?.rank;

  const getTabIcon = (tab: string) => {
    switch (tab) {
      case 'points': return 'fas fa-trophy';
      case 'calories': return 'fas fa-fire';
      case 'streak': return 'fas fa-calendar-check';
      default: return 'fas fa-trophy';
    }
  };

  const getTabColor = (tab: string) => {
    switch (tab) {
      case 'points': return 'text-chart-3';
      case 'calories': return 'text-chart-3';
      case 'streak': return 'text-primary';
      default: return 'text-chart-3';
    }
  };

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-500 text-white';
    if (rank === 2) return 'bg-gray-400 text-white';
    if (rank === 3) return 'bg-amber-600 text-white';
    return 'bg-muted text-muted-foreground';
  };

  const getDisplayValue = (entry: LeaderboardEntry, type: string) => {
    switch (type) {
      case 'points': return `${entry.totalPoints} XP`;
      case 'calories': return `${entry.totalPoints} cal`; // This would be calories from workout stats
      case 'streak': return `${entry.currentStreak} days`;
      default: return `${entry.totalPoints}`;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-4 sm:mb-0">Leaderboard</h1>
          <div className="flex items-center space-x-2">
            <div className="flex items-center text-chart-2 text-sm">
              <div className="w-2 h-2 bg-chart-2 rounded-full mr-2"></div>
              Live updates every 30 seconds
            </div>
          </div>
        </div>

        {/* Leaderboard Type Tabs */}
        <div className="flex items-center space-x-2 mb-8">
          {[
            { key: 'points', label: 'Points' },
            { key: 'calories', label: 'Calories' },
            { key: 'streak', label: 'Streaks' }
          ].map((tab) => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? "default" : "outline"}
              onClick={() => setActiveTab(tab.key as any)}
              className="flex items-center space-x-2"
              data-testid={`button-tab-${tab.key}`}
            >
              <i className={getTabIcon(tab.key)}></i>
              <span>{tab.label}</span>
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Top 3 Podium */}
          <div className="lg:col-span-3">
            <Card className="bg-gradient-to-r from-primary/10 to-chart-2/10 border border-border mb-8">
              <CardHeader>
                <CardTitle className="flex items-center text-center justify-center">
                  <i className={`${getTabIcon(activeTab)} ${getTabColor(activeTab)} mr-2 text-2xl`}></i>
                  Top Performers - {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {leaderboardLoading ? (
                  <div className="flex justify-center space-x-8">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="text-center animate-pulse">
                        <div className="w-20 h-20 bg-muted rounded-full mx-auto mb-4"></div>
                        <div className="w-16 h-4 bg-muted rounded mx-auto mb-2"></div>
                        <div className="w-12 h-3 bg-muted rounded mx-auto"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex justify-center items-end space-x-8">
                    {leaderboardData.slice(0, 3).map((entry, index) => {
                      const rank = index + 1;
                      const height = rank === 1 ? 'h-24' : rank === 2 ? 'h-20' : 'h-16';
                      
                      return (
                        <div key={entry.id} className="text-center">
                          <div className={`bg-gradient-to-t ${rank === 1 ? 'from-yellow-400 to-yellow-300' : rank === 2 ? 'from-gray-400 to-gray-300' : 'from-amber-600 to-amber-500'} ${height} w-20 rounded-t-lg flex items-end justify-center pb-4 mb-4`}>
                            <span className="text-white font-bold text-2xl">#{rank}</span>
                          </div>
                          <Avatar className="w-16 h-16 mx-auto mb-3 border-4 border-white shadow-lg">
                            <AvatarImage src={entry.profileImageUrl || ""} alt="Profile picture" />
                            <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                              {entry.firstName?.[0] || entry.email?.[0]?.toUpperCase() || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <h3 className="font-semibold text-card-foreground text-sm" data-testid={`text-podium-name-${rank}`}>
                            {entry.firstName ? `${entry.firstName} ${entry.lastName || ''}`.trim() : entry.email?.split('@')[0]}
                          </h3>
                          <p className="text-xs text-muted-foreground mb-2">Level {entry.level}</p>
                          <Badge className={getRankBadgeColor(rank)} data-testid={`badge-podium-value-${rank}`}>
                            {getDisplayValue(entry, activeTab)}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Full Leaderboard */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-list mr-2"></i>
                  Complete Rankings
                </CardTitle>
              </CardHeader>
              <CardContent>
                {leaderboardLoading ? (
                  <div className="space-y-4">
                    {[...Array(10)].map((_, i) => (
                      <div key={i} className="flex items-center space-x-4 p-3 rounded-lg animate-pulse">
                        <div className="w-8 h-8 bg-muted rounded-full"></div>
                        <div className="w-10 h-10 bg-muted rounded-full"></div>
                        <div className="flex-1 space-y-2">
                          <div className="w-24 h-4 bg-muted rounded"></div>
                          <div className="w-16 h-3 bg-muted rounded"></div>
                        </div>
                        <div className="w-16 h-6 bg-muted rounded"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {leaderboardData.map((entry, index) => {
                      const rank = index + 1;
                      const isCurrentUser = entry.id === user.id;
                      
                      return (
                        <div
                          key={entry.id}
                          className={`flex items-center space-x-4 p-3 rounded-lg transition-colors ${
                            isCurrentUser ? 'bg-accent/20 border border-accent' : 'hover:bg-muted/20'
                          }`}
                          data-testid={`leaderboard-entry-${rank}`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${getRankBadgeColor(rank)}`}>
                            {rank}
                          </div>
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={entry.profileImageUrl || ""} alt="Profile picture" />
                            <AvatarFallback className="bg-primary text-primary-foreground">
                              {entry.firstName?.[0] || entry.email?.[0]?.toUpperCase() || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="font-medium text-card-foreground" data-testid={`text-name-${rank}`}>
                              {entry.firstName ? `${entry.firstName} ${entry.lastName || ''}`.trim() : entry.email?.split('@')[0]}
                              {isCurrentUser && <span className="text-primary ml-2">(You)</span>}
                            </div>
                            <div className="text-sm text-muted-foreground">Level {entry.level}</div>
                          </div>
                          <Badge variant="outline" data-testid={`badge-value-${rank}`}>
                            {getDisplayValue(entry, activeTab)}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Your Rank Card */}
          <div className="lg:col-span-1">
            <Card className={`${currentUserRank && currentUserRank <= 10 ? 'bg-primary/5 border-primary/20' : ''}`}>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-user mr-2"></i>
                  Your Ranking
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary mb-2" data-testid="text-user-rank">
                    #{currentUserRank || "—"}
                  </div>
                  <p className="text-muted-foreground mb-4">
                    {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Ranking
                  </p>
                  
                  <Avatar className="w-16 h-16 mx-auto mb-4">
                    <AvatarImage src={user.profileImageUrl || ""} alt="Your profile picture" />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                      {user.firstName?.[0] || user.email?.[0]?.toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  
                  <h3 className="font-semibold text-card-foreground mb-1">
                    {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user.email?.split('@')[0]}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">Level {user.level}</p>
                  
                  <Badge className="text-lg px-4 py-2" data-testid="badge-user-value">
                    {getDisplayValue(user as any, activeTab)}
                  </Badge>
                  
                  {currentUserRank && currentUserRank <= 10 && (
                    <div className="mt-4 p-3 bg-chart-4/10 rounded-lg">
                      <p className="text-sm text-chart-4 font-medium">
                        🎉 You're in the top 10!
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
