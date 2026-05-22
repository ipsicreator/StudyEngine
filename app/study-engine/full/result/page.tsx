"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { EngineType } from "../../../../lib/ipsidna/questions";
import { getEngineTypeFromUrl, getLastPrismEngineType } from "../../../../lib/ipsidna/storage";
import { getStudyEngineLinks } from "../../../../lib/studyEngineLinks";
import StudyShell from "../../_components/StudyShell";
import styles from "../../study.module.css";

type FullProfile = {
  dimensionScore: Record<string, number>;
  topBottlenecks: Array<{ dimension: string; score: number }>;
  summary: string;
  next2Weeks: string[];
  consultNeed: "low" | "medium" | "high";
};

type ReliabilitySummary = {
  answeredPairs: number;
  matchCount: number;
  score: number;
  level: "high" | "medium" | "low";
} | null;

function loadProfile(): FullProfile | null {
  try {
    const raw = window.localStorage.getItem("prism_full_profile");
    if (!raw) return null;
    return JSON.parse(raw) as FullProfile;
  } catch {
    return null;
  }
}

function loadReliability(): ReliabilitySummary {
  try {
    const raw = window.localStorage.getItem("prism_full_reliability_summary");
    if (!raw) return null;
    return JSON.parse(raw) as ReliabilitySummary;
  } catch {
    return null;
  }
}

const LABEL: Record<string, string> = {
  reading: "조건 읽기",
  representation: "그림·식 전환",
  inference: "개념 연결/응용",
  verification: "실수 방지(검산)",
  organization: "정리/기록 루틴",
  stamina: "집중 지속/페이스",
  exploration: "탐구/확장",
};

export default function StudyEngineFullResultPage() {
  const [profile] = useState<FullProfile | null>(() => loadProfile());
  const [reliability] = useState<ReliabilitySummary>(() => loadReliability());
  const engineType = useMemo(() => (getEngineTypeFromUrl() ?? getLastPrismEngineType()) as EngineType | null, []);
  const links = useMemo(() => getStudyEngineLinks(), []);

  const need = profile?.consultNeed ?? "medium";
  const needText = need === "high" ? "높음" : need === "medium" ? "중간" : "낮음";

  if (!profile) {
    return (
      <StudyShell brandTitle="학습엔진 (Study Engine) · 본 진단 결과">
        <section className={styles.editorialCard}>
          <h1 className={styles.qTitle}>본 진단 결과를 찾을 수 없습니다.</h1>
          <div className={styles.caption}>본 진단을 다시 진행해주세요.</div>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/study-engine/full">
              본 진단 시작
            </Link>
            <Link className={styles.secondary} href="/study-engine/diagnosis">
              약식진단으로
            </Link>
          </div>
        </section>
      </StudyShell>
    );
  }

  const dimensionEntries = Object.entries(profile.dimensionScore) as Array<[string, number]>;
  dimensionEntries.sort((a, b) => b[1] - a[1]);

  return (
    <StudyShell brandTitle="학습엔진 (Study Engine) · 본 진단 결과">
      <section className={styles.editorialCard}>
        <div className={styles.resultHeader}>
          <div className={styles.kicker}>요약</div>
          <h1 className={styles.resultTitle}>학습엔진 진단 요약</h1>
          <div className={styles.note}>
            {profile.summary}
            <div className={styles.caption} style={{ marginTop: 10 }}>
              숫자는 “위험도(0~100)”입니다. 높을수록 해당 영역에서 실수가 늘어날 가능성이 큽니다.
            </div>
          </div>
          {reliability?.answeredPairs ? (
            <div className={styles.caption} style={{ marginTop: 10 }}>
              신뢰도: {reliability.level === "high" ? "높음" : reliability.level === "medium" ? "보통" : "낮음"} ({reliability.matchCount}/
              {reliability.answeredPairs} 일치)
            </div>
          ) : null}
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>학습엔진 지도(그래프)</div>
          <div className={styles.chart} aria-label="학습엔진 위험도 그래프">
            {dimensionEntries.map(([key, value]) => {
              const label = LABEL[key] || key;
              const fillClass = value >= 70 ? styles.barFillHigh : value >= 45 ? styles.barFillWarn : styles.barFill;
              return (
                <div key={key} className={styles.barRow}>
                  <div className={styles.barLabel}>{label}</div>
                  <div className={styles.barTrack} role="img" aria-label={`${label} ${value}점`}>
                    <div className={`${styles.barFill} ${fillClass}`} style={{ width: `${value}%` }} />
                  </div>
                  <div className={styles.barValue}>{value}</div>
                </div>
              );
            })}
          </div>
          <div className={styles.caption} style={{ marginTop: 10 }}>
            상위 2~3개 영역만 먼저 바꿔도 체감 변화가 빠릅니다.
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>상담 권장도</div>
          <div className={styles.caseTextStrong}>
            심층 상담 권장: {needText}{" "}
            <span className={styles.pillTag}>{need === "high" ? "개입 필요" : need === "medium" ? "정리 권장" : "유지 관리"}</span>
          </div>
          <div className={styles.caption}>권장도가 높을수록 ‘학습 구조’가 성적을 흔드는 구간일 가능성이 큽니다.</div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>주의 구간 TOP 3</div>
          <div className={styles.scoreRow}>
            {profile.topBottlenecks.map((t) => (
              <div key={t.dimension} className={styles.scoreItem}>
                <div className={styles.scoreKey}>{LABEL[t.dimension] || t.dimension}</div>
                <div className={styles.scoreVal}>{t.score}</div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>바로 바꾸는 2주 처방</div>
          <ul className={styles.list}>
            {profile.next2Weeks.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div className={styles.actions}>
          <Link className={styles.primary} href={links.consultPath}>
            심층 상담 신청
          </Link>
          <Link className={styles.primary} href={engineType ? `/study-engine/full/report?type=${engineType}` : "/study-engine/full/report"}>
            심화 리포트(10p)
          </Link>
          {links.instagramUrl ? (
            <a className={styles.secondary} href={links.instagramUrl} target="_blank" rel="noreferrer">
              인스타그램
            </a>
          ) : null}
        </div>
      </section>
    </StudyShell>
  );
}
