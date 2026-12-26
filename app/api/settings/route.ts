import { NextRequest, NextResponse } from 'next/server';
import { adminUnauthorized, getAdminSession } from '@/lib/admin-auth';
import { db } from '@/lib/database/config';
import { settings } from '@/lib/database/schema';

export async function GET() {
  if (!(await getAdminSession())) return adminUnauthorized();
  try {
    const settingsList = await db.select().from(settings);
    return NextResponse.json({ success: true, data: settingsList });
  } catch (err) {
    return NextResponse.json({ success: false, error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!(await getAdminSession())) return adminUnauthorized();
  try {
    const body = await request.json();
    const { key, value, description } = body;

    if (!key || value === undefined || value === null) {
      return NextResponse.json({ success: false, error: 'Key and value are required' }, { status: 400 });
    }

    const newSetting = await db.insert(settings).values({
      key,
      value: String(value),
      description: description || '',
    }).returning();

    return NextResponse.json({ success: true, data: newSetting[0] });
  } catch (err) {
    return NextResponse.json({ success: false, error: 'Failed to create setting' }, { status: 500 });
  }
}
