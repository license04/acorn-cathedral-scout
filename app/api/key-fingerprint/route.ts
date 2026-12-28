import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const key = process.env.LAT_API_KEY?.trim();

  if (!key) {
    return NextResponse.json(
      { error: "서버에 LAT_API_KEY 환경변수가 설정되지 않았습니다." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const fingerprint = createHash("sha256").update(key, "utf8").digest("hex");

  return NextResponse.json(
    { fingerprint, algorithm: "SHA-256" },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
