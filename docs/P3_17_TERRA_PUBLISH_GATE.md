# P3-17 — Terra 발행 게이트: 독립 검토 없이는 배당 풀 후보가 될 수 없다 (develop)

`docs/AI_COLLAB_PLAN.md` P0-1의 구현. Codex 독립 검토가 짚고, 코드로 직접 확인한 두 구멍을 막는다.

## 무엇이 문제였나 (2026-12-12 확인)
1. `tests/terra-pull.cjs`는 세계 시트 규칙과 브라우저 QA만 통과하면 시트를 풀에 쓰고 곧바로 DB 상태를 `published`로 바꿨다. 독립 검토도, 고위험(살인·성범죄·전문직) 감사도 요구하지 않았다. `terra_auto_triage.cjs`의 `audit` 분기는 이 경로에서 쓰이지 않았다.
2. `published` 표시가 빌드·PR·병합보다 앞섰다. 빌드나 PR이 실패하거나 병합되지 않으면 **풀에 없는 초안이 "발행됨"으로 남아 재처리되지 않았다.**
3. 입고 뒤 초안이 바뀌어도 승인이 무효가 되지 않았다.

## 새 흐름

```
qa_pending ──세계 시트 규칙 + 6탭 브라우저 QA──▶ verified
verified ──독립 검토(pass) + [고위험이면 사람 감사 승인]──▶ staged   (시트가 풀에 쓰이고 PR이 열림)
staged ──시트가 실제로 develop에 있음──▶ published                  (이보다 일찍은 불가능)
staged ──TERRA_REQUEUE_DAYS(기본 10일) 안에 병합 안 됨──▶ verified    (검토가 유효하면 같은 실행에서 다시 staged → 새 PR)
verified ──고위험이고 검토만 통과──▶ audit (사람 감사 대기) ──승인──▶ verified ──▶ staged
검토 fail / 감사 반려 / QA 실패 ──▶ quarantine
```

- **검토 기록**은 `verdict-terra-review/v1` 형식이고 **시트 해시(sha256)를 가리켜야** 한다. 시트와 해시는 DB에서 insert 전용(트리거 `draft_immutable`)이라, 검토·감사는 "이 내용 그대로"에만 유효하다.
- **같은 규칙을 DB가 한 번 더 강제한다**(`terra_set_state`): 검토 없는 `staged`는 `review_required`, 고위험의 감사 없는 `staged`는 `audit_required`. 손으로 만든 호출도 우회하지 못한다. `published`는 `staged`에서만 갈 수 있고, 옛 `terra_mark_draft(…,'published')` 문은 닫혔다.
- **빌드가 실패하면** 이번 실행에서 쓴 시트를 즉시 지우고 `verified`로 되돌린다.
- `dry` 실행은 시트도 상태도 바꾸지 않는다.

## 검토 기준 (독립 검토자: Codex, rubric 1.0)
증인 지식 · 시간·인과 · 증거 출처 · 세계 혼입 · 진실 누설 · 법률 정합성 · 중복·상투 · 수위 · 몰입(막다른 질문, 전문용어, 수치 노출). 전문은 `tests/terra-codex-review.cjs`의 `RUBRIC`.
- **블라인드:** 검토자는 `sheet.json`과 기준표만 본다(작성자 설명, 이전 판정, 대안 초안 없음).
- **판정은 모델이 정하지 않는다.** 스크립트가 지적에서 계산한다: critical 있음 → `fail`, major 있음 → `hold`(사람), minor·info만 → `pass`. 모델은 더 엄격하게만 할 수 있다. 재현 절차 없는 지적은 `info`로 낮춘다.
- 검토 기록의 해시·`blind`·`critical_open`은 스크립트가 채운다.
- 고위험 분야의 `pass`는 **자동 통과가 아니다.** 사람 감사(`audit --approve --by <이름>`)가 있어야 한다.

