import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@shared/schema";

interface FriendsListProps {
  userId: string;
}

export default function FriendsList({ userId }: FriendsListProps) {
  const { data: friends, isLoading: friendsLoading } = useQuery({
    queryKey: ["/api/friends"],
  });

  const friendsList = friends as User[] || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Friends List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <i className="fas fa-users mr-2"></i>
              Friends ({friendsList.length})
            </span>
            <Button className="bg-primary text-primary-foreground" data-testid="button-add-friends">
              <i className="fas fa-user-plus mr-2"></i>
              Add Friends
            </Button>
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
              <Button className="bg-primary text-primary-foreground" data-testid="button-find-friends">
                <i className="fas fa-user-plus mr-2"></i>
                Find Friends
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Stats Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <i className="fas fa-chart-bar mr-2"></i>
            Friend Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {friendsList.length > 0 ? (
            <div className="space-y-4">
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-clock text-muted-foreground text-2xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-card-foreground mb-2">Activity Feed Coming Soon</h3>
                <p className="text-muted-foreground">
                  Friend activity and workout comparisons will appear here.
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-users text-muted-foreground text-2xl"></i>
              </div>
              <p className="text-muted-foreground">
                Add friends to see their activity and compare your progress!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
