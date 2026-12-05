import { createHash, randomBytes } from "node:crypto";

const INVITE_TTL_DAYS = 14;

export function createInviteToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashInviteToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function inviteExpiresAt(from: Date = new Date()): Date {
  const expires = new Date(from);
  expires.setUTCDate(expires.getUTCDate() + INVITE_TTL_DAYS);
  return expires;
}

export type CompanyRole = "admin" | "general";

export function isCompanyRole(value: unknown): value is CompanyRole {
  return value === "admin" || value === "general";
}
