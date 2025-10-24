import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

// Types for API responses
type Holiday = {
  id: string;
  title: string;
  date: string;
  description: string;
  state: string;
};

type User = {
  id: string;
  name: string;
  email: string;
  role: "student" | "faculty" | "admin";
  createdAt: string;
};

// Notification service for automated notifications
class NotificationService {
  static async notifyUsersAboutSyllabus(syllabusData: any, uploaderName: string, uploaderId: string) {
    try {
      // Create notification for admin about the new upload (primary notification)
      await storage.createNotification({
        type: "syllabus_upload",
        title: "New Syllabus Upload Pending",
        message: `${uploaderName} uploaded a new syllabus for ${syllabusData.subject}. Send notification to students?`,
        recipientRole: "admin",
        senderId: uploaderId,
        senderName: uploaderName,
        read: false,
        metadata: {
          syllabusId: syllabusData.id,
          syllabusTitle: syllabusData.subject,
          fileName: syllabusData.fileName,
          fileUrl: syllabusData.fileUrl,
          needsStudentNotification: true
        }
      });

      // Create notification for faculty (confirmation of upload)
      await storage.createNotification({
        type: "syllabus_confirmation", 
        title: "Syllabus Upload Successful",
        message: `Your syllabus for ${syllabusData.subject} has been uploaded successfully. Admin will notify students.`,
        recipientRole: "faculty",
        senderId: uploaderId,
        senderName: "System",
        read: false,
        metadata: {
          syllabusId: syllabusData.id,
          fileName: syllabusData.fileName,
          fileUrl: syllabusData.fileUrl
        }
      });

      console.log(`📱 Admin notification sent for syllabus upload: ${syllabusData.subject}`);
    } catch (error) {
      console.error("Error sending notifications:", error);
    }
  }

  static async notifyStudentsAboutSyllabus(syllabusData: any, adminName: string, adminId: string) {
    try {
      // Create notifications for students (sent by admin)
      await storage.createNotification({
        type: "new_syllabus",
        title: "New Syllabus Available",
        message: `New syllabus available for ${syllabusData.subject}. Check your dashboard for details.`,
        recipientRole: "student",
        senderId: adminId,
        senderName: adminName,
        read: false,
        metadata: {
          syllabusId: syllabusData.id,
          syllabusTitle: syllabusData.subject,
          fileName: syllabusData.fileName,
          fileUrl: syllabusData.fileUrl
        }
      });

      console.log(`� Student notifications sent for syllabus: ${syllabusData.subject}`);
    } catch (error) {
      console.error("Error sending student notifications:", error);
    }
  }

  static async notifyUsersAboutHoliday(holidayData: Holiday, creatorName: string, creatorId: string) {
    try {
      await storage.createNotification({
        type: "holiday",
        title: "New Holiday Added",
        message: `${holidayData.title} has been added to the calendar on ${new Date(holidayData.date).toLocaleDateString()}`,
        recipientRole: "all",
        senderId: creatorId,
        senderName: creatorName,
        read: false,
        metadata: {
          holidayId: holidayData.id
        }
      });

      console.log(`📅 Holiday notification sent: ${holidayData.title}`);
    } catch (error) {
      console.error("Error sending holiday notification:", error);
    }
  }

  static async notifyUsers(title: string, message: string, recipientRole: string, senderId: string, senderName: string, type: string = "announcement") {
    try {
      await storage.createNotification({
        type: type as any,
        title,
        message,
        recipientRole: recipientRole as any,
        senderId,
        senderName,
        read: false
      });

      console.log(`📢 Announcement sent to ${recipientRole}: ${title}`);
    } catch (error) {
      console.error("Error sending announcement:", error);
    }
  }

