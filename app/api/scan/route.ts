import { NextResponse } from "next/server";

export const runtime = "nodejs";

function collectRecords(payload: any): any[] {
  if (Array.isArray(payload)) return payload;
  for (const key of ["cities", "data", "items", "results", "players"]) {
    if (Array.isArray(payload?.[key])) return payload[key];
  }
  return [];
}

export async function GET(request: Request) {
  const key = process.env.LAT_API_KEY;
  if (!key) return NextResponse.json({ error: "서버에 LAT_API_KEY 환경변수가 설정되지 않았습니다." }, { status: 500 });

  const { searchParams } = new URL(request.url);
  const server = (searchParams.get("server") || "102").replace(/\D/g, "");
  if (!server) return NextResponse.json({ error: "올바른 서버 번호를 입력해 주세요." }, { status: 400 });

  const url = `https://api.lastasylumtracker.com/v1/map/${server}?layers=cities`;
  try {
    const upstream = await fetch(url, {
      headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
      cache: "no-store",
    });
    const payload = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const code = payload?.error || payload?.code || "tracker_error";
      const message = payload?.message || `Tracker API 오류 (${upstream.status})`;
      return NextResponse.json({ error: `${message} [${code}]`, status: upstream.status }, { status: upstream.status });
    }

    const records = collectRecords(payload);
    const players = records.filter((p: any) => Number(p?.skin_id) === 1014).map((p: any) => ({
      name: p.name ?? p.nickname ?? p.player_name,
      player_id: p.player_id ?? p.id,
      x: p.x ?? p.coordinates?.x,
      y: p.y ?? p.coordinates?.y,
      cathedral_level: p.cathedral_level ?? p.cathedralLevel ?? p.city_level,
      power: p.power ?? p.total_power,
      alliance: p.alliance ?? p.alliance_name,
      skin_id: Number(p.skin_id),
    }));
    return NextResponse.json({ players, count: players.length, server, source: "live_api" });
  } catch {
    return NextResponse.json({ error: "Tracker API에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요." }, { status: 502 });
  }
}
