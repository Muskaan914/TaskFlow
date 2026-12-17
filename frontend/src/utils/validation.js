export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Same rules as the backend. Returns an error message or '' when valid. */
export function validatePassword(pw) {
  if (pw.length < 8) return 'Password must be at least 8 characters.';
  if (pw.length > 72) return 'Password must be at most 72 characters.';
  if (!/[a-z]/.test(pw)) return 'Add a lowercase letter.';
  if (!/[A-Z]/.test(pw)) return 'Add an uppercase letter.';
  if (!/\d/.test(pw)) return 'Add a number.';
  return '';
}

export function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score++;
  return score; // 0..4
}
