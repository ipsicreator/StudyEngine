"use client";

import Link from "next/link";
import StudyShell from "../_components/StudyShell";
import styles from "../study.module.css";

export default function StudyEngineToolkitPage() {
  return (
    <StudyShell brandTitle="학습엔진 (Study Engine)">
      <section className={styles.editorialCard}>
        <div className={styles.resultHeader}>
          <div className={styles.kicker}>안내</div>
          <h1 className={styles.resultTitle}>컨설턴트 전용 자료</h1>
          <div className={styles.note}>상담 툴킷은 내부 상담용 자료입니다. 사용자에게 공개되지 않습니다.</div>
        </div>

        <div className={styles.actions}>
          <Link className={styles.primary} href="/study-engine/diagnosis">
            약식진단으로
          </Link>
          <Link className={styles.secondary} href="/study-engine/consult">
            심층 상담 신청
          </Link>
        </div>

        <div className={styles.caption}>내부 접속 경로: `/study-engine/toolkit-internal`</div>
      </section>
    </StudyShell>
  );
}
