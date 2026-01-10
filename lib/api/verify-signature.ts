import { timingSafeEqual } from "crypto";

const AUTH_HEADER = "x-drain-token";
const isDevelopment = process.env.NODE_ENV === "development";

export interface VerificationResult {
  verified: boolean;
  error?: string;
  skipped?: boolean;
}

function validateToken(token: string, expectedToken: string): boolean {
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

export function verifyRequest(
  _body: string,
  headers: Headers
): VerificationResult {
  if (isDevelopment) {
    return { verified: true, skipped: true };
  }

  const expectedToken = process.env.DRAIN_TOKEN;

  if (!expectedToken) {
    return {
      verified: false,
      error:
        "DRAIN_TOKEN not configured. Set DRAIN_TOKEN environment variable.",
    };
  }

  const token = headers.get(AUTH_HEADER);

  if (!token) {
    return {
      verified: false,
      error: `Missing '${AUTH_HEADER}' header`,
    };
  }

  const isValid = validateToken(token, expectedToken);

  if (!isValid) {
    return {
      verified: false,
      error: "Invalid authentication token",
    };
  }

  return { verified: true };
}
