import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';

let db: Database | null = null;

export async function getDatabase(): Promise<Database> {
  if (!db) {
    const dbPath = path.join(process.cwd(), 'attendance.db');
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });
  }
  return db;
}

export async function closeDatabase() {
  if (db) {
    await db.close();
    db = null;
  }
}

export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: 'student' | 'teacher';
  created_at: string;
}

export interface Student {
  id: number;
  user_id: number;
  student_id: string;
  grade: 'A' | 'B' | 'C' | 'D' | 'E';
  section: string;
  user?: User;
}

export interface Teacher {
  id: number;
  user_id: number;
  teacher_id: string;
  subject?: string;
  grade: 'A' | 'B' | 'C' | 'D' | 'E';
  section: string;
  user?: User;
}

export interface Attendance {
  id: number;
  student_id: number;
  date: string;
  status: 'present' | 'absent' | 'late';
  marked_by: number;
  created_at: string;
  student?: Student;
  marked_by_user?: User;
}

export interface AttendanceWithDetails extends Attendance {
  student: Student & { user: User };
  marked_by_user: User;
} 