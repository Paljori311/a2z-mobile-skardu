import { env } from 'node:process';
import { timingSafeEqual } from 'node:crypto';
import { adminDb } from './_lib/firebase-admin.js';

export async function GET(request: Request): Promise<Response> {
  const secret = env.HEALTH_CHECK_SECRET;
  const supplied = request.headers.get('x-health-check-secret') || '';

  if (!secret) {
    return Response.json({ error: 'Health check not configured' }, { status: 503 });
  }

  const expectedBuffer = Buffer.from(secret);
  const suppliedBuffer = Buffer.from(supplied);

  if (
    expectedBuffer.length !== suppliedBuffer.length ||
    !timingSafeEqual(expectedBuffer, suppliedBuffer)
  ) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await adminDb.collection('products').limit(1).get();
    return Response.json({ success: true, firestore: 'connected' });
  } catch (error) {
    console.error('Production health check failed:', error);
    return Response.json({ success: false, firestore: 'connection_failed' }, { status: 500 });
  }
}
