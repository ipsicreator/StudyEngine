import { NextResponse } from "next/server";
import { hasPocketBaseAdmin } from "@/lib/pocketbaseAdmin";
import { resolveLeadsCollection } from "@/lib/pocketbaseCollections";
import { pbCreate } from "@/lib/pocketbaseRecords";

type ConsultPayload = {
  parent_name?: unknown;
  phone?: unknown;
  email?: unknown;
  student_name?: unknown;
  student_phone?: unknown;
  school?: unknown;
  grade?: unknown;
  message?: unknown;
  engine_type?: unknown;
};

function asText(value: unknown): string {
  return String(value ?? "").trim();
}

export async function POST(req: Request) {
  if (!hasPocketBaseAdmin()) {
    return NextResponse.json({ ok: false, error: "pocketbase_not_configured" }, { status: 500 });
  }

  const body = (await req.json().catch(() => null)) as ConsultPayload | null;
  const parent_name = asText(body?.parent_name);
  const phone = asText(body?.phone);
  const email = asText(body?.email);
  const student_name = asText(body?.student_name);
  const student_phone = asText(body?.student_phone);
  const school = asText(body?.school);
  const grade = asText(body?.grade);
  const message = asText(body?.message);
  const engine_type = asText(body?.engine_type);

  if (!parent_name || !phone) {
    return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
  }

  const chunks: string[] = [];
  if (engine_type) chunks.push(`유형: ${engine_type}`);
  if (student_name) chunks.push(`학생: ${student_name}`);
  if (school) chunks.push(`학교: ${school}`);
  if (grade) chunks.push(`학년: ${grade}`);
  if (student_phone) chunks.push(`학생연락처: ${student_phone}`);
  if (email) chunks.push(`이메일: ${email}`);
  if (message) chunks.push(`메모: ${message}`);

  const question = chunks.join("\n");

  const leadsCollection = await resolveLeadsCollection();
  const createdAt = new Date().toISOString();

  // PocketBase schemas differ across deployments. For Suprima PB:
  // - `suprema_study_engine_leads` expects parent_name/phone/question/...
  // - `suprema_prism_leads` requires chained relations and cannot be written directly here.
  const payload = {
    parent_name,
    phone,
    status: "new",
    preferred_date: "",
    created_at: createdAt,
    question,
  } satisfies Record<string, unknown>;

  const created = await pbCreate<{ id: string }>(leadsCollection, payload);

  const id = String((created as any)?.id ?? "").trim();
  if (!id) return NextResponse.json({ ok: false, error: "create_failed" }, { status: 500 });
  return NextResponse.json({ ok: true, id, storage: leadsCollection });
}
