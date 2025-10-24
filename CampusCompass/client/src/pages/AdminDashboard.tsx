import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SyllabusCard } from "@/components/SyllabusCard";
import { HolidayCard } from "@/components/HolidayCard";
import { StatsCard } from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { fetchNotifications, fetchStats, API_BASE } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, Calendar, Users, Plus, LogOut, Bell, FileText } from "lucide-react";

type AdminDashboardProps = {
  onLogout: () => void;
};

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const { toast } = useToast();
  const [hasShownInitialToast, setHasShownInitialToast] = useState(false);

  // Fetch real notifications from API
  const { data: notifications = [], refetch: refetchNotifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ["admin-notifications"],
    queryFn: () => fetchNotifications(localStorage.getItem('token') || ''),
    refetchInterval: 10000, // Refresh every 10 seconds to get new upload notifications
  });

  // Show toast notification when admin first logs in and has unread notifications
  useEffect(() => {
    if (!notificationsLoading && !hasShownInitialToast && notifications.length > 0) {
      const unreadCount = notifications.filter(n => !n.read).length;
      
      if (unreadCount > 0) {
        // Get the most recent unread notification
        const latestNotification = notifications.find(n => !n.read);
        
        toast({
          title: `🔔 You have ${unreadCount} new notification${unreadCount > 1 ? 's' : ''}`,
          description: latestNotification?.message || "Check the notification bell to see all notifications.",
          duration: 5000,
        });
        
        setHasShownInitialToast(true);
      }
    }
  }, [notifications, notificationsLoading, hasShownInitialToast, toast]);

  // Fetch dynamic stats from API
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: fetchStats,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch syllabi from API
  const { data: syllabi = [], isLoading: syllabiLoading } = useQuery({
    queryKey: ["admin-syllabi"],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/api/shared-files`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch syllabi');
      return response.json();
    },
    refetchInterval: 30000,
  });

  // Fetch holidays from API
  const { data: holidays = [], refetch: refetchHolidays, isLoading: holidaysLoading } = useQuery({
    queryKey: ["admin-holidays"],
    queryFn: async () => {
      const response = await fetch(`${API_BASE}/api/holidays`);
      if (!response.ok) throw new Error('Failed to fetch holidays');
      return response.json();
    },
    refetchInterval: 60000, // Refresh every minute
  });

  const [isHolidayDialogOpen, setIsHolidayDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingHolidayId, setEditingHolidayId] = useState<string | null>(null);
  const [holidayForm, setHolidayForm] = useState({
    title: "",
    date: "",
    description: "",
    state: "",
  });

  // Quick Actions state
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false);
  const [isAnalyticsDialogOpen, setIsAnalyticsDialogOpen] = useState(false);
  const [isNotificationDialogOpen, setIsNotificationDialogOpen] = useState(false);
  
  const [notificationForm, setNotificationForm] = useState({
    title: "",
    message: "",
    recipientRole: "all", // all, student, faculty
    type: "announcement"
  });

  const handleMarkAsRead = async (id: string) => {
    try {
      // Mark notification as read via API
      await fetch(`${API_BASE}/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });
      // Refresh notifications
      await refetchNotifications();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleNotificationAction = async (notification: any, action: string) => {
    if (action === "notify_students") {
      try {
        // Call the API to send notification to students
        console.log("Sending notification to students for syllabus:", notification.metadata?.syllabusTitle);
        
        const response = await fetch(`${API_BASE}/api/notifications/syllabus/${notification.metadata?.syllabusId}/notify-students`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          },
          body: JSON.stringify({
            customMessage: `New syllabus available for ${notification.metadata?.syllabusTitle}. Check your dashboard for details.`
          })
        });

        if (response.ok) {
          console.log("Successfully sent notification to students");
          // Mark the original notification as read
          await handleMarkAsRead(notification.id);
          // Refresh notifications to show any new ones
          await refetchNotifications();
        }
        
      } catch (error) {
        console.error("Error sending notification:", error);
      }
    } else if (action === "dismiss") {
      try {
        // Just mark the notification as read
        await handleMarkAsRead(notification.id);
      } catch (error) {
        console.error("Error dismissing notification:", error);
      }
    }
  };

  const handleHolidaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = isEditMode && editingHolidayId 
        ? `${API_BASE}/api/holidays/${editingHolidayId}`
        : `${API_BASE}/api/holidays`;
      
      const method = isEditMode ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(holidayForm)
      });

      if (response.ok) {
        alert(isEditMode ? 'Holiday updated successfully!' : 'Holiday added successfully!');
        setIsHolidayDialogOpen(false);
        setHolidayForm({ title: "", date: "", description: "", state: "" });
        setIsEditMode(false);
        setEditingHolidayId(null);
        // Refetch holidays to update the list
        window.location.reload(); // Simple refresh for now
      } else {
        const error = await response.json();
        alert(`Failed to ${isEditMode ? 'update' : 'add'} holiday: ${error.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error submitting holiday:", error);
      alert("Error submitting holiday. Please try again.");
    }
  };

  const handleEditHoliday = (id: string) => {
    const holiday = holidays.find((h: any) => h.id === id);
    if (holiday) {
      setHolidayForm({
        title: holiday.title,
        date: holiday.date,
        description: holiday.description || "",
        state: holiday.state || "",
      });
      setEditingHolidayId(id);
      setIsEditMode(true);
      setIsHolidayDialogOpen(true);
    }
  };

  const handleDeleteHoliday = async (id: string) => {
    if (!confirm('Are you sure you want to delete this holiday?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/holidays/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (response.ok) {
        const result = await response.json();
        alert(`Holiday deleted successfully! ${result.notificationsDeleted || 0} related notification(s) removed.`);
        
        // Refetch both holidays and notifications to update the UI
        await refetchHolidays();
        await refetchNotifications();
      } else {
        const error = await response.json();
        alert(`Failed to delete holiday: ${error.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error deleting holiday:", error);
      alert("Error deleting holiday. Please try again.");
    }
  };

  const handleAddNewHoliday = () => {
    setHolidayForm({ title: "", date: "", description: "", state: "" });
    setIsEditMode(false);
    setEditingHolidayId(null);
    setIsHolidayDialogOpen(true);
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      console.log("📤 Sending notification:", notificationForm);
      
      const response = await fetch(`${API_BASE}/api/notifications/broadcast`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(notificationForm)
      });

      console.log("📡 Response status:", response.status);
      const result = await response.json();
      console.log("📦 Response data:", result);

      if (response.ok) {
        toast({
          title: "✅ Notification Sent!",
          description: `Notification sent to ${result.recipientsCount} users successfully.`,
          duration: 5000,
        });
        setIsNotificationDialogOpen(false);
        setNotificationForm({ title: "", message: "", recipientRole: "all", type: "announcement" });
        await refetchNotifications();
      } else {
        console.error("❌ Error response:", result);
        toast({
          title: "❌ Error",
          description: `Failed: ${result.error || result.message || 'Unknown error'}`,
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("❌ Exception caught:", error);
      toast({
        title: "❌ Error",
        description: `Failed to send notification: ${error instanceof Error ? error.message : 'Network error'}`,
        variant: "destructive",
      });
    }
  };

  const handleViewAnalytics = () => {
    setIsAnalyticsDialogOpen(true);
  };

  const handleManageSettings = () => {
    setIsSettingsDialogOpen(true);
  };

  const handleSendHolidayReminders = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/holidays/send-reminders`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      const result = await response.json();
      
      if (result.success) {
        alert(`Holiday reminders sent successfully! ${result.remindersCount} reminders sent for upcoming holidays.`);
        refetchNotifications(); // Refresh notifications to show the admin notification
      } else {
        alert(`Failed to send holiday reminders: ${result.message}`);
      }
    } catch (error) {
      console.error("Error sending holiday reminders:", error);
      alert("Error sending holiday reminders. Please try again.");
    }
  };

  const fetchUpcomingHolidays = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/holidays/upcoming`);
      const result = await response.json();
      
      if (result.holidays && result.holidays.length > 0) {
        const holidayList = result.holidays
          .map((h: any) => `• ${h.title} (${new Date(h.date).toLocaleDateString()})`)
          .join('\n');
        alert(`Upcoming holidays in the next 7 days:\n\n${holidayList}`);
      } else {
        alert("No holidays found in the next 7 days.");
      }
    } catch (error) {
      console.error("Error fetching upcoming holidays:", error);
      alert("Error fetching upcoming holidays.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-lg">NotifiEd</h1>
              <p className="text-xs text-muted-foreground">Admin Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
              onNotificationAction={handleNotificationAction}
            />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={onLogout}
              data-testid="button-logout"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatsCard
            title="Total Users"
            value={statsLoading ? "..." : (stats?.totalUsers || 0)}
            icon={Users}
            iconColor="text-primary"
          />
          <StatsCard
            title="Total Syllabi"
            value={syllabiLoading ? "..." : syllabi.length}
            icon={BookOpen}
            iconColor="text-chart-3"
          />
          <StatsCard
            title="Holidays"
            value={holidaysLoading ? "..." : holidays.length}
            icon={Calendar}
            iconColor="text-chart-2"
          />
        </div>

        {/* Quick Actions Section */}
        <div className="space-y-4">
          <h2 className="text-2xl font-heading font-bold">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="outline"
              className="h-auto py-4 flex items-center justify-start gap-3"
              onClick={handleManageSettings}
            >
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <span className="font-medium">Manage Settings</span>
            </Button>

            <Button
              variant="outline"
              className="h-auto py-4 flex items-center justify-start gap-3"
              onClick={handleViewAnalytics}
            >
              <div className="h-10 w-10 rounded-lg bg-chart-3/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-chart-3" />
              </div>
              <span className="font-medium">Student Analytics</span>
            </Button>

            <Button
              variant="outline"
              className="h-auto py-4 flex items-center justify-start gap-3"
              onClick={() => setIsNotificationDialogOpen(true)}
            >
              <div className="h-10 w-10 rounded-lg bg-chart-2/10 flex items-center justify-center">
                <Bell className="h-5 w-5 text-chart-2" />
              </div>
              <span className="font-medium">Send Notification</span>
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-heading font-bold">Manage Holidays</h2>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={fetchUpcomingHolidays}
                className="text-sm"
              >
                <Calendar className="h-4 w-4 mr-2" />
                View Upcoming
              </Button>
              <Button 
                variant="outline" 
                onClick={handleSendHolidayReminders}
                className="text-sm"
              >
                <Bell className="h-4 w-4 mr-2" />
                Send Reminders
              </Button>
              <Dialog open={isHolidayDialogOpen} onOpenChange={setIsHolidayDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-holiday" onClick={handleAddNewHoliday}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Holiday
                  </Button>
                </DialogTrigger>
                <DialogContent>
                <DialogHeader>
                  <DialogTitle className="font-heading">
                    {isEditMode ? 'Edit Holiday' : 'Add New Holiday'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleHolidaySubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Holiday Title</Label>
                    <Input
                      id="title"
                      value={holidayForm.title}
                      onChange={(e) =>
                        setHolidayForm({ ...holidayForm, title: e.target.value })
                      }
                      placeholder="e.g., Independence Day"
                      data-testid="input-holiday-title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={holidayForm.date}
                      onChange={(e) =>
                        setHolidayForm({ ...holidayForm, date: e.target.value })
                      }
                      data-testid="input-holiday-date"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={holidayForm.state}
                      onChange={(e) =>
                        setHolidayForm({ ...holidayForm, state: e.target.value })
                      }
                      placeholder="e.g., All India, Maharashtra"
                      data-testid="input-holiday-state"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={holidayForm.description}
                      onChange={(e) =>
                        setHolidayForm({ ...holidayForm, description: e.target.value })
                      }
                      placeholder="Brief description of the holiday..."
                      data-testid="input-holiday-description"
                    />
                  </div>
                  <Button type="submit" className="w-full" data-testid="button-submit-holiday">
                    {isEditMode ? 'Update Holiday' : 'Add Holiday'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {holidaysLoading ? (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                Loading holidays...
              </div>
            ) : holidays.length === 0 ? (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                No holidays found
              </div>
            ) : (
              holidays.map((holiday: any) => (
                <HolidayCard
                  key={holiday.id}
                  {...holiday}
                  userRole="admin"
                  onEdit={handleEditHoliday}
                  onDelete={handleDeleteHoliday}
                />
              ))
            )}
          </div>
        </div>
      </main>

      {/* Send Notification Dialog */}
      <Dialog open={isNotificationDialogOpen} onOpenChange={setIsNotificationDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">Send Notification</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSendNotification} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="notif-title">Title</Label>
              <Input
                id="notif-title"
                value={notificationForm.title}
                onChange={(e) =>
                  setNotificationForm({ ...notificationForm, title: e.target.value })
                }
                placeholder="e.g., Important Announcement"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notif-message">Message</Label>
              <Textarea
                id="notif-message"
                value={notificationForm.message}
                onChange={(e) =>
                  setNotificationForm({ ...notificationForm, message: e.target.value })
                }
                placeholder="Enter your notification message..."
                rows={4}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notif-recipient">Send To</Label>
              <Select
                value={notificationForm.recipientRole}
                onValueChange={(value) =>
                  setNotificationForm({ ...notificationForm, recipientRole: value })
                }
              >
                <SelectTrigger id="notif-recipient">
                  <SelectValue placeholder="Select recipients" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users (Students & Faculty)</SelectItem>
                  <SelectItem value="student">Students Only</SelectItem>
                  <SelectItem value="faculty">Faculty Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full">
              <Bell className="h-4 w-4 mr-2" />
              Send Notification
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Student Analytics Dialog */}
      <Dialog open={isAnalyticsDialogOpen} onOpenChange={setIsAnalyticsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading">Student Analytics</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="rounded-lg border bg-card p-4">
                <p className="text-sm text-muted-foreground">Total Students</p>
                <p className="text-2xl font-bold">{stats?.students || 0}</p>
              </div>
              <div className="rounded-lg border bg-card p-4">
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">{stats?.students || 0}</p>
              </div>
              <div className="rounded-lg border bg-card p-4">
                <p className="text-sm text-muted-foreground">Total Faculty</p>
                <p className="text-2xl font-bold">{stats?.faculty || 0}</p>
              </div>
              <div className="rounded-lg border bg-card p-4">
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">{stats?.faculty || 0}</p>
              </div>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <h3 className="font-semibold mb-3">Notification Statistics</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Sent</span>
                  <span className="font-medium">{notifications.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Unread</span>
                  <span className="font-medium">{notifications.filter(n => !n.read).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Read Rate</span>
                  <span className="font-medium">
                    {notifications.length > 0 
                      ? Math.round(((notifications.length - notifications.filter(n => !n.read).length) / notifications.length) * 100)
                      : 0}%
                  </span>
                </div>
              </div>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <h3 className="font-semibold mb-3">System Overview</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Holidays</span>
                  <span className="font-medium">{holidays.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Syllabi</span>
                  <span className="font-medium">{syllabi.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Users</span>
                  <span className="font-medium">{stats?.totalUsers || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Manage Settings Dialog */}
      <Dialog open={isSettingsDialogOpen} onOpenChange={setIsSettingsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading">System Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-lg border bg-card p-4">
              <h3 className="font-semibold mb-2">Notification Settings</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Auto Holiday Reminders</span>
                  <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100 px-2 py-1 rounded">Enabled</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Daily Check Time</span>
                  <span className="text-xs font-medium">9:00 AM</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Retention Period</span>
                  <span className="text-xs font-medium">24 hours</span>
                </div>
              </div>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <h3 className="font-semibold mb-2">System Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Version</span>
                  <span className="font-medium">1.0.0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Server Status</span>
                  <span className="text-green-600 font-medium">● Online</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated</span>
                  <span className="font-medium">{new Date().toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <h3 className="font-semibold mb-2">Database Stats</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Storage Type</span>
                  <span className="font-medium">In-Memory</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Notifications</span>
                  <span className="font-medium">{notifications.length} records</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Holidays</span>
                  <span className="font-medium">{holidays.length} records</span>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
