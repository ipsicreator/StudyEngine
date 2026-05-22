"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { getStudyEngineLinks } from "../../../lib/studyEngineLinks";
import styles from "../study.module.css";

type ApplyForm = {
  parent_name: string;
  phone: string;
  student_name: string;
  school_name: string;
  grade: string;
  email: string;
};

const EBOOK_PDF_PATH = "/ebooks/입시DNA프리즘_학습엔진분석_출판형.pdf";

export default function StudyEngineEbookApplyPage() {
  const links = useMemo(() => getStudyEngineLinks(), []);
  const [form, setForm] = useState<ApplyForm>({
    parent_name: "",
    phone: "",
    student_name: "",
    school_name: "",
    grade: "",
    email: "",
  });

  const submitMode = (process.env.NEXT_PUBLIC_CONSULT_SUBMIT_MODE ?? "local").toLowerCase(); // "local" | "server"

  const submit = async () => {
    if (!form.parent_name.trim() || !form.phone.trim()) {
      alert("학부모 성함/연락처는 필수입니다.");
      return;
    }

    if (submitMode !== "server") {
      if (links.ebookApplyUrl) window.open(links.ebookApplyUrl, "_blank", "noopener,noreferrer");
      else window.location.href = "/study-engine/consult";
      return;
    }

    const res = await fetch("/api/study-engine/consult", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        parent_name: form.parent_name,
        phone: form.phone,
        email: form.email,
        student_name: form.student_name,
        school: form.school_name,
        grade: form.grade,
        message: "이북 신청",
        engine_type: "",
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);

    if (!res?.ok) {
      alert("접수에 실패했습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    if (links.ebookApplyUrl) window.open(links.ebookApplyUrl, "_blank", "noopener,noreferrer");
    else window.location.href = "/study-engine/consult";
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brandRow}>
          <img className={styles.logo} src="/suprema-logo.png" alt="대치수프리마 suprima" />
          <div className={styles.brandText}>학습엔진 | 이북 신청</div>
        </div>
      </header>

      <section className={styles.card}>
        <div className={styles.resultHeader}>
          <div className={styles.kicker}>EBOOK</div>
          <h1 className={styles.resultTitle}>출판형 PDF 신청</h1>
          <div className={styles.caption}>신청 후 약식진단 → 결과리포트 → 상담까지 연결됩니다.</div>
        </div>

        <div className={styles.formGrid}>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>학부모 성함 (필수)</div>
            <input className={styles.input} value={form.parent_name} onChange={(e) => setForm((p) => ({ ...p, parent_name: e.target.value }))} />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>연락처 (문자 수신, 필수)</div>
            <input className={styles.input} value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>학생 이름</div>
            <input className={styles.input} value={form.student_name} onChange={(e) => setForm((p) => ({ ...p, student_name: e.target.value }))} />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>학교(초/중)</div>
            <input className={styles.input} value={form.school_name} onChange={(e) => setForm((p) => ({ ...p, school_name: e.target.value }))} placeholder="예: 대치초 / 대치중" />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>학년</div>
            <input className={styles.input} value={form.grade} onChange={(e) => setForm((p) => ({ ...p, grade: e.target.value }))} placeholder="예: 초6 / 중1" />
          </label>
          <label className={styles.field}>
            <div className={styles.fieldLabel}>이메일</div>
            <input className={styles.input} value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} placeholder="선택 입력" />
          </label>
        </div>

        <div className={styles.actions} style={{ marginTop: 14 }}>
          <button className={styles.navBtnPrimary} onClick={submit}>
            이북 신청하기
          </button>
          <a className={styles.secondary} href={EBOOK_PDF_PATH} target="_blank" rel="noreferrer" download>
            PDF 다운로드
          </a>
          {links.instagramUrl ? (
            <a className={styles.secondary} href={links.instagramUrl} target="_blank" rel="noreferrer">
              인스타 영상 보기
            </a>
          ) : null}
        </div>

        <div className={styles.actions} style={{ marginTop: 10 }}>
          <Link className={styles.secondary} href="/study-engine/diagnosis">
            약식진단 시작
          </Link>
          <Link className={styles.secondary} href="/study-engine">
            홈으로
          </Link>
        </div>

        <div className={styles.panel} style={{ marginTop: 14 }}>
          <div className={styles.panelTitle}>센터 정보</div>
          <ul className={styles.list}>
            <li>대치수프리마 입시&코칭센터 (suprima)</li>
            <li>대표: 이기욱 대표컨설턴트</li>
            <li>연락처: 010-2370-1077 (문자 전송)</li>
            <li>소재지: 서울시 강남구 테헤란로 326 B1F</li>
            <li>네이버 밴드: band.us/@suprima</li>
            <li>블로그: blog.naver.com/gouniv_hifive</li>
            <li>인스타그램: @suprima_ipsicreator</li>
          </ul>
        </div>
      </section>
    </main>
  );
}

