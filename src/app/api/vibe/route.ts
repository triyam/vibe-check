import { NextRequest } from "next/server";
import { generateVibe, type PlaceLocation, type VibeMode } from "@/lib/vibe";

type VibePayload = Partial<PlaceLocation> & {
  mode?: VibeMode;
  reroll?: number;
};

export async function POST(request: NextRequest) {
  const body = (await request.json()) as VibePayload;
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const lat = Number(body.lat);
  const lng = Number(body.lng);
  const mode = isVibeMode(body.mode) ? body.mode : "spicy";
  const reroll = Number(body.reroll ?? 0);

  if (!address || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return Response.json(
      { error: "Send an address, latitude, and longitude to check the vibe." },
      { status: 400 },
    );
  }

  return Response.json(
    generateVibe({
      address,
      lat,
      lng,
      mode,
      reroll: Number.isFinite(reroll) ? reroll : 0,
      source: body.source,
    }),
  );
}

function isVibeMode(value: unknown): value is VibeMode {
  return value === "mild" || value === "spicy" || value === "unhinged";
}
