import { DailyActivity, SleepNight } from './types';

const FITBIT_AUTHORIZE = 'https://www.fitbit.com/oauth2/authorize';
const FITBIT_TOKEN = 'https://api.fitbit.com/oauth2/token';
const FITBIT_API = 'https://api.fitbit.com';

function base64UrlEncode(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let str = '';
  for (const byte of bytes) str += String.fromCharCode(byte);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function generateVerifier(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return base64UrlEncode(array.buffer);
}

export async function generateChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64UrlEncode(digest);
}

export async function initiateFitbitAuth(clientId: string): Promise<void> {
  const verifier = generateVerifier();
  const challenge = await generateChallenge(verifier);
  const state = crypto.randomUUID();

  sessionStorage.setItem('fitbit_verifier', verifier);
  sessionStorage.setItem('fitbit_state', state);
  sessionStorage.setItem('fitbit_client_id', clientId);

  const redirectUri = window.location.origin;
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: 'activity sleep profile',
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
  });

  window.location.href = `${FITBIT_AUTHORIZE}?${params.toString()}`;
}

export async function exchangeFitbitCode(
  code: string,
  clientId: string
): Promise<{ access_token: string; refresh_token: string }> {
  const verifier = sessionStorage.getItem('fitbit_verifier');
  if (!verifier) throw new Error('Missing PKCE verifier');

  const redirectUri = window.location.origin;
  const body = new URLSearchParams({
    client_id: clientId,
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    code_verifier: verifier,
  });

  const res = await fetch(FITBIT_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Fitbit token exchange failed: ${text}`);
  }

  return res.json();
}

export class FitbitAuthError extends Error {}

export async function refreshFitbitToken(
  clientId: string,
  refreshToken: string
): Promise<{ access_token: string; refresh_token: string }> {
  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: clientId,
  });

  const res = await fetch(FITBIT_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new FitbitAuthError(`Fitbit token refresh failed: ${text}`);
  }

  return res.json();
}

function authHeader(accessToken: string): HeadersInit {
  return { Authorization: `Bearer ${accessToken}` };
}

function checkAuth(res: Response): void {
  if (res.status === 401) throw new FitbitAuthError('Fitbit access token expired');
}

export async function fetchFitbitActivity(accessToken: string, date: Date): Promise<DailyActivity> {
  const dateStr = date.toISOString().slice(0, 10);
  const res = await fetch(`${FITBIT_API}/1/user/-/activities/date/${dateStr}.json`, {
    headers: authHeader(accessToken),
  });
  checkAuth(res);
  if (!res.ok) throw new Error('Failed to fetch Fitbit activity');
  const data = await res.json();
  const summary = data.summary;

  return {
    date: dateStr,
    steps: summary.steps ?? 0,
    activeMinutes: (summary.fairlyActiveMinutes ?? 0) + (summary.veryActiveMinutes ?? 0),
    calories: summary.caloriesOut ?? 0,
    distance: summary.distances?.find((d: { activity: string }) => d.activity === 'total')?.distance ?? 0,
  };
}

export async function fetchFitbitSleep(accessToken: string, date: Date): Promise<SleepNight> {
  const dateStr = date.toISOString().slice(0, 10);
  const res = await fetch(`${FITBIT_API}/1.2/user/-/sleep/date/${dateStr}.json`, {
    headers: authHeader(accessToken),
  });
  checkAuth(res);
  if (!res.ok) throw new Error('Failed to fetch Fitbit sleep');
  const data = await res.json();
  const main = data.sleep?.[0];

  return {
    date: dateStr,
    durationMinutes: main?.minutesAsleep ?? 0,
    deepMinutes: main?.levels?.summary?.deep?.minutes ?? 0,
    score: data.sleep?.[0]?.efficiency ?? 0,
  };
}

export async function fetchFitbitWeekActivity(
  accessToken: string,
  weekDates: Date[]
): Promise<DailyActivity[]> {
  return Promise.all(weekDates.map((date) => fetchFitbitActivity(accessToken, date)));
}
