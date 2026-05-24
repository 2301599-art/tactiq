import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, logAudit, createNotification } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const department = searchParams.get('department');

  let sql = `
    SELECT d.*, u.name as creator_name
    FROM documents d
    JOIN users u ON d.created_by = u.id
    WHERE 1=1
  `;
  const params: unknown[] = [];

  // Role-based filtering
  if (user.role === 'process_owner') {
    sql += ' AND d.created_by = ?';
    params.push(user.id);
  } else if (user.role === 'division_chief') {
    sql += ' AND d.division = ?';
    params.push(user.division);
  }

  if (status) { sql += ' AND d.status = ?'; params.push(status); }
  if (department) { sql += ' AND d.department = ?'; params.push(department); }

  sql += ' ORDER BY d.updated_at DESC';

  const documents = await query(sql, params);
  return NextResponse.json({ documents });
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { title, department, division, academic_year, objectives } = await req.json();
    if (!title || !department || !academic_year) {
      return NextResponse.json({ error: 'Title, department, and academic year are required.' }, { status: 400 });
    }

    const result = await query<{ insertId: number }>(
      `INSERT INTO documents (title, department, division, academic_year, status, created_by)
       VALUES (?, ?, ?, ?, 'draft', ?)`,
      [title, department, division || user.division, academic_year, user.id]
    );
    const docId = (result as { insertId: number }).insertId;

    // Insert objectives if provided
    if (objectives && Array.isArray(objectives)) {
      for (let i = 0; i < objectives.length; i++) {
        const obj = objectives[i];
        await query(
          `INSERT INTO objectives (document_id, quality_objective, success_indicator, activities, timeline, budget, responsible_person, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [docId, obj.quality_objective, obj.success_indicator, obj.activities, obj.timeline, obj.budget || null, obj.responsible_person, i]
        );
      }
    }

    await logAudit(docId, user.id, 'created', `Document "${title}" created as draft`);
    return NextResponse.json({ success: true, id: docId });
  } catch (err) {
    console.error('Create document error:', err);
    return NextResponse.json({ error: 'Server error.' }, { status: 500 });
  }
}