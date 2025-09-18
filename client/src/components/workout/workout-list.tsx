import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";
import type { Workout } from "@shared/schema";

const workoutIcons = {
  running: 'fas fa-running',
  cycling: 'fas fa-bicycle',
  gym: 'fas fa-dumbbell',
  yoga: 'fas fa-heart',
  swimming: 'fas fa-swimming-pool',
  walking: 'fas fa-walking',
  other: 'fas fa-plus',
};

export default function WorkoutList() {
  const [deleteWorkoutId, setDeleteWorkoutId] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: workouts, isLoading } = useQuery({
    queryKey: ["/api/workouts"],
  });

  const deleteWorkoutMutation = useMutation({
    mutationFn: async (workoutId: string) => {
      await apiRequest('DELETE', `/api/workouts/${workoutId}`);
    },
    onSuccess: () => {
      toast({
        title: "Workout Deleted",
        description: "Your workout has been successfully deleted.",
      });
      
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/workouts/stats'] });
      
      setDeleteWorkoutId(null);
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
        description: "Failed to delete workout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteWorkout = (workoutId: string) => {
    deleteWorkoutMutation.mutate(workoutId);
  };

  if (isLoading) {
    return (
      <Card className="bg-card border border-border p-6">
        <CardContent className="p-0">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">Recent Workouts</h3>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg animate-pulse">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary/20 rounded-lg"></div>
                  <div className="space-y-2">
                    <div className="w-24 h-4 bg-muted rounded"></div>
                    <div className="w-16 h-3 bg-muted rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const workoutsList = workouts as Workout[] || [];

  if (workoutsList.length === 0) {
    return (
      <Card className="bg-card border border-border p-6">
        <CardContent className="p-0">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">Recent Workouts</h3>
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-dumbbell text-muted-foreground text-2xl"></i>
            </div>
            <p className="text-muted-foreground mb-4">No workouts logged yet</p>
            <p className="text-sm text-muted-foreground">
              Start by logging your first workout using the form above!
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="bg-card border border-border p-6">
        <CardContent className="p-0">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">Recent Workouts</h3>
          <div className="space-y-4">
            {workoutsList.map((workout) => (
              <div
                key={workout.id}
                className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                data-testid={`workout-item-${workout.id}`}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                    <i className={`${workoutIcons[workout.type as keyof typeof workoutIcons]} text-primary`}></i>
                  </div>
                  <div>
                    <div className="font-medium text-card-foreground capitalize" data-testid={`text-workout-type-${workout.id}`}>
                      {workout.type} Workout
                    </div>
                    <div className="text-sm text-muted-foreground" data-testid={`text-workout-date-${workout.id}`}>
                      {format(new Date(workout.createdAt), 'MMM dd, yyyy • h:mm a')}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6 text-sm">
                  <div className="text-center">
                    <div className="font-medium text-card-foreground" data-testid={`text-workout-duration-${workout.id}`}>
                      {workout.duration} min
                    </div>
                    <div className="text-muted-foreground">Duration</div>
                  </div>
                  
                  {workout.distance && (
                    <div className="text-center">
                      <div className="font-medium text-card-foreground" data-testid={`text-workout-distance-${workout.id}`}>
                        {workout.distance} km
                      </div>
                      <div className="text-muted-foreground">Distance</div>
                    </div>
                  )}
                  
                  <div className="text-center">
                    <div className="font-medium text-card-foreground" data-testid={`text-workout-calories-${workout.id}`}>
                      {workout.calories} cal
                    </div>
                    <div className="text-muted-foreground">Calories</div>
                  </div>

                  <div className="text-center">
                    <div className="font-medium text-card-foreground capitalize" data-testid={`text-workout-intensity-${workout.id}`}>
                      {workout.intensity}
                    </div>
                    <div className="text-muted-foreground">Intensity</div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteWorkoutId(workout.id)}
                      data-testid={`button-delete-workout-${workout.id}`}
                    >
                      <i className="fas fa-trash text-sm"></i>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteWorkoutId} onOpenChange={(open) => !open && setDeleteWorkoutId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Workout</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this workout? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteWorkoutId && handleDeleteWorkout(deleteWorkoutId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
