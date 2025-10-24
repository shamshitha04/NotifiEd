import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { DayPicker } from "react-day-picker";
import { 
  Bell, 
  BookOpen, 
  Users, 
  FileText, 
  Upload, 
  Plus,
  Eye,
  GripVertical,
  Calendar as CalendarIcon,
  Pencil,
  Trash2,
  FileText as FileIcon,
  X,
  Download,
  Check,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Search
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Progress } from "../components/ui/progress";
import { StatsCard } from "../components/StatsCard";
import { NotificationBell } from "../components/NotificationBell";
import { HolidayCard } from "../components/HolidayCard";
import { SyllabusCard } from "../components/SyllabusCard";
import { useToast } from "@/hooks/use-toast";
import { 
  fetchSyllabi, 
  fetchNotifications, 
  fetchHolidays,
  fetchSharedFiles,
  addSharedFile,
  deleteSharedFile,
  testBackendConnection,
  addHoliday,
  fetchStats,
  API_BASE,
  type UploadedFile
} from "../lib/api";

// Interface for Holiday
interface Holiday {
  date: Date;
  name: string;
  type: string;
  description: string;
}

// Official College Holidays for Academic Year 2025-26 (from college document)
const getOfficialCollegeHolidays = (year: number = 2025): Holiday[] => {
  return [
    // June 2025
    { date: new Date(2025, 5, 7), name: "Bakrid", type: "religious", description: "Eid al-Adha" },
    { date: new Date(2025, 5, 14), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    
    // July 2025
    { date: new Date(2025, 6, 6), name: "Muharam", type: "religious", description: "Islamic New Year" },
    { date: new Date(2025, 6, 12), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    
    // August 2025
    { date: new Date(2025, 7, 8), name: "Varalakshmi Vratam", type: "religious", description: "Hindu Festival" },
    { date: new Date(2025, 7, 9), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    { date: new Date(2025, 7, 15), name: "Independence Day", type: "national", description: "India's Independence Day" },
    { date: new Date(2025, 7, 16), name: "Krishnashtami", type: "religious", description: "Lord Krishna's Birthday" },
    { date: new Date(2025, 7, 27), name: "Vinayaka Chavithi", type: "religious", description: "Ganesh Chaturthi" },
    
    // September 2025
    { date: new Date(2025, 8, 5), name: "Milad un-Nabi", type: "religious", description: "Prophet Muhammad's Birthday" },
    { date: new Date(2025, 8, 13), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    { date: new Date(2025, 8, 29), name: "Dussehra Vacation", type: "academic", description: "Festival Vacation Start" },
    { date: new Date(2025, 8, 30), name: "Dussehra Vacation", type: "academic", description: "Festival Vacation" },
    
    // October 2025
    { date: new Date(2025, 9, 1), name: "Dussehra Vacation", type: "academic", description: "Festival Vacation" },
    { date: new Date(2025, 9, 2), name: "Gandhi Jayanti", type: "national", description: "Mahatma Gandhi's Birthday" },
    { date: new Date(2025, 9, 3), name: "Dussehra Vacation", type: "academic", description: "Festival Vacation" },
    { date: new Date(2025, 9, 4), name: "Dussehra Vacation", type: "academic", description: "Festival Vacation End" },
    { date: new Date(2025, 9, 11), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    { date: new Date(2025, 9, 21), name: "Deepavali", type: "religious", description: "Festival of Lights" },
    
    // November 2025
    { date: new Date(2025, 10, 8), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    
    // December 2025
    { date: new Date(2025, 11, 13), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    { date: new Date(2025, 11, 24), name: "Christmas", type: "religious", description: "Christmas Day" },
    { date: new Date(2025, 11, 25), name: "Christmas", type: "religious", description: "Christmas Holiday" },
    
    // January 2026
    { date: new Date(2026, 0, 10), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    { date: new Date(2026, 0, 12), name: "Pongal Holidays", type: "religious", description: "Harvest Festival Start" },
    { date: new Date(2026, 0, 13), name: "Pongal Holidays", type: "religious", description: "Harvest Festival" },
    { date: new Date(2026, 0, 14), name: "Pongal Holidays", type: "religious", description: "Harvest Festival" },
    { date: new Date(2026, 0, 15), name: "Pongal Holidays", type: "religious", description: "Harvest Festival" },
    { date: new Date(2026, 0, 16), name: "Pongal Holidays", type: "religious", description: "Harvest Festival" },
    { date: new Date(2026, 0, 17), name: "Pongal Holidays", type: "religious", description: "Harvest Festival End" },
    { date: new Date(2026, 0, 26), name: "Republic Day", type: "national", description: "India's Republic Day" },
    
    // February 2026
    { date: new Date(2026, 1, 14), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    { date: new Date(2026, 1, 15), name: "Maha Shivarathri", type: "religious", description: "Lord Shiva Festival" },
    
    // March 2026
    { date: new Date(2026, 2, 4), name: "Holi", type: "religious", description: "Festival of Colors" },
    { date: new Date(2026, 2, 14), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    { date: new Date(2026, 2, 20), name: "Ugadi", type: "religious", description: "Telugu New Year" },
    { date: new Date(2026, 2, 21), name: "Ramzan", type: "religious", description: "Eid al-Fitr" },
    { date: new Date(2026, 2, 26), name: "Sriramanauvami", type: "religious", description: "Lord Rama's Birthday" },
    
    // April 2026
    { date: new Date(2026, 3, 3), name: "Good Friday", type: "religious", description: "Christian Holiday" },
    { date: new Date(2026, 3, 5), name: "Babu Jagjivan Ram Birthday", type: "regional", description: "Social Reformer's Birthday" },
    { date: new Date(2026, 3, 11), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    { date: new Date(2026, 3, 14), name: "Ambedkar Jayanthi", type: "regional", description: "Dr. B.R. Ambedkar's Birthday" },
    
    // May 2026
    { date: new Date(2026, 4, 2), name: "Second Saturday", type: "academic", description: "Weekly Holiday" },
    { date: new Date(2026, 4, 28), name: "Bakrid", type: "religious", description: "Eid al-Adha" },
  ];
};

// Color coding for different holiday types
const HOLIDAY_COLORS = {
  national: { bg: 'bg-red-600', text: 'text-white', badge: 'bg-red-100 text-red-800', hover: 'hover:bg-red-700' },
  religious: { bg: 'bg-orange-500', text: 'text-white', badge: 'bg-orange-100 text-orange-800', hover: 'hover:bg-orange-600' },
  festival: { bg: 'bg-purple-500', text: 'text-white', badge: 'bg-purple-100 text-purple-800', hover: 'hover:bg-purple-600' },
  academic: { bg: 'bg-green-500', text: 'text-white', badge: 'bg-green-100 text-green-800', hover: 'hover:bg-green-600' },
  regional: { bg: 'bg-indigo-500', text: 'text-white', badge: 'bg-indigo-100 text-indigo-800', hover: 'hover:bg-indigo-600' },
  custom: { bg: 'bg-gray-500', text: 'text-white', badge: 'bg-gray-100 text-gray-800', hover: 'hover:bg-gray-600' },
};

type FacultyDashboardProps = { 
  onLogout?: () => void;
  user?: { name: string; role: string };
};

export default function FacultyDashboard({ onLogout, user }: FacultyDashboardProps): JSX.Element {
  const { toast } = useToast();
  const [hasShownInitialToast, setHasShownInitialToast] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showAddHolidayDialog, setShowAddHolidayDialog] = useState(false);
  const [selectedSyllabus, setSelectedSyllabus] = useState<any>(null);
  const [showSyllabusDialog, setShowSyllabusDialog] = useState(false);
  const [splitViewMode, setSplitViewMode] = useState<'side-by-side' | 'stacked'>('side-by-side');
  const [collegeHolidays, setCollegeHolidays] = useState<Holiday[]>([]);
  
  // File upload states
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [fileCategory, setFileCategory] = useState("syllabus");
  const [fileDescription, setFileDescription] = useState("");
  const [fileTitle, setFileTitle] = useState("");

  // Load official college holidays on component mount
  useEffect(() => {
    const holidays = getOfficialCollegeHolidays(2025);
    setCollegeHolidays(holidays);
  }, []);

  // Syllabi data (same as Student Dashboard)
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

  const syllabusLoading = false;

  const { data: notifications = [], isLoading: notificationsLoading, refetch: refetchNotifications } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => fetchNotifications(localStorage.getItem('token') || ''),
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  // Debug logging for notifications
  console.log("👨‍🏫 Faculty Dashboard - Notifications:", {
    count: notifications.length,
    loading: notificationsLoading,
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

  const { data: holidays = [], isLoading: holidaysLoading } = useQuery({
    queryKey: ["holidays"],
    queryFn: () => fetchHolidays(),
  });

  // Calculate holidays that are tomorrow (day before notification)
  const getTomorrowHolidaysCount = () => {
    if (holidaysLoading || !holidays.length) return 0;
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0); // Reset time to start of day

    return holidays.filter(holiday => {
      const holidayDate = new Date(holiday.date);
      holidayDate.setHours(0, 0, 0, 0); // Reset time to start of day
      return holidayDate.getTime() === tomorrow.getTime();
    }).length;
  };

  const tomorrowHolidaysCount = getTomorrowHolidaysCount();

  const { data: uploadedFiles = [], isLoading: filesLoading, refetch: refetchFiles } = useQuery({
    queryKey: ["sharedFiles"],
    queryFn: () => fetchSharedFiles(),
    staleTime: 0, // Always consider data stale
    refetchOnMount: true, // Always refetch when component mounts
  });

  const { data: backendStatus, isLoading: statusLoading } = useQuery({
    queryKey: ["backend-status"],
    queryFn: () => testBackendConnection(),
    refetchInterval: 30000,
  });

  const { data: stats = {}, isLoading: statsLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: fetchStats,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Filter data based on search query
  const filteredSyllabi = syllabi.filter((s) =>
    s.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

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

  const groupedFiles = groupSplitImages(uploadedFiles);

  // Enhanced holiday integration with official college holidays
  const getAllHolidays = () => {
    // Combine API holidays with official college holidays, normalize the format
    const normalizedApiHolidays = holidays.map(h => ({ 
      ...h, 
      type: 'custom',
      name: h.title, // Use title as name for API holidays
    }));
    const combinedHolidays = [
      ...normalizedApiHolidays,
      ...collegeHolidays
    ];
    return combinedHolidays;
  };

  const allHolidays = getAllHolidays();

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

  const isDayHoliday = (date: Date) => {
    return holidayDates.some(hDate => 
      hDate.getDate() === date.getDate() && 
      hDate.getMonth() === date.getMonth() && 
      hDate.getFullYear() === date.getFullYear()
    );
  };

  // Event handlers
  const handleUploadSyllabus = (syllabusData: any) => {
    console.log("Uploading syllabus:", syllabusData);
    // TODO: Implement actual upload
    setShowUploadDialog(false);
  };

  const handleAddHoliday = (holidayData: any) => {
    console.log("Adding holiday:", holidayData);
    // TODO: Implement actual holiday addition
    setShowAddHolidayDialog(false);
  };

  const handleViewSyllabus = (syllabusId: string) => {
    console.log("👁️ View syllabus clicked:", syllabusId);
    console.log("📚 Available syllabi:", syllabi);
    const syllabus = syllabi.find(s => s.id === syllabusId);
    console.log("🔍 Found syllabus:", syllabus);
    if (syllabus) {
      setSelectedSyllabus(syllabus);
      setShowSyllabusDialog(true);
    } else {
      console.error("❌ Syllabus not found with id:", syllabusId);
    }
  };

  const handleEditSyllabus = (syllabusId: string) => {
    console.log("Editing syllabus:", syllabusId);
    // TODO: Implement syllabus edit
  };

  const handleDeleteSyllabus = (syllabusId: string) => {
    console.log("Deleting syllabus:", syllabusId);
    // TODO: Implement syllabus delete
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

  // Notification handlers
  const handleMarkAsRead = async (id: string) => {
    try {
      const response = await fetch(`${API_BASE}/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      if (response.ok) {
        // Refresh notifications after marking as read
        await refetchNotifications();
      } else {
        console.error("Failed to mark notification as read");
      }
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  // File upload handlers
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const fileArray = Array.from(files);
      console.log("Files selected:", fileArray);
      setSelectedFiles(prev => [...prev, ...fileArray]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      setSelectedFiles(prev => [...prev, ...files]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <FileIcon className="h-4 w-4" />;
    }
    return <FileIcon className="h-4 w-4" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const splitImageIntoTwo = (file: File): Promise<{ leftImage: File; rightImage: File }> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      img.onload = () => {
        const width = img.width;
        const height = img.height;
        
        // Create a temporary canvas to analyze the image for horizontal gaps
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = width;
        tempCanvas.height = height;
        tempCtx!.drawImage(img, 0, 0);
        
        // Find the best horizontal split point by analyzing horizontal white space bands
        let bestSplitPoint = height / 2; // Default to center
        let maxWhiteSpaceBand = 0;
        
        // Sample the middle region (30% to 70% of height) to find horizontal gaps
        const startY = Math.floor(height * 0.3);
        const endY = Math.floor(height * 0.7);
        const sampleStep = 3; // Check every 3 pixels for performance
        
        for (let y = startY; y < endY; y += sampleStep) {
          let whiteSpaceCount = 0;
          let totalPixels = 0;
          
          // Check horizontal line across the full width for white/light pixels
          for (let x = 0; x < width; x += 4) { // Sample every 4 pixels horizontally
            const imageData = tempCtx!.getImageData(x, y, 1, 1);
            const r = imageData.data[0];
            const g = imageData.data[1];
            const b = imageData.data[2];
            
            totalPixels++;
            // Consider it white space if RGB values are high (light colored)
            const brightness = (r + g + b) / 3;
            if (brightness > 220) { // Higher threshold for cleaner white space detection
              whiteSpaceCount++;
            }
          }
          
          // Calculate the percentage of white space in this horizontal line
          const whiteSpacePercentage = (whiteSpaceCount / totalPixels) * 100;
          
          // Look for lines that are predominantly white (indicating a gap)
          if (whiteSpacePercentage > 60 && whiteSpaceCount > maxWhiteSpaceBand) {
            maxWhiteSpaceBand = whiteSpaceCount;
            bestSplitPoint = y;
          }
        }
        
        // If no clear horizontal gap found, look for the largest continuous white band
        if (maxWhiteSpaceBand < width * 0.3) {
          let currentBandStart = -1;
          let currentBandSize = 0;
          let bestBandY = height / 2;
          let bestBandSize = 0;
          
          for (let y = startY; y < endY; y += 2) {
            let whiteCount = 0;
            for (let x = 0; x < width; x += 8) {
              const imageData = tempCtx!.getImageData(x, y, 1, 1);
              const brightness = (imageData.data[0] + imageData.data[1] + imageData.data[2]) / 3;
              if (brightness > 200) whiteCount++;
            }
            
            const isWhiteLine = (whiteCount / (width / 8)) > 0.7;
            
            if (isWhiteLine) {
              if (currentBandStart === -1) currentBandStart = y;
              currentBandSize = y - currentBandStart;
            } else {
              if (currentBandSize > bestBandSize) {
                bestBandSize = currentBandSize;
                bestBandY = currentBandStart + currentBandSize / 2;
              }
              currentBandStart = -1;
              currentBandSize = 0;
            }
          }
          
          if (bestBandSize > 5) { // At least 5 pixels of white band
            bestSplitPoint = bestBandY;
          }
        }
        
        // Ensure the split point creates reasonably sized sections (25-75% range)
        const minSplit = height * 0.25;
        const maxSplit = height * 0.75;
        bestSplitPoint = Math.max(minSplit, Math.min(maxSplit, bestSplitPoint));
        
        console.log(`Splitting image horizontally at y=${bestSplitPoint} (${((bestSplitPoint/height)*100).toFixed(1)}% from top)`);
        
        // Create top section
        canvas.width = width;
        canvas.height = bestSplitPoint;
        ctx!.drawImage(img, 0, 0, width, bestSplitPoint, 0, 0, width, bestSplitPoint);
        
        canvas.toBlob((topBlob) => {
          if (!topBlob) {
            reject(new Error('Failed to create top image'));
            return;
          }
          
          const topFile = new File([topBlob], `${file.name.split('.')[0]}_page1.${file.name.split('.').pop()}`, {
            type: file.type
          });
          
          // Create bottom section
          const bottomHeight = height - bestSplitPoint;
          canvas.width = width;
          canvas.height = bottomHeight;
          ctx!.clearRect(0, 0, canvas.width, canvas.height);
          ctx!.drawImage(img, 0, bestSplitPoint, width, bottomHeight, 0, 0, width, bottomHeight);
          
          canvas.toBlob((bottomBlob) => {
            if (!bottomBlob) {
              reject(new Error('Failed to create bottom image'));
              return;
            }
            
            const bottomFile = new File([bottomBlob], `${file.name.split('.')[0]}_page2.${file.name.split('.').pop()}`, {
              type: file.type
            });
            
            resolve({ leftImage: topFile, rightImage: bottomFile });
          }, file.type);
        }, file.type);
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  };

  const isDocumentImage = (file: File): boolean => {
    // Check if it's an image
    if (!file.type.startsWith('image/')) return false;
    
    // Get image dimensions to check if it's tall enough to benefit from horizontal splitting
    return new Promise<boolean>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const aspectRatio = img.width / img.height;
        // Split if image is taller than it is wide (aspect ratio < 0.8) and has reasonable height
        // OR if it's a reasonably tall image (height > 1000px) regardless of aspect ratio
        const shouldSplit = (aspectRatio < 0.8 && img.height > 600) || img.height > 1000;
        
        // Also check file name for document-like indicators
        const documentKeywords = [
          'syllabus', 'document', 'page', 'course', 'curriculum', 
          'ai', 'ml', 'cs', 'unit', 'artificial', 'intelligence',
          'program', 'degree', 'college', 'university', 'parishad'
        ];
        const fileName = file.name.toLowerCase();
        const hasDocumentKeywords = documentKeywords.some(keyword => fileName.includes(keyword));
        
        resolve(shouldSplit || hasDocumentKeywords);
      };
      img.onerror = () => resolve(false);
      img.src = URL.createObjectURL(file);
    }) as any; // Type assertion to maintain compatibility
    
    // Fallback synchronous check for filename
    const documentKeywords = [
      'syllabus', 'document', 'page', 'course', 'curriculum', 
      'ai', 'ml', 'cs', 'unit', 'artificial', 'intelligence',
      'program', 'degree', 'college', 'university', 'parishad'
    ];
    const fileName = file.name.toLowerCase();
    return documentKeywords.some(keyword => fileName.includes(keyword));
  };

  const validateFile = (file: File) => {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'image/webp',
      'application/pdf', 'text/plain', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ];

    if (file.size > maxSize) {
      return `File size exceeds 10MB limit`;
    }
    
    if (!allowedTypes.includes(file.type)) {
      return `File type not supported. Please upload images, PDFs, or documents.`;
    }
    
    return null;
  };

  const handleFileUpload = async () => {
    if (selectedFiles.length === 0) return;
    
    console.log("Starting upload for files:", selectedFiles);
    setUploading(true);
    setUploadProgress(0);
    
    try {
      const allFilesToUpload: File[] = [];
      
      // Process each file - split if it's a document image
      for (const file of selectedFiles) {
        if (isDocumentImage(file)) {
          try {
            const { leftImage, rightImage } = await splitImageIntoTwo(file);
            allFilesToUpload.push(leftImage, rightImage);
            console.log(`Split ${file.name} into two parts`);
          } catch (error) {
            console.warn(`Failed to split ${file.name}, uploading as single file:`, error);
            allFilesToUpload.push(file);
          }
        } else {
          allFilesToUpload.push(file);
        }
      }
      
      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        setUploadProgress(i);
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      // Create file entries for uploaded files
      const newFiles = allFilesToUpload.map((file, index) => ({
        id: `file-${Date.now()}-${index}`,
        name: file.name,
        size: file.size,
        type: file.type,
        category: fileCategory,
        title: fileTitle || file.name,
        description: fileDescription,
        uploadedAt: new Date(),
        uploadedBy: user?.name || 'Faculty',
        url: URL.createObjectURL(file),
        isSplitImage: file.name.includes('_page1') || file.name.includes('_page2')
      }));
      
      // Add files to shared storage
      for (const file of newFiles) {
        await addSharedFile(file);
      }
      
      // Create syllabus upload notification for admin
      try {
        const syllabusData = {
          id: `syllabus-${Date.now()}`,
          title: fileTitle || selectedFiles[0]?.name || 'New File',
          subject: fileTitle || selectedFiles[0]?.name || 'New File',
          department: "Computer Science Engineering", // This should come from user profile
          semester: "Current Semester", // This should come from user profile  
          faculty: user?.name || 'Faculty',
          fileName: selectedFiles[0]?.name || 'file.pdf',
          fileUrl: newFiles[0]?.url || '',
          description: fileDescription || `Uploaded ${selectedFiles.length} file(s)`
        };

        // Call the server API to create syllabus and trigger notifications
        console.log("🚀 Uploading syllabus to API:", syllabusData);
        console.log("🔑 Token:", localStorage.getItem('token'));
        
        const response = await fetch(`${API_BASE}/api/syllabi/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          },
          body: JSON.stringify(syllabusData)
        });
        
        console.log("📡 API Response status:", response.status);

        if (response.ok) {
          const result = await response.json();
          console.log(`✅ Syllabus uploaded successfully`);
          console.log(`📱 ${result.notificationsCreated} student notifications created`);
          
          // Show success message to faculty
          alert(`Syllabus uploaded successfully! ${result.notificationsCreated} students have been notified.`);
          
          // Refresh notifications to show confirmation
          await refetchNotifications();
        } else {
          console.error('Failed to upload syllabus:', await response.text());
          alert('Failed to upload syllabus. Please try again.');
        }
      } catch (error) {
        console.error("Failed to create syllabus record:", error);
        alert('Failed to upload syllabus. Please check your connection and try again.');
      }
      
      // Refresh the files list
      await refetchFiles();
      
      // Reset form
      setSelectedFiles([]);
      setFileTitle("");
      setFileDescription("");
      setFileCategory("syllabus");
      setShowUploadDialog(false);
      
      console.log("Files uploaded successfully:", newFiles);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    try {
      await deleteSharedFile(fileId);
      await refetchFiles();
    } catch (error) {
      console.error("Error deleting file:", error);
    }
  };

  const handleDownloadFile = (file: any) => {
    // In a real app, this would download from server
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    link.click();
  };

  // Show loading states
  if (syllabusLoading || notificationsLoading || holidaysLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading NotifiEd...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-heading font-bold">NotifiEd</h1>
                <p className="text-muted-foreground">
                  Faculty Portal
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Backend Status */}
              <div className="flex items-center gap-2">
                <div 
                  className={`w-2 h-2 rounded-full ${
                    statusLoading 
                      ? 'bg-yellow-500' 
                      : backendStatus?.status === "connected"
                        ? 'bg-green-500' 
                        : 'bg-red-500'
                  }`}
                />
                <span className="text-sm text-muted-foreground">
                  {statusLoading ? 'Checking...' : backendStatus?.status || 'disconnected'}
                </span>
              </div>
              
              <NotificationBell 
                notifications={notifications}
                onMarkAsRead={handleMarkAsRead}
              />
              <Button variant="outline" onClick={onLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Syllabi"
            value={syllabi.length}
            icon={BookOpen}
          />
          <StatsCard
            title="Students"
            value={statsLoading ? "..." : (stats.students || 125)}
            icon={Users}
          />
          <StatsCard
            title="Tomorrow's Holidays"
            value={holidaysLoading ? "..." : tomorrowHolidaysCount}
            icon={CalendarIcon}
          />
          <StatsCard
            title="Notifications"
            value={notifications.length}
            icon={Bell}
          />
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Search syllabi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-4 py-2 border border-input rounded-lg bg-background focus:ring-2 focus:ring-ring focus:border-transparent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Syllabi Management */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-heading font-bold">Syllabus Management</h2>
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
                    userRole="faculty"
                    onView={handleViewSyllabus}
                    onDownload={handleDownloadSyllabus}
                  />
                ))}
              </div>
            </div>

            {/* Files Management */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-heading font-bold">Files Management</h2>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => refetchFiles()}
                    disabled={filesLoading}
                  >
                    {filesLoading ? (
                      <><span className="animate-spin">⟳</span> Loading...</>
                    ) : (
                      <><span>⟳</span> Refresh</>
                    )}
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button>
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Files
                      </Button>
                    </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
                    <DialogHeader>
                      <DialogTitle>Upload Files</DialogTitle>
                    </DialogHeader>
                    <div className="flex-1 overflow-y-auto space-y-6 pr-2">
                      {/* File Category Selection */}
                      <div className="space-y-2">
                        <Label htmlFor="category">File Category</Label>
                        <Select value={fileCategory} onValueChange={setFileCategory}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="syllabus">Syllabus</SelectItem>
                            <SelectItem value="lecture_notes">Lecture Notes</SelectItem>
                            <SelectItem value="assignments">Assignments</SelectItem>
                            <SelectItem value="resources">Resources</SelectItem>
                            <SelectItem value="images">Images</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* File Title */}
                      <div className="space-y-2">
                        <Label htmlFor="title">Title (Optional)</Label>
                        <Input
                          id="title"
                          placeholder="Enter file title..."
                          value={fileTitle}
                          onChange={(e) => setFileTitle(e.target.value)}
                        />
                      </div>

                      {/* File Description */}
                      <div className="space-y-2">
                        <Label htmlFor="description">Description (Optional)</Label>
                        <Textarea
                          id="description"
                          placeholder="Enter file description..."
                          value={fileDescription}
                          onChange={(e) => setFileDescription(e.target.value)}
                          rows={3}
                        />
                      </div>

                      {/* File Upload Area */}
                      <div className="space-y-4">
                        <Label>Select Files</Label>
                        <div
                          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                            dragActive 
                              ? 'border-primary bg-primary/5' 
                              : 'border-muted-foreground/25 hover:border-muted-foreground/50'
                          }`}
                          onDragEnter={handleDrag}
                          onDragLeave={handleDrag}
                          onDragOver={handleDrag}
                          onDrop={handleDrop}
                        >
                          <div className="flex flex-col items-center gap-4">
                            <div className="p-4 rounded-full bg-muted">
                              <Upload className="h-8 w-8 text-muted-foreground" />
                            </div>
                            <div>
                              <p className="text-lg font-medium">Drop files here or click to browse</p>
                              <p className="text-sm text-muted-foreground mt-1">
                                Support for images, PDFs, documents up to 10MB
                              </p>
                            </div>
                            <Button type="button" variant="outline" asChild>
                              <label htmlFor="file-upload" className="cursor-pointer">
                                <FileIcon className="h-4 w-4 mr-2" />
                                Browse Files
                              </label>
                            </Button>
                            <input
                              id="file-upload"
                              type="file"
                              multiple
                              className="hidden"
                              accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.txt"
                              onChange={handleFileSelect}
                            />
                          </div>
                        </div>

                        {/* Selected Files Preview */}
                        {selectedFiles.length > 0 && (
                          <div className="space-y-2 bg-blue-50 dark:bg-blue-950 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
                            <Label className="text-blue-700 dark:text-blue-300 font-semibold">✓ Selected Files ({selectedFiles.length}) - Ready to Upload!</Label>
                            <div className="max-h-32 overflow-y-auto space-y-2">
                              {selectedFiles.map((file, index) => {
                                const validationError = validateFile(file);
                                return (
                                  <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                                    {getFileIcon(file)}
                                    <div className="flex-1 min-w-0">
                                      <p className="font-medium truncate">{file.name}</p>
                                      <p className="text-sm text-muted-foreground">
                                        {formatFileSize(file.size)}
                                      </p>
                                      {validationError && (
                                        <p className="text-sm text-destructive flex items-center gap-1">
                                          <AlertCircle className="h-3 w-3" />
                                          {validationError}
                                        </p>
                                      )}
                                    </div>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => removeFile(index)}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                      </div>
                      
                      {/* Fixed Footer with Upload Progress and Button */}
                      <div className="border-t pt-4 mt-4 bg-background sticky bottom-0">
                        {/* Upload Progress */}
                        {uploading && (
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center justify-between">
                              <Label>Uploading files...</Label>
                              <span className="text-sm text-muted-foreground">{uploadProgress}%</span>
                            </div>
                            <Progress value={uploadProgress} className="w-full" />
                          </div>
                        )}

                        {/* Upload Button */}
                        <div className="flex gap-2">
                          <Button 
                            onClick={handleFileUpload}
                            disabled={selectedFiles.length === 0 || uploading || selectedFiles.some(file => validateFile(file) !== null)}
                            className="flex-1"
                            size="lg"
                          >
                            {uploading ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2" />
                                Uploading...
                              </>
                            ) : (
                              <>
                                <Upload className="h-4 w-4 mr-2" />
                                Upload {selectedFiles.length} File{selectedFiles.length !== 1 ? 's' : ''}
                              </>
                            )}
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => {
                              setSelectedFiles([]);
                              setFileTitle("");
                              setFileDescription("");
                            }}
                            disabled={uploading}
                          >
                            Clear All
                          </Button>
                        </div>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
                </div>
              </div>

              {/* Uploaded Files List */}
              <div className="space-y-3">
                {groupedFiles.length > 0 ? (
                  groupedFiles.map((group, index) => (
                    <Card key={`group-${index}`} className="hover-elevate">
                      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-3">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          {group.files[0].type.startsWith('image/') ? (
                            <div className="relative">
                              <FileIcon className="h-10 w-10 text-blue-500" />
                              {/* Image Preview */}
                              {group.files[0].url && (
                                <img 
                                  src={group.files[0].url} 
                                  alt={group.files[0].name}
                                  className="absolute inset-0 h-10 w-10 object-cover rounded border"
                                />
                              )}
                              {group.type === 'split' && (
                                <Badge className="absolute -top-1 -right-1 text-xs" variant="secondary">
                                  Split
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <FileIcon className="h-10 w-10 text-gray-500" />
                          )}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-heading font-semibold text-base mb-1 truncate">
                              {group.baseTitle}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {group.files[0].category} • {group.type === 'split' ? 'Split Document' : formatFileSize(group.files[0].size)} • Uploaded {group.files[0].uploadedAt.toLocaleDateString()}
                            </p>
                            {group.files[0].description && (
                              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                {group.files[0].description}
                              </p>
                            )}
                          </div>
                        </div>
                        <Badge variant="outline" className="shrink-0">
                          {group.files[0].category}
                        </Badge>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {group.type === 'split' ? (
                          <>
                            {/* Split Image Preview */}
                            <div className="space-y-2 mb-3">
                              <p className="text-xs text-muted-foreground">Split into 2 parts:</p>
                              <div className="grid grid-cols-2 gap-2">
                                {group.files.map((file, fileIndex) => (
                                  <div key={file.id} className="text-center">
                                    <p className="text-xs text-muted-foreground mb-1">
                                      Page {fileIndex + 1} • {formatFileSize(file.size)}
                                    </p>
                                    <img 
                                      src={file.url} 
                                      alt={`${group.baseTitle} - Page ${fileIndex + 1}`}
                                      className="w-full h-16 object-contain rounded border bg-gray-50 cursor-pointer hover:shadow-md transition-shadow"
                                      onClick={() => {
                                        // Could add individual page preview here if needed
                                      }}
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                            
                            <div className="flex gap-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="outline">
                                    <Eye className="h-4 w-4 mr-1" />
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
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  // Download both parts
                                  group.files.forEach(file => handleDownloadFile(file));
                                }}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Download Both
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  // Delete both parts
                                  group.files.forEach(file => handleDeleteFile(file.id));
                                }}
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Delete
                              </Button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex gap-2">
                              {group.files[0].type.startsWith('image/') && (
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button size="sm" variant="outline">
                                      <Eye className="h-4 w-4 mr-1" />
                                      Preview
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-4xl">
                                    <DialogHeader>
                                      <DialogTitle>{group.files[0].title}</DialogTitle>
                                    </DialogHeader>
                                    <div className="flex justify-center">
                                      <img 
                                        src={group.files[0].url} 
                                        alt={group.files[0].title}
                                        className="max-w-full max-h-96 object-contain rounded"
                                      />
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              )}
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleDownloadFile(group.files[0])}
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Download
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleDeleteFile(group.files[0].id)}
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Delete
                              </Button>
                            </div>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card>
                    <CardContent className="text-center py-8">
                      <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No files uploaded yet.</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Upload documents, images, or other course materials.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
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
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="ml-auto"
                    onClick={() => setShowAddHolidayDialog(true)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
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
                        const colors = HOLIDAY_COLORS[holiday.type as keyof typeof HOLIDAY_COLORS] || HOLIDAY_COLORS.custom;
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
                          title={holiday ? `${holiday.name} (${holiday.type})` : formatDate(date, 'MMMM d, yyyy')}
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
                        const colors = HOLIDAY_COLORS[holiday.type as keyof typeof HOLIDAY_COLORS];
                        return (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors?.badge}`}>
                                {holiday.type}
                              </span>
                              <span className="text-sm font-medium">{holiday.name}</span>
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
                    const colors = HOLIDAY_COLORS[holiday.type as keyof typeof HOLIDAY_COLORS] || HOLIDAY_COLORS.custom;
                    return (
                      <div key={index} className="flex items-center gap-3 p-3 rounded-lg border bg-card/50">
                        <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center text-white font-bold text-sm`}>
                          {holiday.date.getDate()}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm">{holiday.name}</h4>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(holiday.date, 'EEEE, MMMM d')}
                          </p>
                          <p className="text-xs text-muted-foreground">{holiday.description}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors.badge}`}>
                          {holiday.type}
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

        {/* Add Holiday Dialog */}
        <Dialog open={showAddHolidayDialog} onOpenChange={setShowAddHolidayDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Holiday</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Holiday Name</label>
                <input
                  type="text"
                  placeholder="e.g., Independence Day"
                  className="w-full p-2 border border-input rounded-md bg-background"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="date"
                  className="w-full p-2 border border-input rounded-md bg-background"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  placeholder="Holiday description..."
                  className="w-full p-2 border border-input rounded-md bg-background"
                  rows={3}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={() => handleAddHoliday({})}>Add Holiday</Button>
                <Button variant="outline" onClick={() => setShowAddHolidayDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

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
                              <span className="text-primary font-medium">{index + 1}.</span>
                              <span>{ref}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Evaluation */}
                  {selectedSyllabus.evaluation && (
                    <Card>
                      <CardHeader className="pb-3">
                        <h3 className="font-semibold">Evaluation Scheme</h3>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {Object.entries(selectedSyllabus.evaluation).map(([type, weight]: [string, any]) => (
                            <div key={type} className="text-center p-3 border rounded-lg">
                              <div className="font-bold text-2xl text-primary">{weight}%</div>
                              <div className="text-sm text-muted-foreground capitalize">{type}</div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
