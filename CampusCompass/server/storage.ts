import { type User, type InsertUser } from "@shared/schema";
import { randomUUID } from "crypto";

// Notification types
export interface Notification {
  id: string;
  type: "syllabus" | "holiday" | "announcement" | "success" | "error" | "syllabus_upload" | "syllabus_confirmation" | "new_syllabus" | "holiday_reminder";
  title: string;
  message: string;
  recipientId?: string; // null for broadcast notifications
  recipientRole?: "student" | "faculty" | "admin" | "all";
  senderId: string;
  senderName: string;
  read: boolean;
  readAt?: string; // Timestamp when notification was marked as read
  createdAt: string;
  metadata?: {
    syllabusId?: string;
    syllabusTitle?: string;
    holidayId?: string;
    fileUrl?: string;
    fileName?: string;
    needsStudentNotification?: boolean;
    holidayDate?: string;
    holidayType?: string;
    broadcastType?: string;
    [key: string]: any; // Allow additional properties
  };
}

export interface Syllabus {
  id: string;
  title: string;
  subject: string;
  department: string;
  semester: string;
  faculty: string;
  fileUrl: string;
  fileName: string;
  uploadedBy: string;
  uploadedAt: string;
  description?: string;
}

// modify the interface with any CRUD methods you might need
export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsersByRole(role: string): Promise<User[]>;
  
  // Notification methods
  createNotification(notification: Omit<Notification, "id" | "createdAt">): Promise<Notification>;
  getNotifications(userId?: string, role?: string): Promise<Notification[]>;
  markNotificationAsRead(notificationId: string, userId: string): Promise<boolean>;
  deleteNotification(notificationId: string): Promise<boolean>;
  deleteNotificationsByMetadata(syllabusId?: string, holidayId?: string): Promise<number>;
  
  // Syllabus methods
  createSyllabus(syllabus: Omit<Syllabus, "id" | "uploadedAt">): Promise<Syllabus>;
  getSyllabi(): Promise<Syllabus[]>;
  getSyllabus(id: string): Promise<Syllabus | undefined>;
  deleteSyllabus(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private notifications: Map<string, Notification>;
  private syllabi: Map<string, Syllabus>;

  constructor() {
    this.users = new Map();
    this.notifications = new Map();
    this.syllabi = new Map();
    
    // Initialize with some mock users
    this.initializeMockData();
  }

  private async initializeMockData() {
    // Create mock users for testing (matching the login usernames)
    const mockUsers = [
      // Admin user
      {
        name: "Shamshitha",
        email: "shamshitha@college.edu",
        password: "test",
        role: "admin"
      },
      // Faculty user
      {
        name: "Dr. Kushal",
        email: "kushal@college.edu", 
        password: "test",
        role: "faculty"
      },
      // Student users
      {
        name: "Student User",
        email: "student@college.edu",
        password: "test",
        role: "student"
      },
      {
        name: "Alice Johnson",
        email: "alice@college.edu",
        password: "test",
        role: "student"
      },
      {
        name: "Bob Smith",
        email: "bob@college.edu",
        password: "test",
        role: "student"
      },
      {
        name: "Charlie Brown",
        email: "charlie@college.edu",
        password: "test",
        role: "student"
      },
      {
        name: "Diana Prince",
        email: "diana@college.edu",
        password: "test",
        role: "student"
      }
    ];

    for (const userData of mockUsers) {
      await this.createUser(userData as InsertUser);
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    console.log(`🔍 getUserByEmail called with email: "${email}"`);
    console.log(`📊 Total users in storage: ${this.users.size}`);
    console.log(`📧 All user emails:`, Array.from(this.users.values()).map(u => u.email));
    const found = Array.from(this.users.values()).find((user) => user.email === email);
    console.log(`${found ? '✅' : '❌'} Result: ${found ? `Found user ${found.name} (${found.role})` : 'Not found'}`);
    return found;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    // create a user object compatible with the User type
    const user: User = { ...insertUser, id, created_at: new Date().toISOString() } as unknown as User;
    this.users.set(id, user);
    return user;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return Array.from(this.users.values()).filter((user: any) => user.role === role);
  }

  // Notification methods
  async createNotification(notificationData: Omit<Notification, "id" | "createdAt">): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...notificationData,
      id,
      createdAt: new Date().toISOString(),
    };
    
    this.notifications.set(id, notification);
    return notification;
  }

  async getNotifications(userId?: string, role?: string): Promise<Notification[]> {
    const allNotifications = Array.from(this.notifications.values());
    
    console.log(`🔍 Getting notifications for userId: ${userId}, role: ${role}`);
    console.log(`📊 Total notifications in storage: ${allNotifications.length}`);
    
    // Calculate 24 hours ago timestamp
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);
    
    // Debug: Log all notifications
    allNotifications.forEach((n, i) => {
      console.log(`  [${i}] id: ${n.id}, recipientId: ${n.recipientId}, recipientRole: ${n.recipientRole}, type: ${n.type}, title: ${n.title}`);
    });
    
    const filtered = allNotifications.filter(notification => {
      // First check if notification matches user/role criteria
      let matchesRecipient = false;
      
      // Return notifications for specific user ID
      if (notification.recipientId === userId) {
        console.log(`✅ Match: user-specific for ${userId}`);
        matchesRecipient = true;
      }
      // Return role-based broadcast notifications (no specific recipientId)
      else if (!notification.recipientId && notification.recipientRole) {
        const matches = notification.recipientRole === role || notification.recipientRole === "all";
        console.log(`${matches ? '✅' : '❌'} Role-based: recipientRole=${notification.recipientRole} vs role=${role}`);
        matchesRecipient = matches;
      }
      // Return general broadcast notifications (no recipient ID or role)
      else if (!notification.recipientId && !notification.recipientRole) {
        console.log(`✅ Match: general broadcast`);
        matchesRecipient = true;
      } else {
        console.log(`❌ No match: recipientId=${notification.recipientId}, recipientRole=${notification.recipientRole}`);
      }
      
      // If notification doesn't match recipient, exclude it
      if (!matchesRecipient) {
        return false;
      }
      
      // Now check if it's a read notification older than 24 hours
      if (notification.read) {
        // Use readAt timestamp if available, otherwise fall back to createdAt
        const referenceDate = notification.readAt 
          ? new Date(notification.readAt)
          : new Date(notification.createdAt);
        
        const isOlderThan24Hours = referenceDate < twentyFourHoursAgo;
        
        if (isOlderThan24Hours) {
          console.log(`🗑️ Filtering out old read notification: ${notification.title} (${notification.readAt ? 'read' : 'created'} at: ${notification.readAt || notification.createdAt})`);
          return false; // Exclude read notifications older than 24 hours from when they were read
        } else {
          const hoursSinceRead = notification.readAt 
            ? Math.round((Date.now() - new Date(notification.readAt).getTime()) / (1000 * 60 * 60))
            : 'N/A';
          console.log(`📌 Keeping recent read notification: ${notification.title} (read ${hoursSinceRead} hours ago)`);
        }
      }
      
      return true;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    console.log(`📤 Returning ${filtered.length} filtered notifications`);
    return filtered;
  }

  async markNotificationAsRead(notificationId: string, userId: string): Promise<boolean> {
    const notification = this.notifications.get(notificationId);
    console.log(`📝 Marking notification as read: ${notificationId} for user: ${userId}`);
    
    if (notification) {
      console.log(`   Before: read=${notification.read}, createdAt=${notification.createdAt}`);
      
      if (notification.recipientId === userId || !notification.recipientId) {
        notification.read = true;
        notification.readAt = new Date().toISOString(); // Set the timestamp when marked as read
        this.notifications.set(notificationId, notification);
        console.log(`   ✅ Marked as read at ${notification.readAt} - notification will be kept for 24 hours from now`);
        return true;
      } else {
        console.log(`   ❌ Access denied: recipientId=${notification.recipientId} vs userId=${userId}`);
      }
    } else {
      console.log(`   ❌ Notification not found: ${notificationId}`);
    }
    return false;
  }

  async deleteNotification(notificationId: string): Promise<boolean> {
    return this.notifications.delete(notificationId);
  }

  async deleteNotificationsByMetadata(syllabusId?: string, holidayId?: string): Promise<number> {
    let deletedCount = 0;
    const allNotifications = Array.from(this.notifications.entries());
    
    for (const [id, notification] of allNotifications) {
      // Check if notification matches the syllabus or holiday
      if (syllabusId && notification.metadata?.syllabusId === syllabusId) {
        this.notifications.delete(id);
        deletedCount++;
        console.log(`🗑️ Deleted notification for syllabus: ${syllabusId} (${notification.title})`);
      } else if (holidayId && notification.metadata?.holidayId === holidayId) {
        this.notifications.delete(id);
        deletedCount++;
        console.log(`🗑️ Deleted notification for holiday: ${holidayId} (${notification.title})`);
      }
    }
    
    if (deletedCount > 0) {
      console.log(`✅ Deleted ${deletedCount} related notifications`);
    }
    
    return deletedCount;
  }

  // Syllabus methods
  async createSyllabus(syllabusData: Omit<Syllabus, "id" | "uploadedAt">): Promise<Syllabus> {
    const id = randomUUID();
    const syllabus: Syllabus = {
      ...syllabusData,
      id,
      uploadedAt: new Date().toISOString(),
    };
    
    this.syllabi.set(id, syllabus);
    return syllabus;
  }

  async getSyllabi(): Promise<Syllabus[]> {
    return Array.from(this.syllabi.values()).sort((a, b) => 
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  }

  async getSyllabus(id: string): Promise<Syllabus | undefined> {
    return this.syllabi.get(id);
  }

  async deleteSyllabus(id: string): Promise<boolean> {
    return this.syllabi.delete(id);
  }

  // Cleanup old read notifications (older than 24 hours from when they were read)
  async cleanupOldNotifications(): Promise<number> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);
    
    let deletedCount = 0;
    const allNotifications = Array.from(this.notifications.entries());
    
    for (const [id, notification] of allNotifications) {
      if (notification.read) {
        // Use readAt timestamp if available, otherwise fall back to createdAt
        const referenceDate = notification.readAt 
          ? new Date(notification.readAt)
          : new Date(notification.createdAt);
          
        if (referenceDate < twentyFourHoursAgo) {
          this.notifications.delete(id);
          deletedCount++;
        }
      }
    }
    
    if (deletedCount > 0) {
      console.log(`🧹 Cleaned up ${deletedCount} old read notifications`);
    }
    
    return deletedCount;
  }
}

export const storage = new MemStorage();
