"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ENGINE_LABEL, type EngineType } from "../../../lib/ipsidna/questions";
import { TOOLKIT_BY_TYPE } from "../../../lib/ipsidna/toolkit";
import StudyShell from "../_components/StudyShell";
import styles from "../study.module.css";

function parseType(): EngineType {
  if (typeof window === "undefined") return "SEDAN";
  const t = new URLSearchParams(window.location.search).get("type");
  if (t === "SEDAN" || t === "SUV" || t === "SPORTS" || t === "OFFROAD") return t;
  return "SEDAN";
}

export default function StudyEngineToolkitInternalPage() {
  const type = useMemo(() => parseType(), []);
  const kit = TOOLKIT_BY_TYPE[type];

  return (
    <StudyShell brandTitle="학습엔진 (Study Engine) · 컨설턴트 툴킷(내부용)">
      <section className={styles.editorialCard}>
        <div className={styles.resultHeader}>
          <div className={styles.kicker}>내부 자료</div>
          <h1 className={styles.resultTitle}>{ENGINE_LABEL[type]}</h1>
          <div className={styles.note}>{kit.goal}</div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>포지셔닝(설명 문장)</div>
          <div className={styles.caseTextStrong}>{kit.positioning}</div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>핵심 포커스</div>
          <ul className={styles.list}>
            {kit.focus.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>레드 플래그</div>
          <ul className={styles.list}>
            {kit.redFlags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>상담 질문</div>
          <ul className={styles.list}>
            {kit.questions.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className={styles.caption}>상담에서 “이 케이스 맞나요?”로 확인한 뒤, 전환 문장을 그대로 사용하세요.</div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>사례(대화용)</div>
          <div className={styles.caseGrid}>
            {kit.cases.map((c) => (
              <article key={c.title} className={styles.caseCard}>
                <div className={styles.caseCardTitle}>{c.title}</div>

                <div className={styles.caseRow}>
                  <div className={styles.caseLabel}>신호</div>
                  <div className={styles.caseText}>{c.signals.join(" · ")}</div>
                </div>
                <div className={styles.caseRow}>
                  <div className={styles.caseLabel}>진단</div>
                  <div className={styles.caseText}>{c.diagnosis}</div>
                </div>
                <div className={styles.caseRow}>
                  <div className={styles.caseLabel}>코칭</div>
                  <div className={styles.caseText}>{c.coaching}</div>
                </div>
                <div className={styles.caseRow}>
                  <div className={styles.caseLabel}>전환</div>
                  <div className={styles.caseTextStrong}>{c.transitionLine}</div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>4주 플랜(요약)</div>
          <ol className={styles.ordered}>
            {kit.plan4w.map((p) => (
              <li key={p.week}>
                <strong>{p.week}</strong>: {p.actions.join(" · ")}
              </li>
            ))}
          </ol>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>마무리 문장</div>
          <ul className={styles.list}>
            {kit.closing.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div className={styles.actions}>
          <Link className={styles.secondary} href="/study-engine/diagnosis">
            약식진단으로
          </Link>
        </div>
      </section>
    </StudyShell>
  );
}

