import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/database';
import { verifyToken, getTokenFromHeader } from '@/lib/auth';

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
    const grade = searchParams.get('grade');
    const section = searchParams.get('section');

    let query = `
      SELECT 
        s.id,
        s.student_id,
        s.grade,
        s.section,
        u.id as user_id,
        u.full_name,
        u.username,
        u.email
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE u.role = 'student'
    `;
    const params: any[] = [];

    if (grade) {
      query += ' AND s.grade = ?';
      params.push(grade);
    }

    if (section) {
      query += ' AND s.section = ?';
      params.push(section);
    }

    query += ' ORDER BY s.grade, s.section, u.full_name';

    const students = await db.all(query, params);

    return NextResponse.json({ students });
  } catch (error) {
    console.error('Get students error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 