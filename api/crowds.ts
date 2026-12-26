import type { IncomingMessage, ServerResponse } from 'http';
import { getCrowdSummary } from '../server/dailyService.ts';

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.end(JSON.stringify(body));
}

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  try {
    const summary = getCrowdSummary();
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    sendJson(res, 200, summary);
  } catch {
    sendJson(res, 500, { error: 'Could not load crowd summary.' });
  }
}
