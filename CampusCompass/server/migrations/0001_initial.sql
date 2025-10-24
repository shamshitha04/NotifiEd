-- Initial migration for SQLite database
-- Create users table
CREATE TABLE users (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Create syllabi table
CREATE TABLE syllabi (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    title TEXT NOT NULL,
    description TEXT,
    file_url TEXT,
    faculty_id TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Create notifications table
CREATE TABLE notifications (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id TEXT,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    metadata TEXT,
    read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Create holidays table
CREATE TABLE holidays (
    id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    description TEXT,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Insert sample data
-- Sample admin user
INSERT INTO users (id, name, email, password, role) VALUES 
    ('admin-001', 'Admin User', 'admin@notified.edu', '$2a$10$example.hash.admin', 'admin');

-- Sample faculty user
INSERT INTO users (id, name, email, password, role) VALUES 
    ('faculty-001', 'Dr. John Smith', 'john.smith@notified.edu', '$2a$10$example.hash.faculty', 'faculty');

-- Sample student user
INSERT INTO users (id, name, email, password, role) VALUES 
    ('student-001', 'Jane Doe', 'jane.doe@student.notified.edu', '$2a$10$example.hash.student', 'student');

-- Sample syllabi
INSERT INTO syllabi (id, title, description, file_url, faculty_id) VALUES 
    ('syllabus-001', 'Computer Science Fundamentals', 'Introduction to programming and algorithms', '/uploads/cs-fundamentals.pdf', 'faculty-001'),
    ('syllabus-002', 'Data Structures and Algorithms', 'Advanced data structures and algorithmic thinking', '/uploads/dsa.pdf', 'faculty-001');

-- Sample notifications
INSERT INTO notifications (id, user_id, type, message, metadata) VALUES 
    ('notif-001', 'student-001', 'assignment', 'New assignment posted for CS Fundamentals', '{"assignment_id": "assign-001", "due_date": "2024-01-15"}'),
    ('notif-002', NULL, 'holiday', 'College will be closed for Republic Day', '{"date": "2024-01-26", "type": "national_holiday"}'),
    ('notif-003', 'faculty-001', 'meeting', 'Faculty meeting scheduled for tomorrow', '{"meeting_time": "10:00 AM", "location": "Conference Room A"}');

-- Sample holidays
INSERT INTO holidays (id, title, date, description, created_by) VALUES 
    ('holiday-001', 'Republic Day', '2024-01-26', 'National Holiday - India Republic Day', 'admin-001'),
    ('holiday-002', 'Holi', '2024-03-13', 'Festival of Colors', 'admin-001'),
    ('holiday-003', 'Independence Day', '2024-08-15', 'National Holiday - India Independence Day', 'admin-001');