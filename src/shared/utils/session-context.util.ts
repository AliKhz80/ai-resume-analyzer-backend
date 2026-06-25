import { Request } from 'express';

export interface SessionContext {
  device?: string;
  browser?: string;
  os?: string;
  location?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface SessionFingerprint {
  device?: string;
  browser?: string;
  os?: string;
  ipAddress?: string;
}

export function buildSessionContext(
  request: Request,
  body: Partial<SessionContext> = {},
): SessionContext {
  const forwardedFor = request.headers['x-forwarded-for'];
  const ipAddress =
    (typeof forwardedFor === 'string'
      ? forwardedFor.split(',')[0]?.trim()
      : undefined) ||
    request.ip ||
    body.ipAddress;

  return {
    device: body.device,
    browser: body.browser,
    os: body.os,
    location: body.location,
    ipAddress,
    userAgent: request.headers['user-agent'] ?? body.userAgent,
  };
}

export function toSessionFingerprint(
  context: SessionContext,
): SessionFingerprint {
  return {
    device: context.device,
    browser: context.browser,
    os: context.os,
    ipAddress: context.ipAddress,
  };
}
