import { NextResponse } from "next/server";
import { hasPocketBaseAdmin } from "@/lib/pocketbaseAdmin";
import { resolveLeadsCollection } from "@/lib/pocketbaseCollections";
import { pbList } from "@/lib/pocketbaseRecords";

function isAuthorized(req: Request): boolean {
  const expected = String(process.env.STUDY_ENGINE_ADMIN_KEY ?? "").trim();
  if (!expected) return false;
  const got = req.headers.get("x-admin-key") ?? "";
  return got === expected;
}

function csvEscape(value: unknown): string {
  const s = String(value ?? "");
  if (s.includes('"') || s.includes(",") || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  if (!hasPocketBaseAdmin()) {
    return NextResponse.json({ ok: false, error: "pocketbase_not_configured" }, { status: 500 });
  }

  const url = new URL(req.url);
  const max = Math.min(5000, Math.max(100, Number(url.searchParams.get("max") ?? 2000) || 2000));

  const leadsCollection = await resolveLeadsCollection();

  const all: any[] = [];
  let page = 1;
  const perPage = 200;
  while (all.length < max) {
    const res = await pbList<any>(leadsCollection, { page, perPage, sort: "-created" });
    all.push(...res.items);
    if (page >= res.totalPages) break;
    page += 1;
  }

  const rows: string[] = [];
  rows.push(
    [
      "created",
      "kind",
      "status",
      "student_name",
      "school_name",
      "grade",
      "parent_phone",
      "student_phone",
      "email",
      "question",
      "source",
      "id",
    ].join(","),
  );

  for (const it of all.slice(0, max)) {
    rows.push(
      [
        csvEscape(it.created ?? ""),
        csvEscape(it.kind ?? ""),
        csvEscape(it.status ?? ""),
        csvEscape(it.student_name ?? ""),
        csvEscape(it.school_name ?? ""),
        csvEscape(it.grade ?? ""),
        csvEscape(it.parent_phone ?? ""),
        csvEscape(it.student_phone ?? ""),
        csvEscape(it.email ?? ""),
        csvEscape(it.question ?? ""),
        csvEscape(it.source ?? ""),
        csvEscape(it.id ?? ""),
      ].join(","),
    );
  }

  const csv = rows.join("\n");
  const now = new Date();
  const filename = `study-engine-leads-${now.toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
    },
  });
}
