import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { User } from "@shared/schema";

interface LevelProgressProps {
  user: User;
}

export default function LevelProgress({ user }: LevelProgressProps) {
  const currentXP = user.totalPoints % 200; // Assuming 200 XP per level
  const nextLevelXP = 200;
  const progressPercent = (currentXP / nextLevelXP) * 100;

  const getLevelTitle = (level: number) => {
    if (level < 5) return "Fitness Beginner";
    if (level < 10) return "Fitness Enthusiast";
    if (level < 20) return "Fitness Champion";
    if (level < 50) return "Fitness Master";
    return "Fitness Legend";
  };

  return (
    <Card className="bg-gradient-to-r from-primary/10 to-chart-2/10 border border-border p-6 mb-8">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-semibold text-foreground mb-2" data-testid="text-current-level">
              Level {user.level}: {getLevelTitle(user.level)}
            </h3>
            <p className="text-muted-foreground">
              {nextLevelXP - currentXP} XP until Level {user.level + 1}
            </p>
          </div>
          <div className="mt-4 md:mt-0 text-right">
            <div className="text-2xl font-bold text-primary" data-testid="text-total-points">
              {user.totalPoints}
            </div>
            <div className="text-sm text-muted-foreground">Total XP</div>
          </div>
        </div>
        
        <div className="space-y-2">
          <Progress value={progressPercent} className="h-4" />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Level {user.level}: {user.level * 200} XP</span>
            <span>Level {user.level + 1}: {(user.level + 1) * 200} XP</span>
          </div>
        </div>

        {/* Level Benefits */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-3 bg-background/20 rounded-lg">
            <i className="fas fa-trophy text-chart-3 text-xl mb-2"></i>
            <div className="text-sm font-medium text-foreground">Current Level</div>
            <div className="text-xs text-muted-foreground">{getLevelTitle(user.level)}</div>
          </div>
          
          <div className="text-center p-3 bg-background/20 rounded-lg">
            <i className="fas fa-fire text-primary text-xl mb-2"></i>
            <div className="text-sm font-medium text-foreground">Streak Bonus</div>
            <div className="text-xs text-muted-foreground">
              {user.currentStreak > 0 ? `${user.currentStreak} days` : "Start your streak!"}
            </div>
          </div>
          
          <div className="text-center p-3 bg-background/20 rounded-lg">
            <i className="fas fa-star text-chart-3 text-xl mb-2"></i>
            <div className="text-sm font-medium text-foreground">Next Reward</div>
            <div className="text-xs text-muted-foreground">
              Level {user.level + 1} unlock
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
