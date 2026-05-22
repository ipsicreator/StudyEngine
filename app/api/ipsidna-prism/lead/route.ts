import { NextResponse } from "next/server";
import { hasPocketBaseAdmin } from "@/lib/pocketbaseAdmin";
import { resolveLeadsCollection } from "@/lib/pocketbaseCollections";
import { pbCreate } from "@/lib/pocketbaseRecords";

export async function POST(req: Request) {
  if (!hasPocketBaseAdmin()) {
    return NextResponse.json({ ok: false, error: "pocketbase_not_configured" }, { status: 500 });
  }

  const body = (await req.json().catch(() => null)) as unknown;
  const b = (body ?? {}) as Record<string, unknown>;

  const name = String(b.name ?? "").trim();
  const school = String(b.school ?? "").trim(); // free text; can include 초/중
  const grade = String(b.grade ?? "").trim();
  const student_phone = String(b.student_phone ?? "").trim();
  const parent_phone = String(b.parent_phone ?? "").trim();
  const email = String(b.email ?? "").trim();

  if (!name || !school || !grade || !parent_phone || !email) {
    return NextResponse.json({ ok: false, error: "missing_fields" }, { status: 400 });
  }

  const leadsCollection = await resolveLeadsCollection();

  const question = [
    "[study-engine][short]",
    `학생: ${name}`,
    `학교: ${school}`,
    `학년: ${grade}`,
    student_phone ? `학생연락처: ${student_phone}` : null,
    `학부모연락처: ${parent_phone}`,
    `이메일: ${email}`,
  ]
    .filter(Boolean)
    .join("\n");

  // Store minimal lead data in the dedicated Study Engine collection (free-text `question`).
  const created = await pbCreate<{ id: string }>(
    leadsCollection,
    {
      parent_name: "",
      phone: parent_phone,
      question,
      preferred_date: "",
      status: "new",
      created_at: new Date().toISOString(),
    } as Record<string, unknown>,
  );

  return NextResponse.json({ ok: true, id: (created as any).id });
}
