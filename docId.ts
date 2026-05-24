import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser, logAudit } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const docs = await query(
    `SELECT d.*, u.name as creator_name, s.name as signer_name
     FROM documents d
     JOIN users u ON d.created_by = u.id
     LEFT JOIN users s ON d.signed_by = s.id
     WHERE d.id = ?`,
    [id]
  );

  if (!(docs as unknown[]).length) return NextResponse.json({ error: 'Document not found' }, { status: 404 });

  const objectives = await query('SELECT * FROM objectives WHERE document_id = ? ORDER BY sort_order', [id]);
  const comments = await query(
    `SELECT c.*, u.name as user_name, u.role as user_role
     FROM comments c JOIN users u ON c.user_id = u.id
     WHERE c.document_id = ? ORDER BY c.created_at ASC`,
    [id]
  );

  return NextResponse.json({ document: (docs as unknown[])[0], objectives, comments });
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { title, department, division, academic_year, objectives } = body;

  await query(
    'UPDATE documents SET title=?, department=?, division=?, academic_year=?, updated_at=NOW() WHERE id=?',
    [title, department, division, academic_year, id]
  );

  if (objectives && Array.isArray(objectives)) {
    await query('DELETE FROM objectives WHERE document_id = ?', [id]);
    for (let i = 0; i < objectives.length; i++) {
      const obj = objectives[i];
      await query(
        `INSERT INTO objectives (document_id, quality_objective, success_indicator, activities, timeline, budget, responsible_person, status, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, obj.quality_objective, obj.success_indicator, obj.activities, obj.timeline, obj.budget || null, obj.responsible_person, obj.status || 'on_going', i]
      );
    }
  }

  await logAudit(Number(id), user.id, 'edited', 'Document updated');
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthUser(req);
  if (!user || (user.role !== 'iqao')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { id } = await params;
  await query('DELETE FROM documents WHERE id = ?', [id]);
  return NextResponse.json({ success: true });
}