---
name: resume-update
description: 사용자가 준 이력서 내용(텍스트, 파일, 수정 요청)을 server/data/resume.json에 반영한다. 이름·경력·프로젝트·기술·학력 등 이력서 "내용"을 넣거나 고칠 때 사용. 새 필드/섹션이 필요하면 add-section을 쓴다.
---

# resume-update

## 1. 현재 스키마 파악

`server/src/resume.rs`(원본 스키마)와 `server/data/resume.json`을 읽는다. 필드 구조:

- `basics`: name, title, email, phone?, location?, summary, links[{label,url}]
- `skills`: [{category, items[]}]
- `experience`: [{company, role, start, end?, highlights[], tech[]}]
- `projects`: [{name, description, highlights[], tech[], link?}]
- `education`: [{school, degree, start, end?}]

## 2. 내용 매핑

- 사용자가 준 내용을 위 필드에 매핑한다. **사실을 지어내지 않는다.** 없는 정보는 비우거나(선택 필드는 키 생략) 사용자에게 묻는다.
- 날짜는 `"YYYY-MM"`. 재직/진행 중이면 `end` 키를 생략.
- 정렬: experience·projects·education은 최신순.
- highlights는 한 줄짜리 성과 문장으로. 수치가 있으면 살린다. 문장을 다듬는 건 괜찮지만 의미·수치를 바꾸지 않는다.
- tech 이름은 공식 표기로 통일 (예: `Typescript` → `TypeScript`, `reactjs` → `React`).
- 기존 스키마에 맞지 않는 정보(자격증, 수상 등)가 있으면 억지로 끼워 넣지 말고, `/add-section`으로 섹션을 추가할지 사용자에게 제안한다.

## 3. 반영

- `server/data/resume.json`을 수정한다. 샘플 데이터(홍길동, 샘플 회사 등)는 실제 내용으로 완전히 교체한다.
- 개인정보(전화번호 등)는 사용자가 공개 페이지에 넣길 원하는지 불분명하면 확인한다.

## 4. DB 반영

`.env`에 `DATABASE_URL`이 있으면 `npm run seed`로 Supabase에 반영한다 (마이그레이션 + 전체 교체, 트랜잭션).
없으면 건너뛰고 보고에 "DB 미반영"을 적는다. 배포 함수의 대체 데이터는 빌드 시 내장되므로, push 후 재배포되어야 갱신된다.

## 5. 검증

`/verify` 스킬을 실행한다. 최소한 `/api/resume`가 200을 반환하고 화면에 새 내용이 보이는지 확인.

## 6. 보고

무엇을 어디에 넣었는지, 비워두거나 질문이 필요한 항목이 무엇인지 짧게 정리한다.
