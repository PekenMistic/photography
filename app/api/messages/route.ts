import { NextRequest, NextResponse } from 'next/server';
import { adminUnauthorized, getAdminSession } from '@/lib/admin-auth';
import { db } from '@/lib/database/config';
import { messages } from '@/lib/database/schema';
import { desc, eq, and, ilike, SQL } from 'drizzle-orm';
import { isValidEmail } from '@/lib/form-validation';

const badRequest = (error: string) =>
  NextResponse.json({ success: false, error }, { status: 400 });

const asString = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

const MESSAGE_PRIORITIES = ['low', 'normal', 'high', 'urgent'];

// GET - Fetch all messages
export async function GET(request: NextRequest) {
  if (!(await getAdminSession())) return adminUnauthorized();
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build base query
    const baseQuery = db.select().from(messages);

    // Build where conditions
    const whereConditions: SQL[] = [];
    if (status && status !== 'all') {
      whereConditions.push(eq(messages.status, status));
    }
    if (priority && priority !== 'all') {
      whereConditions.push(eq(messages.priority, priority));
    }
    if (search) {
      whereConditions.push(ilike(messages.subject, `%${search}%`));
    }

    // Execute query with or without conditions
    let messageList;
    if (whereConditions.length === 0) {
      messageList = await baseQuery
        .orderBy(desc(messages.createdAt))
        .limit(limit)
        .offset(offset);
    } else if (whereConditions.length === 1) {
      messageList = await baseQuery
        .where(whereConditions[0])
        .orderBy(desc(messages.createdAt))
        .limit(limit)
        .offset(offset);
    } else {
      messageList = await baseQuery
        .where(and(...whereConditions))
        .orderBy(desc(messages.createdAt))
        .limit(limit)
        .offset(offset);
    }

    return NextResponse.json({
      success: true,
      data: messageList,
      total: messageList.length
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}

// POST - Create new message
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return badRequest('Format permintaan tidak valid.');
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return badRequest('Format permintaan tidak valid.');
  }

  const name = asString(body.name);
  const email = asString(body.email);
  const phone = asString(body.phone);
  const subject = asString(body.subject);
  const message = asString(body.message);
  const rawPriority = asString(body.priority);

  if (!name) return badRequest('Nama lengkap wajib diisi.');
  if (name.length > 255) return badRequest('Nama lengkap maksimal 255 karakter.');
  if (!email) return badRequest('Email wajib diisi.');
  if (!isValidEmail(email)) return badRequest('Format email tidak valid.');
  if (phone.length > 50) return badRequest('Nomor telepon maksimal 50 karakter.');
  if (subject.length > 255) return badRequest('Jenis layanan maksimal 255 karakter.');
  if (!message) return badRequest('Pesan wajib diisi.');
  if (message.length > 10000) return badRequest('Pesan maksimal 10000 karakter.');

  try {
    const newMessage = await db.insert(messages).values({
      name,
      email,
      phone: phone || null,
      subject: subject || null,
      message,
      priority: MESSAGE_PRIORITIES.includes(rawPriority) ? rawPriority : 'normal',
      status: 'unread'
    }).returning();

    return NextResponse.json({
      success: true,
      data: newMessage[0]
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create message' },
      { status: 500 }
    );
  }
}
