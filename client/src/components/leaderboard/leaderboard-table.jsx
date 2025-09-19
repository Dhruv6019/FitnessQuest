import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function LeaderboardTable({ currentUserId }) {
  const [activeTab, setActiveTab] = useState('points');

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ["/api/leaderboard", activeTab, { limit: 10 }],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const { data: userRank } = useQuery({
    queryKey: ["/api/leaderboard", activeTab, "rank"],
    refetchInterval: 30000,
  });

  const leaderboardData = leaderboard || [];

  const getTabIcon = (tab) => {
    switch (tab) {
      case 'points': return 'fas fa-trophy';
      case 'calories': return 'fas fa-fire';
      case 'streak': return 'fas fa-calendar-check';
      default: return 'fas fa-trophy';
    }
  };

  const getTabColor = (tab) => {
    switch (tab) {
      case 'points': return 'text-chart-3';
      case 'calories': return 'text-chart-3';
      case 'streak': return 'text-primary';
      default: return 'text-chart-3';
    }
  };

  const getRankBadgeColor = (rank) => {
    if (rank === 1) return 'bg-yellow-500 text-white';
    if (rank === 2) return 'bg-gray-400 text-white';
    if (rank === 3) return 'bg-amber-600 text-white';
    return 'bg-muted text-muted-foreground';
  };

  const getDisplayValue = (entry, type) => {
    switch (type) {
      case 'points': return `${entry.totalPoints} XP`;
      case 'calories': return `${entry.totalCalories} cal`;
      case 'streak': return `${entry.currentStreak} days`;
      default: return entry.totalPoints;
    }
  };

  const tabs = [
    { key: 'points', label: 'Points', icon: 'fas fa-trophy' },
    { key: 'calories', label: 'Calories', icon: 'fas fa-fire' },
    { key: 'streak', label: 'Streak', icon: 'fas fa-calendar-check' },
  ];

  return (
    <Card className="bg-card border border-border">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center">
            <i className="fas fa-crown mr-2 text-chart-3"></i>
            Leaderboard
          </span>
          {userRank && (
            <Badge variant="outline" data-testid="user-rank">
              Your Rank: #{userRank.rank}
            </Badge>
          )}
        </CardTitle>
        
        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-muted p-1 rounded-lg">
          {tabs.map((tab) => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? "default" : "ghost"}
              size="sm"
              onClick={() => setActiveTab(tab.key)}
              className="flex items-center space-x-2"
              data-testid={`leaderboard-tab-${tab.key}`}
            >
              <i className={tab.icon}></i>
              <span>{tab.label}</span>
            </Button>
          ))}
        </div>
      </CardHeader>
      
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-3 p-3 animate-pulse">
                <div className="w-8 h-8 bg-muted rounded-full"></div>
                <div className="w-8 h-8 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="w-24 h-4 bg-muted rounded"></div>
                  <div className="w-16 h-3 bg-muted rounded"></div>
                </div>
                <div className="w-16 h-4 bg-muted rounded"></div>
              </div>
            ))}
          </div>
        ) : leaderboardData.length > 0 ? (
          <div className="space-y-2">
            {leaderboardData.map((entry, index) => {
              const rank = index + 1;
              const isCurrentUser = entry.id === currentUserId;
              
              return (
                <div
                  key={entry.id}
                  className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                    isCurrentUser 
                      ? 'bg-primary/10 border border-primary/20' 
                      : 'bg-muted/20 hover:bg-muted/30'
                  }`}
                  data-testid={`leaderboard-entry-${entry.id}`}
                >
                  {/* Rank Badge */}
                  <div className="flex items-center justify-center w-8 h-8">
                    <Badge 
                      className={`w-6 h-6 flex items-center justify-center text-xs font-bold ${getRankBadgeColor(rank)}`}
                      data-testid={`rank-${rank}`}
                    >
                      {rank}
                    </Badge>
                  </div>
                  
                  {/* User Avatar */}
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={entry.profileImageUrl} alt={entry.firstName || "User"} />
                    <AvatarFallback>
                      {(entry.firstName?.[0] || entry.email?.[0] || "U").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  
                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <p className="font-medium text-foreground truncate">
                        {entry.firstName && entry.lastName 
                          ? `${entry.firstName} ${entry.lastName}`
                          : entry.firstName || entry.email}
                        {isCurrentUser && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            You
                          </Badge>
                        )}
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Level {entry.level} • {entry.totalPoints} total XP
                    </p>
                  </div>
                  
                  {/* Score */}
                  <div className="text-right">
                    <div className={`font-bold ${getTabColor(activeTab)}`} data-testid={`score-${entry.id}`}>
                      {getDisplayValue(entry, activeTab)}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {activeTab === 'points' && `L${entry.level}`}
                      {activeTab === 'calories' && `${entry.totalPoints} XP`}
                      {activeTab === 'streak' && `L${entry.level}`}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-crown text-muted-foreground text-2xl"></i>
            </div>
            <h3 className="text-lg font-semibold mb-2">No Leaderboard Data</h3>
            <p className="text-muted-foreground">
              Complete workouts to see the leaderboard rankings!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
