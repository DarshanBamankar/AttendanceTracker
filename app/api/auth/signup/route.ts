import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';
import { hashPassword, generateToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { username, password, email, fullName, role, grade, section, studentId, teacherId, subject } = await request.json();

    // Validate required fields
    if (!username || !password || !email || !fullName || !role) {
      return NextResponse.json(
        { error: 'Username, password, email, full name, and role are required' },
        { status: 400 }
      );
    }

    // Validate role
    if (!['student', 'teacher'].includes(role)) {
      return NextResponse.json(
        { error: 'Role must be either student or teacher' },
        { status: 400 }
      );
    }

    // Validate grade and section for students
    if (role === 'student') {
      if (!grade || !section || !studentId) {
        return NextResponse.json(
          { error: 'Grade, section, and student ID are required for students' },
          { status: 400 }
        );
      }
      if (!['A', 'B', 'C', 'D', 'E'].includes(grade)) {
        return NextResponse.json(
          { error: 'Grade must be A, B, C, D, or E' },
          { status: 400 }
        );
      }
    }

    // Validate grade and section for teachers
    if (role === 'teacher') {
      if (!grade || !section || !teacherId) {
        return NextResponse.json(
          { error: 'Grade, section, and teacher ID are required for teachers' },
          { status: 400 }
        );
      }
      if (!['A', 'B', 'C', 'D', 'E'].includes(grade)) {
        return NextResponse.json(
          { error: 'Grade must be A, B, C, D, or E' },
          { status: 400 }
        );
      }
    }

    const db = await getDatabase();

    // Check if username already exists
    const existingUser = await db.get(
      'SELECT id FROM users WHERE username = ?',
      [username]
    );

    if (existingUser) {
      return NextResponse.json(
        { error: 'Username already exists' },
        { status: 409 }
      );
    }

    // Check if email already exists
    const existingEmail = await db.get(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingEmail) {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 409 }
      );
    }

    // Check if student/teacher ID already exists
    if (role === 'student') {
      const existingStudentId = await db.get(
        'SELECT id FROM students WHERE student_id = ?',
        [studentId]
      );

      if (existingStudentId) {
        return NextResponse.json(
          { error: 'Student ID already exists' },
          { status: 409 }
        );
      }
    } else {
      const existingTeacherId = await db.get(
        'SELECT id FROM teachers WHERE teacher_id = ?',
        [teacherId]
      );

      if (existingTeacherId) {
        return NextResponse.json(
          { error: 'Teacher ID already exists' },
          { status: 409 }
        );
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Insert user
    const result = await db.run(`
      INSERT INTO users (username, password, email, full_name, role)
      VALUES (?, ?, ?, ?, ?)
    `, [username, hashedPassword, email, fullName, role]);

    const userId = result.lastID;

    // Insert role-specific record
    if (role === 'student') {
      await db.run(`
        INSERT INTO students (user_id, student_id, grade, section)
        VALUES (?, ?, ?, ?)
      `, [userId, studentId, grade, section]);
    } else {
      await db.run(`
        INSERT INTO teachers (user_id, teacher_id, subject, grade, section)
        VALUES (?, ?, ?, ?, ?)
      `, [userId, teacherId, subject || 'General', grade, section]);
    }

    // Get the created user (without password)
    const newUser = await db.get(`
      SELECT id, username, email, full_name, role FROM users WHERE id = ?
    `, [userId]);

    // Generate token
    const token = generateToken(newUser);

    return NextResponse.json({
      message: 'User registered successfully',
      user: newUser,
      token
    }, { status: 201 });

  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 