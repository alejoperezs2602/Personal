import { NextRequest, NextResponse } from "next/server";
import { INVITATION_CONFIG } from "@/config/invitation";
import {
  addResponse,
  getAdminPin,
  getStorageMode,
  getStore,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const pin = request.headers.get("x-admin-pin") || "";
  if (pin !== getAdminPin()) {
    return NextResponse.json(
      { error: "PIN incorrecto. Acceso reservado." },
      { status: 401 }
    );
  }

  try {
    const store = await getStore();
    return NextResponse.json({
      responses: store.responses,
      visits: store.visits,
      unreadCount: store.responses.filter((r) => !r.seen).length,
      storageMode: getStorageMode(),
      isVercel: Boolean(process.env.VERCEL),
      serverTime: new Date().toISOString(),
    });
  } catch (error) {
    console.error("GET /api/responses error:", error);
    return NextResponse.json(
      { error: "No se pudo leer el almacenamiento." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      planId?: string;
      spiceLevelId?: "romantico" | "coqueto" | "atrevido";
      selectedTemptations?: string[];
      customSecretWish?: string;
      guestSignature?: string;
    };

    const plan = INVITATION_CONFIG.plans.find((p) => p.id === body.planId);
    if (!plan) {
      return NextResponse.json(
        { error: "Selecciona uno de los tres planes disponibles." },
        { status: 400 }
      );
    }

    const spice =
      INVITATION_CONFIG.spiceLevels.find((s) => s.id === body.spiceLevelId) ||
      INVITATION_CONFIG.spiceLevels[1];

    const selectedTemptations = Array.isArray(body.selectedTemptations)
      ? body.selectedTemptations
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean)
          .slice(0, 12)
      : [];

    const customSecretWish =
      typeof body.customSecretWish === "string"
        ? body.customSecretWish.trim().slice(0, 600)
        : "";

    const guestSignature =
      typeof body.guestSignature === "string" && body.guestSignature.trim()
        ? body.guestSignature.trim().slice(0, 80)
        : INVITATION_CONFIG.partnerName;

    const saved = await addResponse({
      planId: plan.id,
      planTitle: plan.title,
      planCity: plan.city,
      planDateLabel: plan.dateLabel,
      planTimeLabel: plan.timeLabel,
      spiceLevelId: spice.id,
      spiceLevelLabel: `${spice.emoji} ${spice.label}`,
      selectedTemptations,
      customSecretWish,
      guestSignature,
    });

    return NextResponse.json({ ok: true, response: saved }, { status: 201 });
  } catch (error) {
    console.error("POST /api/responses error:", error);
    return NextResponse.json(
      { error: "No se pudo guardar tu elección. Intenta nuevamente." },
      { status: 500 }
    );
  }
}
