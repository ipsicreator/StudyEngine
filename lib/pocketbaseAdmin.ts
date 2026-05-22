type AdminAuthResponse = {
  token: string;
  admin?: unknown;
};

function normalizePbUrl(raw: string): string {
  const input = String(raw ?? "").trim();
  if (!input) return "";
  try {
    const u = new URL(input);
    const path = u.pathname.replace(/\/+$/, "");
    const cut = path.indexOf("/_/");
    const cleanPath = (cut >= 0 ? path.slice(0, cut) : path) || "";
    const base = `${u.origin}${cleanPath}`;
    return base.replace(/\/+$/, "");
  } catch {
    const trimmed = input.replace(/\/+$/, "");
    const idx = trimmed.indexOf("/_/");
    return (idx >= 0 ? trimmed.slice(0, idx) : trimmed).replace(/\/+$/, "");
  }
}

const PB_URL = normalizePbUrl(process.env.PB_URL || process.env.NEXT_PUBLIC_PB_URL || "");
const PB_ADMIN_EMAIL = String(process.env.PB_ADMIN_EMAIL || "").trim();
const PB_ADMIN_PASSWORD = String(process.env.PB_ADMIN_PASSWORD || "").trim();

let cached: { token: string; at: number } | null = null;

export function hasPocketBaseAdmin(): boolean {
  return Boolean(PB_URL && PB_ADMIN_EMAIL && PB_ADMIN_PASSWORD);
}

export function pbBaseUrl(): string {
  return PB_URL;
}

async function adminAuth(): Promise<string> {
  if (!PB_URL) throw new Error("PB_URL is missing");
  if (!PB_ADMIN_EMAIL || !PB_ADMIN_PASSWORD) {
    throw new Error("PB admin credentials are missing (PB_ADMIN_EMAIL/PB_ADMIN_PASSWORD)");
  }

  const res = await fetch(`${PB_URL}/api/admins/auth-with-password`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ identity: PB_ADMIN_EMAIL, password: PB_ADMIN_PASSWORD }),
  });

  const data = (await res.json().catch(() => null)) as any;
  if (!res.ok) {
    const msg = data?.message ?? `HTTP ${res.status}`;
    const details = data?.data ? JSON.stringify(data.data) : "";
    throw new Error(`PocketBase admin auth failed (status ${res.status}): ${msg}${details ? ` / ${details}` : ""}`);
  }

  const token = String((data as AdminAuthResponse)?.token ?? "").trim();
  if (!token) throw new Error("PocketBase admin auth succeeded but token is missing");
  return token;
}

export async function pbAdminToken(): Promise<string> {
  const now = Date.now();
  // Re-auth roughly every 25 minutes to keep the token fresh.
  if (cached && now - cached.at < 25 * 60 * 1000) return cached.token;
  const token = await adminAuth();
  cached = { token, at: now };
  return token;
}

export async function pbAdminFetch(path: string, init?: RequestInit): Promise<Response> {
  const token = await pbAdminToken();
  const url = path.startsWith("http") ? path : `${PB_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  const headers = new Headers(init?.headers);
  headers.set("Authorization", token);
  return fetch(url, { ...init, headers });
}

