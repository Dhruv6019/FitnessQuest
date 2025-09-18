import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

const workoutTypes = [
  { value: 'running', label: 'Running', icon: 'fas fa-running' },
  { value: 'cycling', label: 'Cycling', icon: 'fas fa-bicycle' },
  { value: 'gym', label: 'Gym/Strength', icon: 'fas fa-dumbbell' },
  { value: 'yoga', label: 'Yoga', icon: 'fas fa-heart' },
  { value: 'swimming', label: 'Swimming', icon: 'fas fa-swimming-pool' },
  { value: 'walking', label: 'Walking', icon: 'fas fa-walking' },
  { value: 'other', label: 'Other', icon: 'fas fa-plus' },
];

const intensityLevels = [
  { value: 'low', label: 'Low' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'high', label: 'High' },
  { value: 'extreme', label: 'Extreme' },
];

export default function WorkoutForm() {
  const [formData, setFormData] = useState({
    type: '',
    duration: '',
    distance: '',
    calories: '',
    intensity: 'moderate',
    notes: '',
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createWorkoutMutation = useMutation({
    mutationFn: async (workoutData: any) => {
      await apiRequest('POST', '/api/workouts', workoutData);
    },
    onSuccess: () => {
      toast({
        title: "Workout Logged!",
        description: "Your workout has been successfully recorded.",
      });
      
      // Reset form
      setFormData({
        type: '',
        duration: '',
        distance: '',
        calories: '',
        intensity: 'moderate',
        notes: '',
      });

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/workouts/stats'] });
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
        description: "Failed to log workout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.type || !formData.duration || !formData.calories) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createWorkoutMutation.mutate({
      type: formData.type,
      duration: parseInt(formData.duration),
      distance: formData.distance ? parseFloat(formData.distance) : null,
      calories: parseInt(formData.calories),
      intensity: formData.intensity,
      notes: formData.notes || null,
    });
  };

  const selectedWorkoutType = workoutTypes.find(type => type.value === formData.type);

  return (
    <Card className="bg-card border border-border p-6 mb-8">
      <CardContent className="p-0">
        <h3 className="text-lg font-semibold text-card-foreground mb-4 flex items-center">
          <i className="fas fa-plus mr-2 text-primary"></i>
          Quick Workout Log
        </h3>
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <Label htmlFor="workout-type" className="block text-sm font-medium text-card-foreground mb-2">
                Activity Type *
              </Label>
              <Select value={formData.type} onValueChange={(value) => setFormData({...formData, type: value})}>
                <SelectTrigger data-testid="select-workout-type">
                  <SelectValue placeholder="Select activity" />
                </SelectTrigger>
                <SelectContent>
                  {workoutTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center space-x-2">
                        <i className={`${type.icon} text-primary`}></i>
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="duration" className="block text-sm font-medium text-card-foreground mb-2">
                Duration (minutes) *
              </Label>
              <Input
                id="duration"
                type="number"
                placeholder="30"
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                className="bg-input border border-border"
                data-testid="input-duration"
                required
              />
            </div>

            <div>
              <Label htmlFor="distance" className="block text-sm font-medium text-card-foreground mb-2">
                Distance (km)
              </Label>
              <Input
                id="distance"
                type="number"
                step="0.1"
                placeholder="5.0"
                value={formData.distance}
                onChange={(e) => setFormData({...formData, distance: e.target.value})}
                className="bg-input border border-border"
                data-testid="input-distance"
              />
            </div>

            <div>
              <Label htmlFor="calories" className="block text-sm font-medium text-card-foreground mb-2">
                Calories *
              </Label>
              <Input
                id="calories"
                type="number"
                placeholder="300"
                value={formData.calories}
                onChange={(e) => setFormData({...formData, calories: e.target.value})}
                className="bg-input border border-border"
                data-testid="input-calories"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <Label className="block text-sm font-medium text-card-foreground mb-2">
                Intensity Level
              </Label>
              <div className="flex space-x-2">
                {intensityLevels.map((level) => (
                  <Button
                    key={level.value}
                    type="button"
                    variant={formData.intensity === level.value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFormData({...formData, intensity: level.value})}
                    className="flex-1"
                    data-testid={`button-intensity-${level.value}`}
                  >
                    {level.label}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="notes" className="block text-sm font-medium text-card-foreground mb-2">
                Notes (optional)
              </Label>
              <Textarea
                id="notes"
                placeholder="Add workout notes..."
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                className="bg-input border border-border resize-none h-10"
                data-testid="textarea-notes"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {selectedWorkoutType && (
                <>
                  <i className={`${selectedWorkoutType.icon} text-primary`}></i>
                  <span className="text-sm text-muted-foreground">
                    {selectedWorkoutType.label} workout
                  </span>
                </>
              )}
            </div>
            
            <Button
              type="submit"
              disabled={createWorkoutMutation.isPending}
              className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
              data-testid="button-save-workout"
            >
              {createWorkoutMutation.isPending ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Saving...
                </>
              ) : (
                <>
                  <i className="fas fa-save mr-2"></i>
                  Save Workout
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
