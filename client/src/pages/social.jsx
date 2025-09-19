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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar user={user} />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Social & Friends</h1>
        </div>

        <Tabs defaultValue="friends" className="space-y-6">
          <TabsList>
            <TabsTrigger value="friends">Friends</TabsTrigger>
            <TabsTrigger value="challenges">Friend Challenges</TabsTrigger>
          </TabsList>

          <TabsContent value="friends">
            <Card>
              <CardHeader>
                <CardTitle>Your Friends</CardTitle>
              </CardHeader>
              <CardContent>
                {friendsLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex items-center space-x-3 p-4 animate-pulse">
                        <div className="w-12 h-12 bg-muted rounded-full"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-muted rounded w-1/3"></div>
                          <div className="h-3 bg-muted rounded w-1/4"></div>
                        </div>
                        <div className="h-8 bg-muted rounded w-20"></div>
                      </div>
                    ))}
                  </div>
                ) : friends?.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-user-plus text-muted-foreground text-2xl"></i>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No Friends Yet</h3>
                    <p className="text-muted-foreground mb-4">Connect with friends to share your fitness journey!</p>
                    <Button>Find Friends</Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {friends?.map((friend) => (
                      <div key={friend.id} className="flex items-center space-x-3 p-4 border rounded-lg">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={friend.profileImageUrl} alt={friend.firstName || "Friend"} />
                          <AvatarFallback>
                            {(friend.firstName?.[0] || friend.email?.[0] || "F").toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="flex-1">
                          <p className="font-medium">
                            {friend.firstName && friend.lastName 
                              ? `${friend.firstName} ${friend.lastName}`
                              : friend.firstName || friend.email}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Level {friend.level} • {friend.totalPoints} points
                          </p>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm">
                            Challenge
                          </Button>
                          <Button variant="ghost" size="sm">
                            View Profile
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="challenges">
            <Card>
              <CardHeader>
                <CardTitle>Friend Challenges</CardTitle>
              </CardHeader>
              <CardContent>
                {challengesLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="p-4 border rounded-lg animate-pulse">
                        <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
                        <div className="h-2 bg-muted rounded"></div>
                      </div>
                    ))}
                  </div>
                ) : friendChallenges?.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-trophy text-muted-foreground text-2xl"></i>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No Friend Challenges</h3>
                    <p className="text-muted-foreground mb-4">Challenge your friends to compete together!</p>
                    <Button>Create Challenge</Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {friendChallenges?.map((challenge) => (
                      <div key={challenge.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold">{challenge.title}</h3>
                          <Badge variant={challenge.status === 'active' ? 'default' : 'secondary'}>
                            {challenge.status}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-4">
                          {challenge.description}
                        </p>
                        
                        <div className="space-y-2">
                          {challenge.participants?.map((participant) => (
                            <div key={participant.userId} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                              <div className="flex items-center space-x-2">
                                <Avatar className="w-6 h-6">
                                  <AvatarImage src={participant.user?.profileImageUrl} />
                                  <AvatarFallback className="text-xs">
                                    {(participant.user?.firstName?.[0] || "U").toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-sm">
                                  {participant.user?.firstName || "User"}
                                </span>
                              </div>
                              <span className="text-sm font-medium">
                                {participant.progress || 0} / {challenge.target}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
