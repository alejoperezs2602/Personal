import { NextRequest, NextResponse } from "next/server";
import { recordVisit } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      stage?: "opened_envelope" | "viewing_plans";
    };
    const stage =
      body.stage === "viewing_plans" ? "viewing_plans" : "opened_envelope";
    await recordVisit(stage);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
