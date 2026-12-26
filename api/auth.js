import {
  safeEqual,
  createSessionCookie,
  clearSessionCookie,
  verifySessionRequest,
} from './_session.js';

export async function GET(request) {
  try {
    const authenticated = verifySessionRequest(request);
    return Response.json({ authenticated }, { status: 200 });
  } catch (err) {
    console.error('[api/auth GET] Error:', err);
    return Response.json({ authenticated: false }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
      console.error('[api/auth POST] ADMIN_PASSWORD is not configured.');
      return Response.json(
        { error: 'Admin authentication is not configured on the server.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const submitted = typeof body?.password === 'string' ? body.password : '';

    if (!safeEqual(submitted, adminPassword)) {
      return Response.json({ error: 'Invalid admin password.' }, { status: 401 });
    }

    return new Response(JSON.stringify({ ok: true, authenticated: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': createSessionCookie(),
      },
    });
  } catch (err) {
    console.error('[api/auth POST] Error:', err);
    return Response.json({ error: 'Failed to process sign-in request.' }, { status: 400 });
  }
}

export async function DELETE() {
  return new Response(JSON.stringify({ ok: true, authenticated: false }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': clearSessionCookie(),
    },
  });
}
