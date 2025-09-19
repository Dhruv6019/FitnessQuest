import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";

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
    mutationFn: async (challengeId) => {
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

  const userChallenges = activeChallenges || [];
  const availableChallengesList = availableChallenges || [];

  // Filter out challenges the user has already joined
  const challengesToShow = availableChallengesList.filter(
    (challenge) => !userChallenges.some((userChallenge) => userChallenge.id === challenge.id)
  ).slice(0, 3); // Show only top 3 available challenges

  return (
    <div className="space-y-6">
      {/* Active User Challenges */}
      {userChallenges.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Your Active Challenges</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {userChallenges.map((challenge) => {
              const progressPercent = challenge.progress 
                ? Math.min((challenge.progress / challenge.target) * 100, 100) 
                : 0;
              
              return (
                <Card 
                  key={challenge.id} 
                  className={`border-l-4 ${
                    challenge.completed 
                      ? 'border-l-green-500' 
                      : progressPercent > 75 
                      ? 'border-l-yellow-500' 
                      : 'border-l-blue-500'
                  }`}
                  data-testid={`user-challenge-${challenge.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{challenge.title}</h4>
                      <Badge variant={challenge.completed ? 'default' : 'secondary'}>
                        {challenge.completed ? 'Completed' : 'In Progress'}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-3">
                      {challenge.description}
                    </p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{challenge.progress || 0} / {challenge.target}</span>
                      </div>
                      <Progress value={progressPercent} className="h-2" />
                    </div>
                    
                    <div className="flex justify-between text-xs text-muted-foreground mt-3">
                      <span>Ends: {format(new Date(challenge.endDate), 'MMM dd')}</span>
                      <span>{challenge.reward} pts</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
      
      {/* Available Challenges */}
      {challengesToShow.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Available Challenges</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {challengesToShow.map((challenge) => (
              <Card key={challenge.id} className="hover:shadow-lg transition-shadow" data-testid={`available-challenge-${challenge.id}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium">{challenge.title}</h4>
                    <Badge variant={challenge.type === 'weekly' ? 'default' : 'secondary'}>
                      {challenge.type}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-4">
                    {challenge.description}
                  </p>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Target: {challenge.target}</span>
                      <span>Reward: {challenge.reward} pts</span>
                    </div>
                    
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Starts: {format(new Date(challenge.startDate), 'MMM dd')}</span>
                      <span>Ends: {format(new Date(challenge.endDate), 'MMM dd')}</span>
                    </div>
                    
                    <Button 
                      className="w-full" 
                      onClick={() => joinChallengeMutation.mutate(challenge.id)}
                      disabled={joinChallengeMutation.isPending}
                      data-testid={`join-challenge-${challenge.id}`}
                    >
                      {joinChallengeMutation.isPending ? 'Joining...' : 'Join Challenge'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
      
      {/* Empty State */}
      {userChallenges.length === 0 && challengesToShow.length === 0 && !activeChallengesLoading && !availableChallengesLoading && (
        <Card>
          <CardContent className="p-6">
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-trophy text-muted-foreground text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2">No Challenges Available</h3>
              <p className="text-muted-foreground">
                Check back later for new challenges to join!
              </p>
            </div>
          </CardContent>
        </Card>
      )}
      
      {/* Loading State */}
      {(activeChallengesLoading || availableChallengesLoading) && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
                <div className="h-2 bg-muted rounded mb-2"></div>
                <div className="h-8 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
