"use client";

import { useMemo, useState } from "react";
import { PRISM_QUESTIONS, type PrismAnswers, resolveEngineType, scoreAnswers } from "../../../lib/ipsidna/questions";
import styles from "../study.module.css";
import StudyShell from "../_components/StudyShell";

function clampIndex(index: number, max: number) {
  return Math.min(Math.max(index, 0), max);
}

type LeadForm = {
  name: string;
  school: string;
  grade: string;
  student_phone: string;
  parent_phone: string;
  email: string;
};

function validateLeadForm(form: LeadForm): string | null {
  if (!form.name.trim()) return "이름을 입력해 주세요.";
  if (!form.school.trim()) return "학교(초/중)를 입력해 주세요.";
  if (!form.grade.trim()) return "학년을 입력해 주세요.";
  if (!form.parent_phone.trim()) return "학부모 연락처를 입력해 주세요.";
  if (!form.email.trim()) return "이메일을 입력해 주세요.";
  return null;
}

export default function StudyEngineDiagnosisPage() {
  const total = PRISM_QUESTIONS.length;
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<PrismAnswers>({});
  const [submitting, setSubmitting] = useState(false);
  const [leadId, setLeadId] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem("prism_lead_id") || "";
  });
  const [leadForm, setLeadForm] = useState<LeadForm>({
    name: "",
    school: "",
    grade: "",
    student_phone: "",
    parent_phone: "",
    email: "",
  });

  const current = PRISM_QUESTIONS[index];
  const progress = useMemo(() => Math.round(((index + 1) / total) * 100), [index, total]);

  const setChoice = (choice: "A" | "B" | "C" | "D") => {
    setAnswers((prev) => ({ ...prev, [current.id]: choice }));
  };

  const canNext = Boolean(answers[current.id]);
  const goPrev = () => setIndex((v) => clampIndex(v - 1, total - 1));
  const goNext = () => setIndex((v) => clampIndex(v + 1, total - 1));

  const submitLead = async () => {
    const message = validateLeadForm(leadForm);
    if (message) {
      alert(message);
      return;
    }

    setSubmitting(true);
    const res = await fetch("/api/ipsidna-prism/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(leadForm),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    setSubmitting(false);

    if (res?.ok && res?.id) {
      setLeadId(res.id as string);
      try {
        window.localStorage.setItem("prism_lead_id", res.id as string);
      } catch {
        // ignore
      }
      return;
    }

    alert("정보 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.");
  };

  const finish = async () => {
    const score = scoreAnswers(answers);
    const type = resolveEngineType(score);
    const payload = encodeURIComponent(JSON.stringify({ answers, score, type }));

    try {
      window.localStorage.setItem("prism_last_payload", payload);
    } catch {
      // ignore
    }

    setSubmitting(true);
    const submitted = await fetch("/api/ipsidna-prism/assessment", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lead_id: leadId, answers }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    setSubmitting(false);

    if (submitted?.ok && submitted?.id) {
      window.location.href = `/study-engine/result?rid=${submitted.id}&p=${payload}`;
      return;
    }

    window.location.href = `/study-engine/result?p=${payload}`;
  };

  if (!leadId) {
    const typeCards = [
      { key: "sedan", title: "세단형", sub: "( 기본기·누적형)", src: "/study-engine/types/sedan.svg", cls: styles.typeCardSedan },
      { key: "suv", title: "SUV형", sub: "( 이해·연결형)", src: "/study-engine/types/suv.svg", cls: styles.typeCardSuv },
      { key: "sports", title: "스포츠카형", sub: "( 실전·승부형)", src: "/study-engine/types/sports.svg", cls: styles.typeCardSports },
      { key: "offroad", title: "오프로드형", sub: "( 탐구·변환형)", src: "/study-engine/types/offroad.svg", cls: styles.typeCardOffroad },
    ] as const;

    return (
      <StudyShell brandTitle="학습엔진 (Study Engine) 진단">
        <section className={styles.editorialCard}>
          <div className={styles.split}>
            <aside>
              <div className={styles.asideLabel}>ABOUT</div>
              <h2 className={styles.asideTitle}>성격검사가 아닙니다.</h2>
              <p className={styles.asideBody}>
                막히는 지점을 찾는 진단이 아니라, <strong>바꾸는 처방</strong>입니다.
                <br />
                아이의 학습 반응 구조를 분석해, 오늘부터 적용할 학습법과 환경 교정을 제시합니다.
              </p>

              <div className={styles.typeGallery} aria-label="유형 아이캐처">
                {typeCards.map((t) => (
                  <div key={t.key} className={`${styles.typeCard} ${t.cls}`}>
                    <img className={styles.typeImg} src={t.src} alt={`${t.title}${t.sub} 아이캐처`} />
                    <div className={styles.typeCaption}>
                      <span className={styles.typeK}>{t.title}</span>
                      <span className={styles.typeS}>{t.sub}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className={styles.monoHint}>
                24문항 · A/B/C/D 선택 · 3페이지 요약 리포트
                <br />
                유형은 ‘차 비유’로 설명하지만, 진단은 학습 반응 구조(성격검사 아님)를 봅니다.
              </div>
            </aside>

            <div className={styles.leadDivider} aria-hidden="true" />

            <div>
              <div className={styles.formIntro}>
                <div className={styles.kicker}>DIAGNOSIS</div>
                <h1 className={styles.formTitle}>기본 정보 입력</h1>
                <p className={styles.formSub}>약식진단 → 결과 리포트 → 심층 상담(선택)으로 연결됩니다.</p>
              </div>

              <div className={styles.rule} aria-hidden="true" />

              <div className={styles.formGrid}>
                <label className={styles.field}>
                  <div className={styles.fieldLabel}>이름</div>
                  <input className={styles.inputUnderline} value={leadForm.name} onChange={(e) => setLeadForm((p) => ({ ...p, name: e.target.value }))} placeholder="예: 김OO" />
                </label>
                <label className={styles.field}>
                  <div className={styles.fieldLabel}>학교(초/중)</div>
                  <input
                    className={styles.inputUnderline}
                    value={leadForm.school}
                    onChange={(e) => setLeadForm((p) => ({ ...p, school: e.target.value }))}
                    placeholder="예: 대치초 / 대치중"
                  />
                </label>
                <label className={styles.field}>
                  <div className={styles.fieldLabel}>학년</div>
                  <input className={styles.inputUnderline} value={leadForm.grade} onChange={(e) => setLeadForm((p) => ({ ...p, grade: e.target.value }))} placeholder="예: 초6 / 중1" />
                </label>
                <label className={styles.field}>
                  <div className={styles.fieldLabel}>학생 연락처(선택)</div>
                  <input
                    className={styles.inputUnderline}
                    value={leadForm.student_phone}
                    onChange={(e) => setLeadForm((p) => ({ ...p, student_phone: e.target.value }))}
                    placeholder="선택 입력"
                  />
                </label>
                <label className={styles.field}>
                  <div className={styles.fieldLabel}>학부모 연락처</div>
                  <input
                    className={styles.inputUnderline}
                    value={leadForm.parent_phone}
                    onChange={(e) => setLeadForm((p) => ({ ...p, parent_phone: e.target.value }))}
                    placeholder="필수 입력"
                  />
                </label>
                <label className={styles.field}>
                  <div className={styles.fieldLabel}>이메일</div>
                  <input
                    className={styles.inputUnderline}
                    value={leadForm.email}
                    onChange={(e) => setLeadForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="필수 입력"
                  />
                </label>
              </div>

              <div className={styles.actions} style={{ marginTop: 18 }}>
                <button className={styles.navBtnPrimary} onClick={submitLead} disabled={submitting}>
                  {submitting ? "저장 중..." : "약식진단 시작"}
                </button>
                <div className={styles.caption}>최소 정보만 받습니다. (학생 연락처는 선택)</div>
              </div>
            </div>
          </div>
        </section>
      </StudyShell>
    );
  }

  return (
    <StudyShell brandTitle="학습엔진 (Study Engine) 진단">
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
            <button className={styles.navBtnPrimary} onClick={finish} disabled={!canNext || submitting}>
              {submitting ? "저장 중..." : "결과 보기"}
            </button>
          )}
        </div>

        <div className={styles.caption}>정답은 없습니다. 아이의 학습 반응 구조를 확인합니다.</div>
      </section>
    </StudyShell>
  );
}
