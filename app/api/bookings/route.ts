import { NextRequest, NextResponse } from 'next/server';
import { adminUnauthorized, getAdminSession } from '@/lib/admin-auth';
import { db } from '@/lib/database/config';
import { bookings, services } from '@/lib/database/schema';
import { desc, eq, and, gte, lte, sql } from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import { isPastIsoDate, isValidEmail, isValidIsoDate, isValidTime, isValidUuid } from '@/lib/form-validation';
import {
  EMAIL_THROTTLE,
  checkPublicFormSpam,
  tooManySubmissions,
} from '@/lib/spam-protection';
import { verifyTurnstile } from '@/lib/turnstile';


// GET - Fetch all bookings
export async function GET(request: NextRequest) {
  if (!(await getAdminSession())) return adminUnauthorized();
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build base query
    const baseQuery = db.select({
      id: bookings.id,
      clientName: bookings.clientName,
      email: bookings.email,
      phone: bookings.phone,
      eventType: bookings.eventType,
      eventDate: bookings.eventDate,
      eventTime: bookings.eventTime,
      location: bookings.location,
      duration: bookings.duration,
      price: bookings.price,
      status: bookings.status,
      notes: bookings.notes,
      createdAt: bookings.createdAt,
      updatedAt: bookings.updatedAt,
      service: {
        id: services.id,
        name: services.name,
        category: services.category
      }
    })
    .from(bookings)
    .leftJoin(services, eq(bookings.serviceId, services.id));

    // Build where conditions
    const whereConditions: SQL[] = [];
    if (status && status !== 'all') {
      whereConditions.push(eq(bookings.status, status));
    }
    if (startDate) {
      whereConditions.push(gte(bookings.eventDate, startDate));
    }
    if (endDate) {
      whereConditions.push(lte(bookings.eventDate, endDate));
    }

    // Execute query with or without conditions
    let bookingList;
    if (whereConditions.length === 0) {
      bookingList = await baseQuery
        .orderBy(desc(bookings.createdAt))
        .limit(limit)
        .offset(offset);
    } else if (whereConditions.length === 1) {
      bookingList = await baseQuery
        .where(whereConditions[0])
        .orderBy(desc(bookings.createdAt))
        .limit(limit)
        .offset(offset);
    } else {
      bookingList = await baseQuery
        .where(and(...whereConditions))
        .orderBy(desc(bookings.createdAt))
        .limit(limit)
        .offset(offset);
    }

    return NextResponse.json({
      success: true,
      data: bookingList,
      total: bookingList.length
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}

const badRequest = (error: string) =>
  NextResponse.json({ success: false, error }, { status: 400 });

const asString = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

// POST - Create new booking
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

  // Authenticated admins create bookings from the dashboard and skip public anti-spam checks.
  if (!(await getAdminSession())) {
    const spam = checkPublicFormSpam(request, body, 'bookings');
    if (spam.outcome === 'silent-drop') {
      return NextResponse.json({ success: true, data: null }, { status: 201 });
    }
    if (spam.outcome === 'blocked') return spam.response;

    const turnstileError = await verifyTurnstile(request, body);
    if (turnstileError) return turnstileError;
  }

  const clientName = asString(body.clientName);
  const email = asString(body.email);
  const phone = asString(body.phone);
  const eventType = asString(body.eventType);
  const eventDate = asString(body.eventDate);
  const eventTime = asString(body.eventTime);
  const location = asString(body.location);
  const duration = asString(body.duration);
  const notes = asString(body.notes);
  const serviceId = asString(body.serviceId);

  if (!clientName) return badRequest('Nama lengkap wajib diisi.');
  if (clientName.length > 255) return badRequest('Nama lengkap maksimal 255 karakter.');
  if (!email) return badRequest('Email wajib diisi.');
  if (!isValidEmail(email)) return badRequest('Format email tidak valid.');
  if (phone.length > 50) return badRequest('Nomor WhatsApp maksimal 50 karakter.');
  if (!eventType) return badRequest('Jenis sesi wajib diisi.');
  if (eventType.length > 100) return badRequest('Jenis sesi maksimal 100 karakter.');
  if (!eventDate) return badRequest('Tanggal acara wajib diisi.');
  if (!isValidIsoDate(eventDate)) return badRequest('Tanggal acara tidak valid.');
  if (isPastIsoDate(eventDate)) return badRequest('Tanggal acara tidak boleh sudah lewat.');
  if (eventTime && !isValidTime(eventTime)) return badRequest('Waktu acara tidak valid.');
  if (location.length > 500) return badRequest('Lokasi acara maksimal 500 karakter.');
  if (duration.length > 100) return badRequest('Keterangan durasi maksimal 100 karakter.');
  if (notes.length > 5000) return badRequest('Catatan maksimal 5000 karakter.');

  if (serviceId) {
    if (!isValidUuid(serviceId)) return badRequest('Layanan tidak valid.');
  }

  let price: string | null = null;
  if (body.price !== undefined && body.price !== null && body.price !== '') {
    const amount = Number(body.price);
    if (!Number.isFinite(amount) || amount < 0 || amount > 99999999.99) {
      return badRequest('Harga tidak valid.');
    }
    price = amount.toFixed(2);
  }

  try {
    if (serviceId) {
      const [service] = await db
        .select({ id: services.id })
        .from(services)
        .where(eq(services.id, serviceId))
        .limit(1);
      if (!service) return badRequest('Layanan tidak ditemukan.');
    }

    if (!(await getAdminSession())) {
      const since = new Date(Date.now() - EMAIL_THROTTLE.windowMs);
      const [recent] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(bookings)
        .where(
          and(
            sql`lower(${bookings.email}) = ${email.toLowerCase()}`,
            gte(bookings.createdAt, since),
          ),
        );
      if ((recent?.count ?? 0) >= EMAIL_THROTTLE.maxPerWindow) {
        return tooManySubmissions(
          'Anda sudah mengirim beberapa permintaan booking. Silakan tunggu beberapa menit sebelum mengirim lagi.',
          Math.ceil(EMAIL_THROTTLE.windowMs / 1000),
        );
      }
    }

    const newBooking = await db.insert(bookings).values({
      clientName,
      email,
      phone: phone || null,
      eventType,
      eventDate,
      eventTime: eventTime || null,
      location: location || null,
      duration: duration || null,
      price,
      notes: notes || null,
      serviceId: serviceId || null,
      status: 'pending'
    }).returning();

    return NextResponse.json({
      success: true,
      data: newBooking[0]
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create booking' },
      { status: 500 }
    );
  }
}
