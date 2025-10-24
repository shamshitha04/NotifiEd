import { NotificationBell } from "../NotificationBell";

export default function NotificationBellExample() {
  const notifications = [
    {
      id: "1",
      type: "syllabus" as const,
      message: "New syllabus uploaded for Data Structures",
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      read: false,
    },
    {
      id: "2",
      type: "holiday" as const,
      message: "Republic Day holiday added",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      read: true,
    },
  ];

  return (
    <NotificationBell
      notifications={notifications}
      onMarkAsRead={(id) => console.log("Mark as read:", id)}
    />
  );
}
