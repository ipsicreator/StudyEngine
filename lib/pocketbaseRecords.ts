import { pbAdminFetch } from "@/lib/pocketbaseAdmin";

type ListResponse<T> = {
  page: number;
  perPage: number;
  totalPages: number;
  totalItems: number;
  items: T[];
};

function qs(params: Record<string, string | number | undefined | null>): string {
  const u = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    u.set(k, String(v));
  }
  const s = u.toString();
  return s ? `?${s}` : "";
}

export async function pbList<T>(
  collection: string,
  args: { page: number; perPage: number; sort?: string; filter?: string },
): Promise<ListResponse<T>> {
  const res = await pbAdminFetch(
    `/api/collections/${encodeURIComponent(collection)}/records${qs({
      page: args.page,
      perPage: args.perPage,
      sort: args.sort,
      filter: args.filter,
    })}`,
    { method: "GET" },
  );
  const data = (await res.json().catch(() => null)) as any;
  if (!res.ok) {
    const msg = data?.message ?? `HTTP ${res.status}`;
    throw new Error(`PocketBase list failed: ${msg}`);
  }
  return data as ListResponse<T>;
}

export async function pbCreate<T>(
  collection: string,
  body: Record<string, unknown>,
): Promise<T & { id: string; created?: string }> {
  const res = await pbAdminFetch(`/api/collections/${encodeURIComponent(collection)}/records`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => null)) as any;
  if (!res.ok) {
    const msg = data?.message ?? `HTTP ${res.status}`;
    const details = data?.data ? JSON.stringify(data.data) : "";
    throw new Error(`PocketBase create failed: ${msg}${details ? ` / ${details}` : ""}`);
  }
  return data as any;
}

export async function pbUpdate<T>(
  collection: string,
  id: string,
  body: Record<string, unknown>,
): Promise<T & { id: string; updated?: string }> {
  const res = await pbAdminFetch(`/api/collections/${encodeURIComponent(collection)}/records/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => null)) as any;
  if (!res.ok) {
    const msg = data?.message ?? `HTTP ${res.status}`;
    throw new Error(`PocketBase update failed: ${msg}`);
  }
  return data as any;
}

export async function pbGet<T>(collection: string, id: string): Promise<T & { id: string }> {
  const res = await pbAdminFetch(`/api/collections/${encodeURIComponent(collection)}/records/${encodeURIComponent(id)}`, { method: "GET" });
  const data = (await res.json().catch(() => null)) as any;
  if (!res.ok) {
    const msg = data?.message ?? `HTTP ${res.status}`;
    throw new Error(`PocketBase get failed: ${msg}`);
  }
  return data as any;
}
