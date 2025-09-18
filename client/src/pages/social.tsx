import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import type { User, FriendChallenge } from "@shared/schema";

export default function Social() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  const { data: friends, isLoading: friendsLoading } = useQuery({
    queryKey: ["/api/friends"],
    enabled: !!user,
  });

  const { data: friendChallenges, isLoading: challengesLoading } = useQuery({
    queryKey: ["/api/friends/challenges"],
    enabled: !!user,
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
            <i className="fas fa-users text-primary text-2xl"></i>
          </div>
          <p className="text-muted-foreground">Loading social features...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const friendsList = friends as User[] || [];
  const challenges = friendChallenges as FriendChallenge[] || [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-4 sm:mb-0">Social & Friends</h1>
          <Button className="bg-primary text-primary-foreground" data-testid="button-add-friends">
            <i className="fas fa-user-plus mr-2"></i>
            Add Friends
          </Button>
        </div>

        <Tabs defaultValue="friends" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="friends" data-testid="tab-friends">Friends</TabsTrigger>
            <TabsTrigger value="activity" data-testid="tab-activity">Activity Feed</TabsTrigger>
            <TabsTrigger value="challenges" data-testid="tab-challenges">Friend Challenges</TabsTrigger>
          </TabsList>

          <TabsContent value="friends" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Friends List */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center">
                      <i className="fas fa-users mr-2"></i>
                      Friends ({friendsList.length})
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {friendsLoading ? (
                    <div className="space-y-3">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex items-center space-x-3 p-3 animate-pulse">
                          <div className="w-10 h-10 bg-muted rounded-full"></div>
                          <div className="flex-1 space-y-2">
                            <div className="w-24 h-4 bg-muted rounded"></div>
                            <div className="w-16 h-3 bg-muted rounded"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : friendsList.length > 0 ? (
                    <div className="space-y-3">
                      {friendsList.map((friend) => (
                        <div
                          key={friend.id}
                          className="flex items-center justify-between p-3 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors"
                          data-testid={`friend-item-${friend.id}`}
                        >
                          <div className="flex items-center space-x-3">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={friend.profileImageUrl || ""} alt="Friend profile picture" />
                              <AvatarFallback className="bg-primary text-primary-foreground">
                                {friend.firstName?.[0] || friend.email?.[0]?.toUpperCase() || "U"}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium text-card-foreground text-sm" data-testid={`text-friend-name-${friend.id}`}>
                                {friend.firstName ? `${friend.firstName} ${friend.lastName || ''}`.trim() : friend.email?.split('@')[0]}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Level {friend.level} • {friend.currentStreak} day streak
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              data-testid={`button-view-friend-${friend.id}`}
                            >
                              <i className="fas fa-eye text-sm"></i>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              data-testid={`button-challenge-friend-${friend.id}`}
                            >
                              <i className="fas fa-trophy text-sm text-chart-4"></i>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-user-friends text-muted-foreground text-2xl"></i>
                      </div>
                      <h3 className="text-lg font-semibold text-card-foreground mb-2">No Friends Yet</h3>
                      <p className="text-muted-foreground mb-4">
                        Add friends to compare workouts and create challenges together!
                      </p>
                      <Button className="bg-primary text-primary-foreground">
                        <i className="fas fa-user-plus mr-2"></i>
                        Find Friends
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <i className="fas fa-activity mr-2"></i>
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Mock activity feed since we don't have this API endpoint yet */}
                    <div className="text-center py-8">
                      <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="fas fa-clock text-muted-foreground text-2xl"></i>
                      </div>
                      <h3 className="text-lg font-semibold text-card-foreground mb-2">No Recent Activity</h3>
                      <p className="text-muted-foreground">
                        Friend activity will appear here when they complete workouts and challenges.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-feed mr-2"></i>
                  Friend Activity Feed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <i className="fas fa-rss text-muted-foreground text-3xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold text-card-foreground mb-3">Activity Feed Coming Soon</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Stay updated with your friends' workouts, achievements, and challenges. 
                    This feature will show real-time updates from your social network.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="challenges" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center">
                    <i className="fas fa-trophy mr-2"></i>
                    Friend Challenges
                  </span>
                  <Button className="bg-chart-4 text-white" data-testid="button-create-challenge">
                    <i className="fas fa-plus mr-2"></i>
                    Create Challenge
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {challengesLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="p-4 border border-border rounded-lg animate-pulse">
                        <div className="space-y-3">
                          <div className="w-3/4 h-4 bg-muted rounded"></div>
                          <div className="w-1/2 h-3 bg-muted rounded"></div>
                          <div className="w-full h-2 bg-muted rounded"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : challenges.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {challenges.map((challenge) => (
                      <div
                        key={challenge.id}
                        className="p-4 border border-border rounded-lg"
                        data-testid={`friend-challenge-${challenge.id}`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-card-foreground" data-testid={`text-challenge-title-${challenge.id}`}>
                            {challenge.title}
                          </h4>
                          <Badge 
                            variant={challenge.completed ? "default" : "secondary"}
                            data-testid={`badge-challenge-status-${challenge.id}`}
                          >
                            {challenge.completed ? "Completed" : "Active"}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3">
                          {challenge.description}
                        </p>
                        
                        <div className="flex items-center space-x-2 mb-3">
                          <Avatar className="w-6 h-6">
                            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                              {user.firstName?.[0] || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-muted-foreground">vs</span>
                          <Avatar className="w-6 h-6">
                            <AvatarFallback className="bg-chart-4 text-white text-xs">
                              F
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs font-medium text-card-foreground">Friend</span>
                        </div>
                        
                        <div className="text-xs text-muted-foreground mb-2">
                          Your progress: {challenge.challengerProgress}/{challenge.target}
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min((challenge.challengerProgress / challenge.target) * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <i className="fas fa-trophy text-muted-foreground text-3xl"></i>
                    </div>
                    <h3 className="text-xl font-semibold text-card-foreground mb-3">No Friend Challenges</h3>
                    <p className="text-muted-foreground max-w-md mx-auto mb-6">
                      Challenge your friends to compete in fitness goals. 
                      Create a challenge to get started!
                    </p>
                    <Button className="bg-chart-4 text-white">
                      <i className="fas fa-plus mr-2"></i>
                      Create Your First Challenge
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
