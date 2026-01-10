import { timingSafeEqual } from "crypto";

/**
 * Custom Token Authentication
 *
 * Verifies requests using a custom header with a bearer token.
 */

const AUTH_HEADER = "x-drain-token";

/**
 * Check if we're in development mode
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === "development";
}

/**
 * Get the drain token from environment variables
 */
export function getDrainToken(): string | undefined {
  return process.env.DRAIN_TOKEN;
}

/**
 * Verify token using timing-safe comparison
 */
export function verifyToken(token: string, expectedToken: string): boolean {
  try {
    const expected = Buffer.from(expectedToken);
    const actual = Buffer.from(token);

    if (expected.length !== actual.length) {
      return false;
    }

    return timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

/**
 * Extract token from request headers
 */
export function getTokenFromHeaders(headers: Headers): string | null {
  return headers.get(AUTH_HEADER);
}

export interface VerificationResult {
  verified: boolean;
  error?: string;
  skipped?: boolean;
}

/**
 * Verify a request's token
 *
 * - In development mode, verification is skipped
 * - If no token is configured, verification is skipped with a warning
 * - If token is missing or invalid, returns an error
 */
export function verifyRequest(
  _body: string,
  headers: Headers
): VerificationResult {
  // Skip verification in development mode
  if (isDevelopment()) {
    return { verified: true, skipped: true };
  }

  const expectedToken = getDrainToken();

  // If no token is configured, skip verification but warn
  if (!expectedToken) {
    console.warn("DRAIN_TOKEN not configured. Token verification skipped.");
    return { verified: true, skipped: true };
  }

  const token = getTokenFromHeaders(headers);

  if (!token) {
    return {
      verified: false,
      error: `Missing ${AUTH_HEADER} header`,
    };
  }

  const isValid = verifyToken(token, expectedToken);

  if (!isValid) {
    return {
      verified: false,
      error: "Invalid token",
    };
  }

  return { verified: true };
}
