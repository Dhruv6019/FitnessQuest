import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";
import type { Challenge, ChallengeParticipant } from "@shared/schema";

export default function Challenges() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: availableChallenges, isLoading: challengesLoading } = useQuery({
    queryKey: ["/api/challenges", { status: "active" }],
  });

  const { data: userChallenges, isLoading: userChallengesLoading } = useQuery({
    queryKey: ["/api/challenges/user"],
    enabled: !!user,
  });

  const joinChallengeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      await apiRequest('POST', `/api/challenges/${challengeId}/join`);
    },
    onSuccess: () => {
      toast({
        title: "Challenge Joined!",
        description: "You've successfully joined the challenge. Good luck!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/challenges/user'] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to join challenge. Please try again.",
        variant: "destructive",
      });
    },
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
            <i className="fas fa-trophy text-primary text-2xl"></i>
          </div>
          <p className="text-muted-foreground">Loading challenges...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const challenges = availableChallenges as Challenge[] || [];
  const activeChallenges = userChallenges as ChallengeParticipant[] || [];
  
  const joinedChallengeIds = activeChallenges.map(c => c.challengeId);

  const getChallengeIcon = (type: string) => {
    switch (type) {
      case 'distance': return 'fas fa-route';
      case 'duration': return 'fas fa-clock';
      case 'calories': return 'fas fa-fire';
      case 'streak': return 'fas fa-calendar-check';
      case 'count': return 'fas fa-list-ol';
      default: return 'fas fa-trophy';
    }
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-4 sm:mb-0">Fitness Challenges</h1>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <i className="fas fa-trophy text-chart-4"></i>
            <span>Compete and earn rewards</span>
          </div>
        </div>

        <Tabs defaultValue="active" className="space-y-8">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="active" data-testid="tab-active">My Challenges</TabsTrigger>
            <TabsTrigger value="available" data-testid="tab-available">Available</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-6">
            {userChallengesLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-muted rounded-lg"></div>
                          <div className="space-y-2 flex-1">
                            <div className="w-3/4 h-4 bg-muted rounded"></div>
                            <div className="w-1/2 h-3 bg-muted rounded"></div>
                          </div>
                        </div>
                        <div className="w-full h-3 bg-muted rounded"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : activeChallenges.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {activeChallenges.map((participation) => {
                  const challenge = challenges.find(c => c.id === participation.challengeId);
                  if (!challenge) return null;
                  
                  const progressPercent = Math.min((participation.progress / challenge.target) * 100, 100);
                  const daysRemaining = getDaysRemaining(challenge.endDate);
                  
                  return (
                    <Card key={participation.id} className="bg-card border border-border">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-chart-4/20 rounded-lg flex items-center justify-center">
                              <i className={`${getChallengeIcon(challenge.type)} text-chart-4 text-xl`}></i>
                            </div>
                            <div>
                              <h3 className="font-semibold text-card-foreground" data-testid={`text-challenge-title-${challenge.id}`}>
                                {challenge.title}
                              </h3>
                              <p className="text-sm text-muted-foreground">
                                {challenge.description}
                              </p>
                            </div>
                          </div>
                          <Badge 
                            variant={participation.completed ? "default" : "secondary"}
                            data-testid={`badge-status-${challenge.id}`}
                          >
                            {participation.completed ? "Completed" : `${daysRemaining} days left`}
                          </Badge>
                        </div>
                        
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm text-muted-foreground">Progress</span>
                            <span className="text-sm font-medium text-card-foreground" data-testid={`text-progress-${challenge.id}`}>
                              {participation.progress}/{challenge.target} {challenge.type}
                            </span>
                          </div>
                          <Progress value={progressPercent} className="h-3" />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="text-sm">
                            <span className="font-medium text-chart-4">+{challenge.reward} XP</span>
                            <span className="text-muted-foreground"> reward</span>
                          </div>
                          {participation.completed && (
                            <Badge className="bg-chart-4 text-white">
                              <i className="fas fa-check mr-1"></i>
                              Completed
                            </Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-trophy text-muted-foreground text-2xl"></i>
                  </div>
                  <h3 className="text-lg font-semibold text-card-foreground mb-2">No Active Challenges</h3>
                  <p className="text-muted-foreground mb-4">
                    You haven't joined any challenges yet. Browse available challenges to get started!
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="available" className="space-y-6">
            {challengesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-4">
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-muted rounded-lg"></div>
                          <div className="space-y-2 flex-1">
                            <div className="w-3/4 h-4 bg-muted rounded"></div>
                            <div className="w-1/2 h-3 bg-muted rounded"></div>
                          </div>
                        </div>
                        <div className="w-full h-8 bg-muted rounded"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {challenges.filter(challenge => !joinedChallengeIds.includes(challenge.id)).map((challenge) => {
                  const daysRemaining = getDaysRemaining(challenge.endDate);
                  
                  return (
                    <Card 
                      key={challenge.id} 
                      className="bg-card border border-border hover:bg-muted/20 transition-colors"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                            <i className={`${getChallengeIcon(challenge.type)} text-primary`}></i>
                          </div>
                          <div>
                            <h4 className="font-medium text-card-foreground" data-testid={`text-available-title-${challenge.id}`}>
                              {challenge.title}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              {daysRemaining} days remaining
                            </p>
                          </div>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3">
                          {challenge.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-primary">
                            +{challenge.reward} XP
                          </span>
                          <Button
                            size="sm"
                            onClick={() => joinChallengeMutation.mutate(challenge.id)}
                            disabled={joinChallengeMutation.isPending}
                            data-testid={`button-join-${challenge.id}`}
                          >
                            {joinChallengeMutation.isPending ? (
                              <>
                                <i className="fas fa-spinner fa-spin mr-1"></i>
                                Joining...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-plus mr-1"></i>
                                Join
                              </>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
            
            {challenges.filter(challenge => !joinedChallengeIds.includes(challenge.id)).length === 0 && !challengesLoading && (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-trophy text-muted-foreground text-2xl"></i>
                  </div>
                  <h3 className="text-lg font-semibold text-card-foreground mb-2">No Available Challenges</h3>
                  <p className="text-muted-foreground">
                    All challenges have been joined or there are no active challenges at the moment.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
