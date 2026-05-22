"use client";

import type { ReactNode } from "react";
import styles from "../study.module.css";

type Props = {
  brandTitle?: string;
  logoSrc?: string;
  children: ReactNode;
};

export default function StudyShell({ brandTitle = "학습엔진 (Study Engine)", logoSrc = "/suprema-logo.png", children }: Props) {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brandRow}>
          <img className={styles.logo} src={logoSrc} alt="suprima 로고" />
          <div className={styles.brandText}>{brandTitle}</div>
        </div>
      </header>
      {children}
    </main>
  );
}

