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
        t.id,
        t.teacher_id,
        t.subject,
        t.grade,
        t.section,
        u.id as user_id,
        u.full_name,
        u.username,
        u.email
      FROM teachers t
      JOIN users u ON t.user_id = u.id
      WHERE u.role = 'teacher'
    `;
    const params: any[] = [];

    if (grade) {
      query += ' AND t.grade = ?';
      params.push(grade);
    }

    if (section) {
      query += ' AND t.section = ?';
      params.push(section);
    }

    query += ' ORDER BY t.grade, t.section, u.full_name';

    const teachers = await db.all(query, params);

    return NextResponse.json({ teachers });
  } catch (error) {
    console.error('Get teachers error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 