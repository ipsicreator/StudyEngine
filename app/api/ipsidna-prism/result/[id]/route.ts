import { NextResponse } from "next/server";
import { hasPocketBaseAdmin } from "@/lib/pocketbaseAdmin";
import { resolveLeadsCollection } from "@/lib/pocketbaseCollections";
import { pbGet } from "@/lib/pocketbaseRecords";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!hasPocketBaseAdmin()) {
    return NextResponse.json({ ok: false, error: "pocketbase_not_configured" }, { status: 500 });
  }
  const { id } = await ctx.params;
  const rid = String(id || "").trim();
  if (!rid) return NextResponse.json({ ok: false, error: "missing_id" }, { status: 400 });

  const leadsCollection = await resolveLeadsCollection();
  const rec = await pbGet<any>(leadsCollection, rid).catch(() => null);
  if (!rec) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });

  const q = String(rec.question ?? "");
  const startTag = "[assessment_json]";
  const endTag = "[/assessment_json]";
  const startIdx = q.lastIndexOf(startTag);
  const endIdx = q.lastIndexOf(endTag);
  if (startIdx < 0 || endIdx < 0 || endIdx <= startIdx) {
    return NextResponse.json({ ok: false, error: "assessment_not_found" }, { status: 404 });
  }

  const jsonText = q.slice(startIdx + startTag.length, endIdx).trim();
  const embedded = JSON.parse(jsonText || "{}") as any;

  return NextResponse.json({
    ok: true,
    id: rec.id,
    lead_id: rec.id,
    kind: embedded.kind ?? "short",
    answers: embedded.answers ?? null,
    score: embedded.score ?? null,
    engine_type: embedded.engine_type ?? null,
    created: rec.created,
  });
}
