---
name: add-section
description: 이력서에 새 섹션(자격증, 수상, 오픈소스, 발표 등)이나 기존 섹션에 새 필드를 추가한다. Rust 타입, TS 타입, resume.json, React 컴포넌트를 한 번에 맞춰 수정. 스키마 변경이 필요할 때 사용.
---

# add-section

스키마는 Rust 타입, TS 타입, DB 마이그레이션, DB 쿼리에 있다. **아래 단계를 모두 끝내기 전에는 끝난 게 아니다.**

## 1. 설계

- 필드 이름(camelCase), 필수/선택, 타입을 정한다. 기존 섹션과 모양을 맞춘다 (기간은 `start`/`end?`, 기술은 `tech[]`, 성과는 `highlights[]`).
- 새 섹션이 기존 섹션과 같은 모양이면 새로 만들지 말고 재사용을 고려한다.

## 2. Rust — `server/src/resume.rs`

- 새 struct에 `#[derive(Debug, Serialize, Deserialize)]`, 필요 시 `#[serde(rename_all = "camelCase")]`.
- 선택 필드: `#[serde(default, skip_serializing_if = "Option::is_none")] pub x: Option<T>`
- 배열 필드: `#[serde(default)] pub xs: Vec<T>`
- `Resume`에 새 섹션을 추가할 때는 **`#[serde(default)]`를 붙여** 기존 resume.json이 깨지지 않게 한다.

- DB에서 바로 읽는 struct에는 `FromRow`도 derive한다. DB 컬럼이 아닌 필드는 `#[sqlx(skip)]`.

## 2-1. DB — `server/migrations/000N_<설명>.sql` (새 파일)

- **기존 마이그레이션 파일은 절대 수정하지 않는다.** 다음 번호로 새 파일을 만든다.
- 테이블은 `resume` 스키마에, `sort_order int NOT NULL` 포함, 생성 후 `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`.
- 매핑: `String` → `text NOT NULL`, `Option<String>` → `text`, `Vec<String>` → `text[] NOT NULL DEFAULT '{}'`, 날짜 → `text` + `CHECK (x ~ '^\d{4}-\d{2}$')`.
- 컬럼명은 snake_case. 예약어(`end` 등)는 `_ym` 같은 접미사로 피하고 SELECT에서 alias.

## 2-2. DB 쿼리 — `server/src/db.rs`

- `fetch_resume`: `tokio::try_join!`에 새 SELECT 추가 (`ORDER BY sort_order`), `Resume` 조립에 반영.
- `seed`: `TRUNCATE` 목록에 새 테이블 추가, INSERT 루프 추가 (`sort_order`는 인덱스).

## 3. TypeScript — `src/types/resume.ts`

Rust와 1:1로 맞춘다. `Option<T>` → `x?: T`, `Vec<T>` → `T[]`. 주석도 맞춘다.

## 4. 데이터 — `server/data/resume.json`

새 필드에 실제 값(사용자가 준 것)을 넣는다. 아직 없으면 빈 배열.

## 5. UI — `src/components/ResumeSections.tsx`, `src/App.tsx`

- `Section`(제목 + 카드)과 `TechChips`, 파일 안의 `EntryHeader`/`Highlights`/`period()`를 재사용한다.
- `App.tsx`의 `Resume`에서 `data.xxx.length > 0 &&` 조건으로 렌더링 (빈 섹션은 숨김). 순서는 사용자와 맞춘다.
- 색·간격은 theme와 `sx`로. 하드코딩 색 금지.

## 6. 검증

`DATABASE_URL`이 있으면 먼저 `npm run seed`로 마이그레이션과 데이터를 반영한다. 그다음 `/verify`를 실행한다. 특히:
- `cargo build`와 `npm run build`(tsc) 둘 다 통과
- `x-resume-source: db`로 응답할 때도 새 필드가 들어 있는지 (DB 경로와 JSON 경로 둘 다)
- `/api/resume` 응답에 새 필드가 들어 있는지
- 화면에 새 섹션이 보이는지
