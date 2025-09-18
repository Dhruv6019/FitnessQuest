import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Admin() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [challengeForm, setChallengeForm] = useState({
    title: '',
    description: '',
    type: '',
    target: '',
    duration: '',
    reward: '',
    endDate: '',
  });

  const [badgeForm, setBadgeForm] = useState({
    name: '',
    description: '',
    icon: 'fas fa-trophy',
    type: '',
    requirement: '',
    points: '',
  });

  const [rewardForm, setRewardForm] = useState({
    title: '',
    description: '',
    type: '',
    cost: '',
  });

  const { data: adminStats } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: !!user?.isAdmin,
  });

  const { data: challenges } = useQuery({
    queryKey: ["/api/challenges"],
    enabled: !!user?.isAdmin,
  });

  const { data: badges } = useQuery({
    queryKey: ["/api/badges"],
    enabled: !!user?.isAdmin,
  });

  const { data: rewards } = useQuery({
    queryKey: ["/api/rewards"],
    enabled: !!user?.isAdmin,
  });

  const createChallengeMutation = useMutation({
    mutationFn: async (challengeData: any) => {
      await apiRequest('POST', '/api/challenges', challengeData);
    },
    onSuccess: () => {
      toast({
        title: "Challenge Created",
        description: "New challenge has been created successfully.",
      });
      setChallengeForm({
        title: '',
        description: '',
        type: '',
        target: '',
        duration: '',
        reward: '',
        endDate: '',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/challenges'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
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
        description: "Failed to create challenge. Please try again.",
        variant: "destructive",
      });
    },
  });

  const createBadgeMutation = useMutation({
    mutationFn: async (badgeData: any) => {
      await apiRequest('POST', '/api/badges', badgeData);
    },
    onSuccess: () => {
      toast({
        title: "Badge Created",
        description: "New badge has been created successfully.",
      });
      setBadgeForm({
        name: '',
        description: '',
        icon: 'fas fa-trophy',
        type: '',
        requirement: '',
        points: '',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/badges'] });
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
        description: "Failed to create badge. Please try again.",
        variant: "destructive",
      });
    },
  });

  const createRewardMutation = useMutation({
    mutationFn: async (rewardData: any) => {
      await apiRequest('POST', '/api/rewards', rewardData);
    },
    onSuccess: () => {
      toast({
        title: "Reward Created",
        description: "New reward has been created successfully.",
      });
      setRewardForm({
        title: '',
        description: '',
        type: '',
        cost: '',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/rewards'] });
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
        description: "Failed to create reward. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!isLoading && (!user || !user.isAdmin)) {
      toast({
        title: "Access Denied",
        description: "You don't have admin privileges.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <i className="fas fa-cog text-primary text-2xl"></i>
          </div>
          <p className="text-muted-foreground">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  if (!user?.isAdmin) {
    return null;
  }

  const handleCreateChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!challengeForm.title || !challengeForm.type || !challengeForm.target || !challengeForm.endDate) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createChallengeMutation.mutate({
      title: challengeForm.title,
      description: challengeForm.description,
      type: challengeForm.type,
      target: parseInt(challengeForm.target),
      duration: parseInt(challengeForm.duration),
      reward: parseInt(challengeForm.reward),
      endDate: new Date(challengeForm.endDate),
    });
  };

  const handleCreateBadge = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!badgeForm.name || !badgeForm.type || !badgeForm.requirement) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createBadgeMutation.mutate({
      name: badgeForm.name,
      description: badgeForm.description,
      icon: badgeForm.icon,
      type: badgeForm.type,
      requirement: parseInt(badgeForm.requirement),
      points: parseInt(badgeForm.points),
    });
  };

  const handleCreateReward = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!rewardForm.title || !rewardForm.type || !rewardForm.cost) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createRewardMutation.mutate({
      title: rewardForm.title,
      description: rewardForm.description,
      type: rewardForm.type,
      cost: parseInt(rewardForm.cost),
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <i className="fas fa-shield-alt text-chart-4"></i>
            <span>Administrator Panel</span>
          </div>
        </div>

        {/* Admin Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <i className="fas fa-users text-primary text-xl"></i>
                </div>
              </div>
              <div className="text-2xl font-bold text-card-foreground mb-1" data-testid="text-total-users">
                {adminStats?.totalUsers || 0}
              </div>
              <div className="text-sm text-muted-foreground">Total Users</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-chart-4/10 rounded-lg">
                  <i className="fas fa-trophy text-chart-4 text-xl"></i>
                </div>
              </div>
              <div className="text-2xl font-bold text-card-foreground mb-1" data-testid="text-active-challenges">
                {adminStats?.activeChallenges || 0}
              </div>
              <div className="text-sm text-muted-foreground">Active Challenges</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-chart-2/10 rounded-lg">
                  <i className="fas fa-dumbbell text-chart-2 text-xl"></i>
                </div>
              </div>
              <div className="text-2xl font-bold text-card-foreground mb-1" data-testid="text-total-workouts">
                {adminStats?.totalWorkouts || 0}
              </div>
              <div className="text-sm text-muted-foreground">Total Workouts</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-chart-3/10 rounded-lg">
                  <i className="fas fa-medal text-chart-3 text-xl"></i>
                </div>
              </div>
              <div className="text-2xl font-bold text-card-foreground mb-1" data-testid="text-badges-awarded">
                {adminStats?.badgesAwarded || 0}
              </div>
              <div className="text-sm text-muted-foreground">Badges Awarded</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="challenges" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="challenges" data-testid="tab-challenges">Challenges</TabsTrigger>
            <TabsTrigger value="badges" data-testid="tab-badges">Badges</TabsTrigger>
            <TabsTrigger value="rewards" data-testid="tab-rewards">Rewards</TabsTrigger>
          </TabsList>

          <TabsContent value="challenges" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Manage Challenges</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground" data-testid="button-create-challenge">
                    <i className="fas fa-plus mr-2"></i>
                    Create Challenge
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Challenge</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateChallenge} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="challenge-title">Title *</Label>
                        <Input
                          id="challenge-title"
                          value={challengeForm.title}
                          onChange={(e) => setChallengeForm({...challengeForm, title: e.target.value})}
                          required
                          data-testid="input-challenge-title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="challenge-type">Type *</Label>
                        <Select value={challengeForm.type} onValueChange={(value) => setChallengeForm({...challengeForm, type: value})}>
                          <SelectTrigger data-testid="select-challenge-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="distance">Distance</SelectItem>
                            <SelectItem value="duration">Duration</SelectItem>
                            <SelectItem value="calories">Calories</SelectItem>
                            <SelectItem value="streak">Streak</SelectItem>
                            <SelectItem value="count">Count</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="challenge-description">Description</Label>
                      <Textarea
                        id="challenge-description"
                        value={challengeForm.description}
                        onChange={(e) => setChallengeForm({...challengeForm, description: e.target.value})}
                        data-testid="textarea-challenge-description"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <Label htmlFor="challenge-target">Target *</Label>
                        <Input
                          id="challenge-target"
                          type="number"
                          value={challengeForm.target}
                          onChange={(e) => setChallengeForm({...challengeForm, target: e.target.value})}
                          required
                          data-testid="input-challenge-target"
                        />
                      </div>
                      <div>
                        <Label htmlFor="challenge-duration">Duration (days) *</Label>
                        <Input
                          id="challenge-duration"
                          type="number"
                          value={challengeForm.duration}
                          onChange={(e) => setChallengeForm({...challengeForm, duration: e.target.value})}
                          required
                          data-testid="input-challenge-duration"
                        />
                      </div>
                      <div>
                        <Label htmlFor="challenge-reward">Reward (XP) *</Label>
                        <Input
                          id="challenge-reward"
                          type="number"
                          value={challengeForm.reward}
                          onChange={(e) => setChallengeForm({...challengeForm, reward: e.target.value})}
                          required
                          data-testid="input-challenge-reward"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="challenge-end-date">End Date *</Label>
                      <Input
                        id="challenge-end-date"
                        type="datetime-local"
                        value={challengeForm.endDate}
                        onChange={(e) => setChallengeForm({...challengeForm, endDate: e.target.value})}
                        required
                        data-testid="input-challenge-end-date"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={createChallengeMutation.isPending}
                      className="w-full"
                      data-testid="button-submit-challenge"
                    >
                      {createChallengeMutation.isPending ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          Creating...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-plus mr-2"></i>
                          Create Challenge
                        </>
                      )}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-6">
                {challenges && (challenges as any[]).length > 0 ? (
                  <div className="space-y-4">
                    {(challenges as any[]).map((challenge) => (
                      <div
                        key={challenge.id}
                        className="flex items-center justify-between p-4 border border-border rounded-lg"
                        data-testid={`admin-challenge-${challenge.id}`}
                      >
                        <div>
                          <h4 className="font-medium text-card-foreground">{challenge.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {challenge.type} • Target: {challenge.target} • Reward: {challenge.reward} XP
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded text-xs ${
                            challenge.status === 'active' 
                              ? 'bg-chart-2/20 text-chart-2' 
                              : 'bg-muted text-muted-foreground'
                          }`}>
                            {challenge.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No challenges created yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="badges" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Manage Badges</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-chart-3 text-white" data-testid="button-create-badge">
                    <i className="fas fa-plus mr-2"></i>
                    Create Badge
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Badge</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateBadge} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="badge-name">Name *</Label>
                        <Input
                          id="badge-name"
                          value={badgeForm.name}
                          onChange={(e) => setBadgeForm({...badgeForm, name: e.target.value})}
                          required
                          data-testid="input-badge-name"
                        />
                      </div>
                      <div>
                        <Label htmlFor="badge-type">Type *</Label>
                        <Select value={badgeForm.type} onValueChange={(value) => setBadgeForm({...badgeForm, type: value})}>
                          <SelectTrigger data-testid="select-badge-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="streak">Streak</SelectItem>
                            <SelectItem value="distance">Distance</SelectItem>
                            <SelectItem value="calories">Calories</SelectItem>
                            <SelectItem value="workouts">Workouts</SelectItem>
                            <SelectItem value="challenge">Challenge</SelectItem>
                            <SelectItem value="social">Social</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="badge-description">Description</Label>
                      <Textarea
                        id="badge-description"
                        value={badgeForm.description}
                        onChange={(e) => setBadgeForm({...badgeForm, description: e.target.value})}
                        data-testid="textarea-badge-description"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="badge-requirement">Requirement *</Label>
                        <Input
                          id="badge-requirement"
                          type="number"
                          value={badgeForm.requirement}
                          onChange={(e) => setBadgeForm({...badgeForm, requirement: e.target.value})}
                          required
                          data-testid="input-badge-requirement"
                        />
                      </div>
                      <div>
                        <Label htmlFor="badge-points">Points *</Label>
                        <Input
                          id="badge-points"
                          type="number"
                          value={badgeForm.points}
                          onChange={(e) => setBadgeForm({...badgeForm, points: e.target.value})}
                          required
                          data-testid="input-badge-points"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={createBadgeMutation.isPending}
                      className="w-full"
                      data-testid="button-submit-badge"
                    >
                      {createBadgeMutation.isPending ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          Creating...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-plus mr-2"></i>
                          Create Badge
                        </>
                      )}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-6">
                {badges && (badges as any[]).length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(badges as any[]).map((badge) => (
                      <div
                        key={badge.id}
                        className="p-4 border border-border rounded-lg"
                        data-testid={`admin-badge-${badge.id}`}
                      >
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-12 h-12 bg-chart-3/20 rounded-full flex items-center justify-center">
                            <i className={`${badge.icon} text-chart-3`}></i>
                          </div>
                          <div>
                            <h4 className="font-medium text-card-foreground">{badge.name}</h4>
                            <p className="text-xs text-muted-foreground">{badge.type}</p>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{badge.description}</p>
                        <div className="text-xs text-muted-foreground">
                          Requirement: {badge.requirement} • Points: {badge.points}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No badges created yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rewards" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Manage Rewards</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-chart-5 text-white" data-testid="button-create-reward">
                    <i className="fas fa-plus mr-2"></i>
                    Create Reward
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Reward</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateReward} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="reward-title">Title *</Label>
                        <Input
                          id="reward-title"
                          value={rewardForm.title}
                          onChange={(e) => setRewardForm({...rewardForm, title: e.target.value})}
                          required
                          data-testid="input-reward-title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="reward-type">Type *</Label>
                        <Select value={rewardForm.type} onValueChange={(value) => setRewardForm({...rewardForm, type: value})}>
                          <SelectTrigger data-testid="select-reward-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="premium_plan">Premium Plan</SelectItem>
                            <SelectItem value="discount">Discount</SelectItem>
                            <SelectItem value="training_session">Training Session</SelectItem>
                            <SelectItem value="gear">Gear</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="reward-description">Description</Label>
                      <Textarea
                        id="reward-description"
                        value={rewardForm.description}
                        onChange={(e) => setRewardForm({...rewardForm, description: e.target.value})}
                        data-testid="textarea-reward-description"
                      />
                    </div>

                    <div>
                      <Label htmlFor="reward-cost">Cost (XP) *</Label>
                      <Input
                        id="reward-cost"
                        type="number"
                        value={rewardForm.cost}
                        onChange={(e) => setRewardForm({...rewardForm, cost: e.target.value})}
                        required
                        data-testid="input-reward-cost"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={createRewardMutation.isPending}
                      className="w-full"
                      data-testid="button-submit-reward"
                    >
                      {createRewardMutation.isPending ? (
                        <>
                          <i className="fas fa-spinner fa-spin mr-2"></i>
                          Creating...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-plus mr-2"></i>
                          Create Reward
                        </>
                      )}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-6">
                {rewards && (rewards as any[]).length > 0 ? (
                  <div className="space-y-4">
                    {(rewards as any[]).map((reward) => (
                      <div
                        key={reward.id}
                        className="flex items-center justify-between p-4 border border-border rounded-lg"
                        data-testid={`admin-reward-${reward.id}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-chart-5/20 rounded-lg flex items-center justify-center">
                            <i className="fas fa-gift text-chart-5"></i>
                          </div>
                          <div>
                            <h4 className="font-medium text-card-foreground">{reward.title}</h4>
                            <p className="text-sm text-muted-foreground">{reward.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-card-foreground">{reward.cost} XP</div>
                          <div className="text-xs text-muted-foreground capitalize">{reward.type.replace('_', ' ')}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">No rewards created yet.</p>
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
