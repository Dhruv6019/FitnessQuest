import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

interface DashboardOverviewProps {
  user: User;
}

export default function DashboardOverview({ user }: DashboardOverviewProps) {
  const { data: weeklyStats } = useQuery({
    queryKey: ["/api/workouts/stats", { days: 7 }],
  });

  const { data: todayStats } = useQuery({
    queryKey: ["/api/workouts/stats", { days: 1 }],
  });

  const { data: activeChallenges } = useQuery({
    queryKey: ["/api/challenges/user"],
  });

  const { data: userRank } = useQuery({
    queryKey: ["/api/leaderboard/points/rank"],
  });

  const currentXP = user.totalPoints % 200; // Assuming 200 XP per level
  const nextLevelXP = 200;
  const progressPercent = (currentXP / nextLevelXP) * 100;

  return (
    <>
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary/20 to-chart-2/20 rounded-lg p-6 mb-8 border border-border">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-welcome">
              Welcome back, {user.firstName || user.email?.split('@')[0]}! 🔥
            </h1>
            <p className="text-muted-foreground">
              {user.currentStreak > 0 
                ? `You're on a ${user.currentStreak}-day streak! Keep it up to maintain your momentum.`
                : "Start a new workout today to begin your fitness streak!"
              }
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-streak">
                {user.currentStreak}
              </div>
              <div className="text-xs text-muted-foreground">Day Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-chart-2" data-testid="text-total-xp">
                {user.totalPoints}
              </div>
              <div className="text-xs text-muted-foreground">Total XP</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Today's Workouts */}
        <Card className="bg-card border border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <i className="fas fa-fire text-primary text-xl"></i>
              </div>
              <span className="text-xs text-muted-foreground">Today</span>
            </div>
            <div className="text-2xl font-bold text-card-foreground mb-1" data-testid="text-today-workouts">
              {todayStats?.totalWorkouts || 0}
            </div>
            <div className="text-sm text-muted-foreground">Workouts completed</div>
            {todayStats?.totalCalories && (
              <div className="mt-3 text-xs text-chart-2">
                {todayStats.totalCalories} calories burned
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weekly Calories */}
        <Card className="bg-card border border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-chart-3/10 rounded-lg">
                <i className="fas fa-bolt text-chart-3 text-xl"></i>
              </div>
              <span className="text-xs text-muted-foreground">This Week</span>
            </div>
            <div className="text-2xl font-bold text-card-foreground mb-1" data-testid="text-weekly-calories">
              {weeklyStats?.totalCalories || 0}
            </div>
            <div className="text-sm text-muted-foreground">Calories burned</div>
            <div className="mt-3">
              <Progress value={Math.min((weeklyStats?.totalCalories || 0) / 4000 * 100, 100)} className="h-2" />
              <div className="text-xs text-muted-foreground mt-1">
                Goal: 4,000 cal/week
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Challenges */}
        <Card className="bg-card border border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-chart-4/10 rounded-lg">
                <i className="fas fa-trophy text-chart-4 text-xl"></i>
              </div>
              <span className="text-xs text-muted-foreground">Challenges</span>
            </div>
            <div className="text-2xl font-bold text-card-foreground mb-1" data-testid="text-active-challenges">
              {activeChallenges?.length || 0}
            </div>
            <div className="text-sm text-muted-foreground">Active challenges</div>
            <div className="mt-3 text-xs text-chart-4">
              {activeChallenges?.filter((c: any) => !c.completed).length || 0} in progress
            </div>
          </CardContent>
        </Card>

        {/* Current Rank */}
        <Card className="bg-card border border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-chart-5/10 rounded-lg">
                <i className="fas fa-crown text-chart-5 text-xl"></i>
              </div>
              <span className="text-xs text-muted-foreground">Leaderboard</span>
            </div>
            <div className="text-2xl font-bold text-card-foreground mb-1" data-testid="text-user-rank">
              #{userRank?.rank || "—"}
            </div>
            <div className="text-sm text-muted-foreground">Global ranking</div>
            <div className="mt-3 text-xs text-chart-5">Points leaderboard</div>
          </CardContent>
        </Card>
      </div>

      {/* Level Progress */}
      <Card className="bg-gradient-to-r from-primary/10 to-chart-2/10 border border-border p-6 mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-current-level">
              Level {user.level}: Fitness Enthusiast
            </h3>
            <p className="text-muted-foreground">
              {nextLevelXP - currentXP} XP until Level {user.level + 1}
            </p>
          </div>
          <div className="mt-4 md:mt-0 text-right">
            <div className="text-2xl font-bold text-primary" data-testid="text-current-xp">
              {user.totalPoints}
            </div>
            <div className="text-sm text-muted-foreground">Total XP</div>
          </div>
        </div>
        <Progress value={progressPercent} className="h-4" />
        <div className="flex justify-between text-sm text-muted-foreground mt-2">
          <span>Level {user.level}: {user.level * 200} XP</span>
          <span>Level {user.level + 1}: {(user.level + 1) * 200} XP</span>
        </div>
      </Card>

      {/* Weekly Activity Chart */}
      <Card className="bg-card border border-border p-6 mb-8">
        <h3 className="text-lg font-semibold text-card-foreground mb-4">Weekly Activity</h3>
        <div className="space-y-4">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
            const calories = Math.floor(Math.random() * 600) + 200; // Mock data for now
            const percent = (calories / 600) * 100;
            
            return (
              <div key={day} className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground w-12">{day}</span>
                <div className="flex-1 mx-4">
                  <Progress value={percent} className="h-3" />
                </div>
                <span className="text-sm font-medium text-card-foreground w-16 text-right">
                  {calories} cal
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}
