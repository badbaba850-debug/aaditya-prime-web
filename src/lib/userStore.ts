export interface StudentUser {
  id?: string;
  name: string;
  phone: string;
  studentClass?: string;
  plan?: "Free" | "Pro";
  isBlocked?: boolean;
  loggedInAt: string;
}

const USER_STORAGE_KEY = "aaditya_prime_user";

export function getCurrentUser(): StudentUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudentUser;
    if (!parsed?.name || !parsed?.phone) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCurrentUser(user: StudentUser): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    window.dispatchEvent(new Event("aaditya-user-changed"));
  } catch {
    // ignore storage errors
  }
}

export async function loginUserAsync(
  name: string,
  phone: string,
  studentClass = "12th"
): Promise<{ user?: StudentUser; error?: string }> {
  const res = await fetch("/api/users/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, phone, studentClass }),
  });
  const data = (await res.json()) as {
    user?: {
      id: string;
      name: string;
      phone: string;
      studentClass: string;
      plan: "Free" | "Pro";
      isBlocked: boolean;
      lastLoginAt: string;
    };
    error?: string;
  };
  if (!res.ok || !data.user) {
    return { error: data.error ?? "Login failed" };
  }
  const cleanUser: StudentUser = {
    id: data.user.id,
    name: data.user.name,
    phone: data.user.phone,
    studentClass: data.user.studentClass,
    plan: data.user.plan,
    isBlocked: data.user.isBlocked,
    loggedInAt: data.user.lastLoginAt,
  };
  saveCurrentUser(cleanUser);
  return { user: cleanUser };
}

export async function refreshCurrentUser(): Promise<StudentUser | null> {
  const current = getCurrentUser();
  if (!current?.phone) return null;
  try {
    const res = await fetch(
      `/api/users/login?phone=${encodeURIComponent(current.phone)}`
    );
    if (!res.ok) return current;
    const data = (await res.json()) as {
      user?: {
        id: string;
        name: string;
        phone: string;
        studentClass: string;
        plan: "Free" | "Pro";
        isBlocked: boolean;
        lastLoginAt: string;
      } | null;
    };
    if (!data.user) return current;
    if (data.user.isBlocked) {
      logoutUser();
      return null;
    }
    const synced: StudentUser = {
      id: data.user.id,
      name: data.user.name,
      phone: data.user.phone,
      studentClass: data.user.studentClass,
      plan: data.user.plan,
      isBlocked: data.user.isBlocked,
      loggedInAt: data.user.lastLoginAt,
    };
    saveCurrentUser(synced);
    return synced;
  } catch {
    return current;
  }
}

export function logoutUser(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(USER_STORAGE_KEY);
    window.dispatchEvent(new Event("aaditya-user-changed"));
  } catch {
    // ignore
  }
}
