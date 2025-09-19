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
  const [deleteWorkoutId, setDeleteWorkoutId] = useState(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: workouts, isLoading } = useQuery({
    queryKey: ["/api/workouts"],
  });

  const deleteWorkoutMutation = useMutation({
    mutationFn: async (workoutId) => {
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

  const handleDeleteWorkout = (workoutId) => {
    setDeleteWorkoutId(workoutId);
  };

  const confirmDelete = () => {
    if (deleteWorkoutId) {
      deleteWorkoutMutation.mutate(deleteWorkoutId);
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-card border border-border">
        <CardContent className="p-6">
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg animate-pulse">
                <div className="w-10 h-10 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-1/3"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
                <div className="h-8 w-16 bg-muted rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const workoutList = workouts || [];

  if (workoutList.length === 0) {
    return (
      <Card className="bg-card border border-border">
        <CardContent className="p-6">
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-dumbbell text-muted-foreground text-2xl"></i>
            </div>
            <h3 className="text-lg font-semibold mb-2">No Workouts Yet</h3>
            <p className="text-muted-foreground mb-4">
              Start logging your workouts to see them here!
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="bg-card border border-border">
        <CardContent className="p-6">
          <div className="space-y-4">
            {workoutList.map((workout) => {
              const workoutIcon = workoutIcons[workout.type] || workoutIcons.other;
              
              return (
                <div
                  key={workout.id}
                  className="flex items-center justify-between p-4 bg-muted/20 rounded-lg hover:bg-muted/30 transition-colors"
                  data-testid={`workout-item-${workout.id}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                      <i className={`${workoutIcon} text-primary`}></i>
                    </div>
                    
                    <div>
                      <h4 className="font-medium capitalize">{workout.type}</h4>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>
                          <i className="fas fa-clock mr-1"></i>
                          {workout.duration} min
                        </span>
                        {workout.distance > 0 && (
                          <span>
                            <i className="fas fa-route mr-1"></i>
                            {workout.distance} km
                          </span>
                        )}
                        {workout.calories > 0 && (
                          <span>
                            <i className="fas fa-fire mr-1"></i>
                            {workout.calories} cal
                          </span>
                        )}
                        <span>
                          <i className="fas fa-calendar mr-1"></i>
                          {format(new Date(workout.createdAt), 'MMM dd, yyyy')}
                        </span>
                      </div>
                      {workout.notes && (
                        <p className="text-sm text-muted-foreground mt-1 italic">
                          "{workout.notes}"
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteWorkout(workout.id)}
                      className="text-destructive hover:text-destructive"
                      data-testid={`delete-workout-${workout.id}`}
                    >
                      <i className="fas fa-trash"></i>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteWorkoutId !== null} onOpenChange={() => setDeleteWorkoutId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Workout</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this workout? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
