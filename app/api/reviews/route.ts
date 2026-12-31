import { NextRequest, NextResponse } from 'next/server';
import { adminUnauthorized, getAdminSession } from '@/lib/admin-auth';
import { db } from '@/lib/database/config';
import { reviews } from '@/lib/database/schema';
import { desc, eq, and, gte, SQL } from 'drizzle-orm';
import { checkPublicFormSpam } from '@/lib/spam-protection';
import { verifyTurnstile } from '@/lib/turnstile';

// GET - Fetch all reviews
export async function GET(request: NextRequest) {
  if (!(await getAdminSession())) return adminUnauthorized();
  try {
    const { searchParams } = new URL(request.url);
    const approved = searchParams.get('approved');
    const featured = searchParams.get('featured');
    const serviceType = searchParams.get('serviceType');
    const minRating = searchParams.get('minRating');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build base query
    const baseQuery = db.select().from(reviews);

    // Build where conditions
    const whereConditions: SQL[] = [];
    if (approved === 'true') {
      whereConditions.push(eq(reviews.approved, true));
    } else if (approved === 'false') {
      whereConditions.push(eq(reviews.approved, false));
    }
    if (featured === 'true') {
      whereConditions.push(eq(reviews.featured, true));
    }
    if (serviceType && serviceType !== 'all') {
      whereConditions.push(eq(reviews.serviceType, serviceType));
    }
    if (minRating) {
      whereConditions.push(gte(reviews.rating, parseInt(minRating)));
    }

    // Execute query with or without conditions
    let reviewList;
    if (whereConditions.length === 0) {
      reviewList = await baseQuery
        .orderBy(desc(reviews.createdAt))
        .limit(limit)
        .offset(offset);
    } else if (whereConditions.length === 1) {
      reviewList = await baseQuery
        .where(whereConditions[0])
        .orderBy(desc(reviews.createdAt))
        .limit(limit)
        .offset(offset);
    } else {
      reviewList = await baseQuery
        .where(and(...whereConditions))
        .orderBy(desc(reviews.createdAt))
        .limit(limit)
        .offset(offset);
    }

    return NextResponse.json({
      success: true,
      data: reviewList,
      total: reviewList.length
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

// POST - Create new review (public form lulus anti-spam; admin melewati pemeriksaan)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const isAdmin = Boolean(await getAdminSession());

    if (!isAdmin) {
      const spamCheck = checkPublicFormSpam(request, body, 'review', 3);
      if (spamCheck.outcome === 'silent-drop') {
        // Pura-pura sukses agar bot tidak tahu kirimannya dibuang.
        return NextResponse.json({ success: true, data: null }, { status: 201 });
      }
      if (spamCheck.outcome === 'blocked') return spamCheck.response;

      const turnstileError = await verifyTurnstile(request, body);
      if (turnstileError) return turnstileError;
    }

    const clientName = clean(body.clientName, 255);
    const email = clean(body.email, 255) || undefined;
    const title = clean(body.title, 200) || undefined;
    const content = clean(body.content, 5000);
    const serviceType = clean(body.serviceType, 100) || undefined;
    const location = clean(body.location, 255) || undefined;
    const rating = Number(body.rating);

    if (!clientName || !content || !Number.isInteger(rating)) {
      return NextResponse.json(
        { success: false, error: 'Nama, ulasan, dan penilaian wajib diisi.' },
        { status: 400 }
      );
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, error: 'Penilaian harus antara 1 dan 5.' },
        { status: 400 }
      );
    }

    const newReview = await db.insert(reviews).values({
      clientName,
      email,
      rating,
      title,
      content,
      serviceType,
      location,
      // Konten yang ditampilkan di situs harus lolos moderasi admin dulu.
      approved: false,
      featured: false
    }).returning();

    return NextResponse.json({
      success: true,
      data: newReview[0]
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating review:', error);
    return NextResponse.json(
      { success: false, error: 'Gagal mengirim ulasan. Silakan coba lagi.' },
      { status: 500 }
    );
  }
}
