import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { BadgeWithDetails } from "@/types";

interface BadgesProps {
  userId: string;
}

export default function Badges({ userId }: BadgesProps) {
  const { data: userBadges, isLoading: userBadgesLoading } = useQuery({
    queryKey: ["/api/badges/user"],
  });

  const { data: allBadges, isLoading: allBadgesLoading } = useQuery({
    queryKey: ["/api/badges"],
  });

  const earnedBadges = userBadges as BadgeWithDetails[] || [];
  const badges = allBadges as BadgeWithDetails[] || [];
  const earnedBadgeIds = earnedBadges.map(ub => ub.id);
  
  const getBadgeIcon = (type: string) => {
    switch (type) {
      case 'streak': return 'fas fa-fire';
      case 'distance': return 'fas fa-route';
      case 'calories': return 'fas fa-bolt';
      case 'workouts': return 'fas fa-dumbbell';
      case 'challenge': return 'fas fa-trophy';
      case 'social': return 'fas fa-users';
      default: return 'fas fa-medal';
    }
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'streak': return 'text-primary bg-primary/20';
      case 'distance': return 'text-chart-2 bg-chart-2/20';
      case 'calories': return 'text-chart-3 bg-chart-3/20';
      case 'workouts': return 'text-chart-4 bg-chart-4/20';
      case 'challenge': return 'text-chart-5 bg-chart-5/20';
      case 'social': return 'text-chart-1 bg-chart-1/20';
      default: return 'text-primary bg-primary/20';
    }
  };

  if (userBadgesLoading || allBadgesLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="w-32 h-6 bg-muted rounded"></div>
              <div className="grid grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex flex-col items-center p-4 bg-muted/20 rounded-lg">
                    <div className="w-16 h-16 bg-muted rounded-full mb-3"></div>
                    <div className="w-20 h-4 bg-muted rounded mb-2"></div>
                    <div className="w-24 h-3 bg-muted rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Earned Badges */}
      <Card className="bg-card border border-border">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center">
            <i className="fas fa-medal text-chart-3 mr-2"></i>
            Earned Badges ({earnedBadges.length})
          </h3>
          
          {earnedBadges.length > 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {earnedBadges.map((badge) => (
                <div 
                  key={badge.id} 
                  className="flex flex-col items-center p-4 bg-primary/5 rounded-lg achievement-glow"
                  data-testid={`badge-earned-${badge.id}`}
                >
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 ${getBadgeColor(badge.type)}`}>
                    <i className={`${getBadgeIcon(badge.type)} text-2xl`}></i>
                  </div>
                  <h4 className="font-medium text-card-foreground text-center text-sm" data-testid={`text-badge-name-${badge.id}`}>
                    {badge.name}
                  </h4>
                  <p className="text-xs text-muted-foreground text-center mt-1 line-clamp-2">
                    {badge.description}
                  </p>
                  {badge.earnedAt && (
                    <span className="text-xs text-primary font-medium mt-2">
                      Earned {new Date(badge.earnedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-medal text-muted-foreground text-2xl"></i>
              </div>
              <h4 className="font-medium text-card-foreground mb-2">No Badges Yet</h4>
              <p className="text-sm text-muted-foreground">
                Complete workouts and challenges to earn your first badge!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Badges (Progress) */}
      <Card className="bg-card border border-border">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center">
            <i className="fas fa-target text-muted-foreground mr-2"></i>
            Badge Progress
          </h3>
          
          <div className="space-y-4">
            {badges
              .filter(badge => !earnedBadgeIds.includes(badge.id))
              .slice(0, 4)
              .map((badge) => (
                <div 
                  key={badge.id} 
                  className="flex items-center space-x-4 p-4 bg-muted/5 rounded-lg border border-border/50"
                  data-testid={`badge-progress-${badge.id}`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getBadgeColor(badge.type)} opacity-60`}>
                    <i className={`${getBadgeIcon(badge.type)} text-xl`}></i>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-card-foreground text-sm" data-testid={`text-progress-badge-name-${badge.id}`}>
                      {badge.name}
                    </h4>
                    <p className="text-xs text-muted-foreground line-clamp-1 mb-2">
                      {badge.description}
                    </p>
                    <div className="text-xs text-muted-foreground">
                      Requirement: {badge.requirement} {badge.type}
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="text-xs">
                      +{badge.points} XP
                    </Badge>
                  </div>
                </div>
              ))}
          </div>

          {badges.filter(badge => !earnedBadgeIds.includes(badge.id)).length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-check-circle text-chart-2 text-2xl"></i>
              </div>
              <h4 className="font-medium text-card-foreground mb-2">All Badges Earned!</h4>
              <p className="text-sm text-muted-foreground">
                Congratulations! You've earned all available badges.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
