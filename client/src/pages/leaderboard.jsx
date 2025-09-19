import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";

export default function Leaderboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('points');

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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar user={user} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Leaderboard</h1>
          <div className="flex space-x-2">
            <Button 
              variant={activeTab === 'points' ? 'default' : 'outline'}
              onClick={() => setActiveTab('points')}
            >
              Points
            </Button>
            <Button 
              variant={activeTab === 'calories' ? 'default' : 'outline'}
              onClick={() => setActiveTab('calories')}
            >
              Calories
            </Button>
            <Button 
              variant={activeTab === 'streak' ? 'default' : 'outline'}
              onClick={() => setActiveTab('streak')}
            >
              Streak
            </Button>
          </div>
        </div>

        {/* User's Current Rank */}
        {userRank && (
          <Card className="mb-6 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Badge variant="outline" className="text-primary border-primary">
                    #{userRank.rank}
                  </Badge>
                  <span className="font-medium">Your Current Rank</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold">
                    {activeTab === 'points' ? `${userRank.totalPoints} pts` :
                     activeTab === 'calories' ? `${userRank.totalCalories} cal` :
                     `${userRank.currentStreak} days`}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-trophy text-yellow-500"></i>
              <span>Top Performers</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {leaderboardLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="flex items-center space-x-3 p-3 rounded-lg animate-pulse">
                    <div className="w-8 h-8 bg-muted rounded-full"></div>
                    <div className="w-10 h-10 bg-muted rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-1/4"></div>
                      <div className="h-3 bg-muted rounded w-1/3"></div>
                    </div>
                    <div className="h-4 bg-muted rounded w-16"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-1">
                {leaderboard?.map((entry, index) => {
                  const isCurrentUser = entry.id === user.id;
                  const rankIcons = {
                    0: "🥇",
                    1: "🥈", 
                    2: "🥉"
                  };
                  
                  return (
                    <div 
                      key={entry.id} 
                      className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                        isCurrentUser ? 'bg-primary/10 border border-primary/20' : 'hover:bg-muted/50'
                      }`}
                    >
                      <div className="w-8 text-center font-semibold">
                        {rankIcons[index] || `#${index + 1}`}
                      </div>
                      
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={entry.profileImageUrl} alt={entry.firstName || "User"} />
                        <AvatarFallback>
                          {(entry.firstName?.[0] || entry.email?.[0] || "U").toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <p className="font-medium">
                          {entry.firstName && entry.lastName 
                            ? `${entry.firstName} ${entry.lastName}`
                            : entry.firstName || entry.email}
                          {isCurrentUser && (
                            <Badge variant="outline" className="ml-2 text-xs">
                              You
                            </Badge>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Level {entry.level} • {entry.currentStreak} day streak
                        </p>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-bold">
                          {activeTab === 'points' ? `${entry.totalPoints.toLocaleString()}` :
                           activeTab === 'calories' ? `${entry.totalCalories?.toLocaleString() || 0}` :
                           `${entry.currentStreak}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {activeTab === 'points' ? 'points' :
                           activeTab === 'calories' ? 'calories' :
                           'days'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            {leaderboard?.length === 0 && !leaderboardLoading && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-crown text-muted-foreground text-2xl"></i>
                </div>
                <h3 className="text-lg font-semibold mb-2">No Data Available</h3>
                <p className="text-muted-foreground">Start working out to appear on the leaderboard!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
