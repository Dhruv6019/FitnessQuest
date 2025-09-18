import { useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/layout/navbar";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useEffect } from "react";

export default function Profile() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    weight: '',
    height: '',
    age: '',
    fitnessGoals: '',
    activityPreferences: [] as string[],
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        weight: user.weight?.toString() || '',
        height: user.height?.toString() || '',
        age: user.age?.toString() || '',
        fitnessGoals: user.fitnessGoals || '',
        activityPreferences: user.activityPreferences || [],
      });
    }
  }, [user]);

  const { data: userBadges } = useQuery({
    queryKey: ["/api/badges/user"],
    enabled: !!user,
  });

  const { data: userRewards } = useQuery({
    queryKey: ["/api/rewards/user"],
    enabled: !!user,
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (updates: any) => {
      await apiRequest('PUT', '/api/user/profile', updates);
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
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
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const uploadAvatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('avatar', file);
      const response = await fetch('/api/user/avatar', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Avatar Updated",
        description: "Your profile picture has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: "Failed to upload profile picture. Please try again.",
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
            <i className="fas fa-user text-primary text-2xl"></i>
          </div>
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updates = {
      firstName: profileData.firstName || null,
      lastName: profileData.lastName || null,
      weight: profileData.weight ? parseFloat(profileData.weight) : null,
      height: profileData.height ? parseFloat(profileData.height) : null,
      age: profileData.age ? parseInt(profileData.age) : null,
      fitnessGoals: profileData.fitnessGoals || null,
      activityPreferences: profileData.activityPreferences,
    };

    updateProfileMutation.mutate(updates);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }
      uploadAvatarMutation.mutate(file);
    }
  };

  const activityOptions = [
    'running', 'cycling', 'gym', 'yoga', 'swimming', 'walking', 'hiking', 'dancing'
  ];

  const toggleActivityPreference = (activity: string) => {
    setProfileData(prev => ({
      ...prev,
      activityPreferences: prev.activityPreferences.includes(activity)
        ? prev.activityPreferences.filter(a => a !== activity)
        : [...prev.activityPreferences, activity]
    }));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar user={user} />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground">Profile Settings</h1>
        </div>

        <Tabs defaultValue="personal" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personal" data-testid="tab-personal">Personal Info</TabsTrigger>
            <TabsTrigger value="achievements" data-testid="tab-achievements">Achievements</TabsTrigger>
            <TabsTrigger value="rewards" data-testid="tab-rewards">Rewards</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="space-y-6">
            {/* Profile Picture Section */}
            <Card>
              <CardHeader>
                <CardTitle>Profile Picture</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center space-x-4">
                <Avatar className="w-24 h-24">
                  <AvatarImage src={user.profileImageUrl || ""} alt="Profile picture" />
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                    {user.firstName?.[0] || user.email?.[0]?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadAvatarMutation.isPending}
                    data-testid="button-upload-avatar"
                  >
                    {uploadAvatarMutation.isPending ? (
                      <>
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Uploading...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-camera mr-2"></i>
                        Change Picture
                      </>
                    )}
                  </Button>
                  <p className="text-sm text-muted-foreground mt-2">
                    JPG, PNG or GIF (max 5MB)
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={profileData.firstName}
                        onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                        data-testid="input-first-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={profileData.lastName}
                        onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                        data-testid="input-last-name"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="weight">Weight (kg)</Label>
                      <Input
                        id="weight"
                        type="number"
                        step="0.1"
                        value={profileData.weight}
                        onChange={(e) => setProfileData({...profileData, weight: e.target.value})}
                        data-testid="input-weight"
                      />
                    </div>
                    <div>
                      <Label htmlFor="height">Height (cm)</Label>
                      <Input
                        id="height"
                        type="number"
                        value={profileData.height}
                        onChange={(e) => setProfileData({...profileData, height: e.target.value})}
                        data-testid="input-height"
                      />
                    </div>
                    <div>
                      <Label htmlFor="age">Age</Label>
                      <Input
                        id="age"
                        type="number"
                        value={profileData.age}
                        onChange={(e) => setProfileData({...profileData, age: e.target.value})}
                        data-testid="input-age"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="fitnessGoals">Fitness Goals</Label>
                    <Textarea
                      id="fitnessGoals"
                      value={profileData.fitnessGoals}
                      onChange={(e) => setProfileData({...profileData, fitnessGoals: e.target.value})}
                      placeholder="Describe your fitness goals..."
                      data-testid="textarea-fitness-goals"
                    />
                  </div>

                  <div>
                    <Label>Activity Preferences</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {activityOptions.map((activity) => (
                        <Badge
                          key={activity}
                          variant={profileData.activityPreferences.includes(activity) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => toggleActivityPreference(activity)}
                          data-testid={`badge-activity-${activity}`}
                        >
                          {activity}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    {updateProfileMutation.isPending ? (
                      <>
                        <i className="fas fa-spinner fa-spin mr-2"></i>
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save mr-2"></i>
                        Save Changes
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-medal text-chart-3 mr-2"></i>
                  Your Badges
                </CardTitle>
              </CardHeader>
              <CardContent>
                {userBadges && (userBadges as any[]).length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(userBadges as any[]).map((userBadge) => (
                      <div
                        key={userBadge.id}
                        className="flex items-center p-4 bg-muted/20 rounded-lg"
                        data-testid={`badge-earned-${userBadge.badgeId}`}
                      >
                        <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mr-3">
                          <i className={`fas fa-trophy text-primary`}></i>
                        </div>
                        <div>
                          <h4 className="font-medium text-card-foreground">Achievement Badge</h4>
                          <p className="text-xs text-muted-foreground">
                            Earned {new Date(userBadge.earnedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-medal text-muted-foreground text-2xl"></i>
                    </div>
                    <p className="text-muted-foreground mb-4">No badges earned yet</p>
                    <p className="text-sm text-muted-foreground">
                      Complete workouts and challenges to earn your first badge!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rewards" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <i className="fas fa-gift text-chart-5 mr-2"></i>
                  Redeemed Rewards
                </CardTitle>
              </CardHeader>
              <CardContent>
                {userRewards && (userRewards as any[]).length > 0 ? (
                  <div className="space-y-4">
                    {(userRewards as any[]).map((userReward) => (
                      <div
                        key={userReward.id}
                        className="flex items-center justify-between p-4 bg-muted/20 rounded-lg"
                        data-testid={`reward-redeemed-${userReward.rewardId}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-chart-5/20 rounded-lg flex items-center justify-center">
                            <i className="fas fa-gift text-chart-5"></i>
                          </div>
                          <div>
                            <h4 className="font-medium text-card-foreground">Reward</h4>
                            <p className="text-sm text-muted-foreground">
                              Redeemed {new Date(userReward.redeemedAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-gift text-muted-foreground text-2xl"></i>
                    </div>
                    <p className="text-muted-foreground mb-4">No rewards redeemed yet</p>
                    <p className="text-sm text-muted-foreground">
                      Earn XP points to unlock and redeem exciting rewards!
                    </p>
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
