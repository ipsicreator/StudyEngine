import { NextResponse } from "next/server";
import { hasPocketBaseAdmin } from "@/lib/pocketbaseAdmin";
import { resolveLeadsCollection } from "@/lib/pocketbaseCollections";
import { pbList, pbUpdate } from "@/lib/pocketbaseRecords";

function isAuthorized(req: Request): boolean {
  const expected = String(process.env.STUDY_ENGINE_ADMIN_KEY ?? "").trim();
  if (!expected) return false;
  const got = req.headers.get("x-admin-key") ?? "";
  return got === expected;
}

const ALLOWED_STATUS = new Set(["new", "assigned", "done"]);

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!hasPocketBaseAdmin()) {
    return NextResponse.json({ ok: false, error: "pocketbase_not_configured" }, { status: 500 });
  }

  const url = new URL(req.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1) || 1);
  const perPage = Math.min(50, Math.max(5, Number(url.searchParams.get("perPage") ?? 20) || 20));

  const leadsCollection = await resolveLeadsCollection();
  const res = await pbList<any>(leadsCollection, { page, perPage, sort: "-created" });

  const items = res.items.map((it: any) => ({
    id: String(it.id ?? ""),
    created: String(it.created ?? ""),
    kind: String(it.kind ?? ""),
    student_name: String(it.student_name ?? ""),
    school_name: String(it.school_name ?? ""),
    grade: String(it.grade ?? ""),
    student_phone: String(it.student_phone ?? ""),
    parent_phone: String(it.parent_phone ?? it.phone ?? ""),
    email: String(it.email ?? ""),
    status: String(it.status ?? ""),
    question: String(it.question ?? ""),
    source: String(it.source ?? ""),
  }));

  return NextResponse.json({
    ok: true,
    page: res.page,
    perPage: res.perPage,
    totalPages: res.totalPages,
    totalItems: res.totalItems,
    items,
  });
}

export async function PATCH(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!hasPocketBaseAdmin()) {
    return NextResponse.json({ ok: false, error: "pocketbase_not_configured" }, { status: 500 });
  }

  const body = (await req.json().catch(() => null)) as unknown;
  const b = (body ?? {}) as Record<string, unknown>;
  const id = String(b.id ?? "").trim();
  const status = String(b.status ?? "").trim();

  if (!id || !ALLOWED_STATUS.has(status)) {
    return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
  }

  const leadsCollection = await resolveLeadsCollection();
  const updated = await pbUpdate<any>(leadsCollection, id, { status } as Record<string, unknown>);
  return NextResponse.json({ ok: true, id: String((updated as any)?.id ?? id), status });
}
