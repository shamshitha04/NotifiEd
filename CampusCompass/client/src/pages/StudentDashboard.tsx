import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { DayPicker } from "react-day-picker";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SyllabusCard } from "@/components/SyllabusCard";
import { HolidayCard } from "@/components/HolidayCard";
import { StatsCard } from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Calendar as CalendarIcon, Bell, Search, LogOut, FileText, Eye, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { fetchSharedFiles, type UploadedFile, fetchNotifications, fetchHolidays, fetchStats, API_BASE } from "@/lib/api";

// Interface for Holiday (matching API format)
interface Holiday {
  id: string;
  title: string;
  date: Date;
  description: string;
  state: string;
}

// Color coding for different holiday types
const HOLIDAY_COLORS = {
  national: { bg: 'bg-red-600', text: 'text-white', badge: 'bg-red-100 text-red-800', hover: 'hover:bg-red-700' },
  religious: { bg: 'bg-orange-500', text: 'text-white', badge: 'bg-orange-100 text-orange-800', hover: 'hover:bg-orange-600' },
  festival: { bg: 'bg-purple-500', text: 'text-white', badge: 'bg-purple-100 text-purple-800', hover: 'hover:bg-purple-600' },
  academic: { bg: 'bg-green-500', text: 'text-white', badge: 'bg-green-100 text-green-800', hover: 'hover:bg-green-600' },
  regional: { bg: 'bg-indigo-500', text: 'text-white', badge: 'bg-indigo-100 text-indigo-800', hover: 'hover:bg-indigo-600' },
  custom: { bg: 'bg-gray-500', text: 'text-white', badge: 'bg-gray-100 text-gray-800', hover: 'hover:bg-gray-600' },
};

type StudentDashboardProps = {
  onLogout: () => void;
};

