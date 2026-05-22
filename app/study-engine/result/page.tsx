"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ENGINE_LABEL, ENGINE_TAGLINE, type EngineType, type PrismAnswers, type PrismScore, resolveEngineType, scoreAnswers } from "../../../lib/ipsidna/questions";
import { CASES_BY_TYPE } from "../../../lib/ipsidna/cases";
import { getStudyEngineLinks } from "../../../lib/studyEngineLinks";
import StudyShell from "../_components/StudyShell";
import styles from "../study.module.css";

type Payload = { answers: PrismAnswers; score: PrismScore; type: EngineType };

function parsePayload(): Payload | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const p = params.get("p");
  if (!p) return null;
  try {
    return JSON.parse(decodeURIComponent(p)) as Payload;
  } catch {
    return null;
  }
}

function normalize(payload: Payload | null): Payload | null {
  if (!payload?.answers) return null;
  const score = scoreAnswers(payload.answers);
  const type = resolveEngineType(score);
  return { answers: payload.answers, score, type };
}

function getSecondType(score: PrismScore, primary: EngineType): EngineType {
  const entries: Array<[EngineType, number]> = [
    ["SEDAN", score.SEDAN],
    ["SUV", score.SUV],
    ["SPORTS", score.SPORTS],
    ["OFFROAD", score.OFFROAD],
  ];
  entries.sort((a, b) => b[1] - a[1]);
  const second = entries.find((e) => e[0] !== primary);
  return (second?.[0] ?? primary) as EngineType;
}

