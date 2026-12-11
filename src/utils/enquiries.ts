export interface EnquiryEnvironment {
  DEMO_MODE?: string;
  ENQUIRIES_ENABLED?: string;
  ENQUIRIES?: D1Database;
}

export function enquiriesEnabled(env: EnquiryEnvironment): boolean {
  return env.DEMO_MODE === 'false' && env.ENQUIRIES_ENABLED === 'true';
}

export async function handleEnquiry(request: Request, env: EnquiryEnvironment): Promise<Response> {
  // Reject demo submissions before reading personal data or touching storage.
  if (!enquiriesEnabled(env)) return Response.json({error: 'Demonstration only. Enquiries are disabled.'}, {status: 403, headers: {'Cache-Control': 'no-store'}});
  if (!env.ENQUIRIES) return Response.json({error: 'Enquiries are unavailable.'}, {status: 503});
  if (request.headers.get('origin') !== new URL(request.url).origin) return Response.json({error: 'Invalid request origin.'}, {status: 403});
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return Response.json({error: 'Use a JSON request.'}, {status: 415});
  const reader = request.body?.getReader();
  if (!reader) return Response.json({error: 'Invalid request.'}, {status: 400});
  let bytes = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    bytes += chunk.value.byteLength;
    if (bytes > 8192) { await reader.cancel(); return Response.json({error: 'Request too large.'}, {status: 413}); }
    chunks.push(chunk.value);
  }
  let body: Record<string, unknown>;
  try {
    const payload = new Uint8Array(bytes); let offset = 0;
    for (const chunk of chunks) { payload.set(chunk, offset); offset += chunk.length; }
    const parsed: unknown = JSON.parse(new TextDecoder().decode(payload));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid body');
    body = parsed as Record<string, unknown>;
  } catch { return Response.json({error: 'Invalid request.'}, {status: 400}); }
  if (body.website) return new Response(null, {status: 204});
  const text = (key: string, limit: number): string => typeof body[key] === 'string' && body[key].length <= limit ? body[key].trim() : '';
  const name = text('name', 120), email = text('email', 254).toLowerCase(), message = text('message', 5000);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({error: 'Enter your name, email address and message.'}, {status: 422});
  const phone = text('phone', 40), service = text('service_id', 120);
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const salt = new Date().toISOString().slice(0, 13);
  const hash = async (input: string): Promise<string> => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))), b => b.toString(16).padStart(2, '0')).join('');
  const requestKey = await hash(`${salt}:${ip}`);
  const duplicateKey = await hash(JSON.stringify([salt,name,email,message,service]));
  try {
    // The request key makes the database enforce one accepted enquiry per IP/hour.
    await env.ENQUIRIES.prepare('INSERT INTO enquiries (id, created_at, name, email, phone, service, message, request_key, duplicate_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(crypto.randomUUID(), new Date().toISOString(), name, email, phone || null, service || null, message, requestKey, duplicateKey).run();
  } catch { return Response.json({error: 'We could not accept this enquiry. Please try again later.'}, {status: 503}); }
  return Response.json({ok: true}, {headers: {'Cache-Control': 'no-store'}});
}
