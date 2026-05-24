import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, role, department, division } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'All required fields must be filled.' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
    }

    const existing = await query<unknown[]>(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email.toLowerCase().trim()]
    );
    if ((existing as unknown[]).length > 0) {
      return NextResponse.json({ error: 'This email is already registered.' }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 12);
    // New users are inactive until IQAO activates them
    await query(
      'INSERT INTO users (name, email, password, role, department, division, is_active) VALUES (?, ?, ?, ?, ?, ?, FALSE)',
      [name, email.toLowerCase().trim(), hashed, role, department || null, division || null]
    );

    return NextResponse.json({ success: true, message: 'Account request submitted. Awaiting IQAO approval.' });
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json({ error: 'Server error. Please try again.' }, { status: 500 });
  }
}