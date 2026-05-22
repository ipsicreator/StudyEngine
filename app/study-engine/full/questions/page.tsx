"use client";

import { useMemo, useState } from "react";
import { FULL_QUESTIONS_24, type FullChoice } from "../../../../lib/ipsidna/fullQuestions";
import { buildFullProfile } from "../../../../lib/ipsidna/fullScoring";
import { calcReliability, RELIABILITY_QUESTIONS_6 } from "../../../../lib/ipsidna/reliability";
import { getEngineTypeFromUrl, getLastPrismEngineType } from "../../../../lib/ipsidna/storage";
import StudyShell from "../../_components/StudyShell";
import styles from "../../study.module.css";

type FullAnswers = Record<string, FullChoice>;

function clampIndex(index: number, max: number) {
  return Math.min(Math.max(index, 0), max);
}

function saveLocal(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

export default function StudyEngineFullQuestionsPage() {
  const total = FULL_QUESTIONS_24.length;
  const [phase, setPhase] = useState<"main" | "gate" | "reliability">("main");

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<FullAnswers>({});

  const [rIndex, setRIndex] = useState(0);
  const [rAnswers, setRAnswers] = useState<Record<string, FullChoice>>({});

  const engineType = useMemo(() => getEngineTypeFromUrl() ?? getLastPrismEngineType(), []);

  const current = FULL_QUESTIONS_24[index];
  const progress = useMemo(() => Math.round(((index + 1) / total) * 100), [index, total]);

  const rCurrent = RELIABILITY_QUESTIONS_6[rIndex];
  const rProgress = useMemo(() => Math.round(((rIndex + 1) / RELIABILITY_QUESTIONS_6.length) * 100), [rIndex]);

  const setChoice = (choice: FullChoice) => {
    setAnswers((prev) => ({ ...prev, [current.id]: choice }));
  };

  const setRChoice = (choice: FullChoice) => {
    setRAnswers((prev) => ({ ...prev, [rCurrent.id]: choice }));
  };

  const canNext = Boolean(answers[current.id]);
  const goPrev = () => setIndex((v) => clampIndex(v - 1, total - 1));
  const goNext = () => setIndex((v) => clampIndex(v + 1, total - 1));

  const rCanNext = Boolean(rAnswers[rCurrent?.id]);
  const rPrev = () => setRIndex((v) => clampIndex(v - 1, RELIABILITY_QUESTIONS_6.length - 1));
  const rNext = () => setRIndex((v) => clampIndex(v + 1, RELIABILITY_QUESTIONS_6.length - 1));

  const finish = async (withReliability: boolean) => {
    const profile = buildFullProfile(answers);
    saveLocal("prism_full_answers", answers);
    saveLocal("prism_full_profile", profile);

    const reliabilitySummary = withReliability ? calcReliability(answers, rAnswers) : null;

    if (withReliability) {
      saveLocal("prism_full_reliability_answers", rAnswers);
      saveLocal("prism_full_reliability_summary", reliabilitySummary);
    } else {
      saveLocal("prism_full_reliability_answers", {});
      saveLocal("prism_full_reliability_summary", null);
    }

    const leadId = (() => {
      try {
        return window.localStorage.getItem("prism_lead_id") || "";
      } catch {
        return "";
      }
    })();

    fetch("/api/study-engine/full/assessment", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        lead_id: leadId || null,
        engine_type: engineType || "",
        answers,
        profile,
        reliability: reliabilitySummary,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok && data?.id) {
          try {
            window.localStorage.setItem("prism_lead_id", String(data.id));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => null);

    window.location.href = engineType ? `/study-engine/full/result?type=${engineType}` : "/study-engine/full/result";
  };

  if (phase === "gate") {
    return (
      <StudyShell brandTitle="학습엔진 (Study Engine) · 본 진단">
        <div className={styles.header} style={{ marginTop: -6 }}>
          <div className={styles.progressWrap}>
            <div className={styles.progressBar} style={{ width: "100%" }} aria-label="진행률 100%" />
          </div>
        </div>

        <section className={styles.editorialCard}>
          <div className={styles.formIntro}>
            <div className={styles.kicker}>OPTIONAL</div>
            <h1 className={styles.formTitle}>정확도 체크 (선택 6문항)</h1>
            <p className={styles.formSub}>약 1분. 결과 신뢰도를 함께 표기합니다. 원치 않으면 바로 결과로 이동하세요.</p>
          </div>
          <div className={styles.rule} aria-hidden="true" />
          <div className={styles.actions} style={{ marginTop: 18 }}>
            <button className={styles.navBtnPrimary} onClick={() => setPhase("reliability")}>
              6문항 진행
            </button>
            <button className={styles.navBtn} onClick={() => finish(false)}>
              건너뛰고 결과 보기
            </button>
          </div>
          <div className={styles.caption}>정답을 맞히는 검사가 아닙니다. 답변의 일관성을 확인하는 단계입니다.</div>
        </section>
      </StudyShell>
    );
  }

  if (phase === "reliability") {
    return (
      <StudyShell brandTitle="학습엔진 (Study Engine) · 정확도 체크">
        <div className={styles.header} style={{ marginTop: -6 }}>
          <div className={styles.progressWrap}>
            <div className={styles.progressBar} style={{ width: `${rProgress}%` }} aria-label={`진행률 ${rProgress}%`} />
          </div>
        </div>

        <section className={styles.editorialCard}>
          <div className={styles.cardTop}>
            <div className={styles.kicker}>
              {rIndex + 1}/{RELIABILITY_QUESTIONS_6.length}
            </div>
            <h1 className={styles.qTitle}>{rCurrent.prompt}</h1>
          </div>

          <div className={styles.choices}>
            {(["A", "B", "C", "D"] as const).map((k) => {
              const picked = rAnswers[rCurrent.id] === k;
              return (
                <button key={k} className={`${styles.choice} ${picked ? styles.choicePicked : ""}`} onClick={() => setRChoice(k)}>
                  <div className={styles.choiceKey}>{k}</div>
                  <div className={styles.choiceText}>{rCurrent.choices[k]}</div>
                </button>
              );
            })}
          </div>

          <div className={styles.nav}>
            <button className={styles.navBtn} onClick={rPrev} disabled={rIndex === 0}>
              이전
            </button>
            {rIndex < RELIABILITY_QUESTIONS_6.length - 1 ? (
              <button className={styles.navBtnPrimary} onClick={rNext} disabled={!rCanNext}>
                다음
              </button>
            ) : (
              <button className={styles.navBtnPrimary} onClick={() => finish(true)} disabled={!rCanNext}>
                결과 보기
              </button>
            )}
          </div>

          <div className={styles.caption}>정답은 없습니다. 답변의 일관성을 확인합니다.</div>
        </section>
      </StudyShell>
    );
  }

  return (
    <StudyShell brandTitle="학습엔진 (Study Engine) · 본 진단">
      <div className={styles.header} style={{ marginTop: -6 }}>
        <div className={styles.progressWrap}>
          <div className={styles.progressBar} style={{ width: `${progress}%` }} aria-label={`진행률 ${progress}%`} />
        </div>
      </div>

      <section className={styles.editorialCard}>
        <div className={styles.cardTop}>
          <div className={styles.kicker}>
            {index + 1}/{total}
          </div>
          <h1 className={styles.qTitle}>{current.prompt}</h1>
        </div>

        <div className={styles.choices}>
          {(["A", "B", "C", "D"] as const).map((k) => {
            const picked = answers[current.id] === k;
            return (
              <button key={k} className={`${styles.choice} ${picked ? styles.choicePicked : ""}`} onClick={() => setChoice(k)}>
                <div className={styles.choiceKey}>{k}</div>
                <div className={styles.choiceText}>{current.choices[k]}</div>
              </button>
            );
          })}
        </div>

        <div className={styles.nav}>
          <button className={styles.navBtn} onClick={goPrev} disabled={index === 0}>
            이전
          </button>
          {index < total - 1 ? (
            <button className={styles.navBtnPrimary} onClick={goNext} disabled={!canNext}>
              다음
            </button>
          ) : (
            <button className={styles.navBtnPrimary} onClick={() => setPhase("gate")} disabled={!canNext}>
              다음
            </button>
          )}
        </div>

        <div className={styles.caption}>성격검사가 아닙니다. 학습 반응 구조를 분석합니다.</div>
      </section>
    </StudyShell>
  );
}