export default function StudentDashboard({ onLogout }: StudentDashboardProps) {
  const { toast } = useToast();
  const [hasShownInitialToast, setHasShownInitialToast] = useState(false);

  // Fetch real notifications from API with live polling
  const { data: notifications = [], isLoading: notificationsLoading, refetch: refetchNotifications } = useQuery({
    queryKey: ["student-notifications"],
    queryFn: () => fetchNotifications(localStorage.getItem('token') || ''),
    refetchInterval: 5000, // Poll every 5 seconds
    refetchIntervalInBackground: true, // Continue polling when tab is not active
    refetchOnWindowFocus: true, // Refetch when window gains focus
    staleTime: 0, // Always consider data stale
  });

  // Debug logging for student notifications
  console.log("👨‍🎓 Student Dashboard - Notifications:", {
    count: notifications.length,
    loading: notificationsLoading,
    unread: notifications.filter(n => !n.read).length,
    read: notifications.filter(n => n.read).length,
    data: notifications
  });

  // Show toast notification when user first logs in and has unread notifications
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

  // Add notification sound/alert when new notifications arrive
  const [previousNotificationCount, setPreviousNotificationCount] = useState(0);
  useEffect(() => {
    if (notifications.length > previousNotificationCount && previousNotificationCount > 0) {
      console.log('🔔 New notification received!');
      // Optional: Play notification sound
      try {
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+LyvmMcBzuT2O/BdSYLLYHO8tiOQQgZZLfty55MEQxPpuXwtWcfBz2W2e/LdSEKLXvL8N2QQwQSVrHl675PAw2dz+LyvWQeAD2R2ejIdSkLLYDC');
        audio.volume = 0.1;
        audio.play().catch(() => {}); // Ignore errors if audio fails
      } catch (e) {
        // Ignore audio errors
      }
    }
    setPreviousNotificationCount(notifications.length);
  }, [notifications.length, previousNotificationCount]);

  const [searchQuery, setSearchQuery] = useState("");
  const [splitViewMode, setSplitViewMode] = useState<'side-by-side' | 'stacked'>('side-by-side');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedSyllabus, setSelectedSyllabus] = useState<any>(null);
  const [showSyllabusDialog, setShowSyllabusDialog] = useState(false);

  // Fetch holidays from API
  const { data: collegeHolidays = [], isLoading: holidaysLoading } = useQuery({
    queryKey: ["holidays"],
    queryFn: fetchHolidays,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Shared files query
  const { data: sharedFiles = [], isLoading: sharedFilesLoading } = useQuery({
    queryKey: ["sharedFiles"],
    queryFn: () => fetchSharedFiles(),
  });

  // Dashboard stats query
  const { data: stats = {}, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: fetchStats,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Group split images together
  const groupSplitImages = (files: UploadedFile[]) => {
    const grouped: Array<{ type: 'single' | 'split', files: UploadedFile[], baseTitle: string }> = [];
    const processed = new Set<string>();
    
    files.forEach(file => {
      if (processed.has(file.id)) return;
      
      if (file.isSplitImage) {
        // Extract base name (remove _page1 or _page2 suffix)
        const baseTitle = file.title.replace(/_page[12]$/, '').replace(/\..*$/, '');
        
        // Find the companion split image
        const companion = files.find(f => 
          f.id !== file.id && 
          f.isSplitImage && 
          f.title.replace(/_page[12]$/, '').replace(/\..*$/, '') === baseTitle
        );
        
        if (companion) {
          // Sort to ensure page1 comes before page2
          const sortedFiles = [file, companion].sort((a, b) => {
            const aPageNum = a.title.includes('_page1') ? 1 : 2;
            const bPageNum = b.title.includes('_page1') ? 1 : 2;
            return aPageNum - bPageNum;
          });
          
          grouped.push({
            type: 'split',
            files: sortedFiles,
            baseTitle: baseTitle
          });
          
          processed.add(file.id);
          processed.add(companion.id);
        } else {
          // Orphaned split image, treat as single
          grouped.push({
            type: 'single',
            files: [file],
            baseTitle: file.title
          });
          processed.add(file.id);
        }
      } else {
        // Regular single file
        grouped.push({
          type: 'single',
          files: [file],
          baseTitle: file.title
        });
        processed.add(file.id);
      }
    });
    
    return grouped;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const groupedSharedFiles = groupSplitImages(sharedFiles);

  const syllabi = [
    {
      id: "1",
      subject: "Data Structures using 'C'",
      department: "Computer Science Engineering",
      faculty: "Dr. Amit Kumar",
      updatedAt: new Date(2025, 0, 10),
      semester: "Sem 3",
      // Enhanced Information from College Syllabus
      code: "CS1203",
      credits: 3,
      duration: "15 weeks",
      contactHours: {
        lecture: 3,
        tutorial: 0,
        practical: 0,
        internal: 30,
        external: 70
      },
      prerequisites: ["Programming Fundamentals", "Mathematics I"],
      objectives: [
        "To understand recursive algorithms and basic concepts of data structures",
        "To learn linear data structures such as Stacks, Queues and Linked lists",
        "To learn Nonlinear data structures such as Trees and Graphs",
        "To understand and solve searching and sorting techniques",
        "To solve problems using data structures such as stacks, queues, linear lists, trees and graphs"
      ],
      outcomes: [
        "Understand the implementation of Stacks and Queues using Arrays and their applications",
        "Describe various types of linked lists and their implementation",
        "Construct various types of trees and their traversal techniques",
        "Discuss the computational efficiency of the principal algorithms for sorting and searching",
        "Describe how graphs are represented in memory and solve real time application problems using concepts of graphs"
      ],
      syllabus: {
        "UNIT-I": {
          title: "Introduction to Data Structures",
          topics: [
            "Abstract Data Types, Meaning and Definition of Data Structures",
            "Stacks: Stack as an Abstract Data Type, Primitive Operations, Implementing Stack Operations using Arrays",
            "Infix to Postfix, Infix to Prefix Conversions, Postfix Evaluation and Recursion",
            "Queues: Queue as an Abstract Data Type, Sequential Representation, Types of Queues, Operations, Implementation using Arrays"
          ],
          duration: "3 weeks"
        },
        "UNIT-II": {
          title: "Linked Lists",
          topics: [
            "Operations, Implementation of Stacks, Queues and priority Queues using Linked Lists",
            "Circular Lists: Insertion, Deletion and Concatenation Operations",
            "Stacks and Queues as Circular Lists, Doubly Linked Lists"
          ],
          duration: "3 weeks"
        },
        "UNIT-III": {
          title: "Trees",
          topics: [
            "Binary Trees - Definitions and Operations, Binary Tree Representation: Node Representation, Implicit array Representation",
            "Binary Tree Traversal, Threaded Binary Trees and their Traversal",
            "Trees and their Applications; Heterogeneous binary trees",
            "Tree Searching Insertion and Deletion of a node from a Binary Search Tree",
            "Efficiency of Binary Search Tree operations"
          ],
          duration: "3 weeks"
        },
        "UNIT-IV": {
          title: "Searching and Sorting",
          topics: [
            "Searching: Basic Searching Techniques: Dictionary as an Abstract Data Type, Algorithmic Notation, Sequential Searching and its Efficiency, Binary Search, Interpolation Search",
            "Sorting: General Background: Efficiency, Asymptotic Notations, Efficiency of Sorting",
            "Bubble Sort and Quick Sort and their Efficiency, Selection Sorting, Binary Tree Sort, Heap Sort",
            "Insertion Sorts, Shell Sort, Address calculation Sort, Merge and Radix Sorts"
          ],
          duration: "3 weeks"
        },
        "UNIT-V": {
          title: "Graphs and Their Applications",
          topics: [
            "Definition of Graphs, Representation of Graphs, Transitive closure, Linked Representation of Graphs",
            "Topological Ordering of nodes, Graph Traversal and Spanning Forests",
            "Undirected Graphs and their Traversals Applications of Graphs, Minimal Spanning Trees"
          ],
          duration: "3 weeks"
        }
      },
      evaluation: {
        "Internal Assessment": "30%",
        "External Examination": "70%"
      },
      textbooks: [
        "Data Structures and Algorithms in C++ by Adam Drozdek",
        "Introduction to Algorithms by Cormen, Leiserson, Rivest, and Stein"
      ],
      references: [
        "Data Structures Using C by Reema Thareja",
        "Fundamentals of Data Structures by Ellis Horowitz",
        "Data Structures and Program Design in C by Robert Kruse"
      ]
    },
    {
      id: "2",
      subject: "Database Management Systems",
      department: "Computer Science Engineering",
      faculty: "Prof. Priya Singh",
      updatedAt: new Date(2025, 0, 8),
      semester: "Sem 4",
      // Enhanced Information from College Syllabus
      code: "CSM2203",
      credits: 3,
      duration: "15 weeks",
      contactHours: {
        lecture: 3,
        tutorial: 0,
        practical: 0,
        internal: 30,
        external: 70
      },
      prerequisites: ["Data Structures", "Computer Programming"],
      objectives: [
        "Focus the role of a database management system in an organization and construct ER",
        "Diagrams. Demonstrate basic database concepts, including the structure and operation of the relational data model and basic database queries using SQL",
        "Applying advanced database queries using Structured Query Language (SQL)",
        "Evaluate logical database design principles and database normalization",
        "Demonstrate the concept of a database transaction, concurrency control, and data object locking and protocols"
      ],
      outcomes: [
        "CO1: Understand database design principles",
        "CO2: Apply data Modelling using E-R diagrams", 
        "CO3: Create refined data models using normalization",
        "CO4: Build database queries using Structured Query Language",
        "CO5: Understand the transaction management and concurrency control"
      ],
      syllabus: {
        "UNIT-I": {
          title: "Introduction to DBMS and Database Design",
          topics: [
            "File system vs DBMS, advantages of DBMS, storage of data, queries, DBMS structure",
            "Types of Databases - Hierarchical, Network, Relational, Key-Value, Object Oriented, XML",
            "Structures in database",
            "Data base Design: data models, the importance of data models",
            "E-R model: Entities, attributes and entity sets, relationship and relationship set, mapping capabilities, keys, features of ER model, conceptual design with ER model"
          ],
          duration: "3 weeks"
        },
        "UNIT-II": {
          title: "Relational Model and Basic SQL",
          topics: [
            "Relational model: Integrity constraints over relations and enforcement, querying relation data, logical database design, views, destroying/altering tables and views",
            "Basic SQL: Introduction to SQL, Basic SQL Queries: DML, DDL, DCL, TCL"
          ],
          duration: "3 weeks"
        },
        "UNIT-III": {
          title: "Structured Query Language (SQL)",
          topics: [
            "Select Commands, Union, Intersection, Except, Nested Queries",
            "Aggregate Operators, Null values, Relational set operators, SQL join operators",
            "Relational Algebra(RA): Selection, Projection, Set operations, Joins Relational Calculus (TRC, DRC)",
            "Tuple Relational Calculus, Domain Relational Calculus"
          ],
          duration: "3 weeks"
        },
        "UNIT-IV": {
          title: "Schema Refinement and Normal Forms",
          topics: [
            "Introduction to Schema Refinement, Functional Dependencies, Reasoning about Functional Dependencies",
            "Normal Forms, Properties of Decomposition, Normalization, different types of dependencies"
          ],
          duration: "3 weeks"
        },
        "UNIT-V": {
          title: "Introduction to Transaction Management",
          topics: [
            "ACID properties, Transactions and Schedules, Concurrent Execution of Transactions, Lock-Based Concurrency Control",
            "Concurrency Control: 2PL, Serializability and recoverability, Introduction to Lock Management, Lock Conversions, Dealing with Deadlocks, Concurrency control without locking",
            "Crash Recovery: Aries, Recovering from a System Crash"
          ],
          duration: "3 weeks"
        }
      },
      evaluation: {
        "Internal Assessment": "30%",
        "External Examination": "70%"
      },
      textbooks: [
        "Database System Concepts by Silberschatz, Korth, and Sudarshan",
        "Fundamentals of Database Systems by Elmasri and Navathe"
      ],
      references: [
        "Database Management Systems by Raghu Ramakrishnan",
        "SQL: The Complete Reference by James Groff",
        "Database Systems: The Complete Book by Garcia-Molina, Ullman, and Widom"
      ]
    },
    {
      id: "3",
      subject: "Operating Systems",
      department: "Computer Science Engineering",
      faculty: "Dr. Rajesh Sharma",
      updatedAt: new Date(2025, 0, 5),
      semester: "Sem 5",
      // Enhanced Information from College Syllabus
      code: "CS2202",
      credits: 3,
      duration: "15 weeks",
      contactHours: {
        lecture: 3,
        tutorial: 0,
        practical: 0,
        internal: 30,
        external: 70
      },
      prerequisites: ["Computer Organization", "Data Structures"],
      objectives: [
        "To learn about operating system structure, services, operations and design principles",
        "To understand how processes are scheduled and synchronized by Operating System",
        "To learn different OS approaches to memory management and deadlocks",
        "To learn design and implementation of OS subsystems such as File Systems, I/O Systems"
      ],
      outcomes: [
        "CO1: Understand Operating System structure, classify OS services and analyze scheduling algorithms",
        "CO2: Identify solutions to overcome synchronization problems and deadlocks in modern operating system design",
        "CO3: Explain about memory management functions and compare various page replacement algorithms",
        "CO4: Understand how File Systems and I/O Systems are organized, implemented and managedby operating system",
        "CO5: Understand how OS recognize and protects system from unauthorized access"
      ],
      syllabus: {
        "UNIT-I": {
          title: "Introduction to Operating Systems",
          topics: [
            "Over View of Operating Systems, Types of Operating Systems, Operating System Structures, Operating System Services, System Calls, Virtual Machines, Operating System Design and Implementation",
            "Process Management: Process, Process Control Block, Process States, Operations on Processes, Cooperating Processes, Threads, Inter Process Communication, Process Scheduling, Scheduling Algorithms"
          ],
          duration: "3 weeks"
        },
        "UNIT-II": {
          title: "Process Synchronization",
          topics: [
            "Process Synchronization: The Critical Section Problem, Peterson 's Solution, Synchronization Hardware, Semaphores, Classical Problems of Synchronization, Critical Regions, Monitors",
            "Deadlocks: System Model, Deadlock Characterization, Methods for Handling Deadlocks, Deadlock Prevention, Deadlock Avoidance, Deadlock Detection, Recovery from Deadlocks"
          ],
          duration: "3 weeks"
        },
        "UNIT-III": {
          title: "Memory Management",
          topics: [
            "Memory Management: Logical versus Physical Address, Swapping, contiguous memory allocation, paging, structure of the page table, segmentation",
            "Virtual Memory: Demand Paging, Page Replacement, Allocation of Frames, Thrashing"
          ],
          duration: "3 weeks"
        },
        "UNIT-IV": {
          title: "File Systems",
          topics: [
            "File Systems: Implementation and Secondary-Storage Structure: Concept of a file, Access Methods, Directory Structure, Protection, File System Structure, Allocation Methods, Free Space Management"
          ],
          duration: "3 weeks"
        },
        "UNIT-V": {
          title: "I/O Systems",
          topics: [
            "I/O systems: Overview of Mass-storage structure, Disk structure, Disk attachment, Disk scheduling",
            "System Protection: Goals of Protection, Principles of Protection, Domain of Protection, Access Matrix, Implementation of Access Matrix, Access Control, Revocation of Access Rights"
          ],
          duration: "3 weeks"
        }
      },
      evaluation: {
        "Internal Assessment": "30%",
        "External Examination": "70%"
      },
      textbooks: [
        "Operating Systems, Abraham Silberschatz, Peter Baer Galvin, and Greg Gagne,JohnWiley Publ., 9th Edition"
      ],
      references: [
        "Modern Operating Systems, Andrew S. Tanenbaum, 4th edition, 2016, Pearson",
        "Operating Systems, William Stallings 5th Edition –PHI",
        "Operating Systems: A Design-Oriented Approach ', Charles Crowley, Tata Hill Co.,1998 Edition"
      ]
    },
  ];

  const holidays = [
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
  ];

  // Enhanced holiday integration with official college holidays
  const getAllHolidays = () => {
    // Use official college holidays directly
    return collegeHolidays;
  };

  const allHolidays = getAllHolidays();

  // Calculate holidays that are tomorrow (day before notification)
  const getUpcomingHolidaysCount = () => {
    if (holidaysLoading || !allHolidays.length) return 0;
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0); // Reset time to start of day

    return allHolidays.filter(holiday => {
      const holidayDate = new Date(holiday.date);
      holidayDate.setHours(0, 0, 0, 0); // Reset time to start of day
      return holidayDate.getTime() === tomorrow.getTime();
    }).length;
  };

  // Get holidays that are tomorrow (day before notification)
  const getUpcomingHolidays = () => {
    if (holidaysLoading || !allHolidays.length) return [];
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0); // Reset time to start of day

    return allHolidays.filter(holiday => {
      const holidayDate = new Date(holiday.date);
      holidayDate.setHours(0, 0, 0, 0); // Reset time to start of day
      return holidayDate.getTime() === tomorrow.getTime();
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  const upcomingHolidaysCount = getUpcomingHolidaysCount();
  const upcomingHolidays = getUpcomingHolidays();

  // Get holiday dates for calendar highlighting
  const holidayDates = allHolidays.map(h => h.date);

  // Get holiday for a specific date
  const getHolidayForDate = (date: Date) => {
    return allHolidays.find(holiday => 
      holiday.date.getDate() === date.getDate() && 
      holiday.date.getMonth() === date.getMonth() && 
      holiday.date.getFullYear() === date.getFullYear()
    );
  };

  // Helper function to determine holiday type from title
  const getHolidayType = (title: string): string => {
    const lowerTitle = title.toLowerCase();
    
    // Religious holidays
    if (lowerTitle.includes('bakrid') || lowerTitle.includes('eid') || 
        lowerTitle.includes('muharam') || lowerTitle.includes('milad') ||
        lowerTitle.includes('varalakshmi') || lowerTitle.includes('krishnashtami') ||
        lowerTitle.includes('vinayaka') || lowerTitle.includes('ganesh') ||
        lowerTitle.includes('deepavali') || lowerTitle.includes('diwali') ||
        lowerTitle.includes('christmas') || lowerTitle.includes('pongal') ||
        lowerTitle.includes('shivarathri') || lowerTitle.includes('holi') ||
        lowerTitle.includes('ugadi') || lowerTitle.includes('ramzan') ||
        lowerTitle.includes('sriramanauvami') || lowerTitle.includes('good friday')) {
      return 'religious';
    }
    
    // National holidays
    if (lowerTitle.includes('republic') || lowerTitle.includes('independence') ||
        lowerTitle.includes('gandhi') || lowerTitle.includes('ambedkar')) {
      return 'national';
    }
    
    // Regional holidays
    if (lowerTitle.includes('babu jagjivan') || lowerTitle.includes('regional')) {
      return 'regional';
    }
    
    // Academic holidays
    if (lowerTitle.includes('second saturday') || lowerTitle.includes('vacation') || 
        lowerTitle.includes('break') || lowerTitle.includes('dussehra vacation')) {
      return 'academic';
    }
    
    return 'custom';
  };

  // Get holidays for current month
  const getHolidaysForMonth = (month: Date) => {
    return allHolidays.filter(holiday => 
      holiday.date.getMonth() === month.getMonth() && 
      holiday.date.getFullYear() === month.getFullYear()
    ).sort((a, b) => a.date.getDate() - b.date.getDate());
  };

  const currentMonthHolidays = getHolidaysForMonth(currentMonth);

  // Check if date is today
  const isToday = (date: Date) => {
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  };

  // Check if date is in same month
  const isSameMonth = (date: Date, month: Date) => {
    return date.getMonth() === month.getMonth() && 
           date.getFullYear() === month.getFullYear();
  };

  // Format date for display
  const formatDate = (date: Date, format: string) => {
    const options: Intl.DateTimeFormatOptions = {};
    if (format.includes('EEEE')) options.weekday = 'long';
    if (format.includes('MMMM')) options.month = 'long';
    if (format.includes('d')) options.day = 'numeric';
    if (format.includes('yyyy')) options.year = 'numeric';
    return date.toLocaleDateString('en-US', options);
  };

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

  const handleViewSyllabus = (id: string) => {
    const syllabus = syllabi.find(s => s.id === id);
    if (syllabus) {
      setSelectedSyllabus(syllabus);
      setShowSyllabusDialog(true);
    }
  };

  const handleDownloadSyllabus = (id: string) => {
    const syllabus = syllabi.find(s => s.id === id);
    if (syllabus) {
      // Create a downloadable syllabus document
      const syllabusContent = `
${syllabus.subject} (${syllabus.code})
Department: ${syllabus.department}
Credits: ${syllabus.credits}
Duration: ${syllabus.duration}

${syllabus.contactHours ? `Contact Hours:
Lecture: ${syllabus.contactHours.lecture} | Tutorial: ${syllabus.contactHours.tutorial} | Practical: ${syllabus.contactHours.practical}
Internal: ${syllabus.contactHours.internal} | External: ${syllabus.contactHours.external}` : ''}

Prerequisites: ${syllabus.prerequisites ? syllabus.prerequisites.join(', ') : 'None'}

Course Objectives:
${syllabus.objectives ? syllabus.objectives.map((obj, i) => `${i + 1}. ${obj}`).join('\n') : 'Not specified'}

${syllabus.outcomes ? `Course Outcomes:
${syllabus.outcomes.map((outcome, i) => `${outcome}`).join('\n')}` : ''}

Detailed Syllabus:
${syllabus.syllabus ? Object.entries(syllabus.syllabus).map(([unit, details]: [string, any]) => 
  `${unit}: ${details.title}\nTopics: ${details.topics.join(', ')}\nDuration: ${details.duration}`
).join('\n\n') : 'Not available'}

Evaluation:
${syllabus.evaluation ? Object.entries(syllabus.evaluation).map(([type, weight]) => `${type}: ${weight}`).join('\n') : 'Not specified'}

Textbooks:
${syllabus.textbooks ? syllabus.textbooks.map((book, i) => `${i + 1}. ${book}`).join('\n') : 'Not specified'}

References:
${syllabus.references ? syllabus.references.map((ref, i) => `${i + 1}. ${ref}`).join('\n') : 'Not specified'}
      `;
      
      const blob = new Blob([syllabusContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${syllabus.subject}_Syllabus.txt`;
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  const filteredSyllabi = syllabi.filter((s) =>
    s.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
              <p className="text-xs text-muted-foreground">Student Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Live Notification Status Indicator */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-xs text-green-700 dark:text-green-300">
                Live notifications {notifications.filter(n => !n.read).length > 0 && `(${notifications.filter(n => !n.read).length} new)`}
              </span>
            </div>
            
            <NotificationBell
              notifications={notifications}
              onMarkAsRead={handleMarkAsRead}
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
            title="Tomorrow's Holidays"
            value={holidaysLoading ? "..." : upcomingHolidaysCount}
            icon={CalendarIcon}
            iconColor="text-chart-2"
          />
          <StatsCard
            title="New Syllabi"
            value={sharedFilesLoading ? "..." : sharedFiles.length}
            icon={BookOpen}
            iconColor="text-primary"
          />
          <StatsCard
            title="Unread Notifications"
            value={notifications.filter((n) => !n.read).length}
            icon={Bell}
            iconColor="text-destructive"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-heading font-bold">Current Syllabus</h2>
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Search by subject or department..."
                      className="pl-9"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      data-testid="input-search-syllabus"
                    />
                  </div>
                </div>
              </div>
              
              {/* Regular Syllabi */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredSyllabi.map((syllabus) => (
                  <SyllabusCard
                    key={syllabus.id}
                    {...syllabus}
                    userRole="student"
                    onView={handleViewSyllabus}
                    onDownload={handleDownloadSyllabus}
                  />
                ))}
              </div>

              {/* Shared Files from Faculty */}
              {groupedSharedFiles.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-muted-foreground">Uploaded Documents</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {groupedSharedFiles.map((group, index) => (
                      <Card key={`${group.baseTitle}-${index}`} className="h-fit">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-sm font-medium leading-tight line-clamp-2">
                                {group.baseTitle}
                              </CardTitle>
                              <p className="text-xs text-muted-foreground mt-1">
                                {group.files[0].category} • {group.type === 'split' ? 'Split Document' : formatFileSize(group.files[0].size)} • Uploaded {group.files[0].uploadedAt.toLocaleDateString()}
                              </p>
                            </div>
                            <Badge variant="secondary" className="text-xs flex-shrink-0">
                              {group.type === 'split' ? 'Split' : 'Single'}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          {group.type === 'split' ? (
                            <div className="space-y-3">
                              {/* Split Image Previews */}
                              <div className="grid grid-cols-2 gap-2">
                                {group.files.map((file, fileIndex) => (
                                  <div key={file.id} className="text-center">
                                    <div className="h-16 bg-muted rounded border mb-1 overflow-hidden hover:shadow-md transition-shadow cursor-pointer">
                                      <img 
                                        src={file.url} 
                                        alt={`${group.baseTitle} - Page ${fileIndex + 1}`}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <p className="text-[10px] text-muted-foreground">
                                      Page {fileIndex + 1} • {formatFileSize(file.size)}
                                    </p>
                                  </div>
                                ))}
                              </div>

                              {/* Split Document Actions */}
                              <div className="flex gap-2">
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button variant="outline" size="sm" className="flex-1 text-xs h-7">
                                      <Eye className="h-3 w-3 mr-1" />
                                      Preview Split Document
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-6xl max-h-[85vh] w-[90vw]">
                                    <DialogHeader className="pb-3">
                                      <div className="flex items-center justify-between">
                                        <div>
                                          <DialogTitle className="text-lg">{group.baseTitle} - Split View</DialogTitle>
                                          <p className="text-xs text-muted-foreground">
                                            {splitViewMode === 'side-by-side' ? 'Scroll horizontally to view both pages' : 'Scroll vertically to view both pages'}
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                          <Button
                                            variant={splitViewMode === 'side-by-side' ? 'default' : 'outline'}
                                            size="sm"
                                            className="text-xs px-2 py-1 h-7"
                                            onClick={() => setSplitViewMode('side-by-side')}
                                          >
                                            Side by Side
                                          </Button>
                                          <Button
                                            variant={splitViewMode === 'stacked' ? 'default' : 'outline'}
                                            size="sm"
                                            className="text-xs px-2 py-1 h-7"
                                            onClick={() => setSplitViewMode('stacked')}
                                          >
                                            Stacked
                                          </Button>
                                        </div>
                                      </div>
                                    </DialogHeader>
                                    <div className={`
                                      ${splitViewMode === 'side-by-side' 
                                        ? 'flex gap-3 overflow-x-auto overflow-y-hidden h-[65vh]' 
                                        : 'flex flex-col gap-3 overflow-y-auto h-[65vh] overflow-x-hidden'
                                      } p-1
                                    `}>
                                      {group.files.map((file, fileIndex) => (
                                        <div key={file.id} className={`
                                          ${splitViewMode === 'side-by-side' 
                                            ? 'flex-shrink-0 w-[42vw] max-w-md' 
                                            : 'w-full'
                                          }
                                        `}>
                                          <div className={`
                                            sticky top-0 bg-background/95 backdrop-blur-sm border-b pb-1 mb-2
                                            ${splitViewMode === 'stacked' ? 'mt-3 first:mt-0' : ''}
                                          `}>
                                            <h4 className="text-xs font-medium">Page {fileIndex + 1}</h4>
                                            <p className="text-[10px] text-muted-foreground">
                                              {formatFileSize(file.size)}
                                            </p>
                                          </div>
                                          <img 
                                            src={file.url} 
                                            alt={`${group.baseTitle} - Page ${fileIndex + 1}`}
                                            className="w-full h-auto border rounded shadow-sm"
                                          />
                                        </div>
                                      ))}
                                    </div>
                                    <div className="flex justify-center pt-1 border-t">
                                      <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                                        <span>💡</span>
                                        Tip: Use the buttons above to switch between side-by-side and stacked view
                                      </p>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="text-xs h-7"
                                  onClick={() => {
                                    group.files.forEach(file => {
                                      const link = document.createElement('a');
                                      link.href = file.url;
                                      link.download = file.name;
                                      link.click();
                                    });
                                  }}
                                >
                                  <Download className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {/* Single File Preview */}
                              <div className="h-20 bg-muted rounded border overflow-hidden">
                                {group.files[0].type.startsWith('image/') ? (
                                  <img 
                                    src={group.files[0].url} 
                                    alt={group.baseTitle}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="h-full flex items-center justify-center">
                                    <FileText className="h-8 w-8 text-muted-foreground" />
                                  </div>
                                )}
                              </div>
                              
                              {/* Single File Actions */}
                              <div className="flex gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="flex-1 text-xs h-7"
                                  onClick={() => window.open(group.files[0].url, '_blank')}
                                >
                                  <Eye className="h-3 w-3 mr-1" />
                                  View
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="text-xs h-7"
                                  onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = group.files[0].url;
                                    link.download = group.files[0].name;
                                    link.click();
                                  }}
                                >
                                  <Download className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Enhanced Calendar */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5" />
                  Academic Calendar
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                {/* Custom Calendar Header */}
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <h3 className="font-semibold text-lg">
                    {formatDate(currentMonth, 'MMMM yyyy')}
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                {/* Enhanced DayPicker */}
                <DayPicker
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  month={currentMonth}
                  onMonthChange={setCurrentMonth}
                  showOutsideDays={true}
                  fixedWeeks={true}
                  className="rounded-md border-0 w-full"
                  classNames={{
                    months: "flex flex-col space-y-4",
                    month: "space-y-4",
                    caption: "hidden", // Hide default caption since we have custom one
                    table: "w-full border-collapse space-y-1",
                    head_row: "flex",
                    head_cell: "text-muted-foreground rounded-md w-full font-semibold text-xs text-center py-2",
                    row: "flex w-full mt-1",
                    cell: "text-center text-sm relative p-0.5 focus-within:relative focus-within:z-20 flex-1",
                    day: "h-8 w-8 p-0 font-normal rounded-md mx-auto flex items-center justify-center text-sm transition-all duration-200 hover:scale-105 cursor-pointer",
                    day_selected: "ring-2 ring-primary ring-offset-2",
                    day_outside: "text-muted-foreground opacity-40",
                    day_disabled: "text-muted-foreground opacity-30",
                  }}
                  components={{
                    Day: ({ date, displayMonth }) => {
                      const holiday = getHolidayForDate(date);
                      const dayNumber = date.getDate().toString();
                      const isCurrentMonth = isSameMonth(date, displayMonth);
                      const selected = selectedDate && date.getTime() === selectedDate.getTime();
                      
                      let className = "h-8 w-8 p-0 font-normal rounded-md mx-auto flex items-center justify-center text-sm transition-all duration-200 hover:scale-105 cursor-pointer";
                      
                      if (!isCurrentMonth) {
                        className += " text-muted-foreground opacity-40";
                      } else if (isToday(date)) {
                        className += " bg-blue-500 text-white font-bold shadow-md hover:bg-blue-600";
                      } else if (holiday) {
                        const colors = HOLIDAY_COLORS[getHolidayType(holiday.title) as keyof typeof HOLIDAY_COLORS] || HOLIDAY_COLORS.custom;
                        className += ` ${colors.bg} ${colors.text} font-semibold shadow-sm ${colors.hover}`;
                      } else {
                        className += " hover:bg-accent hover:text-accent-foreground";
                      }

                      if (selected) {
                        className += " ring-2 ring-primary ring-offset-2";
                      }

                      return (
                        <button
                          className={className}
                          onClick={() => setSelectedDate(date)}
                          title={holiday ? `${holiday.title} (${getHolidayType(holiday.title)})` : formatDate(date, 'MMMM d, yyyy')}
                        >
                          {dayNumber}
                        </button>
                      );
                    }
                  }}
                />

                {/* Holiday Legend */}
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold">Holiday Types:</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(HOLIDAY_COLORS).map(([type, colors]) => (
                      <div key={type} className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded ${colors.bg}`}></div>
                        <span className="capitalize">{type}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Selected Date Info */}
                {selectedDate && (
                  <div className="p-3 bg-muted rounded-lg">
                    <h4 className="font-semibold text-sm mb-1">
                      {formatDate(selectedDate, 'EEEE, MMMM d, yyyy')}
                    </h4>
                    {(() => {
                      const holiday = getHolidayForDate(selectedDate);
                      if (holiday) {
                        const colors = HOLIDAY_COLORS[getHolidayType(holiday.title) as keyof typeof HOLIDAY_COLORS];
                        return (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors?.badge}`}>
                                {getHolidayType(holiday.title)}
                              </span>
                              <span className="text-sm font-medium">{holiday.title}</span>
                            </div>
                            <p className="text-xs text-muted-foreground">{holiday.description}</p>
                          </div>
                        );
                      } else if (isToday(selectedDate)) {
                        return (
                          <span className="text-sm text-blue-600 font-medium">Today</span>
                        );
                      } else {
                        return (
                          <span className="text-sm text-muted-foreground">Regular day</span>
                        );
                      }
                    })()}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Enhanced This Month's Holidays */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>This Month's Holidays</span>
                  <span className="text-sm font-normal text-muted-foreground">
                    {currentMonthHolidays.length} holidays
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {currentMonthHolidays.length > 0 ? (
                  currentMonthHolidays.map((holiday, index) => {
                    const colors = HOLIDAY_COLORS[getHolidayType(holiday.title) as keyof typeof HOLIDAY_COLORS] || HOLIDAY_COLORS.custom;
                    return (
                      <div key={index} className="flex items-center gap-3 p-3 rounded-lg border bg-card/50">
                        <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center text-white font-bold text-sm`}>
                          {holiday.date.getDate()}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm">{holiday.title}</h4>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(holiday.date, 'EEEE, MMMM d')}
                          </p>
                          <p className="text-xs text-muted-foreground">{holiday.description}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors.badge}`}>
                          {getHolidayType(holiday.title)}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No holidays this month</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Comprehensive Syllabus View Dialog */}
      <Dialog open={showSyllabusDialog} onOpenChange={setShowSyllabusDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedSyllabus && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">
                  {selectedSyllabus.subject} ({selectedSyllabus.code})
                </DialogTitle>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>{selectedSyllabus.department}</span>
                  <span>•</span>
                  <span>{selectedSyllabus.semester}</span>
                  <span>•</span>
                  <span>{selectedSyllabus.credits} Credits</span>
                </div>
              </DialogHeader>

              <div className="space-y-6 mt-6">
                {/* Prerequisites */}
                <Card>
                  <CardHeader className="pb-3">
                    <h3 className="font-semibold">Prerequisites</h3>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {selectedSyllabus.prerequisites.map((prereq: string, index: number) => (
                        <Badge key={index} variant="secondary">
                          {prereq}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Course Objectives */}
                <Card>
                  <CardHeader className="pb-3">
                    <h3 className="font-semibold">Course Objectives</h3>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm">
                      {selectedSyllabus.objectives.map((objective: string, index: number) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-primary font-medium">{index + 1}.</span>
                          <span>{objective}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                {/* Course Outcomes */}
                {selectedSyllabus.outcomes && selectedSyllabus.outcomes.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <h3 className="font-semibold">Course Outcomes</h3>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm">
                        {selectedSyllabus.outcomes.map((outcome: string, index: number) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-primary font-medium">{outcome.split(':')[0]}:</span>
                            <span>{outcome.split(':').slice(1).join(':').trim()}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Contact Hours */}
                {selectedSyllabus.contactHours && (
                  <Card>
                    <CardHeader className="pb-3">
                      <h3 className="font-semibold">Contact Hours</h3>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                        <div className="text-center">
                          <div className="font-medium text-primary">{selectedSyllabus.contactHours.lecture}</div>
                          <div className="text-muted-foreground">Lecture</div>
                        </div>
                        <div className="text-center">
                          <div className="font-medium text-primary">{selectedSyllabus.contactHours.tutorial}</div>
                          <div className="text-muted-foreground">Tutorial</div>
                        </div>
                        <div className="text-center">
                          <div className="font-medium text-primary">{selectedSyllabus.contactHours.practical}</div>
                          <div className="text-muted-foreground">Practical</div>
                        </div>
                        <div className="text-center">
                          <div className="font-medium text-primary">{selectedSyllabus.contactHours.internal}</div>
                          <div className="text-muted-foreground">Internal</div>
                        </div>
                        <div className="text-center">
                          <div className="font-medium text-primary">{selectedSyllabus.contactHours.external}</div>
                          <div className="text-muted-foreground">External</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Syllabus Units */}
                <Card>
                  <CardHeader className="pb-3">
                    <h3 className="font-semibold">Detailed Syllabus</h3>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {Object.entries(selectedSyllabus.syllabus).map(([unit, details]: [string, any]) => (
                      <div key={unit} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-primary">{unit}: {details.title}</h4>
                          <Badge variant="outline">{details.duration}</Badge>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {details.topics.map((topic: string, index: number) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Textbooks and References */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <h3 className="font-semibold">Textbooks</h3>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm">
                        {selectedSyllabus.textbooks.map((book: string, index: number) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-primary font-medium">{index + 1}.</span>
                            <span>{book}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <h3 className="font-semibold">References</h3>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm">
                        {selectedSyllabus.references.map((ref: string, index: number) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-muted-foreground font-medium">{index + 1}.</span>
                            <span>{ref}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-4 border-t">
                  <Button 
                    onClick={() => handleDownloadSyllabus(selectedSyllabus.id)}
                    className="flex-1"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Syllabus
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setShowSyllabusDialog(false)}
                    className="flex-1"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
