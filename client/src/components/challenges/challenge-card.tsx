import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";
import type { Challenge, ChallengeParticipant } from "@shared/schema";

export default function ChallengeCard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: activeChallenges, isLoading: activeChallengesLoading } = useQuery({
    queryKey: ["/api/challenges/user"],
  });

  const { data: availableChallenges, isLoading: availableChallengesLoading } = useQuery({
    queryKey: ["/api/challenges", { status: "active" }],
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

  const userChallenges = activeChallenges as ChallengeParticipant[] || [];
  const challenges = availableChallenges as Challenge[] || [];
  const joinedChallengeIds = userChallenges.map(c => c.challengeId);
  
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

  if (activeChallengesLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {[...Array(2)].map((_, i) => (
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
    );
  }

  return (
    <>
      {/* Active Challenges */}
      {userChallenges.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-foreground mb-4">Active Challenges</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {userChallenges.map((participation) => {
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
                        className={participation.completed ? "bg-chart-4 text-white" : ""}
                        data-testid={`badge-challenge-status-${challenge.id}`}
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
        </div>
      )}

      {/* Available Challenges */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-card-foreground">Available Challenges</h3>
          <Button 
            variant="outline"
            size="sm"
            onClick={() => window.location.href = '/challenges'}
            data-testid="button-browse-all-challenges"
          >
            <i className="fas fa-trophy mr-2"></i>
            Browse All
          </Button>
        </div>
        
        {availableChallengesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="p-4 border border-border rounded-lg animate-pulse">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-muted rounded-lg"></div>
                    <div className="space-y-2 flex-1">
                      <div className="w-3/4 h-4 bg-muted rounded"></div>
                      <div className="w-1/2 h-3 bg-muted rounded"></div>
                    </div>
                  </div>
                  <div className="w-full h-8 bg-muted rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {challenges
              .filter(challenge => !joinedChallengeIds.includes(challenge.id))
              .slice(0, 3)
              .map((challenge) => {
                const daysRemaining = getDaysRemaining(challenge.endDate);
                
                return (
                  <div 
                    key={challenge.id} 
                    className="p-4 border border-border rounded-lg hover:bg-muted/20 transition-colors cursor-pointer"
                  >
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
                    
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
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
                  </div>
                );
              })}
          </div>
        )}
        
        {challenges.filter(challenge => !joinedChallengeIds.includes(challenge.id)).length === 0 && !availableChallengesLoading && (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-trophy text-muted-foreground text-2xl"></i>
            </div>
            <p className="text-muted-foreground">
              All challenges have been joined or there are no active challenges at the moment.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
