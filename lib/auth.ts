const USER_EMAIL_KEY = "auth_user_email";

export function saveUserEmail(email: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_EMAIL_KEY, email);
}

export function getUserEmail(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(USER_EMAIL_KEY);
}

export function clearUserEmail(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(USER_EMAIL_KEY);
}
