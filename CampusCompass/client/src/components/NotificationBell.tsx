import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";

type Notification = {
  id: string;
  type: "syllabus" | "holiday" | "success" | "syllabus_upload" | "new_syllabus" | "syllabus_confirmation" | "holiday_reminder" | "announcement" | "error";
  message: string;
  timestamp: Date | string;
  read: boolean;
  metadata?: {
    syllabusId?: string;
    syllabusTitle?: string;
    needsStudentNotification?: boolean;
    holidayId?: string;
    holidayDate?: string;
    holidayType?: string;
    [key: string]: any;
  };
};

type NotificationBellProps = {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onNotificationAction?: (notification: Notification, action: string) => void;
};

export function NotificationBell({
  notifications,
  onMarkAsRead,
  onNotificationAction,
}: NotificationBellProps) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  const getNotificationColor = (type: Notification["type"]) => {
    switch (type) {
      case "syllabus":
      case "new_syllabus":
        return "border-l-4 border-l-primary";
      case "syllabus_upload":
        return "border-l-4 border-l-yellow-500";
      case "syllabus_confirmation":
        return "border-l-4 border-l-green-500";
      case "holiday":
        return "border-l-4 border-l-chart-2";
      case "holiday_reminder":
        return "border-l-4 border-l-orange-500";
      case "success":
        return "border-l-4 border-l-chart-3";
      case "announcement":
        return "border-l-4 border-l-blue-500";
      case "error":
        return "border-l-4 border-l-red-500";
      default:
        return "border-l-4 border-l-gray-400";
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          data-testid="button-notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-destructive text-destructive-foreground"
              data-testid="badge-notification-count"
            >
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-4 border-b">
          <h3 className="font-heading font-semibold text-base">Notifications</h3>
        </div>
        <ScrollArea className="h-80">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">
              No notifications
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 ${getNotificationColor(notification.type)} ${!notification.read ? "bg-accent/20" : ""}`}
                  data-testid={`notification-${notification.id}`}
                >
                  <div
                    className="hover-elevate cursor-pointer"
                    onClick={() => onMarkAsRead(notification.id)}
                  >
                    <p className="text-sm text-foreground mb-1">
                      {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(notification.timestamp), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  
                  {/* Action buttons for syllabus upload notifications */}
                  {notification.type === "syllabus_upload" && notification.metadata?.needsStudentNotification && onNotificationAction && (
                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNotificationAction(notification, "notify_students");
                        }}
                        className="text-xs"
                      >
                        Notify Students
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNotificationAction(notification, "dismiss");
                        }}
                        className="text-xs"
                      >
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
