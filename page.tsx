"use client";

import { useMemo, useState } from "react";

type Player = {
  name?: string; player_id?: string | number; x?: number; y?: number;
  cathedral_level?: number; level?: number; power?: number | string;
  alliance?: string; skin_id?: number; [key: string]: unknown;
};

export default function Home() {
  const [server, setServer] = useState("102");
  const [rows, setRows] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checked, setChecked] = useState<string[]>([]);
  const [lastScan, setLastScan] = useState("");
  const [demo, setDemo] = useState(false);

  const keyOf = (p: Player, i: number) => String(p.player_id ?? `${p.name ?? "player"}-${p.x ?? "x"}-${p.y ?? "y"}-${i}`);
  const completed = useMemo(() => new Set(checked), [checked]);

  async function scan() {
    setLoading(true); setError(""); setRows([]); setDemo(false);
    try {
      const response = await fetch(`/api/scan?server=${encodeURIComponent(server)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `조회 실패 (${response.status})`);
      setRows(data.players ?? []);
      setLastScan(new Date().toLocaleString("ko-KR"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류가 발생했습니다.");
    } finally { setLoading(false); }
  }

  function toggle(id: string) {
    setChecked(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  }

  return <main className="shell">
    <header><div className="eyebrow">LAST ASYLUM · SERVER TOOL</div><h1>🌰 도토리 성당 탐색기</h1>
      <p>도토리 성당 스킨을 착용한 플레이어를 찾아 하트 수집을 관리해요.</p></header>
    <section className="panel">
      <label htmlFor="server">서버 번호</label>
      <div className="controls"><input id="server" value={server} onChange={e => setServer(e.target.value.replace(/\D/g, ""))} />
        <button onClick={scan} disabled={loading || !server}>{loading ? "조회 중..." : "도토리 유저 찾기"}</button></div>
      <div className="meta">기준 스킨: Acorn tree · Skin ID 1014 · 기준 계정: KaNaCoR</div>
      {lastScan && <div className="meta">최근 조회: {lastScan}</div>}
      {error && <div className="error">{error}</div>}
    </section>
    <section className="summary"><div><strong>{rows.length}</strong><span>검색된 실제 유저</span></div><div><strong>{checked.length}</strong><span>하트 수집 완료</span></div></section>
    <section className="results">
      <h2>검색 결과</h2>
      {!rows.length && !loading && <p className="empty">아직 조회 결과가 없어요. 서버 번호를 확인하고 검색해 주세요.</p>}
      {rows.map((p, i) => {
        const id = keyOf(p, i); const done = completed.has(id);
        return <article className="player" key={id}>
          <div className="playerhead"><div><strong>{p.name ?? "닉네임 미제공"}</strong><small>{p.alliance ? String(p.alliance) : "연맹 정보 없음"}</small></div>
            <button className={done ? "done" : "secondary"} onClick={() => toggle(id)}>{done ? "♥ 수집 완료" : "♡ 수집 체크"}</button></div>
          <div className="stats">
            <span>좌표 <b>{p.x ?? "?"}, {p.y ?? "?"}</b></span>
            <span>성당 <b>{p.cathedral_level ?? p.level ?? "미확인"}</b></span>
            <span>전투력 <b>{p.power ?? "미확인"}</b></span>
          </div>
          <button className="copy" onClick={() => navigator.clipboard.writeText(`${p.x ?? ""}, ${p.y ?? ""}`)}>좌표 복사</button>
        </article>;
      })}
    </section>
    <footer>실제 API 응답만 표시합니다. API 권한 또는 데이터 형식이 맞지 않으면 임의의 유저를 생성하지 않습니다.</footer>
  </main>;
}
