import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getSession, saveSession, deleteSession } from './db';

export const SESSION_COOKIE = 'rp_admin_session';
const SESSION_HOURS = 12;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

const tokenHash = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

export function createSession(adminId: number): { token: string; expiresAt: number } {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  saveSession(tokenHash(token), adminId, expiresAt);
  return { token, expiresAt };
}

export function readSession(req: Request): { adminId: number; token: string } | null {
  const raw = req.headers.cookie || '';
  const match = raw
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  if (!match) return null;
  const token = decodeURIComponent(match.slice(SESSION_COOKIE.length + 1));
  const hashed = tokenHash(token);
  const session = getSession(hashed);
  if (!session) return null;
  return { adminId: session.admin_id, token: hashed };
}

export function destroySession(hashedToken: string) {
  deleteSession(hashedToken);
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = readSession(req);
  if (!session) {
    res.status(401).json({ ok: false, error: 'Not authorised. Please sign in again.' });
    return;
  }
  res.locals.adminId = session.adminId;
  res.locals.sessionToken = session.token;
  next();
}

export function sessionCookie(token: string, expiresAt: number, secure: boolean) {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Expires=${new Date(expiresAt).toUTCString()}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

export function clearSessionCookie(secure: boolean) {
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}
