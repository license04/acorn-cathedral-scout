
"use client";

import { useEffect, useMemo, useState } from "react";

type Player = {
  name?: string;
  player_id?: string | number;
  x?: number;
  y?: number;
  cathedral_level?: number;
  level?: number;
  power?: number | string;
  alliance?: string;
  skin_id?: number;
  [key: string]: unknown;
};

type HeartRecord = {
  id: string;
  server: string;
  name: string;
  x?: number;
  y?: number;
  completedAt: string;
};

const STORAGE_KEY = "acorn-heart-records-v1";

export default function Home() {
  const [server, setServer] = useState("102");
  const [rows, setRows] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checked, setChecked] = useState<HeartRecord[]>([]);
  const [lastScan, setLastScan] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setChecked(parsed);
      }
    } catch {
      console.error("하트 기록을 불러오지 못했습니다.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      setError("기록 저장에 실패했습니다.");
    }
  }, [checked, ready]);

  const servers = useMemo(() => {
    return Array.from(
      new Set(["102", ...checked.map(r => r.server)])
    ).sort((a, b) => Number(a) - Number(b));
  }, [checked]);

  const serverRecords = checked.filter(r => r.server === server);

  const completed = useMemo(
    () => new Set(serverRecords.map(r => r.id)),
    [serverRecords]
  );

  function keyOf(p: Player) {
    return `${server}:${p.player_id ?? `${p.name ?? "player"}-${p.x ?? "x"}-${p.y ?? "y"}`}`;
  }

  async function scan() {
    if (!server) return;

    setLoading(true);
    setError("");
    setRows([]);

    try {
      const response = await fetch(
        `/api/scan?server=${encodeURIComponent(server)}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `조회 실패 (${response.status})`);
      }

      setRows(data.players ?? []);
      setLastScan(new Date().toLocaleString("ko-KR"));
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "알 수 없는 오류가 발생했습니다."
      );
    } finally {
      setLoading(false);
    }
  }

  function toggle(id: string, p: Player) {
    setChecked(old => {
      const exists = old.some(r => r.id === id);

      if (exists) {
        return old.filter(r => r.id !== id);
      }

      return [
        ...old,
        {
          id,
          server,
          name: p.name ?? "닉네임 미제공",
          x: p.x,
          y: p.y,
          completedAt: new Date().toLocaleString("ko-KR")
        }
      ];
    });
  }

  function clearRecords() {
    if (!window.confirm(
      `${server} 서버의 하트 기록 ${serverRecords.length}개를 모두 삭제할까요?`
    )) return;

    setChecked(old => old.filter(r => r.server !== server));
  }

  return (
    <main className="shell">
      <header>
        <div className="eyebrow">LAST ASYLUM · SERVER TOOL</div>
        <h1>🌰 도토리 성당 탐색기</h1>
        <p>도토리 성당 스킨을 착용한 플레이어를 찾아 하트 수집을 관리해요.</p>
      </header>

      <section className="panel">
        <label htmlFor="server">서버 번호</label>

        <div className="controls">
          <input
            id="server"
            list="server-list"
            value={server}
            onChange={e => setServer(e.target.value.replace(/\D/g, ""))}
            placeholder="서버 번호 입력"
          />

          <datalist id="server-list">
            {servers.map(s => <option key={s} value={s} />)}
          </datalist>

          <button onClick={scan} disabled={loading || !server}>
            {loading ? "조회 중..." : "도토리 유저 찾기"}
          </button>
        </div>

        <div className="meta">
          등록된 서버:
          {" "}
          {servers.map(s => (
            <button
              key={s}
              className={server === s ? "done" : "secondary"}
              onClick={() => {
                setServer(s);
                setRows([]);
                setError("");
              }}
            >
              {s}서버
            </button>
          ))}
        </div>

        <div className="meta">
          기준 스킨: Acorn tree · Skin ID 1014 · 기준 계정: KaNaCoR
        </div>

        {lastScan && <div className="meta">최근 조회: {lastScan}</div>}
        {error && <div className="error">{error}</div>}
      </section>

      <section className="summary">
        <div>
          <strong>{rows.length}</strong>
          <span>검색된 실제 유저</span>
        </div>
        <div>
          <strong>{serverRecords.length}</strong>
          <span>{server}서버 수집 완료</span>
        </div>
      </section>

      <section className="results">
        <h2>{server}서버 검색 결과</h2>

        {!rows.length && !loading && (
          <p className="empty">
            아직 조회 결과가 없어요. 서버 번호를 확인하고 검색해 주세요.
          </p>
        )}

        {rows.map((p) => {
          const id = keyOf(p);
          const done = completed.has(id);

          return (
            <article className="player" key={id}>
              <div className="playerhead">
                <div>
                  <strong>{p.name ?? "닉네임 미제공"}</strong>
                  <small>
                    {p.alliance ? String(p.alliance) : "연맹 정보 없음"}
                  </small>
                </div>

                <button
                  className={done ? "done" : "secondary"}
                  onClick={() => toggle(id, p)}
                >
                  {done ? "♥ 수집 완료" : "♡ 수집 체크"}
                </button>
              </div>

              <div className="stats">
                <span>좌표 <b>{p.x ?? "?"}, {p.y ?? "?"}</b></span>
                <span>
                  성당 <b>{p.cathedral_level ?? p.level ?? "미확인"}</b>
                </span>
                <span>전투력 <b>{p.power ?? "미확인"}</b></span>
              </div>

              <button
                className="copy"
                onClick={() =>
                  navigator.clipboard.writeText(`${p.x ?? ""}, ${p.y ?? ""}`)
                }
              >
                좌표 복사
              </button>
            </article>
          );
        })}
      </section>

      <section className="results">
        <h2>{server}서버 하트 수집 기록</h2>

        <div className="meta">
          총 {serverRecords.length}명 수집 완료
        </div>

        {serverRecords.length === 0 ? (
          <p className="empty">이 서버에는 아직 수집 기록이 없어요.</p>
        ) : (
          serverRecords.map(r => (
            <article className="player" key={r.id}>
              <div className="playerhead">
                <div>
                  <strong>♥ {r.name}</strong>
                  <small>{r.server}서버 · 좌표 {r.x ?? "?"}, {r.y ?? "?"}</small>
                </div>
                <button
                  className="secondary"
                  onClick={() =>
                    setChecked(old => old.filter(item => item.id !== r.id))
                  }
                >
                  완료 취소
                </button>
              </div>
              <div className="meta">수집 날짜: {r.completedAt}</div>
            </article>
          ))
        )}

        <button
          className="secondary"
          onClick={clearRecords}
          disabled={serverRecords.length === 0}
        >
          {server}서버 기록 전체 초기화
        </button>
      </section>

      <footer>
        실제 API 응답만 표시합니다. 하트 기록은 현재 브라우저에 저장됩니다.
      </footer>
    </main>
  );
}
