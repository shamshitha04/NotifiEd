export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

type LoginResp = { access_token: string; token_type: string };

export type Syllabus = {
  id: string;
  subject: string;
  department: string;
  faculty: string;
  updatedAt: Date;
  semester: string;
  // Enhanced fields for detailed syllabus information
  code?: string;
  credits?: number;
  duration?: string;
  contactHours?: {
    lecture: number;
    tutorial: number;
    practical: number;
    internal: number;
    external: number;
  };
  prerequisites?: string[];
  objectives?: string[];
  outcomes?: string[];
  syllabus?: {
    [unit: string]: {
      title: string;
      topics: string[];
      duration: string;
    };
  };
  evaluation?: {
    [type: string]: string;
  };
  textbooks?: string[];
  references?: string[];
};

export type Notification = {
  id: string;
  type: "syllabus" | "holiday" | "success" | "syllabus_upload" | "new_syllabus" | "syllabus_confirmation" | "announcement" | "error";
  title?: string;
  message: string;
  timestamp: Date;
  read: boolean;
  senderId?: string;
  senderName?: string;
  metadata?: {
    syllabusId?: string;
    syllabusTitle?: string;
    needsStudentNotification?: boolean;
    holidayId?: string;
    fileUrl?: string;
    fileName?: string;
    [key: string]: any;
  };
};

export type Holiday = {
  id: string;
  title: string;
  date: Date;
  description: string;
  state: string;
};

export type UploadedFile = {
  id: string;
  name: string;
  size: number;
  type: string;
  category: string;
  title: string;
  description: string;
  uploadedAt: Date;
  uploadedBy: string;
  url: string;
  isSplitImage?: boolean;
};

