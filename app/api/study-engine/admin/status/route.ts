import { NextResponse } from "next/server";
import { hasPocketBaseAdmin, pbBaseUrl } from "@/lib/pocketbaseAdmin";
import { resolveLeadsCollection } from "@/lib/pocketbaseCollections";
import { pbList } from "@/lib/pocketbaseRecords";

function isAuthorized(req: Request): boolean {
  const expected = String(process.env.STUDY_ENGINE_ADMIN_KEY ?? "").trim();
  if (!expected) return false;
  const got = req.headers.get("x-admin-key") ?? "";
  return got === expected;
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  if (!hasPocketBaseAdmin()) {
    return NextResponse.json({ ok: true, pocketbase: { configured: false, reachable: false }, pb_url: pbBaseUrl() || null });
  }

  try {
    // quick read to validate auth + connectivity
    const leadsCollection = await resolveLeadsCollection();
    await pbList(leadsCollection, { page: 1, perPage: 1, sort: "-created" });
    return NextResponse.json({
      ok: true,
      pocketbase: { configured: true, reachable: true },
      pb_url: pbBaseUrl() || null,
      leads_collection: leadsCollection,
    });
  } catch (e) {
    return NextResponse.json({
      ok: true,
      pocketbase: { configured: true, reachable: false },
      pb_url: pbBaseUrl() || null,
      message: e instanceof Error ? e.message : "unknown_error",
    });
  }
}
