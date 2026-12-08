---
name: verify
description: PortfolioVibe의 Rust 서버와 React 프론트엔드를 빌드하고, 서버를 띄워 API와 화면이 정상인지 확인한다. 코드나 resume.json을 바꾼 뒤, 또는 "확인해줘/돌려봐/검증" 요청 시 사용.
---

# verify

변경 후 아래를 순서대로 실행하고, 결과를 있는 그대로 보고한다. 실패하면 원인을 고친 뒤 처음부터 다시.

## 1. 빌드

```bash
export PATH="$HOME/.cargo/bin:$PATH"
cd /s/wd/PortfolioVibe
cargo build 2>&1 | tail -20   # lib + server + resume(Vercel 함수)
# Cargo.toml/Cargo.lock이 바뀌었으면 Vercel과 같은 rustc로도 확인
git diff --quiet HEAD -- Cargo.toml Cargo.lock || cargo +1.92 build --bins 2>&1 | tail -5
npm run build 2>&1 | tail -20
```

- Rust 경고(warning)도 보고한다. 에러면 중단하고 수정.
- `npm run build`는 `tsc -b`를 포함하므로 타입 에러도 여기서 잡힌다.

## 2. 서버 실행 (백그라운드)

```bash
export PATH="$HOME/.cargo/bin:$PATH"; cd /s/wd/PortfolioVibe && cargo run --bin server
```

`run_in_background: true`로 실행하고 task id를 기억한다.

## 3. API 확인

```bash
for i in $(seq 1 30); do curl -s localhost:8080/api/health >/dev/null && break; sleep 1; done
curl -s -o /dev/null -D - localhost:8080/api/resume | grep -iE "^HTTP|x-resume-source"
curl -s localhost:8080/api/resume | head -c 400; echo
curl -s -o /dev/null -w "spa %{http_code}\n" localhost:8080/any/route
```

- `x-resume-source`: `.env`에 `DATABASE_URL`이 있으면 `db`가 기대값. `file`이면 서버 로그의 WARN(DB 조회 실패 사유)을 확인해 보고한다. DATABASE_URL이 없으면 `file`이 정상.
- `/api/resume`가 500이면 대체 데이터(resume.json)까지 실패한 것 → 서버 로그의 serde 에러 위치(`line X column Y`)로 `server/data/resume.json`을 고친다.
- 포트 8080이 이미 사용 중이면 기존 서버 프로세스를 확인한다.

## 4. 화면 확인 (Claude in Chrome 사용 가능 시)

1. 새 탭에서 `http://localhost:8080` 열기
2. 스크린샷(scale 0.5)으로 헤더·섹션 렌더링 확인, 필요하면 스크롤해서 하단까지
3. 테마 토글을 바꾼 경우 다크 모드도 확인
4. 탭 닫기

## 5. 정리

- 백그라운드 서버를 `TaskStop`으로 종료한다 (사용자가 띄워두길 원하면 유지).
- 보고: 빌드 결과, API 상태 코드, 화면 이상 유무를 짧게.
