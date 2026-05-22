"use client";

import { useMemo, useState } from "react";
import styles from "../study.module.css";

type AdminStatus = {
  ok: boolean;
  pocketbase?: { configured: boolean; reachable: boolean };
  pb_url?: string | null;
  leads_collection?: string;
  message?: string;
};

type LeadItem = {
  id: string;
  created: string;
  kind: string;
  student_name: string;
  school_name: string;
  grade: string;
  student_phone: string;
  parent_phone: string;
  email: string;
  status: string;
  question: string;
  source: string;
};

type LeadsResponse = {
  ok: boolean;
  page: number;
  perPage: number;
  totalPages: number;
  totalItems: number;
  items: LeadItem[];
};

function fmtDate(input: string): string {
  if (!input) return "";
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return input;
  return d.toLocaleString("ko-KR", { year: "2-digit", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
}

export default function StudyEngineAdminPage() {
  const [key, setKey] = useState("");
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [leads, setLeads] = useState<LeadsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string>("");
  const [savingError, setSavingError] = useState<string>("");

  const headers = useMemo(() => ({ "x-admin-key": key }), [key]);

  const loadStatus = async () => {
    setLoading(true);
    const res = await fetch("/api/study-engine/admin/status", { headers }).then((r) => r.json()).catch(() => null);
    setStatus(res);
    setLoading(false);
  };

  const loadLeads = async () => {
    setLoading(true);
    const res = await fetch("/api/study-engine/admin/leads?perPage=20&page=1", { headers }).then((r) => r.json()).catch(() => null);
    setLeads(res?.ok ? (res as LeadsResponse) : null);
    setLoading(false);
  };

  const updateLeadStatus = async (id: string, nextStatus: string) => {
    setSavingError("");
    setSavingId(id);
    const res = await fetch("/api/study-engine/admin/leads", {
      method: "PATCH",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify({ id, status: nextStatus }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    setSavingId("");
    if (!res?.ok) {
      setSavingError("상태 변경에 실패했습니다.");
      return;
    }
    setLeads((prev) => {
      if (!prev?.items?.length) return prev;
      return {
        ...prev,
        items: prev.items.map((it) => (it.id === id ? { ...it, status: nextStatus } : it)),
      };
    });
  };

  const downloadCsv = async () => {
    setSavingError("");
    setLoading(true);
    const res = await fetch("/api/study-engine/admin/leads/export?max=2000", { headers }).catch(() => null);
    setLoading(false);
    if (!res?.ok) {
      setSavingError("CSV 다운로드에 실패했습니다.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const filename = res.headers.get("content-disposition")?.match(/filename=\"(.+?)\"/i)?.[1] ?? "study-engine-leads.csv";
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brandRow}>
          <img className={styles.logo} src="/suprema-logo.png" alt="대치수프리마" />
          <div className={styles.brandText}>학습엔진 · 운영(관리)</div>
        </div>
      </header>

      <section className={styles.card}>
        <div className={styles.resultHeader}>
          <div className={styles.kicker}>ADMIN</div>
          <h1 className={styles.resultTitle}>접수/저장 확인</h1>
          <div className={styles.caption}>PocketBase 저장 상태와 최근 접수 데이터를 확인합니다.</div>
        </div>

        <div className={styles.formGrid} style={{ marginTop: 14 }}>
          <label className={styles.field} style={{ gridColumn: "1 / -1" }}>
            <div className={styles.fieldLabel}>관리자 키</div>
            <input className={styles.input} value={key} onChange={(e) => setKey(e.target.value)} placeholder="STUDY_ENGINE_ADMIN_KEY" />
          </label>
        </div>

        <div className={styles.actions} style={{ marginTop: 14 }}>
          <button className={styles.navBtnPrimary} onClick={loadStatus} disabled={loading || !key.trim()}>
            {loading ? "확인 중..." : "저장 상태 확인"}
          </button>
          <button className={styles.secondary} onClick={loadLeads} disabled={loading || !key.trim()}>
            최근 접수 불러오기
          </button>
          <button className={styles.secondary} onClick={downloadCsv} disabled={loading || !key.trim()}>
            CSV 다운로드
          </button>
        </div>

        {savingError ? (
          <div className={styles.caption} style={{ marginTop: 10, color: "#8B1E2D" }}>
            {savingError}
          </div>
        ) : null}

        {status ? (
          <div className={styles.panel} style={{ marginTop: 14 }}>
            <div className={styles.panelTitle}>상태</div>
            <div className={styles.caseTextStrong}>
              PocketBase: {status.pocketbase?.configured ? (status.pocketbase.reachable ? "연결됨" : "연결 불가") : "미설정"}
            </div>
            {status.pb_url ? (
              <div className={styles.caption} style={{ marginTop: 6 }}>
                PB_URL: {status.pb_url}
                {status.leads_collection ? ` / leads: ${status.leads_collection}` : ""}
              </div>
            ) : null}
            {status.message ? <div className={styles.caption} style={{ marginTop: 6 }}>{status.message}</div> : null}
            {!status.pocketbase?.configured ? (
              <div className={styles.caption} style={{ marginTop: 8 }}>
                현재 환경변수에 <strong>PB_URL / PB_ADMIN_EMAIL / PB_ADMIN_PASSWORD</strong>가 없습니다. (Supabase 변수는 저장에 사용하지 않습니다)
              </div>
            ) : null}
          </div>
        ) : null}

        {leads?.items?.length ? (
          <div className={styles.panel} style={{ marginTop: 14 }}>
            <div className={styles.panelTitle}>최근 접수(20)</div>
            <div className={styles.caseGrid} style={{ gridTemplateColumns: "1fr" }}>
              {leads.items.map((it) => (
                <article key={it.id} className={styles.caseCard}>
                  <div className={styles.caseCardTitle}>
                    {it.kind ? `[${it.kind}] ` : ""}
                    {it.student_name || "이름 미기재"} · {it.grade || "-"} · {it.school_name || "-"}
                  </div>
                  <div className={styles.caseRow}>
                    <div className={styles.caseLabel}>일시</div>
                    <div className={styles.caseText}>{fmtDate(it.created)}</div>
                  </div>
                  <div className={styles.caseRow}>
                    <div className={styles.caseLabel}>상태</div>
                    <div className={styles.caseText} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <select
                        className={styles.input}
                        style={{ maxWidth: 220, height: 44 }}
                        value={it.status || "new"}
                        onChange={(e) => updateLeadStatus(it.id, e.target.value)}
                        disabled={savingId === it.id}
                      >
                        <option value="new">new</option>
                        <option value="assigned">assigned</option>
                        <option value="done">done</option>
                      </select>
                      <span className={styles.caption}>{savingId === it.id ? "저장 중..." : ""}</span>
                    </div>
                  </div>
                  <div className={styles.caseRow}>
                    <div className={styles.caseLabel}>연락</div>
                    <div className={styles.caseText}>
                      학부모 {it.parent_phone || "-"} / 학생 {it.student_phone || "-"} / {it.email || "-"}
                    </div>
                  </div>
                  {it.question ? (
                    <div className={styles.caseRow}>
                      <div className={styles.caseLabel}>메모</div>
                      <div className={styles.caseText}>{it.question}</div>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </main>
  );
}
