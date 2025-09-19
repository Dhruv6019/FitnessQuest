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
                <div className="w-16 h-16 bg-chart-2/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-trophy text-chart-2 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Achievement System</h3>
                <p className="text-muted-foreground">
                  Earn badges, level up, and unlock rewards as you hit fitness milestones and complete challenging goals.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-3/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-users text-chart-3 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Social Features</h3>
                <p className="text-muted-foreground">
                  Connect with friends, join challenges, compete on leaderboards, and stay motivated together.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-4/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-target text-chart-4 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Challenges</h3>
                <p className="text-muted-foreground">
                  Participate in time-limited challenges with specific goals and compete for special rewards and recognition.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-chart-5/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-chart-bar text-chart-5 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Analytics</h3>
                <p className="text-muted-foreground">
                  Track your progress with detailed statistics, trends, and insights to optimize your fitness journey.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-mobile-alt text-orange-500 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold mb-3">Mobile Optimized</h3>
                <p className="text-muted-foreground">
                  Fully responsive design that works seamlessly across all devices for fitness tracking on the go.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-muted/50 py-16 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-bold mb-12">Join the FitQuest Community</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">10K+</div>
              <p className="text-muted-foreground">Active Users</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">500K+</div>
              <p className="text-muted-foreground">Workouts Logged</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">50K+</div>
              <p className="text-muted-foreground">Badges Earned</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Fitness?</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-xl mx-auto">
            Join thousands of users who have already transformed their fitness journey with FitQuest.
          </p>
          
          <Button 
            size="lg" 
            onClick={handleLogin}
            className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-4 text-lg"
          >
            Get Started Today
          </Button>
        </div>
      </div>
    </div>
  );
}
