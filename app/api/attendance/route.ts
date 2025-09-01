import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';

// Get attendance records
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = getTokenFromHeader(authHeader || '');
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const db = await getDatabase();
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const studentId = searchParams.get('studentId');

    let query = `
      SELECT 
        a.*,
        s.student_id as student_code,
        s.grade,
        s.section,
        u.full_name as student_name,
        u.username as student_username
      FROM attendance a
      JOIN students s ON a.student_id = s.id
      JOIN users u ON s.user_id = u.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (date) {
      query += ' AND a.date = ?';
      params.push(date);
    }

    if (studentId && decoded.role === 'student') {
      // Students can only see their own attendance
      query += ' AND s.user_id = ?';
      params.push(decoded.id);
    }

    query += ' ORDER BY a.date DESC, u.full_name';

    const records = await db.all(query, params);

    return NextResponse.json({ records });
  } catch (error) {
    console.error('Get attendance error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Create/Update attendance record
export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = getTokenFromHeader(authHeader || '');
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded || decoded.role !== 'teacher') {
      return NextResponse.json(
        { error: 'Only teachers can mark attendance' },
        { status: 403 }
      );
    }

    const { studentId, date, status } = await request.json();

    if (!studentId || !date || !status) {
      return NextResponse.json(
        { error: 'Student ID, date, and status are required' },
        { status: 400 }
      );
    }

    if (!['present', 'absent', 'late'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be present, absent, or late' },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    // Check if student exists
    const student = await db.get(
      'SELECT id FROM students WHERE id = ?',
      [studentId]
    );

    if (!student) {
      return NextResponse.json(
        { error: 'Student not found' },
        { status: 404 }
      );
    }

    // Insert or update attendance
    await db.run(`
      INSERT OR REPLACE INTO attendance (student_id, date, status, marked_by)
      VALUES (?, ?, ?, ?)
    `, [studentId, date, status, decoded.id]);

    return NextResponse.json({ 
      message: 'Attendance marked successfully' 
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 