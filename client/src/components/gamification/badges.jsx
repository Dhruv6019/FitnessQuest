import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Badges({ userId }) {
  const { data: userBadges, isLoading: userBadgesLoading } = useQuery({
    queryKey: ["/api/badges/user"],
  });

  const { data: allBadges, isLoading: allBadgesLoading } = useQuery({
    queryKey: ["/api/badges"],
  });

  const earnedBadges = userBadges || [];
  const badges = allBadges || [];
  const earnedBadgeIds = earnedBadges.map(ub => ub.id);
  
  const getBadgeIcon = (type) => {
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

  const getBadgeColor = (type) => {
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
                  <div key={i} className="space-y-2">
                    <div className="w-16 h-16 bg-muted rounded-lg"></div>
                    <div className="w-12 h-4 bg-muted rounded"></div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="w-32 h-6 bg-muted rounded"></div>
              <div className="grid grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="w-16 h-16 bg-muted rounded-lg"></div>
                    <div className="w-12 h-4 bg-muted rounded"></div>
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
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <i className="fas fa-medal mr-2 text-chart-3"></i>
            Earned Badges ({earnedBadges.length})
          </h3>
          
          {earnedBadges.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {earnedBadges.map((badge) => (
                <div
                  key={badge.id}
                  className="text-center p-4 bg-background rounded-lg border border-border hover:shadow-md transition-shadow"
                  data-testid={`earned-badge-${badge.id}`}
                >
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2 ${getBadgeColor(badge.type)}`}>
                    <i className={`${getBadgeIcon(badge.type)} text-2xl`}></i>
                  </div>
                  <h4 className="font-medium text-sm text-foreground mb-1">{badge.title}</h4>
                  <p className="text-xs text-muted-foreground mb-2">{badge.description}</p>
                  <Badge variant="secondary" className="text-xs">
                    {badge.type}
                  </Badge>
                  {badge.earnedAt && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(badge.earnedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-medal text-muted-foreground text-2xl"></i>
              </div>
              <h4 className="font-medium mb-2">No Badges Yet</h4>
              <p className="text-sm text-muted-foreground">
                Complete workouts and challenges to earn your first badge!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Available Badges */}
      <Card className="bg-card border border-border">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <i className="fas fa-target mr-2 text-muted-foreground"></i>
            Available Badges ({badges.filter(b => !earnedBadgeIds.includes(b.id)).length})
          </h3>
          
          {badges.filter(b => !earnedBadgeIds.includes(b.id)).length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {badges
                .filter(badge => !earnedBadgeIds.includes(badge.id))
                .slice(0, 6) // Show only first 6 available badges
                .map((badge) => (
                  <div
                    key={badge.id}
                    className="text-center p-4 bg-muted/10 rounded-lg border border-dashed border-muted hover:bg-muted/20 transition-colors"
                    data-testid={`available-badge-${badge.id}`}
                  >
                    <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2 bg-muted/30 text-muted-foreground">
                      <i className={`${getBadgeIcon(badge.type)} text-2xl opacity-50`}></i>
                    </div>
                    <h4 className="font-medium text-sm text-foreground mb-1">{badge.title}</h4>
                    <p className="text-xs text-muted-foreground mb-2">{badge.description}</p>
                    <Badge variant="outline" className="text-xs">
                      {badge.type}
                    </Badge>
                  </div>
                ))
              }
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-check-circle text-muted-foreground text-2xl"></i>
              </div>
              <h4 className="font-medium mb-2">All Badges Earned!</h4>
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
