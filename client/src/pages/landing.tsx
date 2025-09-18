import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="bg-gradient-to-r from-primary/20 to-chart-2/20 py-20 px-4">
          <div className="container mx-auto text-center">
            <div className="flex items-center justify-center space-x-3 mb-8">
              <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-dumbbell text-primary-foreground text-3xl"></i>
              </div>
              <h1 className="text-5xl font-bold text-foreground">FitQuest</h1>
            </div>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Transform your fitness journey with gamification, challenges, and community support. 
              Track workouts, earn badges, compete with friends, and level up your health!
            </p>
            
            <Button 
              size="lg" 
              onClick={handleLogin}
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-4 text-lg"
              data-testid="button-login"
            >
              Start Your Fitness Journey
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose FitQuest?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-card border border-border">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-chart-line text-primary text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Workout Tracking</h3>
                <p className="text-muted-foreground">
                  Log workouts across multiple activities with detailed metrics including duration, distance, calories, and intensity levels.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-4/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-trophy text-chart-4 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Fitness Challenges</h3>
                <p className="text-muted-foreground">
                  Join exciting challenges, track your progress in real-time, and earn bonus points for completing milestones.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-3/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-medal text-chart-3 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Rewards & Badges</h3>
                <p className="text-muted-foreground">
                  Earn points for every workout, unlock achievement badges, level up, and redeem exclusive rewards.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-1/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-crown text-chart-1 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Global Leaderboards</h3>
                <p className="text-muted-foreground">
                  Compete with users worldwide. Track rankings by points, calories burned, or workout streaks with live updates.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-5/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-users text-chart-5 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Social Features</h3>
                <p className="text-muted-foreground">
                  Connect with friends, compare workout stats, create friend challenges, and stay motivated together.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-2/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-bell text-chart-2 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Smart Notifications</h3>
                <p className="text-muted-foreground">
                  Stay on track with workout reminders, challenge updates, streak warnings, and achievement alerts.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-primary/10 to-chart-2/10 py-16 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Level Up Your Fitness?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Join thousands of users who are gamifying their fitness journey
          </p>
          <Button 
            size="lg" 
            onClick={handleLogin}
            className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-4 text-lg"
            data-testid="button-login-cta"
          >
            Get Started Now
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-dumbbell text-primary-foreground"></i>
            </div>
            <span className="text-lg font-bold text-foreground">FitQuest</span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; 2024 FitQuest. All rights reserved. Built with passion for fitness and technology.
          </p>
        </div>
      </footer>
    </div>
  );
}