export async function login(username: string, password: string): Promise<LoginResp> {
  const fd = new URLSearchParams();
  fd.append("username", username);
  fd.append("password", password);
  const res = await fetch(`${API_BASE}/api/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: fd.toString(),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function register(name: string, email: string, password: string, role: string) {
  const res = await fetch(`${API_BASE}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchSyllabi(token?: string): Promise<Syllabus[]> {
  const res = await fetch(`${API_BASE}/api/syllabi`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  
  // Since backend returns empty array in dev mode, return mock data for demo
  if (Array.isArray(data) && data.length === 0) {
    return [
      {
        id: "1",
        subject: "Data Structures using 'C'",
        code: "CS301",
        department: "Computer Science Engineering",
        faculty: "Dr. Amit Kumar",
        updatedAt: new Date(2025, 0, 10),
        semester: "Sem 3",
        credits: 4,
        duration: "One Semester",
        contactHours: {
          lecture: 3,
          tutorial: 1,
          practical: 2,
          internal: 40,
          external: 60,
        },
        prerequisites: ["Introduction to Programming", "Mathematics"],
        objectives: [
          "To understand fundamental data structures and their applications",
          "To learn algorithm design and analysis techniques",
          "To implement various data structures in C programming language",
          "To develop problem-solving skills using appropriate data structures"
        ],
        outcomes: [
          "CO1: Understand and implement basic data structures like arrays, linked lists, stacks, and queues",
          "CO2: Design and implement tree structures and graph algorithms",
          "CO3: Analyze time and space complexity of algorithms",
          "CO4: Apply data structures to solve real-world problems"
        ],
        syllabus: {
          "Unit 1": {
            title: "Introduction to Data Structures",
            topics: ["Arrays", "Linked Lists", "Stacks", "Queues", "Time Complexity"],
            duration: "12 hours"
          },
          "Unit 2": {
            title: "Trees and Binary Trees",
            topics: ["Binary Trees", "BST", "AVL Trees", "Tree Traversals", "Heap"],
            duration: "12 hours"
          },
          "Unit 3": {
            title: "Graphs",
            topics: ["Graph Representation", "BFS", "DFS", "Shortest Path", "MST"],
            duration: "12 hours"
          },
          "Unit 4": {
            title: "Searching and Sorting",
            topics: ["Linear Search", "Binary Search", "Bubble Sort", "Quick Sort", "Merge Sort"],
            duration: "12 hours"
          }
        },
        evaluation: {
          "Internal": "40",
          "External": "60"
        },
        textbooks: [
          "Data Structures Using C by Reema Thareja",
          "Fundamentals of Data Structures in C by Horowitz and Sahni"
        ],
        references: [
          "Introduction to Algorithms by Cormen, Leiserson, Rivest, and Stein",
          "Data Structures and Algorithm Analysis in C by Mark Allen Weiss"
        ]
      },
      {
        id: "2",
        subject: "Database Management Systems",
        code: "CS401",
        department: "Computer Science",
        faculty: "Prof. Priya Singh",
        updatedAt: new Date(2025, 0, 8),
        semester: "Sem 4",
        credits: 4,
        duration: "One Semester",
        contactHours: {
          lecture: 3,
          tutorial: 1,
          practical: 2,
          internal: 40,
          external: 60,
        },
        prerequisites: ["Data Structures", "Programming Fundamentals"],
        objectives: [
          "To understand database concepts and architecture",
          "To learn SQL and database design principles",
          "To implement database applications",
          "To understand transaction management and concurrency control"
        ],
        outcomes: [
          "CO1: Design and implement relational databases using SQL",
          "CO2: Understand normalization and database design principles",
          "CO3: Implement transaction management and concurrency control",
          "CO4: Develop database applications for real-world scenarios"
        ],
        syllabus: {
          "Unit 1": {
            title: "Introduction to DBMS",
            topics: ["Database Concepts", "DBMS Architecture", "Data Models", "ER Model", "Schema Design"],
            duration: "12 hours"
          },
          "Unit 2": {
            title: "Relational Model and SQL",
            topics: ["Relational Algebra", "SQL Queries", "Joins", "Aggregation", "Nested Queries"],
            duration: "12 hours"
          },
          "Unit 3": {
            title: "Database Design",
            topics: ["Normalization", "Functional Dependencies", "BCNF", "4NF", "Decomposition"],
            duration: "12 hours"
          },
          "Unit 4": {
            title: "Transaction Management",
            topics: ["ACID Properties", "Concurrency Control", "Locking", "Recovery", "Indexing"],
            duration: "12 hours"
          }
        },
        evaluation: {
          "Internal": "40",
          "External": "60"
        },
        textbooks: [
          "Database System Concepts by Silberschatz, Korth, and Sudarshan",
          "Fundamentals of Database Systems by Elmasri and Navathe"
        ],
        references: [
          "SQL: The Complete Reference by James Groff",
          "Database Management Systems by Ramakrishnan and Gehrke"
        ]
      },
      {
        id: "3",
        subject: "Operating Systems",
        code: "CS501",
        department: "Computer Science Engineering",
        faculty: "Dr. Rajesh Sharma",
        updatedAt: new Date(2025, 0, 5),
        semester: "Sem 5",
        credits: 4,
        duration: "One Semester",
        contactHours: {
          lecture: 3,
          tutorial: 1,
          practical: 2,
          internal: 40,
          external: 60,
        },
        prerequisites: ["Computer Architecture", "Data Structures"],
        objectives: [
          "To understand operating system concepts and principles",
          "To learn process management and scheduling algorithms",
          "To understand memory management techniques",
          "To study file systems and I/O management"
        ],
        outcomes: [
          "CO1: Understand OS architecture and system calls",
          "CO2: Implement process scheduling algorithms",
          "CO3: Analyze memory management techniques",
          "CO4: Design and implement basic OS components"
        ],
        syllabus: {
          "Unit 1": {
            title: "Introduction to OS",
            topics: ["OS Structure", "System Calls", "OS Types", "Processes", "Threads"],
            duration: "12 hours"
          },
          "Unit 2": {
            title: "Process Scheduling",
            topics: ["CPU Scheduling", "FCFS", "SJF", "Round Robin", "Priority Scheduling"],
            duration: "12 hours"
          },
          "Unit 3": {
            title: "Memory Management",
            topics: ["Paging", "Segmentation", "Virtual Memory", "Page Replacement", "TLB"],
            duration: "12 hours"
          },
          "Unit 4": {
            title: "File Systems",
            topics: ["File Concepts", "Directory Structure", "File Allocation", "Disk Scheduling", "RAID"],
            duration: "12 hours"
          }
        },
        evaluation: {
          "Internal": "40",
          "External": "60"
        },
        textbooks: [
          "Operating System Concepts by Silberschatz, Galvin, and Gagne",
          "Modern Operating Systems by Andrew S. Tanenbaum"
        ],
        references: [
          "Operating Systems: Internals and Design Principles by William Stallings",
          "Operating Systems: Three Easy Pieces by Remzi H. Arpaci-Dusseau"
        ]
      },
    ];
  }
  return data;
}

export async function uploadSyllabus(form: FormData, token: string) {
  const res = await fetch(`${API_BASE}/api/syllabi/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchNotifications(token?: string): Promise<Notification[]> {
  const res = await fetch(`${API_BASE}/api/notifications`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error(await res.text());
  const data = await res.json();
  
  console.log("📥 Raw API response:", data);
  
  // Transform backend notification format to frontend format
  const transformed = data.map((notification: any) => ({
    id: notification.id,
    type: notification.type,
    title: notification.title,
    message: notification.message || notification.title, // Fallback to title if message is missing
    timestamp: new Date(notification.createdAt),
    read: notification.read,
    senderName: notification.senderName,
    metadata: notification.metadata
  }));
  
  console.log("🔄 Transformed notifications:", transformed);
  return transformed;
}

// Additional API functions for holidays and previous year papers
export async function fetchHolidays(): Promise<Holiday[]> {
  try {
    const res = await fetch(`${API_BASE}/api/holidays`);
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    
    // Convert date strings to Date objects
    return data.map((holiday: any) => ({
      ...holiday,
      date: new Date(holiday.date),
    }));
  } catch (error) {
    console.error("Failed to fetch holidays from backend:", error);
    // Fallback to mock data
    return [
      {
        id: "1",
        title: "Republic Day",
        date: new Date(2025, 0, 26),
        description: "National holiday celebrating India's Republic",
        state: "All India",
      },
      {
        id: "2",
        title: "Holi",
        date: new Date(2025, 2, 14),
        description: "Festival of Colors",
        state: "All India",
      },
      {
        id: "3",
        title: "Independence Day",
        date: new Date(2025, 7, 15),
        description: "National Independence Day",
        state: "All India",
      },
    ];
  }
}

// New API functions for the expanded backend

export async function addHoliday(holiday: Omit<Holiday, 'id'>, token: string) {
  const res = await fetch(`${API_BASE}/api/holidays`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      ...holiday,
      date: holiday.date.toISOString(),
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function updateHoliday(id: string, holiday: Partial<Omit<Holiday, 'id'>>, token: string) {
  const res = await fetch(`${API_BASE}/api/holidays/${id}`, {
    method: "PUT",
    headers: { 
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      ...holiday,
      date: holiday.date?.toISOString(),
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteHoliday(id: string, token: string) {
  const res = await fetch(`${API_BASE}/api/holidays/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// User management APIs
export async function fetchUsers(token: string) {
  const res = await fetch(`${API_BASE}/api/users`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchUserById(id: string, token: string) {
  const res = await fetch(`${API_BASE}/api/users/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function updateUser(id: string, userData: {
  name?: string;
  email?: string;
  role?: string;
}, token: string) {
  const res = await fetch(`${API_BASE}/api/users/${id}`, {
    method: "PUT",
    headers: { 
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(userData),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteUser(id: string, token: string) {
  const res = await fetch(`${API_BASE}/api/users/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function fetchUserProfile(token: string) {
  const res = await fetch(`${API_BASE}/api/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Shared Files API - for files uploaded by faculty and visible to students
export async function fetchSharedFiles(): Promise<UploadedFile[]> {
  try {
    // For now, get from localStorage (in real app, this would be server API)
    const storedFiles = localStorage.getItem('sharedFiles');
    if (storedFiles) {
      const files = JSON.parse(storedFiles);
      return files.map((file: any) => ({
        ...file,
        uploadedAt: new Date(file.uploadedAt)
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching shared files:', error);
    return [];
  }
}

export async function addSharedFile(file: UploadedFile): Promise<void> {
  try {
    const existingFiles = await fetchSharedFiles();
    const updatedFiles = [...existingFiles, file];
    localStorage.setItem('sharedFiles', JSON.stringify(updatedFiles));
  } catch (error) {
    console.error('Error adding shared file:', error);
    throw error;
  }
}

export async function deleteSharedFile(fileId: string): Promise<void> {
  try {
    const existingFiles = await fetchSharedFiles();
    const updatedFiles = existingFiles.filter(file => file.id !== fileId);
    localStorage.setItem('sharedFiles', JSON.stringify(updatedFiles));
  } catch (error) {
    console.error('Error deleting shared file:', error);
    throw error;
  }
}

// Enhanced Notification API functions
export async function markNotificationAsRead(notificationId: string, token: string) {
  const res = await fetch(`${API_BASE}/api/notifications/${notificationId}/read`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createNotification(
  title: string, 
  message: string, 
  recipientRole: string, 
  type: string = "announcement",
  token: string
) {
  const res = await fetch(`${API_BASE}/api/notifications`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ title, message, recipientRole, type }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteNotification(notificationId: string, token: string) {
  const res = await fetch(`${API_BASE}/api/notifications/${notificationId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Enhanced Syllabus Upload with full data
export async function uploadSyllabusWithDetails(
  title: string,
  subject: string,
  department: string,
  semester: string,
  faculty: string,
  fileName: string,
  description: string,
  token: string
) {
  const res = await fetch(`${API_BASE}/api/syllabi/upload`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ 
      title, 
      subject, 
      department, 
      semester, 
      faculty, 
      fileName, 
      description 
    }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// Test backend connection
export async function testBackendConnection() {
  try {
    const res = await fetch(`${API_BASE}/openapi.json`);
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    return { 
      status: "connected", 
      title: data.title,
      version: data.version,
      endpoints: Object.keys(data.endpoints || {}).length
    };
  } catch (error) {
    return { 
      status: "disconnected", 
      error: error instanceof Error ? error.message : "Unknown error" 
    };
  }
}

// Dashboard Stats API
export async function fetchStats() {
  try {
    const res = await fetch(`${API_BASE}/api/stats`);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  } catch (error) {
    console.error("Failed to fetch stats:", error);
    // Return fallback stats
    return {
      students: 125,
      faculty: 25,
      admins: 5,
      totalUsers: 155,
      totalNotifications: 0,
      todaysHolidays: 0,
      tomorrowsHolidays: 0,
      totalHolidays: 44
    };
  }
}
