import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/layout/navbar";
import DashboardOverview from "@/components/dashboard/dashboard-overview";
import WorkoutForm from "@/components/workout/workout-form";
import WorkoutList from "@/components/workout/workout-list";
import ChallengeCard from "@/components/challenges/challenge-card";
import LevelProgress from "@/components/gamification/level-progress";
import Badges from "@/components/gamification/badges";
import LeaderboardTable from "@/components/leaderboard/leaderboard-table";
import FriendsList from "@/components/social/friends-list";
import NotificationCenter from "@/components/notifications/notification-center";
import { useWebSocket } from "@/hooks/useWebSocket";

export default function Home() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const { isConnected } = useWebSocket();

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
            <i className="fas fa-dumbbell text-primary text-2xl"></i>
          </div>
          <p className="text-muted-foreground">Loading your fitness dashboard...</p>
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
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner & Dashboard Overview */}
        <section id="dashboard" className="mb-12">
          <DashboardOverview user={user} />
        </section>

        {/* Workout Tracking Section */}
        <section id="workouts" className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-4 sm:mb-0">Workout Tracking</h2>
            <div className="flex items-center space-x-2">
              {isConnected && (
                <div className="flex items-center text-chart-2 text-sm">
                  <div className="w-2 h-2 bg-chart-2 rounded-full mr-2"></div>
                  Live updates enabled
                </div>
              )}
            </div>
          </div>

          {/* Quick Log Workout Form */}
          <WorkoutForm />

          {/* Recent Workouts */}
          <WorkoutList />
        </section>

        {/* Challenges Section */}
        <section id="challenges" className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-4 sm:mb-0">Fitness Challenges</h2>
          </div>
          <ChallengeCard />
        </section>

        {/* Gamification Section */}
        <section id="gamification" className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Achievements & Rewards</h2>
          
          {/* Level Progress */}
          <LevelProgress user={user} />
          
          {/* Badges */}
          <Badges userId={user.id} />
        </section>

        {/* Leaderboard Section */}
        <section id="leaderboard" className="mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-4 sm:mb-0">Leaderboard</h2>
          </div>
          <LeaderboardTable currentUserId={user.id} />
        </section>

        {/* Social Section */}
        <section id="social" className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Social & Friends</h2>
          <FriendsList userId={user.id} />
        </section>
      </main>

      {/* Notification Center */}
      <NotificationCenter userId={user.id} />
    </div>
  );
}
