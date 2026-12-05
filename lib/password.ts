/** Same rules as Tenify-app `passwordRules.ts`. */

export const MIN_PASSWORD_LENGTH = 8;

export type PasswordRuleId = "length" | "lowercase" | "uppercase" | "number" | "symbol";

export type PasswordRule = {
  id: PasswordRuleId;
  label: string;
  passed: boolean;
};

export type PasswordValidation = {
  rules: PasswordRule[];
  allMet: boolean;
};

const RULE_DEFS: {
  id: PasswordRuleId;
  label: string;
  test: (password: string) => boolean;
}[] = [
  {
    id: "length",
    label: "8+ characters",
    test: (password) => password.length >= MIN_PASSWORD_LENGTH,
  },
  {
    id: "lowercase",
    label: "Lowercase",
    test: (password) => /[a-z]/.test(password),
  },
  {
    id: "uppercase",
    label: "Uppercase",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: "number",
    label: "Number",
    test: (password) => /\d/.test(password),
  },
  {
    id: "symbol",
    label: "Symbol",
    test: (password) => /[^A-Za-z0-9]/.test(password),
  },
];

export function validatePassword(password: string): PasswordValidation {
  const rules = RULE_DEFS.map((def) => ({
    id: def.id,
    label: def.label,
    passed: def.test(password),
  }));
  return { rules, allMet: rules.every((rule) => rule.passed) };
}

/** Server-facing error message, or null when valid. */
export function passwordError(password: string, confirm?: string): string | null {
  const { rules, allMet } = validatePassword(password);
  if (!allMet) {
    const missing = rules.filter((rule) => !rule.passed).map((rule) => rule.label.toLowerCase());
    if (missing.length === 1) return `Password needs ${missing[0]}.`;
    if (missing.length === 2) return `Password needs ${missing[0]} and ${missing[1]}.`;
    return `Password needs ${missing.slice(0, -1).join(", ")}, and ${missing[missing.length - 1]}.`;
  }
  if (confirm !== undefined && password !== confirm) {
    return "Passwords do not match.";
  }
  return null;
}

export function passwordsMatch(password: string, confirm: string): boolean {
  return password.length > 0 && password === confirm;
}