export default function StudyEngineResultPage() {
  const [remotePayload, setRemotePayload] = useState<Payload | null>(null);
  const normalized = useMemo(() => normalize(remotePayload ?? parsePayload()), [remotePayload]);
  const [page, setPage] = useState(0);
  const links = useMemo(() => getStudyEngineLinks(), []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rid = params.get("rid");
    if (!rid) return;
    fetch(`/api/ipsidna-prism/result/${rid}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.ok) return;
        const answers = data.answers as PrismAnswers;
        const score = data.score as PrismScore;
        const type = data.engine_type as EngineType;
        if (!answers) return;
        setRemotePayload({ answers, score, type });
      })
      .catch(() => null);
  }, []);

  if (!normalized) {
    return (
      <StudyShell brandTitle="학습엔진 (Study Engine) · 결과 리포트">
        <section className={styles.editorialCard}>
          <h1 className={styles.qTitle}>결과를 불러올 수 없습니다.</h1>
          <div className={styles.caption}>진단을 다시 진행해주세요.</div>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/study-engine/diagnosis">
              약식진단 다시 시작
            </Link>
          </div>
        </section>
      </StudyShell>
    );
  }

  const { type, score } = normalized;
  const secondType = getSecondType(score, type);
  const cases = CASES_BY_TYPE[type]?.slice(0, 3) ?? [];

  const totalPages = 3;
  const goPrev = () => setPage((p) => Math.max(0, p - 1));
  const goNext = () => setPage((p) => Math.min(totalPages - 1, p + 1));

  return (
    <StudyShell brandTitle="학습엔진 (Study Engine) · 결과 리포트">
      <section className={styles.editorialCard}>
        <div className={styles.resultHeader}>
          <div className={styles.kicker}>
            약식 리포트 {page + 1}/{totalPages}
          </div>
          <h1 className={styles.resultTitle}>{ENGINE_LABEL[type]}</h1>
          <div className={styles.resultSub}>{ENGINE_TAGLINE[type]}</div>
        </div>

        {page === 0 ? (
          <>
            <div className={styles.panel} style={{ marginBottom: 12 }}>
              <div className={styles.panelTitle}>한 줄 진단</div>
              <div className={styles.caseTextStrong}>
                지금은 <strong>{ENGINE_LABEL[type]}</strong> 성향이 가장 강합니다.
              </div>
              <div className={styles.caption} style={{ marginTop: 6 }}>
                2순위: <strong>{ENGINE_LABEL[secondType]}</strong> (점수 차이가 작으면 “혼합형”으로 나타날 수 있습니다)
              </div>
            </div>

            <div className={styles.panel} style={{ marginBottom: 12 }}>
              <div className={styles.panelTitle}>유형 분포(그래프)</div>
              <div className={styles.scoreRow} style={{ marginBottom: 0 }}>
                <div className={styles.scoreItem}>
                  <div className={styles.scoreKey}>세단형</div>
                  <div className={styles.scoreVal}>{score.SEDAN}</div>
                </div>
                <div className={styles.scoreItem}>
                  <div className={styles.scoreKey}>SUV형</div>
                  <div className={styles.scoreVal}>{score.SUV}</div>
                </div>
                <div className={styles.scoreItem}>
                  <div className={styles.scoreKey}>스포츠카형</div>
                  <div className={styles.scoreVal}>{score.SPORTS}</div>
                </div>
                <div className={styles.scoreItem}>
                  <div className={styles.scoreKey}>오프로드형</div>
                  <div className={styles.scoreVal}>{score.OFFROAD}</div>
                </div>
              </div>
              <div className={styles.caption} style={{ marginTop: 10 }}>
                약식은 “방향”입니다. 본 진단(심층)에서 7축으로 병목을 확정합니다.
              </div>
            </div>

            <div className={styles.panel}>
              <div className={styles.panelTitle}>학부모가 바로 보는 포인트</div>
              <ul className={`${styles.list} ${styles.tightList}`}>
                <li>선행을 늘리기 전에 “실수 구조”부터 잡는 게 점수 효율이 큽니다.</li>
                <li>내신은 1문제 실수가 등급을 흔듭니다(검산/체크가 핵심).</li>
                <li>이번 리포트의 목표는 “설명”이 아니라 “2주 안에 체감 변화”입니다.</li>
              </ul>
            </div>
          </>
        ) : page === 1 ? (
          <>
            <div className={styles.panel} style={{ marginBottom: 12 }}>
              <div className={styles.panelTitle}>지금 점수를 깎는 3가지</div>
              <ul className={`${styles.list} ${styles.tightList}`}>
                <li>끝에서 실수가 새는지(단위/부호/조건 누락)</li>
                <li>낯선 유형에서 멈춤 시간이 길어지는지(실전 손해)</li>
                <li>오답 정리가 “재발 방지”로 연결되는지(같은 실수 반복)</li>
              </ul>
              <div className={styles.caption} style={{ marginTop: 8 }}>
                정확한 병목은 본 진단(심층)에서 7개 축으로 확정합니다.
              </div>
            </div>

            <div className={styles.panel} style={{ marginBottom: 12 }}>
              <div className={styles.panelTitle}>2주 처방(바로 실행)</div>
              <ul className={`${styles.list} ${styles.tightList}`}>
                <li>
                  <strong>마지막 10초</strong>: 단위·부호·조건·결론 4줄 체크(실수 제거).
                </li>
                <li>
                  <strong>첫 30초</strong>: 조건 표시 → 핵심 변인 2개 → 그림/식 1개(시작 루틴).
                </li>
                <li>
                  <strong>오답 1줄</strong>: “다음에 막는 체크 1줄”만 기록(긴 정리 금지).
                </li>
                <li>
                  <strong>페이스 고정</strong>: 25분 집중+5분 휴식(하루 2세트)로 누적.
                </li>
              </ul>
            </div>

            <div className={styles.actions}>
              <Link className={styles.primary} href="/study-engine/full">
                본 진단(심층)로 병목 확정
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className={styles.panel} style={{ marginBottom: 12 }}>
              <div className={styles.panelTitle}>사례 (가장 흔한 3개)</div>
              <div className={styles.caseGrid}>
                {cases.map((c) => (
                  <article key={c.title} className={styles.caseCard}>
                    <div className={styles.caseCardTitle}>{c.title}</div>
                    <div className={styles.caseRow}>
                      <div className={styles.caseLabel}>상황</div>
                      <div className={styles.caseText}>{c.context}</div>
                    </div>
                    <div className={styles.caseRow}>
                      <div className={styles.caseLabel}>신호</div>
                      <div className={styles.caseText}>{c.signals.join(" · ")}</div>
                    </div>
                    <div className={styles.caseRow}>
                      <div className={styles.caseLabel}>처방</div>
                      <div className={styles.caseText}>{c.quickFix.join(" / ")}</div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div className={styles.actions}>
              <Link className={styles.primary} href={links.consultPath}>
                심층 상담 신청
              </Link>
              <Link className={styles.primary} href={`/study-engine/full/report?type=${type}`}>
                10p 리포트(심층) 보기
              </Link>
              {links.instagramUrl ? (
                <a className={styles.secondary} href={links.instagramUrl} target="_blank" rel="noreferrer">
                  인스타 영상 보기
                </a>
              ) : null}
              <a className={styles.secondary} href="/ebooks/입시DNA프리즘_학습엔진분석_출판형.pdf" target="_blank" rel="noreferrer">
                이북(PDF) 보기
              </a>
              {links.ebookApplyUrl ? (
                <a className={styles.secondary} href={links.ebookApplyUrl} target="_blank" rel="noreferrer">
                  이북 신청
                </a>
              ) : null}
            </div>

            <div className={styles.caption}>
              약식은 방향입니다. 본 진단(심층)으로 병목을 확정하고, 상담에서 “실행 설계”로 연결합니다.
            </div>
          </>
        )}

        <div className={styles.nav} style={{ marginTop: 16 }}>
          <button className={styles.navBtn} onClick={goPrev} disabled={page === 0}>
            이전
          </button>
          <button className={styles.navBtnPrimary} onClick={goNext} disabled={page === totalPages - 1}>
            다음
          </button>
        </div>
      </section>
    </StudyShell>
  );
}
