"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { EngineType } from "../../../../lib/ipsidna/questions";
import { ENGINE_LABEL } from "../../../../lib/ipsidna/questions";
import { getEngineTypeFromUrl, getLastPrismEngineType } from "../../../../lib/ipsidna/storage";
import { REPORT_BY_TYPE } from "../../../../lib/ipsidna/reportContent";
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

function loadProfile(): FullProfile | null {
  try {
    const raw = window.localStorage.getItem("prism_full_profile");
    if (!raw) return null;
    return JSON.parse(raw) as FullProfile;
  } catch {
    return null;
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function parseType(): EngineType {
  const t = getEngineTypeFromUrl() ?? getLastPrismEngineType();
  if (t === "SEDAN" || t === "SUV" || t === "SPORTS" || t === "OFFROAD") return t;
  return "SEDAN";
}

const DIM_LABEL: Record<string, string> = {
  reading: "조건 읽기",
  representation: "그림·식 전환",
  inference: "개념 연결/응용",
  verification: "실수 방지(검산)",
  organization: "정리/기록 루틴",
  stamina: "집중 지속/페이스",
  exploration: "탐구/확장",
};

function splitLabel(label: string): { main: string; sub: string } {
  const i = label.indexOf("(");
  if (i < 0) return { main: label, sub: "" };
  return { main: label.slice(0, i).trim(), sub: label.slice(i).trim() };
}

function take<T>(arr: T[], n: number): T[] {
  return (arr || []).slice(0, Math.max(0, n));
}

function Bar({ value }: { value: number }) {
  const v = clamp(Math.round(value || 0), 0, 100);
  return (
    <div style={{ height: 10, borderRadius: 999, overflow: "hidden", background: "rgba(18,18,20,0.08)" }}>
      <div style={{ height: "100%", width: `${v}%`, background: "#121214" }} />
    </div>
  );
}

export default function StudyEngineFullReportPage() {
  const type = useMemo(() => parseType(), []);
  const content = REPORT_BY_TYPE[type];
  const profile = useMemo(() => loadProfile(), []);
  const [page, setPage] = useState(0);
  const links = useMemo(() => getStudyEngineLinks(), []);

  const totalPages = 10;
  const goPrev = () => setPage((p) => clamp(p - 1, 0, totalPages - 1));
  const goNext = () => setPage((p) => clamp(p + 1, 0, totalPages - 1));

  const need = profile?.consultNeed ?? "medium";
  const needText = need === "high" ? "높음" : need === "medium" ? "중간" : "낮음";
  const labelParts = splitLabel(ENGINE_LABEL[type]);
  const typeSvg = `/study-engine/types/${type === "SEDAN" ? "sedan" : type === "SUV" ? "suv" : type === "SPORTS" ? "sports" : "offroad"}.svg`;

  return (
    <StudyShell brandTitle="학습엔진 (Study Engine) · 심화 리포트(10p)">
      <section className={`${styles.editorialCard} ${styles.reportFrame}`}>
        <div className={styles.resultHeader}>
          <div className={styles.kicker}>
            리포트 {page + 1}/{totalPages}
          </div>
          <h1 className={styles.resultTitle}>{labelParts.main}</h1>
          {labelParts.sub ? <div className={styles.resultSub}>{labelParts.sub}</div> : null}
          <div className={styles.caption}>내신·수행·서술형·진로(고교 유형)까지 연결하는 심화 리포트입니다.</div>
        </div>

        <div className={styles.reportBody}>
        {page === 0 ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>0. 표지 요약</div>
            <div className={styles.caseTextStrong}>{content.oneLine}</div>
            <div className={styles.typeGallery} aria-label="유형 아이캐처" style={{ marginTop: 12 }}>
              <div className={`${styles.typeCard} ${styles.typeHero}`}>
                <img className={styles.typeImg} src={typeSvg} alt={`${ENGINE_LABEL[type]} 아이캐처`} />
                <div className={styles.typeCaption}>
                  <span className={styles.typeK}>{labelParts.main}</span>
                  {labelParts.sub ? <span className={styles.typeS}>{labelParts.sub}</span> : null}
                </div>
              </div>
              <div className={styles.typeCard}>
                <img className={styles.typeImg} src="/study-engine/types/suv.svg" alt="SUV형( 이해·연결형) 아이캐처" />
              </div>
              <div className={styles.typeCard}>
                <img className={styles.typeImg} src="/study-engine/types/sports.svg" alt="스포츠카형( 실전·승부형) 아이캐처" />
              </div>
              <div className={styles.typeCard}>
                <img className={styles.typeImg} src="/study-engine/types/offroad.svg" alt="오프로드형( 탐구·변환형) 아이캐처" />
              </div>
            </div>
            <ul className={`${styles.list} ${styles.tightList}`} style={{ marginTop: 10 }}>
              {take(content.safeToneLines, 3).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            {profile ? (
              <div className={styles.panel} style={{ marginTop: 14 }}>
                <div className={styles.panelTitle}>핵심 지표(요약)</div>
                <div className={styles.caption}>
                  상담 권장도: <strong>{needText}</strong> · 상위 병목:{" "}
                  <strong>{profile.topBottlenecks.map((t) => DIM_LABEL[t.dimension] || t.dimension).join(" / ")}</strong>
                </div>
              </div>
            ) : null}

            <div className={styles.callout} style={{ marginTop: 12 }}>
              <div className={styles.calloutK}>컨설턴트 메모</div>
              <p className={styles.calloutV}>
                “선행을 더하기 전에, <b>실수 구조</b>부터 잡는 게 점수 효율이 큽니다. 2주만 ‘체크 루틴’을 고정하면 체감이 납니다.”
              </p>
            </div>
          </div>
        ) : page === 1 ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>1. 엔진 강점</div>
            <div className={styles.twoCol}>
              <div className={styles.callout}>
                <div className={styles.calloutK}>핵심 한 문장</div>
                <p className={styles.calloutV}>이 아이는 “기본기”가 아니라 “점수화 루틴”이 필요합니다.</p>
              </div>
              <div className={styles.quoteBox}>
                <p className={styles.quote}>
                  학부모 상담에서 자주 듣는 말: <b>“집에서는 잘 하는데 시험만 보면 실수가 나요.”</b>
                  <br />
                  해답은 ‘더 공부’가 아니라 <b>마지막 10초 체크</b>입니다.
                </p>
              </div>
            </div>
            <ul className={`${styles.list} ${styles.tightList}`} style={{ marginTop: 10 }}>
              {take(content.engineStrength, 6).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        ) : page === 2 ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>2. 흔한 병목(체감되는 지점)</div>
            <ul className={`${styles.list} ${styles.tightList}`}>
              {take(content.likelyBottlenecks, 6).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className={styles.caption} style={{ marginTop: 10 }}>
              상담 권장도: <strong>{needText}</strong>
            </div>
            <div className={styles.callout} style={{ marginTop: 12 }}>
              <div className={styles.calloutK}>바로 체크</div>
              <p className={styles.calloutV}>“아는 문제를 틀리는 패턴”이 2주 이상 반복되면, 그건 실력이 아니라 구조입니다.</p>
            </div>
          </div>
        ) : page === 3 ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>3. 학습엔진 진단 지표(7축)</div>
            {profile ? (
              <div style={{ display: "grid", gap: 10 }}>
                {Object.entries(profile.dimensionScore || {}).map(([k, v]) => (
                  <div key={k}>
                    <div className={styles.caption} style={{ marginBottom: 6 }}>
                      <strong style={{ color: "#1a1a1e" }}>{DIM_LABEL[k] || k}</strong> · 위험도 {Math.round(v)} / 100
                    </div>
                    <Bar value={Number(v)} />
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.caption}>본 진단 결과가 없으면 7축은 표시되지 않습니다. 먼저 본 진단을 진행해주세요.</div>
            )}
          </div>
        ) : page === 4 ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>4. 과목 전략(수학)</div>
            <div className={styles.caseTextStrong}>{content.subjectTips.math.title}</div>
            <div className={styles.quoteBox} style={{ marginTop: 10 }}>
              <p className={styles.quote}>
                상담실 키워드: <b>“내신은 한 문제 실수가 등급을 흔듭니다.”</b> → 실수 제거(체크/검산)가 1순위입니다.
              </p>
            </div>
            <ul className={`${styles.list} ${styles.tightList}`} style={{ marginTop: 10 }}>
              {take(content.subjectTips.math.bullets, 5).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        ) : page === 5 ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>5. 과목 전략(국어/영어/과학)</div>
            <div className={styles.grid} style={{ marginTop: 10 }}>
              {(["korean", "english", "science"] as const).map((k) => (
                <div key={k} className={styles.panel}>
                  <div className={styles.panelTitle}>{content.subjectTips[k].title}</div>
                  <ul className={`${styles.list} ${styles.tightList}`}>
                    {take(content.subjectTips[k].bullets, 4).map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <div className={styles.caption} style={{ marginTop: 8 }}>
                    포인트: “많이”가 아니라 “채점 포인트”를 맞추는 구조입니다.
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : page === 6 ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>6. 초등 수학에서 갈리는 지점</div>
            <div className={styles.callout} style={{ marginBottom: 12 }}>
              <div className={styles.calloutK}>전환기 경고</div>
              <p className={styles.calloutV}>초6~중1은 “선행”보다 “엔진”이 갈립니다. 엔진이 흔들리면 고등까지 누적됩니다.</p>
            </div>
            <ul className={`${styles.list} ${styles.tightList}`}>
              {take(content.elementaryMathPivot, 5).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className={styles.caption} style={{ marginTop: 10 }}>
              초3~6은 ‘엔진이 고정되는 시기’입니다. 지금의 루틴이 중등/고등까지 누적됩니다.
            </div>
          </div>
        ) : page === 7 ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>7. 수행평가/탐구 활동</div>
            <div className={styles.quoteBox} style={{ marginBottom: 10 }}>
              <p className={styles.quote}>
                수행평가의 본질: <b>“열심히”가 아니라 “채점 기준(평가 기준표)”</b>입니다. 기준을 맞추면 점수가 나옵니다.
              </p>
            </div>
            <ul className={`${styles.list} ${styles.tightList}`}>
              {take(content.performanceAndInquiry, 5).map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        ) : page === 8 ? (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>8. 경시/영재 전략 + 고교 유형 매칭</div>
            <div className={styles.panel} style={{ marginBottom: 12 }}>
              <div className={styles.panelTitle}>경시/영재</div>
              <ul className={`${styles.list} ${styles.tightList}`}>
                {take(content.contestAndGifted, 4).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className={styles.panel}>
              <div className={styles.panelTitle}>고교 유형 매칭(가이드)</div>
              <ul className={`${styles.list} ${styles.tightList}`}>
                {content.highSchoolMatching.map((t) => (
                  <li key={t.track}>
                    <strong>{t.label}</strong> · {t.fit === "good" ? "추천" : t.fit === "caution" ? "주의" : "조건부"}
                    <div className={styles.caption} style={{ marginTop: 6 }}>
                      {t.notes.join(" / ")}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className={styles.panel}>
            <div className={styles.panelTitle}>9. 부모 개입 레버 + 다음 액션</div>
            <div className={styles.panel} style={{ marginBottom: 12 }}>
              <div className={styles.panelTitle}>부모 레버(개입을 ‘설계’로)</div>
              <ul className={`${styles.list} ${styles.tightList}`}>
                {take(content.parentLevers, 6).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className={styles.actions}>
              <Link className={styles.primary} href={links.consultPath}>
                심층 상담 신청
              </Link>
              <Link className={styles.secondary} href="/study-engine/full/result">
                본 진단 결과로
              </Link>
              {links.instagramUrl ? (
                <a className={styles.secondary} href={links.instagramUrl} target="_blank" rel="noreferrer">
                  인스타 영상 보기
                </a>
              ) : null}
            </div>
            <div className={styles.caption} style={{ marginTop: 10 }}>
              “리포트의 종착점은 이북이 아니라 진단→상담입니다.” 리포트는 행동으로 연결될 때 의미가 생깁니다.
            </div>
          </div>
        )}
        </div>

        <div className={styles.reportFooter}>
          <div className={styles.footerLeft}>
            대치수프리마 입시&코칭 센터 · 학습엔진(Study Engine) 진단
            <br />
            본 리포트는 상담을 대체하지 않으며, 실행 설계를 돕기 위한 자료입니다.
          </div>
          <div className={styles.footerRight}>
            PAGE {String(page + 1).padStart(2, "0")} / {String(totalPages).padStart(2, "0")}
          </div>
        </div>

        <div className={styles.nav} style={{ marginTop: 14 }}>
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
