"use client";

import Link from "next/link";
import { useMemo } from "react";
import { getStudyEngineLinks } from "../../lib/studyEngineLinks";
import styles from "./study.module.css";

export default function StudyEngineLanding() {
  const links = useMemo(() => getStudyEngineLinks(), []);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brandRow}>
          <img className={styles.logo} src="/suprema-logo.png" alt="대치수프리마 suprima" />
          <div className={styles.brandText}>학습엔진 (Study Engine)</div>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <h1 className={styles.title}>학습엔진 분석</h1>
          <p className={styles.subtitle}>입시DNA프리즘</p>
          <p className={styles.tagline}>
            대학입시와 진로를 결정하는
            <br />
            아이 성장 분석 시스템
          </p>

          <div className={styles.note}>
            <strong>막히는 지점을 찾는 진단이 아니라, 바꾸는 처방입니다.</strong>
            <br />
            아이의 학습엔진을 분석해 학습방법·생활환경을 재설계하고, 2주 실행안으로 교정합니다.
          </div>

          <div className={styles.actions}>
            <Link className={styles.primary} href="/study-engine/diagnosis">
              약식진단 시작 (24문항)
            </Link>

            {links.ebookApplyUrl ? (
              <a className={styles.secondary} href={links.ebookApplyUrl} target="_blank" rel="noreferrer">
                이북 신청(구글폼)
              </a>
            ) : (
              <Link className={styles.secondary} href="/study-engine/ebook">
                이북 신청
              </Link>
            )}

            {links.instagramUrl ? (
              <a className={styles.secondary} href={links.instagramUrl} target="_blank" rel="noreferrer">
                인스타 영상 보기
              </a>
            ) : null}
          </div>

          <div className={styles.meta}>
            대상: 초등 3~6 중심 / 초6~중1 전환기 학부모
            <br />
            결과 유형: 세단형 · SUV형 · 스포츠카형 · 오프로드형
          </div>
        </div>
      </section>
    </main>
  );
}