  static async sendHolidayReminders() {
    try {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      // Format tomorrow's date as YYYY-MM-DD for comparison
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      
      // Find holidays that are tomorrow
      const upcomingHolidays = mockHolidays.filter(holiday => {
        const holidayDate = new Date(holiday.date).toISOString().split('T')[0];
        return holidayDate === tomorrowStr;
      });

      for (const holiday of upcomingHolidays) {
        // Send reminder to students
        await storage.createNotification({
          type: "holiday_reminder",
          title: `Tomorrow is ${holiday.title}`,
          message: `Holiday tomorrow (${tomorrow.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}): ${holiday.title}. ${holiday.description || ''} Enjoy your day off!`,
          recipientRole: "student",
          senderId: "system",
          senderName: "College Administration",
          read: false,
          metadata: {
            holidayId: holiday.id,
            holidayDate: holiday.date,
            holidayType: "reminder"
          }
        });

        // Send reminder to faculty
        await storage.createNotification({
          type: "holiday_reminder",
          title: `Tomorrow is ${holiday.title}`,
          message: `Holiday tomorrow (${tomorrow.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}): ${holiday.title}. No classes scheduled. ${holiday.description || ''}`,
          recipientRole: "faculty",
          senderId: "system",
          senderName: "College Administration",
          read: false,
          metadata: {
            holidayId: holiday.id,
            holidayDate: holiday.date,
            holidayType: "reminder"
          }
        });

        console.log(`🔔 Holiday reminder sent for: ${holiday.title} (${tomorrow.toLocaleDateString()})`);
      }

      if (upcomingHolidays.length === 0) {
        console.log(`📅 No holidays tomorrow (${tomorrow.toLocaleDateString()})`);
      }

      return { 
        success: true, 
        remindersCount: upcomingHolidays.length,
        holidays: upcomingHolidays.map(h => ({ title: h.title, date: h.date }))
      };

    } catch (error) {
      console.error("Error sending holiday reminders:", error);
      return { success: false, error: String(error) };
    }
  }
}

