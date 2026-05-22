"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ENGINE_LABEL, type EngineType } from "../../../lib/ipsidna/questions";
import { getEngineTypeFromUrl, getLastPrismEngineType } from "../../../lib/ipsidna/storage";
import { getStudyEngineLinks } from "../../../lib/studyEngineLinks";
import styles from "../study.module.css";

type ConsultForm = {
  parent_name: string;
  phone: string;
  email: string;
  student_name: string;
  student_phone: string;
  school: string;
  grade: string;
  message: string;
};

function normalizeType(input: string | null): EngineType {
  if (input === "SEDAN" || input === "SUV" || input === "SPORTS" || input === "OFFROAD") return input;
  return "SEDAN";
}

export default function StudyEngineConsultPage() {
  const engineType = useMemo(() => normalizeType(getEngineTypeFromUrl() ?? getLastPrismEngineType()), []);
  const [submitting, setSubmitting] = useState(false);
  const [doneId, setDoneId] = useState<string>("");
  const links = useMemo(() => getStudyEngineLinks(), []);
  const [form, setForm] = useState<ConsultForm>({
    parent_name: "",
    phone: "",
    email: "",
    student_name: "",
    student_phone: "",
    school: "",
    grade: "",
    message: "",
  });

  const submit = async () => {
    if (!form.parent_name.trim() || !form.phone.trim()) {
      alert("학부모 성함/연락처는 필수입니다.");
      return;
    }
    setSubmitting(true);
    const res = await fetch("/api/study-engine/consult", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, engine_type: engineType }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

    setSubmitting(false);

    if (res?.ok && res?.id) {
      setDoneId(res.id as string);
      return;
    }

    if (links.consultUrl) {
      window.open(links.consultUrl, "_blank", "noreferrer");
      alert("자동 저장 연결이 아직 준비되지 않았습니다. 임시로 구글폼으로 접수를 진행합니다.");
      return;
    }

    alert("접수에 실패했습니다. 잠시 후 다시 시도해주세요.");
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brandRow}>
          <img className={styles.logo} src="/suprema-logo.png" alt="대치수프리마" />
          <div className={styles.brandText}>학습엔진 · 상담 연결</div>
        </div>
      </header>

      <section className={styles.card}>
        <div className={styles.resultHeader}>
          <div className={styles.kicker}>상담 연결</div>
          <h1 className={styles.resultTitle}>심층 상담/코칭 접수</h1>
          <div className={styles.caption}>
            약식 진단은 방향입니다. <strong>{ENGINE_LABEL[engineType]}</strong> 기준으로 본 진단(심층)과 상담 처방까지 연결합니다.
          </div>
        </div>

        {doneId ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>접수 완료</div>
            <div className={styles.caseTextStrong}>정상적으로 접수되었습니다.</div>
            <div className={styles.caption} style={{ marginTop: 8 }}>
              접수번호: {doneId}
            </div>
            <div className={styles.actions} style={{ marginTop: 14 }}>
              <Link className={styles.secondary} href="/study-engine/full/report">
                10p 리포트 보기
              </Link>
              <Link className={styles.secondary} href="/study-engine">
                처음으로
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className={styles.formGrid}>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>학부모 성함 (필수)</div>
            <input className={styles.input} value={form.parent_name} onChange={(e) => setForm((p) => ({ ...p, parent_name: e.target.value }))} />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>연락처 (필수)</div>
            <input className={styles.input} value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>이메일</div>
            <input className={styles.input} value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>학생 이름</div>
            <input className={styles.input} value={form.student_name} onChange={(e) => setForm((p) => ({ ...p, student_name: e.target.value }))} />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>학생 연락처(선택)</div>
            <input className={styles.input} value={form.student_phone} onChange={(e) => setForm((p) => ({ ...p, student_phone: e.target.value }))} />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>학교</div>
            <input className={styles.input} value={form.school} onChange={(e) => setForm((p) => ({ ...p, school: e.target.value }))} />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>학년</div>
            <input className={styles.input} value={form.grade} onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))} />
          </label>
          <label className={styles.field} style={{ gridColumn: "1 / -1" }}>
            <div className={styles.fieldLabel}>메모(선택)</div>
            <textarea
              className={styles.input}
              style={{ minHeight: 110, resize: "vertical" }}
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="상담에서 확인하고 싶은 내용/현재 고민을 간단히 적어주세요."
            />
          </label>
            </div>

            <div className={styles.actions} style={{ marginTop: 14 }}>
              <button className={styles.navBtnPrimary} onClick={submit} disabled={submitting}>
                {submitting ? "접수 중..." : "심층 상담 신청"}
              </button>
              <Link className={styles.secondary} href="/study-engine/full">
                본 진단(심층) 진행
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
