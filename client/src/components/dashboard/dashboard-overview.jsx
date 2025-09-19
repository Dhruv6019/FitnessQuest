import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";

export default function DashboardOverview({ user }) {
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
                {user.totalPoints.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">Total XP</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-chart-3" data-testid="text-level">
                {user.level}
              </div>
              <div className="text-xs text-muted-foreground">Level</div>
            </div>
          </div>
        </div>
        
        {/* Level Progress */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Level {user.level}</span>
            <span className="text-sm text-muted-foreground">{currentXP}/{nextLevelXP} XP</span>
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Today's Activity */}
        <Card className="bg-card border border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-today-workouts">
                  {todayStats?.workoutCount || 0}
                </p>
                <p className="text-xs text-muted-foreground">Workouts</p>
              </div>
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                <i className="fas fa-dumbbell text-primary"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Activity */}
        <Card className="bg-card border border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-week-workouts">
                  {weeklyStats?.workoutCount || 0}
                </p>
                <p className="text-xs text-muted-foreground">Workouts</p>
              </div>
              <div className="w-12 h-12 bg-chart-2/20 rounded-full flex items-center justify-center">
                <i className="fas fa-chart-line text-chart-2"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Challenges */}
        <Card className="bg-card border border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-active-challenges">
                  {activeChallenges?.length || 0}
                </p>
                <p className="text-xs text-muted-foreground">Challenges</p>
              </div>
              <div className="w-12 h-12 bg-chart-3/20 rounded-full flex items-center justify-center">
                <i className="fas fa-trophy text-chart-3"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Leaderboard Rank */}
        <Card className="bg-card border border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rank</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-rank">
                  #{userRank?.rank || '--'}
                </p>
                <p className="text-xs text-muted-foreground">Global</p>
              </div>
              <div className="w-12 h-12 bg-chart-4/20 rounded-full flex items-center justify-center">
                <i className="fas fa-crown text-chart-4"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
