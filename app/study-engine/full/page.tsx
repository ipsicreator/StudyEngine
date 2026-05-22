"use client";

import Link from "next/link";
import { useMemo } from "react";
import { getEngineTypeFromUrl, getLastPrismEngineType } from "../../../lib/ipsidna/storage";
import styles from "../study.module.css";

export default function StudyEngineFullLanding() {
  const type = useMemo(() => getEngineTypeFromUrl() ?? getLastPrismEngineType(), []);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brandRow}>
          <img className={styles.logo} src="/suprema-logo.png" alt="대치수프리마" />
          <div className={styles.brandText}>학습엔진 · 본 진단(심층)</div>
        </div>
      </header>

      <section className={styles.card}>
        <div className={styles.resultHeader}>
          <div className={styles.kicker}>심층 진단</div>
          <h1 className={styles.resultTitle}>병목 구조를 더 정확히 찾습니다</h1>
          <div className={styles.caption}>조건 읽기, 전환, 추론, 검토, 정리, 페이스, 탐구 — 7개 축으로 병목을 잡습니다.</div>
        </div>

        <div className={styles.actions}>
          <Link className={styles.primary} href={type ? `/study-engine/full/questions?type=${type}` : "/study-engine/full/questions"}>
            본 진단 시작 (24문항)
          </Link>
          <Link className={styles.secondary} href="/study-engine/result">
            약식진단 결과로 돌아가기
          </Link>
        </div>

        <div className={styles.caption}>정답이 아니라 반응 구조를 보는 질문입니다. 부담 없이 체크해주세요.</div>
      </section>
    </main>
  );
}

