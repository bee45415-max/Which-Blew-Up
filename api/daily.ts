import type { IncomingMessage, ServerResponse } from 'http';
import type { CrowdId } from '../shared/types.ts';
import { VALID_CROWDS } from '../server/crowdData.ts';
import { getDailyBatch } from '../server/dailyService.ts';

interface VercelRequest extends IncomingMessage {
  query?: Record<string, string | string[] | undefined>;
}

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.end(JSON.stringify(body));
}

function readCrowdParam(req: VercelRequest): string {
  const fromQuery = req.query?.crowd;
  if (typeof fromQuery === 'string') {
    return fromQuery.toLowerCase().trim();
  }
  if (Array.isArray(fromQuery) && typeof fromQuery[0] === 'string') {
    return fromQuery[0].toLowerCase().trim();
  }
  if (req.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const value = parsed.searchParams.get('crowd');
      if (value) {
        return value.toLowerCase().trim();
      }
    } catch {
      // Fall through to default crowd.
    }
  }
  return 'afrobeats';
}

export default async function handler(req: VercelRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const rawCrowd = readCrowdParam(req);
  if (!VALID_CROWDS.includes(rawCrowd as CrowdId)) {
    sendJson(res, 400, { error: 'Unknown crowd. Choose afrobeats, football, nollywood, or crypto.' });
    return;
  }

  try {
    const batch = await getDailyBatch(rawCrowd as CrowdId);
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    sendJson(res, 200, batch);
  } catch {
    sendJson(res, 500, { error: 'Could not load today’s matchups. Please try again.' });
  }
}