## 운영 방법 (운영자 컴퓨터에서, 서비스 키는 환경변수로만)
```bash
export SUPABASE_URL=https://....supabase.co SUPABASE_SERVICE_ROLE_KEY=...   # 채팅·저장소에 적지 않는다
node tests/terra-review.cjs list                          # verified · audit · staged 목록
node tests/terra-codex-review.cjs <id> --submit           # Codex 블라인드 검토 후 기록 제출
node tests/terra-review.cjs export <id>                   # (고위험) 사람이 읽을 파일: pending/review-<id>/ (git 제외)
node tests/terra-review.cjs audit <id> --approve --by 이름 [--note 메모]   # 또는 --reject
```
> `terra-codex-review`는 사건의 **숨은 진실이 담긴 시트를 Codex가 쓰는 모델 제공자로 보낸다.** 가상 사건이지만 게임의 비밀이므로 의도한 범위에서만 쓴다.

## 적용 순서 (운영 반영)
1. Supabase SQL 편집기에서 `server/supabase/042_terra_publish_gate.sql` 실행(038 선행). 이 파일은 저장소에 추가했을 뿐 **아직 실제 DB에는 적용하지 않았다.**
2. `develop`을 푸시(워크플로가 새 코드로 돈다). **SQL 먼저, 코드 나중**을 권한다. 순서가 바뀌어도 한쪽이 존재하지 않는 RPC나 거부된 상태를 호출해 **실패로 끝날 뿐 발행하지 않는다**(fail-closed).
3. (선택) GitHub 저장소 변수: `TERRA_REVIEW_MODE`(기본 `required`), `TERRA_REQUEUE_DAYS`(기본 10).

**행동이 달라지는 점:** 적용 직후부터 새 초안은 QA를 통과해도 `verified`에서 **검토를 기다린다**(PR이 열리지 않는다). 매일 한 건씩 흐르던 것이 멈추는 것이 맞다. 흐름을 유지하려면 (a) 위 명령으로 검토를 제출하거나, (b) `TERRA_REVIEW_MODE=advisory`를 켠다. advisory는 **고위험이 아닌** 분야의 검토 요건만 건너뛰며, 고위험의 감사 요건과 DB의 해시 확인은 건너뛰지 않는다. 이미 풀에 들어간 사건과 기존 `published` 행은 영향이 없다.

## 롤백
코드 되돌림(`git revert`) 뒤, `staged`에 남은 행을 `verified`로 옮기고(`update … set state='verified' where state='staged'`) 038을 다시 실행해 `terra_mark_draft`와 상태 제약을 옛 정의로 되돌린다. 042가 추가한 열(`review`, `audit`, `staged_at`, `requeued`)은 남겨도 무해하다.

## 테스트
- DB: `server/supabase/test/terra-publish-gate.test.js` (PGlite) — 검토 없음/해시 불일치/열린 critical, 고위험 감사, advisory 한계, 불변 트리거, 재대기, 권한.
- 작업: `tests/terra-pull.test.cjs` (규칙을 따르는 가짜 DB) — 8개 장면. `tests/terra-codex-review.test.cjs` — 강제 판정, 재현 절차 없는 지적, 기록 생성, 데스크 명령.
- 모든 번호 마이그레이션 순서 적용: `migration-order.test.js`.

## 아직 하지 않은 것
- 검토 실행의 **자동화**(스케줄러, Codex 인증을 어디에 둘지)와 비용 한도. 지금은 운영자가 명령으로 실행한다.
- Codex 심사의 **누락률 측정**(사람 기준 표본, 심어 둔 결함) — `AI_COLLAB_PLAN.md` P0-2·P0-3.
- 서버 쪽 `published` 확인을 GitHub API로 하지 않고 **체크아웃에 시트가 있는지**로 본다. PR이 열린 채 오래 두면 10일 뒤 대기로 돌아간다.
- 실서버 적용·가동 확인(Cloudflare 배포, 042 적용, 첫 검토 제출)은 이 개발에서 하지 않았다.
