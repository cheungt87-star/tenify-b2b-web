import { randomBytes } from "node:crypto";

/** 128-bit CSPRNG token, base64url, no padding. */
export function generateInviteToken(): string {
  return randomBytes(16).toString("base64url");
}

export function inviteLinkPath(token: string): string {
  return `/join/${token}`;
}

/** Display host for copy UI (no scheme). */
export function inviteLinkDisplay(token: string, host = "tenify.ae"): string {
  return `${host}${inviteLinkPath(token)}`;
}
