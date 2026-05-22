# StudyEngine (Study Engine) — Technical Report

Repo: `ipsicreator/StudyEngine`  
App: Next.js (App Router)  
Primary path: `/study-engine`

## 1) What this service does

- 약식진단(24문항) → 요약 결과/리포트 → 본진단(24문항 + 선택 신뢰도 6문항) → 10p 리포트(콘텐츠 확장 예정) → 상담 연결.
- 리드(상담/신청) 데이터는 PocketBase에 저장하고, 운영자는 `/study-engine/admin`에서 상태 변경 및 CSV 다운로드를 수행.

## 2) PocketBase (Storage)

### 2.1 Target collection

- Lead 저장 컬렉션: `suprema_study_engine_leads`
- 외부 서비스와 충돌 방지를 위해 기존 컬렉션(`suprema_prism_leads`)은 수정하지 않는 원칙.

### 2.2 Saved payload strategy (schema 충돌 회피)

- 관계형(relation) 필드 제약 때문에 별도 assessment 컬렉션 저장이 막히는 경우가 있어,
  리드 레코드의 `question` 필드에 JSON 블록으로 누적 저장.
- Block examples:
  - `[assessment_json] ... [/assessment_json]` (약식진단)
  - `[full_assessment_json] ... [/full_assessment_json]` (본진단)

## 3) Admin (Operations)

Path: `/study-engine/admin`

- 상태값: `new` / `assigned` / `done`
- 기능:
  - 최근 접수 리스트 조회
  - 상태 변경
  - CSV 다운로드

Admin 보호:
- Header: `x-admin-key`
- Env: `STUDY_ENGINE_ADMIN_KEY`

## 4) Required Environment Variables (Vercel/Local)

### Server
- `PB_URL=https://suprima-platform-pb.fly.dev`
- `PB_ADMIN_EMAIL=...`
- `PB_ADMIN_PASSWORD=...`
- `PB_LEADS_COLLECTION=suprema_study_engine_leads`
- `STUDY_ENGINE_ADMIN_KEY=...` (운영자 키, 32자 이상 권장)

### Public
- `NEXT_PUBLIC_CONSULT_URL=...` (구글폼 `viewform` 링크)
- `NEXT_PUBLIC_EBOOK_APPLY_URL=...` (구글폼 `viewform` 링크)
- `NEXT_PUBLIC_INSTAGRAM_URL=https://www.instagram.com/suprima_ipsicreator/`

## 5) Vercel (Deploy)

### 5.1 Recommended: Git Import

- Vercel → Add New… → Project
- Import: GitHub repo `ipsicreator/StudyEngine`
- Framework: Next.js (auto)
- Root Directory: `./`
- Env를 위 목록으로 설정 후 Deploy

### 5.2 CLI note (Windows 권한/경로 이슈 회피)

이 PC 환경에서 `C:\\Users\\chris\\AppData\\*` 경로에 대한 권한 제한(EPERM)로
Vercel CLI가 기본 저장 경로를 만들지 못하는 문제가 발생할 수 있음.

권장 실행 방식(프로젝트 로컬 캐시 강제):

```powershell
cd C:\Users\chris\Desktop\suprema-platform\_study-engine-standalone
New-Item -ItemType Directory -Force -Path .cache\npm,.cache\vercel\data,.cache\vercel\config,.cache\vercel\local | Out-Null
$env:NPM_CONFIG_CACHE=(Resolve-Path .cache\npm).Path
$env:npm_config_cache=$env:NPM_CONFIG_CACHE
$env:XDG_DATA_HOME=(Resolve-Path .cache\vercel\data).Path
$env:XDG_CONFIG_HOME=(Resolve-Path .cache\vercel\config).Path
$env:LOCALAPPDATA=(Resolve-Path .cache\vercel\local).Path
$env:APPDATA=(Resolve-Path .cache\vercel\config).Path
npx.cmd vercel login
```

### 5.3 Post-deploy checks

- `/study-engine` 접속
- `/study-engine/diagnosis` 약식진단 제출 후 리드 저장 확인(PocketBase)
- `/study-engine/admin`에서 조회/상태변경/CSV 다운로드 확인

## 6) Key paths

- Landing: `app/study-engine/page.tsx`
- 약식진단: `app/study-engine/diagnosis/page.tsx`
- 결과(약식): `app/study-engine/result/page.tsx`
- 본진단: `app/study-engine/full/*`
- 10p 리포트: `app/study-engine/full/report/page.tsx`
- 상담: `app/study-engine/consult/page.tsx`
- 운영자: `app/study-engine/admin/page.tsx`

