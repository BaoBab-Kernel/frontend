export function isAllowedEmail(email?: string | null): boolean {
  const normalizedEmail = email?.trim().toLowerCase();
  const allowedEmails = (process.env.AUTH_ALLOWED_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  return Boolean(normalizedEmail && allowedEmails.includes(normalizedEmail));
}