// Mock data for development
const mockHolidays: Holiday[] = [
  // June 2025
  {
    id: "h1",
    title: "Bakrid",
    date: "2025-06-07T00:00:00.000Z",
    description: "Eid al-Adha",
    state: "All India",
  },
  {
    id: "h2",
    title: "Second Saturday",
    date: "2025-06-14T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  
  // July 2025
  {
    id: "h3",
    title: "Muharam",
    date: "2025-07-06T00:00:00.000Z",
    description: "Islamic New Year",
    state: "All India",
  },
  {
    id: "h4",
    title: "Second Saturday",
    date: "2025-07-12T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  
  // August 2025
  {
    id: "h5",
    title: "Varalakshmi Vratam",
    date: "2025-08-08T00:00:00.000Z",
    description: "Hindu Festival",
    state: "Regional",
  },
  {
    id: "h6",
    title: "Second Saturday",
    date: "2025-08-09T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  {
    id: "h7",
    title: "Independence Day",
    date: "2025-08-15T00:00:00.000Z",
    description: "India's Independence Day",
    state: "All India",
  },
  {
    id: "h8",
    title: "Krishnashtami",
    date: "2025-08-16T00:00:00.000Z",
    description: "Lord Krishna's Birthday",
    state: "All India",
  },
  {
    id: "h9",
    title: "Vinayaka Chavithi",
    date: "2025-08-27T00:00:00.000Z",
    description: "Ganesh Chaturthi",
    state: "All India",
  },
  
  // September 2025
  {
    id: "h10",
    title: "Milad un-Nabi",
    date: "2025-09-05T00:00:00.000Z",
    description: "Prophet Muhammad's Birthday",
    state: "All India",
  },
  {
    id: "h11",
    title: "Second Saturday",
    date: "2025-09-13T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  {
    id: "h12",
    title: "Dussehra Vacation Start",
    date: "2025-09-29T00:00:00.000Z",
    description: "Festival Vacation Start",
    state: "Academic",
  },
  {
    id: "h13",
    title: "Dussehra Vacation",
    date: "2025-09-30T00:00:00.000Z",
    description: "Festival Vacation",
    state: "Academic",
  },
  
  // October 2025
  {
    id: "h14",
    title: "Dussehra Vacation",
    date: "2025-10-01T00:00:00.000Z",
    description: "Festival Vacation",
    state: "Academic",
  },
  {
    id: "h15",
    title: "Gandhi Jayanti",
    date: "2025-10-02T00:00:00.000Z",
    description: "Mahatma Gandhi's Birthday",
    state: "All India",
  },
  {
    id: "h16",
    title: "Dussehra Vacation",
    date: "2025-10-03T00:00:00.000Z",
    description: "Festival Vacation",
    state: "Academic",
  },
  {
    id: "h17",
    title: "Dussehra Vacation End",
    date: "2025-10-04T00:00:00.000Z",
    description: "Festival Vacation End",
    state: "Academic",
  },
  {
    id: "h18",
    title: "Second Saturday",
    date: "2025-10-11T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  {
    id: "h18a",
    title: "Diwali",
    date: "2025-10-20T00:00:00.000Z",
    description: "Festival of Lights",
    state: "All India",
  },
  {
    id: "h19",
    title: "Deepavali",
    date: "2025-10-21T00:00:00.000Z",
    description: "Festival of Lights",
    state: "All India",
  },
  
  // November 2025
  {
    id: "h20",
    title: "Second Saturday",
    date: "2025-11-08T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  
  // December 2025
  {
    id: "h21",
    title: "Second Saturday",
    date: "2025-12-13T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  {
    id: "h22",
    title: "Christmas",
    date: "2025-12-24T00:00:00.000Z",
    description: "Christmas Day",
    state: "All India",
  },
  {
    id: "h23",
    title: "Christmas Holiday",
    date: "2025-12-25T00:00:00.000Z",
    description: "Christmas Holiday",
    state: "All India",
  },
  
  // January 2026
  {
    id: "h24",
    title: "Second Saturday",
    date: "2026-01-10T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  {
    id: "h25",
    title: "Pongal Holidays Start",
    date: "2026-01-12T00:00:00.000Z",
    description: "Harvest Festival Start",
    state: "Regional",
  },
  {
    id: "h26",
    title: "Pongal Holidays",
    date: "2026-01-13T00:00:00.000Z",
    description: "Harvest Festival",
    state: "Regional",
  },
  {
    id: "h27",
    title: "Pongal Holidays",
    date: "2026-01-14T00:00:00.000Z",
    description: "Harvest Festival",
    state: "Regional",
  },
  {
    id: "h28",
    title: "Pongal Holidays",
    date: "2026-01-15T00:00:00.000Z",
    description: "Harvest Festival",
    state: "Regional",
  },
  {
    id: "h29",
    title: "Pongal Holidays",
    date: "2026-01-16T00:00:00.000Z",
    description: "Harvest Festival",
    state: "Regional",
  },
  {
    id: "h30",
    title: "Pongal Holidays End",
    date: "2026-01-17T00:00:00.000Z",
    description: "Harvest Festival End",
    state: "Regional",
  },
  {
    id: "h31",
    title: "Republic Day",
    date: "2026-01-26T00:00:00.000Z",
    description: "India's Republic Day",
    state: "All India",
  },
  
  // February 2026
  {
    id: "h32",
    title: "Second Saturday",
    date: "2026-02-14T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  {
    id: "h33",
    title: "Maha Shivarathri",
    date: "2026-02-15T00:00:00.000Z",
    description: "Lord Shiva Festival",
    state: "All India",
  },
  
  // March 2026
  {
    id: "h34",
    title: "Holi",
    date: "2026-03-04T00:00:00.000Z",
    description: "Festival of Colors",
    state: "All India",
  },
  {
    id: "h35",
    title: "Second Saturday",
    date: "2026-03-14T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  {
    id: "h36",
    title: "Ugadi",
    date: "2026-03-20T00:00:00.000Z",
    description: "Telugu New Year",
    state: "Regional",
  },
  {
    id: "h37",
    title: "Ramzan",
    date: "2026-03-21T00:00:00.000Z",
    description: "Eid al-Fitr",
    state: "All India",
  },
  {
    id: "h38",
    title: "Sriramanauvami",
    date: "2026-03-26T00:00:00.000Z",
    description: "Lord Rama's Birthday",
    state: "All India",
  },
  
  // April 2026
  {
    id: "h39",
    title: "Good Friday",
    date: "2026-04-03T00:00:00.000Z",
    description: "Christian Holiday",
    state: "All India",
  },
  {
    id: "h40",
    title: "Babu Jagjivan Ram Birthday",
    date: "2026-04-05T00:00:00.000Z",
    description: "Social Reformer's Birthday",
    state: "Regional",
  },
  {
    id: "h41",
    title: "Second Saturday",
    date: "2026-04-11T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  {
    id: "h42",
    title: "Ambedkar Jayanthi",
    date: "2026-04-14T00:00:00.000Z",
    description: "Dr. B.R. Ambedkar's Birthday",
    state: "All India",
  },
  
  // May 2026
  {
    id: "h43",
    title: "Second Saturday",
    date: "2026-05-02T00:00:00.000Z",
    description: "Weekly Holiday",
    state: "Academic",
  },
  {
    id: "h44",
    title: "Bakrid",
    date: "2026-05-28T00:00:00.000Z",
    description: "Eid al-Adha",
    state: "All India",
  },
];

// Helper function to validate authentication token
const validateToken = (authHeader: string | undefined): { valid: boolean; username?: string } => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { valid: false };
  }
  
  const token = authHeader.substring(7);
  // In dev mode, accept any token that starts with "dev-token-"
  if (token.startsWith('dev-token-')) {
    const username = token.replace('dev-token-', '');
    return { valid: true, username };
  }
  
  return { valid: false };
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Minimal example API used by the frontend during development.
  // This keeps things intentionally simple: add more robust auth/validation
  // when moving beyond local development.

  // OpenAPI / health-ish endpoint used by smoke tests
  app.get("/openapi.json", (_req, res) => {
    res.json({ 
      title: "NotifiEd Backend",
      version: "1.0.0",
      description: "Smart Academic Information System API",
      endpoints: {
        auth: ["/api/token", "/api/register"],
        academic: ["/api/syllabi", "/api/syllabi/upload"],
        calendar: ["/api/holidays"],
        notifications: ["/api/notifications"],
        users: ["/api/users", "/api/users/:id"]
      }
    });
  });

  // ======================
  // AUTHENTICATION ROUTES
  // ======================

  // Token endpoint (frontend posts urlencoded username/password here)
  app.post("/api/token", (req, res) => {
    // In dev we don't validate credentials. Return a simple bearer token.
    const { username } = req.body || {};
    // Echo username into token for easy debugging
    const token = `dev-token-${username || "anon"}`;
    res.json({ access_token: token, token_type: "bearer" });
  });

  // Register new user (uses the in-memory storage)
  app.post("/api/register", async (req, res, next) => {
    try {
      const { name, email, password, role } = req.body || {};
      if (!email || !password) {
        return res.status(400).json({ message: "email and password required" });
      }
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({ message: "User already exists with this email" });
      }
      
      const user = await storage.createUser({ name, email, password, role } as any);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  });

  // ======================
  // SYLLABUS ROUTES
  // ======================

  // Get all syllabi
  app.get("/api/syllabi", async (_req, res, next) => {
    try {
      const syllabi = await storage.getSyllabi();
      res.json(syllabi);
    } catch (err) {
      next(err);
    }
  });

  // Upload syllabus with automatic notifications
  app.post("/api/syllabi/upload", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }
      
      const { title, subject, department, semester, faculty, fileName, description } = req.body || {};
      
      if (!title || !subject || !department || !semester || !faculty || !fileName) {
        return res.status(400).json({ 
          message: "Missing required fields: title, subject, department, semester, faculty, fileName" 
        });
      }

      // Create syllabus record
      const syllabusData = {
        title,
        subject,
        department,
        semester,
        faculty,
        fileName,
        fileUrl: `/uploads/syllabi/${fileName}`, // In production, this would be actual file storage
        uploadedBy: auth.username || "unknown",
        description: description || ""
      };

      const savedSyllabus = await storage.createSyllabus(syllabusData);

      // Create notifications for all students (broadcast to student role)
      const studentNotification = await storage.createNotification({
        type: "syllabus",
        title: `New Syllabus: ${subject}`,
        message: `${faculty} has uploaded a new syllabus for ${subject} (${department}).`,
        recipientRole: "student", // Broadcast to all students
        senderId: `user-${auth.username}`,
        senderName: faculty,
        read: false,
        metadata: {
          syllabusId: savedSyllabus.id,
          fileName: fileName,
          fileUrl: savedSyllabus.fileUrl
        }
      });

      const students = await storage.getUsersByRole("student");
      const studentNotifications = [studentNotification]; // Count as one notification broadcast to all

      console.log(`📚 Syllabus uploaded: ${subject} by ${faculty}`);
      console.log(`📱 Created ${studentNotifications.length} student notifications`);

      res.status(201).json({ 
        success: true, 
        message: "Syllabus uploaded successfully and students notified",
        syllabus: savedSyllabus,
        uploadedBy: auth.username,
        notificationsCreated: studentNotifications.length,
        timestamp: savedSyllabus.uploadedAt
      });
    } catch (err) {
      next(err);
    }
  });

  // Get specific syllabus
  app.get("/api/syllabi/:id", async (req, res, next) => {
    try {
      const { id } = req.params;
      const syllabus = await storage.getSyllabus(id);
      
      if (!syllabus) {
        return res.status(404).json({ message: "Syllabus not found" });
      }
      
      res.json(syllabus);
    } catch (err) {
      next(err);
    }
  });

  // Delete syllabus (admin/faculty only)
  app.delete("/api/syllabi/:id", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      const { id } = req.params;
      const deleted = await storage.deleteSyllabus(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Syllabus not found" });
      }
      
      res.json({ message: "Syllabus deleted successfully" });
    } catch (err) {
      next(err);
    }
  });

  // ======================
  // HOLIDAYS ROUTES
  // ======================

  // Get all holidays
  app.get("/api/holidays", (_req, res) => {
    res.json(mockHolidays);
  });

  // Add new holiday (admin only)
  app.post("/api/holidays", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      const { title, date, description, state } = req.body || {};
      if (!title || !date) {
        return res.status(400).json({ message: "title and date are required" });
      }

      const newHoliday: Holiday = {
        id: `h${Date.now()}`,
        title,
        date,
        description: description || "",
        state: state || "All India",
      };

      mockHolidays.push(newHoliday);

      // Send notifications about new holiday
      await NotificationService.notifyUsersAboutHoliday(
        newHoliday,
        auth.username || "Admin",
        `user-${auth.username}`
      );

      res.status(201).json(newHoliday);
    } catch (err) {
      next(err);
    }
  });

  // Manual holiday reminders endpoint (admin only)
  app.post("/api/holidays/send-reminders", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      // Check if user is admin (in a real app, you'd check roles in your database)
      if (!auth.username || auth.username === "student") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const result = await NotificationService.sendHolidayReminders();
      
      if (result.success) {
        res.json({
          success: true,
          message: `Holiday reminders sent successfully`,
          remindersCount: result.remindersCount,
          holidays: result.holidays
        });
      } else {
        res.status(500).json({
          success: false,
          message: "Failed to send holiday reminders",
          error: result.error
        });
      }
    } catch (err) {
      next(err);
    }
  });

  // Get upcoming holidays (next 7 days)
  app.get("/api/holidays/upcoming", (req, res) => {
    try {
      const today = new Date();
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);

      const upcomingHolidays = mockHolidays.filter(holiday => {
        const holidayDate = new Date(holiday.date);
        return holidayDate >= today && holidayDate <= nextWeek;
      }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      res.json({
        holidays: upcomingHolidays,
        count: upcomingHolidays.length
      });
    } catch (err) {
      res.status(500).json({ message: "Error fetching upcoming holidays" });
    }
  });

  // Update holiday (admin only)
  app.put("/api/holidays/:id", (req, res) => {
    const auth = validateToken(req.headers.authorization);
    if (!auth.valid) {
      return res.status(401).json({ message: "Invalid or missing token" });
    }

    const { id } = req.params;
    const holidayIndex = mockHolidays.findIndex(h => h.id === id);
    
    if (holidayIndex === -1) {
      return res.status(404).json({ message: "Holiday not found" });
    }

    const { title, date, description, state } = req.body || {};
    if (title) mockHolidays[holidayIndex].title = title;
    if (date) mockHolidays[holidayIndex].date = date;
    if (description) mockHolidays[holidayIndex].description = description;
    if (state) mockHolidays[holidayIndex].state = state;

    res.json(mockHolidays[holidayIndex]);
  });

  // Delete holiday (admin only)
  app.delete("/api/holidays/:id", async (req, res) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      const { id } = req.params;
      const holidayIndex = mockHolidays.findIndex(h => h.id === id);
      
      if (holidayIndex === -1) {
        return res.status(404).json({ message: "Holiday not found" });
      }

      // Delete the holiday
      mockHolidays.splice(holidayIndex, 1);
      
      // Delete all related notifications
      const notificationsDeleted = await storage.deleteNotificationsByMetadata(undefined, id);
      console.log(`🗓️ Holiday deleted: ${id}, ${notificationsDeleted} related notifications removed`);
      
      res.json({ 
        message: "Holiday deleted successfully",
        notificationsDeleted 
      });
    } catch (err) {
      res.status(500).json({ message: "Error deleting holiday" });
    }
  });

  // ======================
  // NOTIFICATIONS ROUTES
  // ======================

  // Get notifications for current user
  app.get("/api/notifications", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid || !auth.username) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      // Get the actual user from storage
      const user = await storage.getUserByEmail(auth.username);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const notifications = await storage.getNotifications(user.id, user.role);
      res.json(notifications);
    } catch (err) {
      next(err);
    }
  });

  // Mark notification as read
  app.put("/api/notifications/:id/read", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid || !auth.username) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      // Get the actual user from storage
      const user = await storage.getUserByEmail(auth.username);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { id } = req.params;
      
      const success = await storage.markNotificationAsRead(id, user.id);
      
      if (!success) {
        return res.status(404).json({ message: "Notification not found or access denied" });
      }

      res.json({ 
        message: "Notification marked as read", 
        notificationId: id,
        updatedBy: auth.username 
      });
    } catch (err) {
      next(err);
    }
  });

  // Test endpoint to manually create notifications (for debugging)
  app.post("/api/test-notification", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      // Get all students to notify them
      const students = await storage.getUsersByRole("student");
      
      // Create test notifications for all students
      const testNotifications = await Promise.all(
        students.map(student => 
          storage.createNotification({
            type: "syllabus",
            title: `Test: New Syllabus Available`,
            message: `This is a test notification from ${auth.username} - Faculty uploaded "Artificial Intelligence" syllabus.`,
            recipientId: student.id,
            recipientRole: "student",
            senderId: `user-${auth.username}`,
            senderName: auth.username || "Test Faculty",
            read: false,
            metadata: {
              syllabusId: "test-ai-123",
              fileName: "artificial-intelligence.pdf"
            }
          })
        )
      );

      console.log(`🧪 Test: Created ${testNotifications.length} test notifications for students`);

      res.json({ 
        success: true, 
        message: "Test notifications created successfully",
        notificationsCreated: testNotifications.length,
        students: students.length
      });
    } catch (err) {
      next(err);
    }
  });

  // Create custom notification (admin only)
  app.post("/api/notifications", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      const { title, message, recipientRole, type } = req.body || {};
      
      if (!title || !message || !recipientRole) {
        return res.status(400).json({ message: "title, message, and recipientRole are required" });
      }

      await NotificationService.notifyUsers(
        title,
        message,
        recipientRole,
        `user-${auth.username}`,
        auth.username || "Admin",
        type || "announcement"
      );

      res.status(201).json({ 
        message: "Notification sent successfully",
        sentBy: auth.username,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      next(err);
    }
  });

  // Admin endpoint to send notification to students about a syllabus
  app.post("/api/notifications/syllabus/:syllabusId/notify-students", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      // Check if user is admin (you might want to add proper role validation here)
      if (!auth.username) {
        return res.status(401).json({ message: "Invalid token" });
      }
      
      const user = await storage.getUserByEmail(auth.username);
      if (!user || user.role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      const { syllabusId } = req.params;
      const { customMessage } = req.body || {};

      // Get syllabus details
      const syllabus = await storage.getSyllabus(syllabusId);
      if (!syllabus) {
        return res.status(404).json({ message: "Syllabus not found" });
      }

      // Send notification to students
      const message = customMessage || `New syllabus available for ${syllabus.subject}. Check your dashboard for details.`;
      
      await NotificationService.notifyStudentsAboutSyllabus(
        syllabus,
        user.name,
        user.id
      );

      res.status(201).json({ 
        message: "Student notifications sent successfully",
        syllabusTitle: syllabus.subject,
        sentBy: user.name,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      next(err);
    }
  });

  // Admin endpoint to broadcast notification to multiple users
  app.post("/api/notifications/broadcast", async (req, res, next) => {
    try {
      console.log("📢 Broadcast notification request received:", req.body);
      console.log("🔑 Authorization header:", req.headers.authorization);
      
      const auth = validateToken(req.headers.authorization);
      console.log("✅ Token validation result:", auth);
      
      if (!auth.valid || !auth.username) {
        console.error("❌ Invalid or missing token");
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      console.log("👤 Looking up user by email:", auth.username);
      const user = await storage.getUserByEmail(auth.username);
      console.log("👤 User lookup result:", user ? { id: user.id, email: user.email, role: user.role } : null);
      
      if (!user) {
        console.error("❌ User not found:", auth.username);
        return res.status(403).json({ message: "User not found", error: `No user found with email: ${auth.username}` });
      }
      
      if (user.role !== "admin") {
        console.error("❌ Not an admin:", user.role);
        return res.status(403).json({ message: "Admin access required" });
      }

      const { title, message, recipientRole, type } = req.body;

      if (!title || !message) {
        console.error("❌ Title or message missing");
        return res.status(400).json({ error: 'Title and message are required' });
      }

      console.log(`📋 Finding recipients for role: ${recipientRole}`);
      let recipients: any[] = [];
      
      if (recipientRole === 'all') {
        // Get both students and faculty
        const students = await storage.getUsersByRole('student');
        const faculty = await storage.getUsersByRole('faculty');
        recipients = [...students, ...faculty];
        console.log(`👥 Found ${students.length} students and ${faculty.length} faculty`);
      } else {
        // Get specific role
        recipients = await storage.getUsersByRole(recipientRole as 'student' | 'faculty');
        console.log(`👥 Found ${recipients.length} users with role: ${recipientRole}`);
      }

      if (recipients.length === 0) {
        console.warn("⚠️ No recipients found");
        return res.json({
          success: true,
          message: 'No recipients found for the selected role',
          recipientsCount: 0,
          notificationIds: []
        });
      }

      // Create notification for each recipient
      console.log(`📝 Creating ${recipients.length} notifications...`);
      const notifications = await Promise.all(
        recipients.map(recipient =>
          storage.createNotification({
            recipientId: recipient.id,
            recipientRole: recipient.role as 'student' | 'faculty' | 'admin',
            type: type || 'announcement',
            title,
            message,
            senderId: user.id,
            senderName: user.name,
            read: false,
            metadata: {
              broadcastType: recipientRole
            }
          })
        )
      );

      console.log(`✅ Broadcast notification sent to ${recipients.length} users: "${title}"`);

      res.json({
        success: true,
        message: 'Notification sent successfully',
        recipientsCount: recipients.length,
        notificationIds: notifications.map(n => n.id)
      });

    } catch (error) {
      console.error('❌ Error broadcasting notification:', error);
      console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace');
      res.status(500).json({ 
        error: 'Failed to send notification',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Delete notification (admin only)
  app.delete("/api/notifications/:id", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      const { id } = req.params;
      const deleted = await storage.deleteNotification(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Notification not found" });
      }
      
      res.json({ message: "Notification deleted successfully" });
    } catch (err) {
      next(err);
    }
  });

  // ======================
  // USER MANAGEMENT ROUTES
  // ======================

  // Get all users (admin only)
  app.get("/api/users", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      // In a real app, you'd check if the user has admin privileges
      // For now, we'll return mock user data
      const mockUsers: User[] = [
        {
          id: "u1",
          name: "John Doe",
          email: "john@example.com",
          role: "student",
          createdAt: "2024-01-15T10:30:00.000Z",
        },
        {
          id: "u2",
          name: "Dr. Jane Smith",
          email: "jane@example.com",
          role: "faculty",
          createdAt: "2024-01-10T08:15:00.000Z",
        },
        {
          id: "u3",
          name: "Admin User",
          email: "admin@example.com",
          role: "admin",
          createdAt: "2024-01-01T00:00:00.000Z",
        },
      ];

      res.json(mockUsers);
    } catch (err) {
      next(err);
    }
  });

  // Get user by ID
  app.get("/api/users/:id", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      const { id } = req.params;
      const user = await storage.getUser(id);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (err) {
      next(err);
    }
  });

  // Update user
  app.put("/api/users/:id", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      const { id } = req.params;
      const { name, email, role } = req.body || {};

      // In a real app, you'd update the user in the database
      // For now, we'll just return a success response
      res.json({ 
        message: "User updated successfully",
        userId: id,
        updatedFields: { name, email, role },
        updatedBy: auth.username,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  // Delete user (admin only)
  app.delete("/api/users/:id", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      const { id } = req.params;
      
      // In a real app, you'd delete the user from the database
      // For now, we'll just return a success response
      res.json({ 
        message: "User deleted successfully",
        userId: id,
        deletedBy: auth.username,
        deletedAt: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  // Get current user profile
  app.get("/api/profile", async (req, res, next) => {
    try {
      const auth = validateToken(req.headers.authorization);
      if (!auth.valid) {
        return res.status(401).json({ message: "Invalid or missing token" });
      }

      // Return mock profile data based on token
      const profile = {
        id: `user-${auth.username}`,
        username: auth.username,
        name: `${auth.username?.charAt(0).toUpperCase()}${auth.username?.slice(1)} User`,
        email: `${auth.username}@example.com`,
        role: "student", // In a real app, this would come from the database
        createdAt: "2024-01-15T10:30:00.000Z",
        lastLoginAt: new Date().toISOString(),
      };

      res.json(profile);
    } catch (err) {
      next(err);
    }
  });

  // ======================
  // DASHBOARD STATS API
  // ======================
  
  // Get dashboard statistics
  app.get("/api/stats", async (req, res, next) => {
    try {
      const students = await storage.getUsersByRole("student");
      const faculty = await storage.getUsersByRole("faculty");
      const admins = await storage.getUsersByRole("admin");
      const allNotifications = await storage.getNotifications(); // Get all notifications without filters
      
      // Calculate today's holidays
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todaysHolidays = mockHolidays.filter(holiday => {
        const holidayDate = new Date(holiday.date);
        holidayDate.setHours(0, 0, 0, 0);
        return holidayDate.getTime() === today.getTime();
      }).length;

      // Calculate tomorrow's holidays
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const tomorrowsHolidays = mockHolidays.filter(holiday => {
        const holidayDate = new Date(holiday.date);
        holidayDate.setHours(0, 0, 0, 0);
        return holidayDate.getTime() === tomorrow.getTime();
      }).length;

      const stats = {
        students: students.length,
        faculty: faculty.length,
        admins: admins.length,
        totalUsers: students.length + faculty.length + admins.length,
        totalNotifications: allNotifications.length,
        todaysHolidays,
        tomorrowsHolidays,
        totalHolidays: mockHolidays.length
      };

      res.json(stats);
    } catch (err) {
      console.error("Error fetching stats:", err);
      // Return fallback stats if there's an error
      res.json({
        students: 125, // Fallback to static value
        faculty: 25,
        admins: 5,
        totalUsers: 155,
        totalNotifications: 0,
        todaysHolidays: 0,
        tomorrowsHolidays: 0,
        totalHolidays: mockHolidays.length
      });
    }
  });

  // ======================
  // AUTOMATIC HOLIDAY REMINDER SCHEDULER
  // ======================
  
  // Function to schedule daily holiday checks
  const scheduleHolidayReminders = () => {
    // Check for holidays every day at 9:00 AM
    const checkHolidays = async () => {
      console.log("🕘 Running daily holiday reminder check...");
      await NotificationService.sendHolidayReminders();
    };

    // Calculate milliseconds until next 9:00 AM
    const now = new Date();
    const next9AM = new Date();
    next9AM.setHours(9, 0, 0, 0);
    
    // If it's already past 9 AM today, schedule for tomorrow
    if (now >= next9AM) {
      next9AM.setDate(next9AM.getDate() + 1);
    }
    
    const msUntilNext9AM = next9AM.getTime() - now.getTime();
    
    // Schedule first check
    setTimeout(() => {
      checkHolidays();
      // Then check every 24 hours
      setInterval(checkHolidays, 24 * 60 * 60 * 1000);
    }, msUntilNext9AM);
    
    console.log(`⏰ Holiday reminder scheduler initialized. Next check: ${next9AM.toLocaleString()}`);
  };

  // Start the scheduler
  scheduleHolidayReminders();

  // Manual trigger for testing (runs once on server start)
  console.log("🚀 Server starting - running initial holiday reminder check...");
  setTimeout(() => NotificationService.sendHolidayReminders(), 2000);

  // ======================
  // AUTOMATIC NOTIFICATION CLEANUP SCHEDULER
  // ======================
  
  // Function to schedule daily cleanup of old read notifications
  const scheduleNotificationCleanup = () => {
    const cleanupOldNotifications = async () => {
      console.log("🧹 Running daily notification cleanup...");
      const deletedCount = await storage.cleanupOldNotifications();
      console.log(`✅ Cleanup complete. Removed ${deletedCount} old notifications.`);
    };

    // Run cleanup every 6 hours
    const cleanupInterval = 6 * 60 * 60 * 1000; // 6 hours in milliseconds
    
    // Run first cleanup after 5 minutes
    setTimeout(() => {
      cleanupOldNotifications();
      // Then run every 6 hours
      setInterval(cleanupOldNotifications, cleanupInterval);
    }, 5 * 60 * 1000); // 5 minutes
    
    console.log("🧹 Notification cleanup scheduler initialized. Will run every 6 hours.");
  };

  // Start the cleanup scheduler
  scheduleNotificationCleanup();

  const httpServer = createServer(app);

  return httpServer;
}
