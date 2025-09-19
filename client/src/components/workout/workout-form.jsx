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
    mutationFn: async (workoutData) => {
      await apiRequest('POST', '/api/workouts', workoutData);
    },
    onSuccess: () => {
      toast({
        title: "Workout Logged!",
        description: "Great job! Your workout has been recorded and points awarded.",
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
      
      // Refresh related queries
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/workouts/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/leaderboard'] });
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

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.type || !formData.duration) {
      toast({
        title: "Missing Information",
        description: "Please fill in workout type and duration.",
        variant: "destructive",
      });
      return;
    }
    
    const workoutData = {
      ...formData,
      duration: parseInt(formData.duration) || 0,
      distance: parseFloat(formData.distance) || 0,
      calories: parseInt(formData.calories) || 0,
    };
    
    createWorkoutMutation.mutate(workoutData);
  };

  const selectedWorkoutType = workoutTypes.find(t => t.value === formData.type);

  return (
    <Card className="bg-card border border-border">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Workout Type */}
            <div>
              <Label htmlFor="type">Workout Type</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select workout type" />
                </SelectTrigger>
                <SelectContent>
                  {workoutTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center space-x-2">
                        <i className={type.icon}></i>
                        <span>{type.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Duration */}
            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                min="1"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                placeholder="30"
              />
            </div>
            
            {/* Distance (conditional) */}
            {(formData.type === 'running' || formData.type === 'cycling' || formData.type === 'walking') && (
              <div>
                <Label htmlFor="distance">Distance (km)</Label>
                <Input
                  id="distance"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.distance}
                  onChange={(e) => setFormData(prev => ({ ...prev, distance: e.target.value }))}
                  placeholder="5.0"
                />
              </div>
            )}
            
            {/* Calories */}
            <div>
              <Label htmlFor="calories">Calories Burned</Label>
              <Input
                id="calories"
                type="number"
                min="0"
                value={formData.calories}
                onChange={(e) => setFormData(prev => ({ ...prev, calories: e.target.value }))}
                placeholder="300"
              />
            </div>
            
            {/* Intensity */}
            <div>
              <Label htmlFor="intensity">Intensity Level</Label>
              <Select value={formData.intensity} onValueChange={(value) => setFormData(prev => ({ ...prev, intensity: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {intensityLevels.map((level) => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Notes */}
          <div>
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="How did the workout feel? Any achievements or observations..."
              rows={3}
            />
          </div>
          
          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full" 
            disabled={createWorkoutMutation.isPending}
            data-testid="button-log-workout"
          >
            {createWorkoutMutation.isPending ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Logging Workout...
              </>
            ) : (
              <>
                {selectedWorkoutType && <i className={`${selectedWorkoutType.icon} mr-2`}></i>}
                Log Workout
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
