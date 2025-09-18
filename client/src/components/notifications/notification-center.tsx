import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";
import type { Notification } from "@shared/schema";

interface NotificationCenterProps {
  userId: string;
}

export default function NotificationCenter({ userId }: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ["/api/notifications"],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const { data: unreadNotifications } = useQuery({
    queryKey: ["/api/notifications", { unreadOnly: true }],
    refetchInterval: 30000,
  });

  const markReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      await apiRequest('PUT', `/api/notifications/${notificationId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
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
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('PUT', '/api/notifications/read-all');
    },
    onSuccess: () => {
      toast({
        title: "All Notifications Read",
        description: "All notifications have been marked as read.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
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
    },
  });

  const notificationsList = notifications as Notification[] || [];
  const unreadCount = (unreadNotifications as Notification[] || []).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'achievement': return 'fas fa-trophy';
      case 'challenge': return 'fas fa-flag';
      case 'social': return 'fas fa-users';
      case 'streak': return 'fas fa-fire';
      case 'reward': return 'fas fa-gift';
      default: return 'fas fa-bell';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'achievement': return 'text-chart-3 bg-chart-3/20';
      case 'challenge': return 'text-chart-4 bg-chart-4/20';
      case 'social': return 'text-chart-1 bg-chart-1/20';
      case 'streak': return 'text-primary bg-primary/20';
      case 'reward': return 'text-chart-5 bg-chart-5/20';
      default: return 'text-muted-foreground bg-muted/20';
    }
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case 'achievement': return 'border-l-chart-3';
      case 'challenge': return 'border-l-chart-4';
      case 'social': return 'border-l-chart-1';
      case 'streak': return 'border-l-primary';
      case 'reward': return 'border-l-chart-5';
      default: return 'border-l-muted';
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markReadMutation.mutate(notification.id);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative fixed bottom-6 right-6 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 z-40"
          data-testid="button-notifications"
        >
          <i className="fas fa-bell text-xl"></i>
          {unreadCount > 0 && (
            <Badge
              className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground h-6 w-6 flex items-center justify-center text-xs p-0 rounded-full"
              data-testid="badge-notification-count"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      
      <SheetContent side="right" className="w-[400px] sm:w-[540px]">
        <SheetHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center">
              <i className="fas fa-bell mr-2"></i>
              Notifications
            </SheetTitle>
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => markAllReadMutation.mutate()}
                disabled={markAllReadMutation.isPending}
                data-testid="button-mark-all-read"
              >
                {markAllReadMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Marking...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check-double mr-2"></i>
                    Mark All Read
                  </>
                )}
              </Button>
            )}
          </div>
          {unreadCount > 0 && (
            <div className="text-sm text-muted-foreground">
              You have {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
            </div>
          )}
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-140px)] mt-6">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="p-4 border border-border rounded-lg animate-pulse">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-muted rounded-lg"></div>
                    <div className="flex-1 space-y-2">
                      <div className="w-3/4 h-4 bg-muted rounded"></div>
                      <div className="w-1/2 h-3 bg-muted rounded"></div>
                      <div className="w-1/4 h-3 bg-muted rounded"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : notificationsList.length > 0 ? (
            <div className="space-y-3">
              {notificationsList.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 rounded-lg border-l-4 cursor-pointer transition-colors ${getBorderColor(notification.type)} ${
                    !notification.read ? 'bg-accent/10 hover:bg-accent/20' : 'bg-muted/10 hover:bg-muted/20'
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                  data-testid={`notification-${notification.id}`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-lg flex-shrink-0 ${getNotificationColor(notification.type)}`}>
                      <i className={`${getNotificationIcon(notification.type)}`}></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <div className="font-medium text-card-foreground text-sm" data-testid={`text-notification-title-${notification.id}`}>
                          {notification.title}
                        </div>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground mb-2 line-clamp-2" data-testid={`text-notification-message-${notification.id}`}>
                        {notification.message}
                      </div>
                      <div className="text-xs text-muted-foreground" data-testid={`text-notification-time-${notification.id}`}>
                        {format(new Date(notification.createdAt), 'MMM dd, yyyy • h:mm a')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-bell-slash text-muted-foreground text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-card-foreground mb-2">No Notifications</h3>
              <p className="text-muted-foreground text-sm">
                You're all caught up! Notifications will appear here when you have updates.
              </p>
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
