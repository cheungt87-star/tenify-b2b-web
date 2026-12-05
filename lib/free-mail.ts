/** Soft warning only — never blocks signup. */
const FREE_MAIL =
  /@(gmail|yahoo|hotmail|outlook|icloud|live|aol|proton|protonmail)\./i;

export function isFreeMailDomain(email: string): boolean {
  return FREE_MAIL.test(email.trim());
}

export const FREE_MAIL_WARNING =
  "Personal address. A company email works better for a team account.";
