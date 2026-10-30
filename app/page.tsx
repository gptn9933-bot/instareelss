"use client";

import { useState } from "react";
import type { MyReel, Profile, ViralReel } from "@/lib/types";

interface Result {
  me: Profile;
  myReels: MyReel[];
  viral: ViralReel[];
  failed: { username: string; reason: string }[];
  report: string;
}

const card = { background: "#fff", border: "1px solid #e5e5e5", borderRadius: 8, padding: 16, marginBottom: 16 } as const;

export default function Page() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  async function run() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const accounts = input.split(/[\s,]+/).filter(Boolean);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accounts }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "요청 실패");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 860, margin: "0 auto", padding: 24 }}>
      <h1>떡상 릴스 분석</h1>
      <div style={card}>
        <p style={{ marginTop: 0 }}>비교할 비슷한 계정(비즈니스/크리에이터)을 공백이나 쉼표로 구분해 입력하세요.</p>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={3}
          placeholder="@account1 @account2 account3"
          style={{ width: "100%", boxSizing: "border-box", padding: 8 }}
        />
        <button onClick={run} disabled={loading || !input.trim()} style={{ marginTop: 8, padding: "8px 16px" }}>
          {loading ? "분석 중…" : "분석하기"}
        </button>
        {error && <p style={{ color: "#c00" }}>{error}</p>}
      </div>

      {result && (
        <>
          <div style={card}>
            <h2 style={{ marginTop: 0 }}>AI 분석 리포트</h2>
            <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{result.report}</div>
          </div>

          <div style={card}>
            <h2 style={{ marginTop: 0 }}>떡상 릴스 ({result.viral.length})</h2>
            {result.viral.length === 0 && <p>기준(평소의 2배 이상)을 넘은 릴스가 없습니다.</p>}
            {result.viral.map((r) => (
              <div key={r.permalink} style={{ borderTop: "1px solid #eee", padding: "8px 0" }}>
                <a href={r.permalink} target="_blank" rel="noreferrer">@{r.username}</a>{" "}
                <strong>평소의 {r.viralMultiple.toFixed(1)}배</strong> · 좋아요 {r.likes} · 댓글 {r.comments}
                <div style={{ color: "#555", fontSize: 14 }}>{r.caption.slice(0, 140)}</div>
              </div>
            ))}
            {result.failed.length > 0 && (
              <p style={{ color: "#a60", fontSize: 14 }}>
                조회 실패: {result.failed.map((f) => `@${f.username} (${f.reason})`).join(", ")}
              </p>
            )}
          </div>
        </>
      )}
    </main>
  );
}
