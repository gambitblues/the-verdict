# THE VERDICT — 작업 인수인계 (새 세션은 이 파일부터 읽기)

풋볼매니저식 법정 시뮬레이션 PWA. 바닐라 JS, 빌드 도구 없음. GitHub Pages(main)에서 서비스.
**다음으로 `docs/HANDOFF.md`를 읽는다** — 게임 방향, 사건(세계 시트) 쓰는 법, 지금 어디까지 왔는지. 다음 업데이트 할 일은 `docs/BACKLOG.md`.
구조는 `docs/ARCHITECTURE.md`, 버전별 변경은 `docs/CHANGELOG.md`, 배포 정책은 `docs/RELEASE_WORKFLOW.md`.

## 사용자(기획자)와 일하는 방식
- 답은 한국어로. 게임 안 문구는 고등학생도 이해할 쉬운 말로(전문 용어·게이지 수치 노출 금지).
- 최우선 가치는 **몰입감**. 기능을 붙일 때 "이게 판사로서의 체감을 늘리나"를 먼저 본다.
- 사용자 테스트는 **항상 새 게임**으로 한다. 구버전 세이브 마이그레이션보다 새 게임 경험이 우선(단, 세이브가 깨지면 안 됨).
- 피드백은 보통 "사용자 테스트 체크리스트"(P0/P1/P2)로 온다. 항목별로 반영하고 보고한다.
- "배포해줘" 요청이 오면 main까지 올린다. 최근에는 기능 요청 뒤 바로 배포하는 흐름을 원함.
- 서버는 아직 없음(로컬 저장). 나중에 서버 + AI로 NPC·사건 생태계를 만들 계획이라, 데이터는 직렬화 가능한 평범한 객체로 두고 `offerPair(slot)`처럼 서버로 옮기기 쉬운 모양을 유지한다.

## 개발 분담: 기획자 초기 개발 → Claude 최종 검수·배포 (2026-11 확정)
- 기획자가 develop(큰 기능은 `feature/이름` 브랜치)에 초기 개발을 올리고, "검수해줘 + 범위(브랜치명·오늘 커밋 등)"로 요청한다.
- Claude 검수 항목:
  1. 위 테스트 전부 + `tests/advanced-*.test.cjs`
  2. 코드 읽기(버그·기존 세이브 호환·새 게임 동작)
  3. 390px 아이폰 / 412px 폴드 접힘 / 884px 폴드 펼침 스크린샷 눈 확인
  4. 게임 문구 규칙(쉬운 말·수치 비노출·성별 단어·조사)
  5. 공개 범위(개발용 테스트 화면·실제 판례 원문·개인 식별 정보가 main에 섞이지 않게)
- 작은 문제는 바로 고치고, 기획 판단이 필요한 것은 물어본 뒤 배포한다. 끝나면 한국어로 짧게 보고(바뀐 것·고친 것·확인할 곳).
- 기획자 쪽 약속:
  - 버전 번호(`index.html`·`sw.js`·CHANGELOG)는 Claude가 배포 때 맞춘다.
  - 사건 데이터는 `curated/*.js`만 고친다(`curated_cases.js`는 빌드 산출물).
  - 게임에 아직 연결하지 않은 기능은 Advanced처럼 별도 파일·스위치로 분리한다.
- 같은 메시지 커밋이 2~3번 반복돼 들어오는 일이 있다(기획자 도구 재시도). 동작 문제는 없고, 검수 때 필요하면 정리한다.
- Advanced 엔진(`advanced_*.js`, `docs/ADVANCED_ENGINE.md`)은 기획자가 개발 중인 독립 모듈이다. 게임에 연결할 때는 아래를 따른다.
  - 세이브에 사건 전체(`lock`)를 복사하지 말고 사건 id·버전·진실·진행 기록만 저장한다(로컬 저장 5MB 한도).
  - 기획 양식은 하나로 유지한다. 기존 양식(`docs/case-template.json`)에 Advanced 칸을 선택 칸으로 더하는 방향을 제안해 둔 상태다(사용자 미확정).
  - 개발용 화면·시범 사건은 `dev/`(예: `dev/advanced-pilot/advanced_pilot.html`), 초안 사건 데이터는 `advanced-content/`에 둔다. 둘 다 main에 올라가지 않는다.
  - Advanced 초안 99건은 아직 틀에서 찍어낸 초안이다. `tests/advanced-content-qa.cjs`가 사건 사이 반복 문장·시각 불일치·주제형 증인 역할을 세고, 문제가 남은 사건은 플레이 가능 표시를 못 한다.
  - 기존 60건 → Advanced 변환은 `advanced_legacy_adapter.js`(집필 문장만 사용, 이름 토큰 유지, 없는 시각·장소는 'needs_authoring'으로 표시).
- **세계 시트(2026-11 확정):** 사건의 고정 사실을 세 세계로 쓰는 양식 `world-sheets/template.json`, 사건은 `world-sheets/cases/<id>.json`(견본 clinic-001). 기획자는 실제 판례를 바탕으로 새 사건을 여기에 올리고, 기존 60건은 요청이 오면 Claude가 같은 수준으로 써서 커밋한다. 법정 진술·전략은 쓰지 않는다(엔진 몫). 폴더는 main에 안 올라간다. 시트를 읽는 매치 엔진 시범 `match_engine.js` + 개발 화면 `dev/match-engine/` (검사·변호사 능력치 4개와 전술 4개, 증인 태도 정직·감싸기·두려움, 거짓은 다른 세계의 같은 칸을 빌림, 자료 제시로 번복 판정, 시각·효력 다툼 중인 자료는 증명에서 빠짐, 판결은 법정 기록으로 가려낼 수 있었는지로 평가). **v8.0부터 게임에 연결됨:** `node tests/build-sheets.cjs`가 review·ready 시트를 `world_sheets.js`(게임 데이터, main에 올라감 — 숨은 진실 공개는 집필 사건과 같음)로 만들고, 60건에 없는 시트는 사건팩 `world-sheets-v1`로 배당 풀에 들어간다. **v8.1(사용자 확정, v14.1부터 '자세히 심리하기' 화면에 해당): 재판 UI·진행은 하나 — 모든 사건이 `trial_play.js`의 6개 메뉴(사건·기일·증거·증인·주문·판결)로 진행된다. 새 사건 데이터가 다른 화면이나 엔진으로 바꾸면 안 된다.** `match_play.js`는 시트를 집필 사건 모양으로 바꾸는 다리(`toCurated`: 첫날 자료→증거, 나머지 자료→주문, 시트 인물→증인, 진실별 답), 배당 풀 등록, 사건 화면 '다툼 없는 사실'(`factsOf`), v8.0 매치 재판 세이브 재시작(`reset`)을 맡는다. 매치 엔진 화면 코드는 남아 있지만 연결돼 있지 않다(개발 화면 `dev/match-engine/`에서만 씀). 집필 60건은 원래 글 그대로이고 시트는 다툼 없는 사실에만 쓴다. 시트를 고치면 반드시 다시 빌드. **사건 공급(2026-11 확정):** 기획자는 `world-sheets/seeds.md`에 씨앗(판례·죄명·무슨 일·갈리는 지점)만 계속 추가하고, Claude가 시트를 처음부터 써서 반영한 뒤 씨앗 제목 줄에 `→ <id> (v8.x)`를 표시한다. 목표: 40년 커리어(약 370건) 동안 '해 본 사건' 느낌이 없도록 사건 수를 계속 늘린다.
- 정리 원칙(사용자 요청): 프로그램에 영향 없는 옛 코드·안 쓰는 파일·중복 코드는 검수 때 지운다. 이미 올라간 커밋 기록은 고쳐 쓰지 않는다(공유 브랜치 강제 푸시 금지).

## 확정된 설계 결정
- **기다림 없음(2026-12-25 기획자 확정, 예전 '현실 시간 배당·기일 대기·점수 비공개·몇 년 뒤의 진실'을 뒤집음):** 새 사건은 늘 두 쌍이 놓여 있고(`game_hearings.js` sync, 맡으면 바로 채움) 다음 기일도 바로 열린다. 게임 달력만 `openSession`이 `14일 ÷ 진행 중 재판 수`(2~14일)로 움직인다. 진행 중 최대 5건.
- **선고 직후에 진실·도장·놓친 것·바뀐 인생을 보여준다(`career_run.js`).** 수치는 여전히 보이지 않는다(진실 등급은 막대와 이름만, 능력치는 v15부터 숫자로). 여론은 등급에 들어가지 않음. 진실은 기사·공유 카드·AI로 나가지 않는다. 돌아오는 사람 글은 `TEXT` 표에 있고, 새 글은 `tests/career-run.mjs`가 모두 띄워 본다.
- 재판일당 증인 신문 4번(민사 6번), 다른 재판부 넘기기 하루 1건.
- 사건 출제 풀은 집필 사건 60건(`curated/`, v6에서 31~60번 추가 · 같은 유형 비율). 41·42·43·59번은 결정형(심리 1회 뒤 바로 결정, 금액 없음). 이야기가 성별에 기대는 사건만 `curated/registry.js`의 `SEX` 표로 성별 규칙을 둔다. **성범죄·스토킹·부부·연인·이혼·양육·불륜 사건은 항상 두 당사자가 이성**(사용자 확정, `OPPOSITE` 정규식으로 자동 적용). **형사 성범죄는 피고인이 항상 남성**(2026-11-03 확정, `SEXCRIME` 규칙 — 새 시트도 피고인에 `"sex": "남"`). 나머지 성별은 무작위이므로 본문에 성별 단정 단어를 쓰지 않는다.
- 인물 고증: 당사자는 `PROFILE` 표(직업·나이·학력·혼인), 증인은 `trial_play.js`의 `witnessProfile` 규칙(관계·경력 연수·직함)으로 나이와 직업을 맞춘다. 사건을 새로 쓰면 `PROFILE`에도 추가할 것.
- 기자 20명(언론사당 1명, 쪽·스타일·이력), 사건당 기사 2편(양쪽 시각). 기자는 처음 카드 열 때 NPC로 생성(`reporter_<n>`).
- 인맥 화면(`people_map.js`)은 실제로 만난 사람만. 관계도에는 법원 동료·법조인·기자만, 사건 당사자·증인은 '사건별 인물관계도'(드롭다운)에만. 미리 만든 법조인 풀은 '법조계 명부'에 접어 둔다. 연애(서민아·최태오)는 숨김(`ROMANCE_ON=false`).
- v6 원칙(사용자 확정): 과거 인물은 의미 있는 연결이 있을 때만 재등장. MBTI·혈액형은 인물카드에 보이고 행동 능력은 따로 계산(수치 비노출). 사건 사실·진실은 생성 때 고정, 진술·전략·관계만 상황 따라 변화. 영속 인물은 200~300명 규모(법조인 ~210 + 전문가 명부).
- 증인 태도는 인물 성향+이해관계로(`behaviour`), 증거 반박·대질·재판부 의견·몇 년 뒤 진실은 `trial_play.js`/`v6_world.js`.
- 집필 문장 규칙: 인물 이름 뒤 조사는 항상 `{A|이}`처럼. 호칭은 `{A>B}`(B가 A를 부르는 형·오빠·누나·언니). '쫓아내'처럼 성별 단어(아내)를 품은 말도 QA에 걸린다.

## 테스트 (모두 통과해야 배포)
```
node tests/trial-core.test.cjs
node tests/media-desk.test.cjs
node tests/save-store.test.cjs
node tests/narrative-qa.cjs        # 집필 사건 문장·조사·구조 검사
node tests/version.test.cjs        # index.html 버전 = sw.js CACHE = CHANGELOG 첫 항목
node tests/v6-case-matrix.test.cjs  # 60건 × 80시드 증거·결정성 (개발자 추가)
node tests/v6-behaviour.test.cjs    # 증인 태도·이의·증거 반박·대질·주문 결과 순수 함수
node tests/career-hearing-events.test.cjs  # 40년 경력 성장 속도·공판 중 당사자 자료
node tests/world-sheets.test.cjs   # 세계 시트(world-sheets/cases) 구조·세 세계 구별
node tests/match-engine.test.cjs   # 매치 엔진: 세계 불변·거짓은 다른 세계 사실에서만·판마다 다른 재판
node tests/build-sheets.cjs --check  # world_sheets.js가 시트와 같은지 (시트 고치면 node tests/build-sheets.cjs)
node tests/build-curated.cjs --check # curated_cases.js·curated_index.js·case-data/가 curated/와 같은지
node tests/court-press.test.cjs     # 기사: 일어난 일만·짧게
node tests/career-run.test.cjs      # 등급·연속·신뢰 막대·누가 돌아오는지
node tests/prologue.test.cjs        # 졸업식부터 임용까지 모든 갈래, 공부하면 붙는지
node tests/destiny.test.cjs         # 실제 인원·인사 확률·유혹이 돌아오는지·인생 분포
node tests/balance.cjs               # 열 가지 성격의 평생, 능력치가 다 차지 않는지·도박이 위험한지 (열다섯 선)
node tests/story-pace.mjs           # 40년 이야기 흐름: 빈 해·끊긴 줄거리·되풀이 (여섯 선)
node tests/growth.test.cjs          # 벽·약점·별명·다짐: 갈래마다 다른지, 한도가 넘치지 않는지
node tests/crisis.test.cjs          # 위기: 평생 두 번·카드 세 장·능력치가 가르는지
node tests/days.test.cjs            # 한 달 6~15번·건강·40년 성장 속도·법관 포인트
node tests/wager.test.cjs           # 실제 사건 내기·후원, 해마다 한 번
node tests/book.test.cjs            # 가계부 합계·여행 값·계산서가 인생 끝까지 오는지
node tests/kin.test.cjs             # 씀씀이·매력·재산·들킬 확률·장면 글
node tests/lotto.test.cjs           # 로또 확률·상금·세금이 실제와 같은지
node tests/gear.test.cjs            # 용돈·물건
node tests/bond.test.cjs            # 취미·아픈 날·직업 장면이 모두에게 있는지
node tests/people-facts.test.cjs     # 인물 고증: 결혼·학력 비율, 직업마다 나이·학력, 내 사람들의 40년
node tests/work.test.cjs             # 직업: 월급·징계·첫 문·다른 길·사건이 세 책상에 다 놓이는지
node tests/pump.test.cjs             # 작전주: 기다리면 손해인지
node tests/shelf.test.cjs            # 수집: 값·가짜·돈이 불어나지 않는지
node tests/credit.test.cjs           # 마이너스 통장·신용 점수
node tests/wave.test.cjs             # AI 시대·회사: 돌보면 자라고 두면 잃는지
node tests/high.test.cjs             # 고3: 쉬는 사람이 밤새는 사람보다 나은지, 원서 확률
node tests/term.test.cjs             # 수강신청 경주·시험·학점
node tests/polish.test.cjs           # 가계부 그림(폭포·누적·추세) 합계
node tests/short.test.cjs            # 짧은 사건: 단서가 진실마다 다른지, 강력사건 비율
node tests/build-short.cjs --check   # case-data/short.json이 shorts/와 같은지
node tests/more.test.cjs             # 매달 장면: 계절·나이에 맞는지, 다 읽기 전에 되풀이되지 않는지
node tests/letters.test.cjs         # 편지·자서전 글: 조사·겪은 날만·되풀이
node tests/folk.test.cjs            # 새 사람·자리·은혜·기록 속 한 줄·사진첩
node tests/market.test.cjs          # 시세·회사·부동산·경매 규칙
node tests/love.test.cjs            # 성향·사람 보는 눈·결혼이 버티는지
node tests/circle.test.cjs          # 인맥이 멀어지는 속도·소스 기댓값·버릇이 모두 쓰이는지
node tests/precedents.test.cjs      # 양형기준·판결이 맞는 사건에 붙는지, 출처 문서와 같은지
node tests/law-api.test.cjs         # 법제처 API 도구 (가짜 서버)
node tests/month.test.cjs           # 능력치·행동력·카드·긴 이야기의 모든 갈래
node tests/season.test.cjs          # 반기 결산·갈림길 효과·사람들 말
node tests/finale.test.cjs          # 은퇴: 이름·한마디·바로잡을 수 있는 판결
node tests/case-from-topic.test.cjs   # 주제→사건 생성기 (가짜 AI)
node tests/case-data.test.cjs      # 사건 데이터를 필요할 때 불러오기: 색인+case-data = 전체, 오프라인 목록
ln -sfn "$(npm root -g)" node_modules && node tests/browser-smoke.mjs; node tests/v6-flow.mjs; node tests/court-orders.mjs; node tests/visuals.mjs; node tests/responsive.mjs; node tests/hearing-events.mjs; node tests/evidence-moments.mjs; node tests/v5-migration.mjs; node tests/v6-narrative-combos.mjs; node tests/match-play.mjs; node tests/verdict-v82.mjs; node tests/verdict-v83.mjs; node tests/docket-offers.mjs; node tests/family-kin.mjs; node tests/auth-gate.mjs; node tests/clerk-review.mjs; node tests/colleague-court.mjs; node tests/ai-wording.mjs; node tests/ai-calls.mjs; node tests/career-life.mjs; node tests/judgment-evidence.mjs; node tests/play-loop.mjs; node tests/fold8.mjs; node tests/juice.mjs; node tests/career-run.mjs; node tests/quick-trial.mjs; node tests/month.mjs; node tests/prologue.mjs; node tests/destiny.mjs; node tests/real-law.mjs; node tests/circle.mjs; node tests/street.mjs; node tests/book.mjs; node tests/kin.mjs; node tests/life14.mjs; node tests/work.mjs; node tests/credit.mjs; node tests/school.mjs; node tests/short.mjs; node tests/review.mjs; node tests/polish.mjs; node tests/shelf.mjs; node tests/folk.mjs; node tests/letters.mjs; node tests/days.mjs; node tests/finale.mjs; node tests/growth.mjs; node tests/long-career.mjs 40; rm node_modules
(cd server/worker && npm test)   # Worker: 인증·명단·동시 호출 한도·사용량·뜻 검사·되돌림 (가짜 fetch)
(cd server/supabase && npm i && npm test)   # DB 권한·세이브 버전·공유 세계 쓰기 차단 (PGlite에서 001_init.sql 실행)
```
- `curated/*.js`를 고치면 `node tests/build-curated.cjs`(→ `curated_cases.js`·`curated_index.js`·`case-data/<id>.json`), 그다음 `node tests/build-sheets.cjs`(→ 시트 파일과 `case-data/manifest.json`)를 다시 돌린다.
- **사건 데이터는 필요할 때 불러온다(v8.2.3):** 게임은 처음에 색인(`curated_index.js` 51KB·`world_sheets_index.js` 26KB)만 읽고, 사건의 법정 기록은 배당되거나 열 때 `case-data/<id>.json`·`sheet-<id>.json`에서 가져온다(`VerdictCurated.load/isLoaded/loadMany/loadAll`). 받기 전에는 `curOf`가 null이고 법정 화면은 '불러오는 중'을 보여 재판을 색인만으로 만들지 않는다. 세이브에 있는 사건은 시작 때 미리 받는다. 서비스 워커가 `case-data/manifest.json`의 파일을 모두 저장해 오프라인도 된다. 전체 파일 `curated_cases.js`·`world_sheets.js`는 테스트·도구용(게임은 안 읽음). 엔진 수준 브라우저 테스트는 시작 뒤 `VerdictCurated.loadAll()`을 부른다.
- **브라우저 테스트의 팝업:** `tests/lib/court-ui.mjs`(팝업 종류별 처리·상태 대기·한 번만 실행)를 쓴다. `ui.modal`을 강제로 지우지 않는다.
- 화면을 바꾸면 Playwright로 390px 모바일 스크린샷을 찍어 직접 확인한다.

## 릴리스 절차
1. `index.html`의 `VERDICT_VERSION`/`VERDICT_RELEASED`, `sw.js`의 `CACHE`, `docs/CHANGELOG.md` 맨 위 항목을 같은 번호로.
2. develop에 커밋. 작성자 `Claude <noreply@anthropic.com>`, 메시지 끝에 세션이 지정한 Co-Authored-By/Claude-Session 줄.
3. `git push origin develop`
4. main 반영: `scripts/release-main.sh X.Y.Z` (두 부모 병합 커밋. 개발 전용 `dev/`·`advanced-content/`는 빼고 올린다 — 공개 사이트에 테스트 화면·초안 사건이 나가지 않게). 직전 Pages 배포가 끝났는지 먼저 `gh run list -R gambitblues/the-verdict --branch main -L 1`로 확인.
5. 사용자에게 한국어로 짧게: 무엇이 바뀌었는지, 확인할 곳.

## 현재 상태
- 최신 버전은 `docs/CHANGELOG.md` 맨 위를 본다.
- v6.1 반영 끝: 청탁 문자(`v6_world.js` pressure), 인사철·희망 재판부(×3 가중, 독점 아님), 순수 함수 분리, 검수 테스트 셋, 야간 QA.
  - 청탁 기획 기본값(사용자 미확정, 추천안으로 진행): 보고 시 변호사는 징계 회부·그 밖은 경고 서한, 무시는 판결 반년 뒤 기사 위험(유리한 판결·누적 시 증가), 희망 부서는 '더 자주'.
- v6.2 반영 끝: 재판장 주문(`trial_play.js` availableOrders/issueOrder/resolveOrders, 결과 규칙 `T.orderOutcome`). 사건 전용 주문은 집필 `detail.followUps`(issue·type·to·evidence/witness, 진실별 `have`·`none`)로 쓰고 지금은 대표 3건(냉동 창고·호텔·배수문)만 있다 — 다른 사건에 추가하면 `narrative-qa`가 구조를 검사. 기사·SNS는 재판 전 전망 / 선고 후 평가·비판. 새 게임은 두 슬롯·스냅숏까지 전부 삭제(계정 생기기 전까지).
- v6.5 반영 끝: 60건 모두 후속 노드(`curated/follow1~11.js`, registry가 각 사건 `followUps`에 합침). 노드 필드: id·issue·type·to·day·after(heard 'w:q' / got·miss·done 노드 / contra 쟁점 / any·all)·ask·evidence(출처: by·when·how·caveat, 진실별 값)·witness·recall{w,q}·answer{p,d}·have/none. 결정형은 `now:true`(그 자리 질문). 5기일부터는 recall·explain만. 노드는 앞선 노드만 참조(QA 검사). 새 사건을 쓰면 노드 5개 이상 + recall·explain·3기일 이후 노드 + 거절/없음 뒤 miss 노드가 있어야 narrative-qa 통과.
- v6.6 반영 끝: 증거 모양 11가지(`court_visuals.js` EV_TYPES, 순서가 중요), 증인 순간(`trial_play.js` momentOf → `VerdictVisuals.record(...,moment)`, 증인 `moments`). 갤러리 `qa-visuals/evidence-gallery.png`로 눈 검수.
- v6.9 반영 끝: 기자 인터뷰(`world_feed.js` IQ/interviewStep → 기사·여론), 문자 문장 풀(TPL text 배열), 배석판사 의견(`v6_world.js` ADVICE/ADVICE2), 인물 학력 고증(`fitPeople`, EDU 표), '주문' 탭(기록 탭은 선고 뒤에만), 새 증거·증인 먼저(`orderOf`), 피고인·당사자 신문(`curated/party1~4.js` → 사건 `party`, `askParty`, 진술 거부 20%). (선고 때 남기는 말은 v8.2에서 사용자 요청으로 뺐다.)
- v7.0.x 반응형: 화면 구간 ≤599 / 600~1100(하단 메뉴 유지) / ≥1101(사이드바). 하단 메뉴·재판 버튼 줄·본문 여백은 `game.css` 맨 끝 v7.0.2 블록 한 곳(`--nav-total`)에서만 정한다. 숨은 화면 높이는 `viewport_fix.js`(`--vv-gap`, 키보드 `kb-open`, 홈 화면 실행 `app-mode`). 화면을 바꾸면 `tests/responsive.mjs`도 돌린다.
- v8.2 반영 끝(사용자 확정): 이의는 신문 중에(유도·관련성은 답 전 / 남에게 들은 말은 답 뒤, `live` 카드), 증거능력(뺀 말은 기록·판단·판결문 어디에도 없음)과 신빙성(이의가 있었지만 남긴 말은 `weak`, 판단 무게 절반)을 나눔, 판결 창 5단계(결론·주문·이유·미리보기·선고), 징역 6개월 단위·집행유예 1~5년(3년 이하만)·벌금 사건별 단위와 직접 입력·병과(법이 정한 죄만, `penaltyOf`)·무기·**사형**(법정형에 있을 때), 배상액 100만 원 단위와 직접 입력, 판결 결과가 인물의 재산·사는 곳·직업에 반영(`st.sentenced` → `npc_life_justice.applySentenced`). 시트의 선택 칸 `questions`·`orders`·`claim.remedies`·`charge.orders`·`after`는 양식과 검사만 준비(게임 연결은 다음).
- v8.3 반영 끝(사용자 확정 순서: 깊이 먼저 → 씨앗 시트): 사건 전용 증인 질문(시트 `questions`: 자동 질문보다 먼저, `after`로 주문 자료·다른 답 뒤에 열림 → `q.needs`/`needsMet`), 사건 전용 재판장 주문(시트 `orders`: 자료별 문구·쟁점·진실별 결과 `result` → 노드 `result`/`have`), 부수 명령(형사 `addons`: 시트 `card.charge.orders`·집필 `curated/extras.js` — 요건 안 되면 회색+이유, `expected`는 빠뜨리면 감점, `notice`는 판결문 고지), 금전 외 조치(민사 `remedies`: 청구한 것만, `상환`은 동시이행 문장, `fit` 진실별 채점), 판결 뒤 삶(`after`: A/B × yes/no/part → 결과 화면·인물 기억). 채점은 `T.skill(...extra)`. 대표 10건에 채움(시트 adv-cr-001·003·006·009, 집필 살인 주차장·스토킹·태양광·그림·강아지·상속). 부수 명령 요건은 2026년 기준 법령을 따라 썼으니 새 사건에 붙일 때 다시 확인.
- v8.4 반영 끝: 씨앗 016~026 중 9건을 시트로(022·023은 기획자 결정으로 제외, v8.4.1). 시트 사건의 `reason` 세계가 일부 유죄면 `cur.partial` → 판결 창에 '일부만 유죄'(`partialOption`). v8.5: 씨앗 027~048에서 10건 추가, 9건 제외(이상한 씨앗은 Claude가 판단해 빼고 seeds.md에 이유 — 기획자 지시). 다음은 038·041·043, 그다음 049부터.
- v8.5.1: 배당 제안 유효성 검사(`game_hearings.js` freshPool/revalidate/dedupeOpen) — 진행 중·판결한·다른 재판부로 최근 넘어간·다른 시간대 제안에 있는 사건은 새 사건이 남아 있는 동안 다시 나오지 않고, 다 본 뒤에는 오래된 것부터 돌아온다. 같은 사건 두 건 수락은 거절. 테스트 `tests/docket-offers.mjs`.
- v8.7(develop, 검수 전 — 사용자 지시: 검수 전 main 배포 금지): 비공개 로그인(`auth_gate.js`, Supabase Auth REST, 초대 2명), 계정별 세이브(로컬 키 교체 + `saves` 표), AI 문장(`ai_bridge.js` → Worker `server/worker` → OpenAI Responses, 사건 생성 Terra `gpt-6.1-terra`·대화/기사/판결문 Luna `gpt-6-luna`). 서버 설치·첫 호출은 `server/README.md`. AI는 문장만 바꾸고 실패하면 엔진 문장. 숨은 진실은 서버로 보내지 않는다. v8.7.1: 온라인 확인 실패 시 로그인 불가·오프라인은 7일 안에 확인된 기기 주인만, 세이브는 `save_put` 버전 충돌 시 묻고 양쪽 보관, AI는 사용량 예약 뒤에만·뜻 검사 2단. 다음(사용자 지시 순서): 실제 Supabase·Cloudflare 연결 → 그 뒤 Terra 사건 생성·공동 합의부.
- v8.7.4(develop, 검수 1차): 빈 config면 혼자 하기, 실행 중 클라우드 세이브는 저장 멈춤→재시작, AI에는 화면에 보이는 것만(숨은 태도 금지), 증거 AI 해설 제거, AI는 법정 사건(개정·마지막 기일)에서만. 판결 탭 '재판연구원 의견'(`clerkCard`, AI 없음)과 '판결 작성 검토'(`draftAdvice` 조언 / `legalProblems` 차단). DB `032`(request.jwt.claims) `033`(열린 기일 유지) `034`(합의부: 종류별 의견·변론 종결·66조·심의 3번·기권/대리).
- v10.2.0(develop, 2026-11-08 · main 배포 안 함): 합의부 형량·배상액 = 세 의견의 가운데 값(`server/worker/src/p5_sentence.js`, DB `036` — Worker보다 먼저 실행), 로그인 선택('로그인 없이 혼자 하기' = 기기의 주인 없는 기록, `vauth_guest`), 로그인 상태 새로하기는 기기·서버에 먼저 보관. 공유 법정 확인은 `window.confirm` 대신 두 번 누르기.
- v10.3.0(develop, 2026-11-08 · main 배포 안 함, 기획 확정 '가벼운 공유 세계'): 다른 플레이어 = 같은 법원 동료 판사(인맥 '법원 동료' + '법원 소식' 기사)만, 같은 사건 동시 배당 금지. `colleague_court.js`(로그인·037 있을 때만, 없으면 조용히 쉼) + DB `037`(court_judges·court_cases, 플레이어가 자기 줄만 RPC로 씀). 서버로는 사건 제목·결론·형량·공판 수만(인물 이름·진실·점수·세이브 금지). 따로 기소된 증인은 시트 `people[].separate`(charge + 세 세계 문장, `{W|은}`) / 집필본은 증인 객체 `separate`(`{W1|은}`) → 내 선고 3~8주 뒤 기사(로그인 무관). P4 공유 법정·P5 합의부 화면은 연결하지 않고 스위치 꺼 둠. 다음 단계(반응 보고): 대표 사건에 짝 시트를 써서 별건 사건을 실제 동료에게 배당.
- v10.4.0(develop, 법원 동료 3단계): 짝 사건 — 원래 시트 증인 `separate.case`가 짝 시트를 가리키고, 짝 시트는 `linked:{from,witness,worlds}`(원래 세계→짝 세계). 짝 사건은 `world_sheets*.js`의 `linked`(팩 밖)에만 있어 혼자 하는 배당에 안 나옴(`VerdictMatchPlay.linkedCandidate`). 원래 사건 선고 요약에 `links:[{case,world}]` → 동료에게 24시간 배당 후보(`offers[].linked`, 옵션 `link`) → 수락 시 `c.linkedWorld`로 진실 고정(`trial_play` ensure) → 동료 선고 요약 `from:{judge,parent}` → 원래 판사 세계에 증인 소식. 36시간 안에 아무도 안 맡으면 NPC 판사 기사. 지금 2건(link-cr-020-w1, link-ghost-w1).
- v10.5.0(develop): **AI 문장 규칙(기획 확정)** — 화면에 한 번 나온 문장은 안 바뀐다(증인 답은 `heard[].ai`에 그때 쓴 문장, 첫 기일·최종 변론·판결문은 짧게 기다린 뒤 `aiOpeningLock`·`aiClosingLock`·`final.judgmentLock`). 증인 답 AI는 시트의 역할별 기본 질문(`q.auto`)만, 증인이 증인석에 서면 미리(`aiPrefetch`), 나이·직업 함께. 기사·배석판사 메모 AI 경로는 삭제. **항소** — 형사만 한 번(`S.cases[id].appeal`, 결정은 `colleague_court.js` decideAppeals), 동료에게 '(항소심)' 배당 후보(옵션 `link.appeal` → `c.appeal`), 결과는 `appealOf`로 1심 판사에게, 동료 없으면 NPC 항소심(appealTick). **Terra** — Worker 크론 켬(`TERRA_REFILL_ENABLED=1`, 소재 VARIANTS), `tests/terra-pull.cjs` + `.github/workflows/terra-pull.yml`(변수 `TERRA_PULL_ENABLED`, 비밀 `SUPABASE_URL`·`SUPABASE_SERVICE_ROLE_KEY`)이 QA 통과 초안을 world-sheets로 PR. DB `038`.
- v10.6.0: 석명 요구(explain 주문) 결과를 기록과 견줌 — `T.explainCheck`(거짓 쪽 설명이 진실 쪽 기록과 부딪힘 'clash' / 반반 세계 'both' / 기록 없음 'open' / 실력 좋은 대리인이 둘러댐 'held'), `t.writs[].check`, 판결 이유 `kind:'writ'`(citables), gauge 반영, 재판연구원 의견 한 줄. 'open'이면 기록이 늘어난 뒤 같은 쟁점 재요구 가능.
- v10.7.0(사용자 확정 '뼈대는 고정, 변수는 사람·AI'): 시트 증인의 대답 방식 `answerMode`(trial_play) — 감싸기(`protect`+편드는 쪽 `covers`)는 다른 세계의 같은 칸을 빌림(시트 `people[].leans` 또는 stake에서 `match_play` leansTo), 증거로 털어놓거나 대질에서 지면 `w.owned`로 끝, 겁먹음(`fear`)은 첫 대답 머뭇거림(VAGUE). 대답마다 `heard.mode`로 고정. 집필 60건은 그대로. 새 시트 adv-cr-038·041·043.
- v10.8.0: 초대·재설정 링크(`auth_gate.js` readLink → passwordForm → claim_player), 초대받은 계정 자동 참여 DB `039`(invited_at 있는 계정만), Worker는 DB 명단만(ALLOWED_EMAILS 안 읽음). Supabase URL Configuration의 Site URL이 게임 주소여야 링크가 동작. 석명 요구 `T.explainCheck({anchors,skill:{p,d},seed})`는 진실을 받지 않음 — 기록끼리 비교, `check.clashes[]`(옛 세이브 `check.side`도 `clashesOf`로 읽음). 희망 부서 가중치는 배당 두 사건 모두.
- v10.9.0: 석명 앵커는 `fits:{p,d}`·`line` — 각 쪽 이야기(p='did', d='didnt' 집필 내용)와 법정 기록을 줄 단위 비교(`explainAnchors`/`rawExcerpt`), 두 이야기에 같은 기록은 충돌 없음. 증인 `nerve`(머뭇거림 횟수·착각 확률, 저장됨) + `slip` 모드, 대질 증거 압력 `force`(`T.confrontOutcome`). writ와 바탕 기록을 함께 인용하면 한 번만 채점.
- v10.10.0: 집필 60건도 `answerMode`(감싸기 대상 `coversOf`: 시트 covers 또는 stake 문장), 주문으로 부른 증인(`w.detail`)은 plain. 부부 판사 DB `040`(court_couples, `set_judge_couple`) → `colleague_court.js` applyCouple(S.couple·S.ageShift·S.selfGender, 배우자 NPC `spouseOfPlayer`, 자녀 `couple_child_k`는 since부터 실제 30·540일, 이름은 두 게임 같게). 홈 기사·태블릿 메모 제거, 인맥 정리 `VerdictPeopleMap.tidy`(문자 150·뉴스 200·기억 24, 주 1회). `trash/`는 main 제외.
- v10.11.0: 새 출발 DB `041`(`fresh_start_players(emails?)` → saves·save_backups를 save_trash·backup_trash로, `fresh_starts.at`) → `auth_gate.js` freshCheck(로그인 때·push 1분마다): 기기 커리어·'replaced' 보관을 IndexedDB kind 'trash'로, `vauth_fresh_<uid>` 표시로 한 번만.
- v11.0.0(main 배포): `career_life.js`(문자 생성 socialTick·법관 성향 judgeProfile(S.judgeProfile 캐시)·5년 회고 S.retros·판결 뒤 이야기 afterEvents·쟁점 태그 tagsOf/echo·인물카드 '인연'), 저장 때 게임 1주 1번. 문자는 `world_feed.js` 사람별 대화(contacts/conversation, `ui.msgWith`, `S.msgSeen`, 일상 문자 kind 'social' + thread.choices), `message()`에 at. 자녀는 `colleague_court.js` familyPlan(pair)·kidsTick(게임 달력 day0=2027-03-01). 사건 화면 `issueMemo`(trial_play, 한 줄 소개 아래). 쟁점 공급 `issueWeight`(×1.5, 판결 5건부터) → `game_hearings.js` offerPair.
- v11.0.1: 판결문 증거 문장 `evLine`(trial_play) — citables의 `from`(누가 언제 낸 어떤 자료)·`says`(시트 `match_play` says: 세계별 기록 한 줄 + 찍혀/적혀/녹음돼 있다). 집필 사건은 shows + (출처).
- v11.0.2: 증거·증인 페이지 순서 `orderOf`는 고정(최근 기일 도착 먼저·같은 기일은 도착순·첫날 자료 뒤), 결정해도 자리 안 바뀜.
- v11.0.3: `ui.msgWith`는 태블릿 앱을 누르거나 다른 화면으로 가면 비움(world_feed clicker·changeTab 감쌈) → 메시지는 늘 목록부터.
- v13.2.0(main 배포): `play_loop.js` — 첫 재판 카드(`firstCard`, 첫 선고 전까지 목록 맨 위, 누르면 `S.timelineTrial=true` + `VerdictTrialPlay.start()`), 판결 카드(`cardText`에 숨은 진실·점수 금지, `sensitive` 사건 제외), 선고 뒤 `afterVerdict`. 화면 작업은 `.claude/rules/ui-ux.md`를 따른다(색은 `apple.css`의 `--a-*` 밝은 토큰 재사용). 재미 기획은 `docs/FUN_PLAN.md`(스토어 출시·수익 계획 없음, 기획자 확정).
- v13.3.0(main 배포): `game_skin.css`(apple.css 뒤에 로드) — 종이·먹·놋쇠·인주색 토큰, 두께 있는 버튼, 폴드8 배치. 가로 화면(640~1100px, 비율 6:5 이상)은 메뉴가 왼쪽 세로 줄이고 재판 머리말·탭은 `.t4-filebar`로 왼쪽에 고정. 빨간 버튼은 재판 시작·판결에만.
- v13.4.0(main 배포, 실제 AI로는 아직 안 돌려 봄 — **사건은 주제 한 줄로 만든다, 기획자 확정**): `tests/case-from-topic.cjs --topic "…"`(또는 `--file world-sheets/topics.md`, GitHub Actions '주제로 사건 만들기'). 시트·한눈에 보기·표지 한 줄·이야기를 한 번에 쓰고 → 실제 검사(world-sheets.test·story-lib·모의 재판 18회) → 걸린 칸만 고치기 → 모순 심사 → `terra-browser-qa` → 추가. 손으로 시트를 처음부터 쓰지 않는다. 클라우드 세션에서 키가 네트워크 비밀로 저장돼 있으면 `--key-from-network`. 성범죄 수위: 판결문의 범죄사실처럼 분명하게, 선정적 묘사·미성년자 성적 내용은 금지.
- v13.5.0: `juice.js`(효과: 장면 본문의 `<i data-juice="…" hidden>` 하나로 부름, 장면당 한 번) + 장면 속 증인 얼굴 `witnessFace`. 값과 규칙은 `docs/GAME_FEEL.md`. **센 사건을 더 자주(기획자 확정: "자극적인 사건이 많이 나와야 재밌다")** — `window.VerdictHeat`(game_hearings)를 시간별 배당·첫 네 건·첫 재판이 함께 씀. 새 사건도 센 이야기 위주로, 주제는 `world-sheets/topic-ideas.md`.
- v13.5.0 기사(기획자 확정: **진행 흐름에 맞게, 짧게, 팩트만**): `court_press.js`가 법정 기록(`t.log`·`t.heard`·`t.final`)에서 이미 벌어진 일만 기사로 만들고 `st.press`에 그대로 보관. 전망·평가 기사 금지. **민사·결정 사건은 A 원고(신청인)·B 피고**.
- v14.0.0(기획자가 https://1in8b.life/ko/ 를 본보기로 줌: 고른 것이 바로 적용되고 인생을 바꾼다): `career_run.js`(등급·연속·신뢰·`S.echoes` 찾아오는 사람·`S.fates` 바뀐 인생), 풀려난 사람 재판은 `createGeneratedCase(후보,null,이전 사건)`. 단계가 오르면 `POWERS` 셋 중 하나(`S.powers`·`S.picks`, 본보기 https://slbcareer.com/ — 고르는 순간이 곧 성장). '눈치'·'기록 감각'은 있다는 것만 알려주고 어느 쪽인지는 말하지 않는다.
- v14.1.0(기획자: "사건 쪽이 무겁다, 두 게임처럼 가볍게, 과감히 수정"): **기본 재판은 `quick_trial.js`**(카드 한 장씩, 셋 중 하나). 엔진 규칙을 새로 만들지 않고 `VerdictTrialPlay.quick`으로 같은 질문·증거·주문·대질 함수를 부른다. 상태는 `t.quick`, 자세한 법정은 `t.deep`(사건별) 또는 localStorage `court_deep=1`(테스트는 `tests/lib/deep.mjs`가 켠다). 새 사건은 이 화면에서 한 카드가 짧게 읽히는지부터 본다. 전수 테스트 `tests/quick-trial.mjs`: 모든 사건이 16번 안에 판결까지 가고, 기록을 읽는 판사가 찍는 판사보다 잘 맞혀야 한다.
- v14.2.0(slbcareer.com에서 배운 것, **미니게임은 넣지 않는다 — 기획자 확정**): `season.js` — 판결 4번 = 반기(`S.half`, `S.season`은 인사철이 씀), 결산 → 갈림길(`FORKS`, 효과 글과 `fx`가 맞는지 `tests/season.test.cjs`가 검사) → 다음 사건. 이어지는 버튼은 `VerdictSeason.nextButton()` 하나만 쓴다(새 화면에도 큰 버튼은 하나). 반기 효과는 `VerdictRun.power(k)`에 더해진다. 사람들 말(`TALK`)은 진실을 모르고, 피해자를 탓하지 않는다.
- v14.3.0: `finale.js` — 은퇴(`S.ended`, 진행 상태 `S.finale`)와 마지막 회고, 지난 판사 보관함은 세이브 밖 localStorage `court_hall[:uid]`(새로 시작해도 남음, 서버에는 안 올라감), 물려준 능력은 `hall.next` → 새 게임 시작 때 `S.powers`. 은퇴 뒤에는 새 사건·삶의 결정이 나오지 않는다.
- **v15.0.0(기획자가 「나 혼자만 상한가」 화면 9장으로 방향을 정함 — "회귀가 아니다. 그래픽·카드로 누르는 것·능력치마다 달라지는 것·능력에 따른 턴제·다양한 콘텐츠", "30년 사는데 스토리 탄탄하고 몰입감"):** `month.js`(집무실 홈 `.mo-hub`, `S.turn` = 달·행동력·능력치·이야기·업적, 카드 `ACTS`·`TRIPS`·`MEET`)와 `story.js`(긴 이야기 `STORY`, 순수 데이터, `at` = 첫 달부터 몇 달째). **능력치는 숫자로 보인다**(예전 '수치 비노출'은 진실·증거 저울·인물 속마음에만 남는다). 가벼운 재판은 달력을 움직이지 않고(`t.still`) '다음 달'만 움직인다. 결산은 판결 수가 아니라 여섯 달마다. 홈은 첫 판결 뒤에 열리고 한 화면에 들어가야 한다(`tests/month.mjs`가 검사). 새 카드 글은 두 갈래 이상, 하나는 조건 없이 고를 수 있어야 한다.
- v15.0.0 앞부분(기획자: "40년 하려면 고등학교 졸업한 후 법학과·사법고시·로스쿨·연수원, 그 과정의 친구·실습·지나가는 사건 이야기·연애·부모님"): `prologue.js`(2011 봄~2026, `S.turn.pre.t` 0~23, 장면 `PRE`·카드 `CARDS`·사건 이야기 `TALKS`). 깃발은 `S.turn.f` 하나로 판사 때 이야기(`story.js`)까지 이어진다. 이때는 게임 달력이 움직이지 않고 아래 메뉴도 숨긴다. 시작 시점은 기기 설정 `court_start`(기본 school, 테스트는 judge). 연애 상대는 플레이어와 다른 성별의 얼굴, 부부 판사(`S.couple`)면 판사 때 집 장면에 쓰지 않는다. `tests/prologue.test.cjs`가 3,000번 살아 본다.
- v15.0.0 캠퍼스(기획자: "수강신청도 하고 전문분야도 정해지고, 만나는 사람들, 여행"): `campus.js` 순수 데이터·규칙(강의 `COURSES`, 분야 `FIELD`→사건 `contentPack.category`, 사람 `PEOPLE` 셋째 장면까지, 지도 `PLACES`, 여행 `TRIPS`), 화면은 `month.js`(지도는 `mapSvg`가 그림 파일 없이 그린다). 저장은 `S.turn.fields·aff·met·won·been`, 판사가 되면 `S.turn.major`(그 분야 사건은 카드 한 장 더: `quick_trial.js` total)와 옛 친구 `PAL`. 새 사람은 장면 셋과 `PAL` 한 줄이 다 있어야 한다.
- v15.1.0(기획자: "인생이 어떻게 풀릴지 선택한 확률에 의해 — 대통령부터 지방 판사까지, 실제 비율을 가져와서, 유혹 하나가 영향"): `destiny.js` — 자리 `BENCH`·`OUT`(base·w·top), 이유 `reasons`, 유혹 `TEMPT`, 묻힌 일 `SEED`(w 0 좋은 일 ~ 4 수사), 인생 미리보기 `forecast`. 저장은 `S.turn.d`(할 일은 `d.q`에 줄 서고 `next()`가 하나씩 보여 준다). 법원을 떠나면 `d.out`, 홈은 `homeOut`, 새 사건은 안 나온다. **확률은 숫자로 보여 준다.** 유혹을 새로 쓰면 하나는 깨끗한 길, 받는 쪽은 `seed`를 단다. 실존 인물 이름은 쓰지 않는다. 숫자를 고치면 `tests/destiny.test.cjs`가 찍는 인생 분포(위로 갈수록 좁게)를 본다.
- v15.2.0(기획자: "사건도 그렇게 보강해봐, 실제 api나 이런 걸로"): `precedents.js` — 양형기준 `GUIDE`(개월, `sentenceSpec`의 참고 범위가 됨), 대법원 판결 `RULES`(쉬운 말, 어느 쪽이 맞는지 말하지 않는다), 통계 `STAT`. **확인한 숫자·사건번호만 넣고** `docs/REAL_LAW.md`에 출처를 적는다(테스트가 둘을 맞춰 봄). 판결문 원문·실명은 싣지 않는다. 법제처 API는 `tests/law-api.cjs`(환경 변수 `LAW_OC`)로 작업할 때만 부르고 게임에서는 부르지 않는다.
- v15.3.0(기획자: "재판만으로는 금방 안 한다. 캐릭터를 키우는 맛, 인생에 빠져들 요소. 인맥은 좋은 선택을 해야 유지되고, 동창회·골프·여행의 소스는 망할 수도 대박 날 수도"): `circle.js` — 사람 `PEOPLE`(성격 넷 `NATURE`), 모임 `GROUPS`, 경조사 `CALLS`, 소스 `LEADS`(확률·배수·남는 몫, 깨끗한 소스는 기댓값 0.75~1.5배), 버릇 `HABITS`(모두 실제 효과가 있어야 함), 아이·엄마·개, 사진첩, 내 방. 저장은 `S.turn.k`, 보여 줄 일은 `S.turn.d.q`에 `['c', 종류, …]`로 줄 선다. 돈은 `S.cash`(만 원). `tests/circle.test.cjs`가 40년 돈 분포를 찍는다. **주식 화면이나 미니게임은 넣지 않는다.**
- v15.4.0(기획자: "잠 안 자고 공부하면 건강이 줄고, 한 달 30일을 2~5일씩(15턴~6턴), 과외·알바, 법관이 되면 새 포인트, 능력치도 돈처럼 현실성 있게", "망하면 가만히 있는 것보다 낮아야 한다"): `days.js` 순수 규칙 — 한 번에 드는 날 `len`, 건강 `tire`·`hpMax`, 성장 `grow`(소수점 `S.turn.acc`)·`RATE`, 닳기 `wear`, 법관 포인트 `NODES`. **`S.turn.ap`은 이제 '이번 달에 남은 횟수'**이고 쓸 때는 `VerdictMonth.spend(횟수, 종류)`만 쓴다(직접 빼지 않는다). 능력치 변화는 `VerdictMonth.change`를 거친다. 숫자를 고치면 `tests/days.test.cjs`(40년 성장)와 `tests/prologue.test.cjs`(합격선)를 본다. 소스는 `tests/circle.test.cjs`가 '크게 거는 사람의 가운데 값 < 안 거는 사람'을 지킨다.
- **v15.5.0 밸런스 파이프라인(기획자: "저 게임도 능력치는 결국 풀이 된다. 밸런싱을 잘 잡아야 한다, 파이프라인이", "이자도 내야 한다"):** 성장·돈·건강·인사 숫자를 고치면 **반드시 `node tests/balance.cjs`**를 돌린다. 열 가지 성격(그중 '다 채우려는'은 허점 찾는 플레이어)이 평생을 살고 열다섯 선 가운데 하나라도 ✗면 배포하지 않는다. 통과하면 `--write`로 `docs/BALANCE.md`를 새로 쓴다. 새 규칙을 넣으면 `life()`에도 넣어 같이 재게 한다. 능력 한도 `S.turn.top`(`D.tops`), 닳기 `wearOf`(쓴 횟수 `S.turn.did`), 살림 `keep`·이자 `interest`, 집 대출 `k.loan`, 빚 `k.debt`, 추징 `seize`.
- **v15.6.0(기획자: "시대별에 맞게 시세도 오르고", "선물·여행, 신경 안 쓰면 헤어지고, 상대 성향에 따라 성공한 결혼 망한 결혼, 사람 보는 능력", "유망한 기업에 투자, 가명이라 설명을 봐야", "가방이나 차는 실제 이름", "부동산도"):** `market.js`(거리: 물건 `GOODS`·하루 `DAYS`·나눔 `GIVE`·회사 `PAST`/`NEXT`·땅과 집 `ESTATE`·경매 `ART`)와 `love.js`(사람 `WHO`, 성향 `NAT`, 만남 `SIGN`/`EVE`, 결혼 뒤 `HOUSE`). 저장은 `S.turn.w`·`S.turn.l`·`S.turn.lh`. 한 달은 `circle.js` month가 부른다. 보여 줄 일은 `['c','mk…'|'lv…',…]`로 줄 선다. 예전 "주식 화면은 넣지 않는다"는 이 요청으로 '투자 모임'까지는 허용(차트·실시간 매매 화면은 여전히 없음). 회사 이름은 가명, 실존 인물 이름은 쓰지 않는다. 값은 어림이고 실제 시세와 연동하지 않는다. 부부 판사(`S.couple`)면 연애는 쉰다. 성별 단어(아내·남편 등)는 쓰지 않는다(`tests/love.test.cjs`).
- **v15.7.0(기획자: "주인공 시작은 2005년 대학 입학 86년생", "계속 못 붙으면? 2016년에 임용되면?", "시대적 베팅 … 그 순간 안 하면 다시 못 켠다, 1년에 한 번은", "8도, 아파트·오피스텔·빌라의 매매·전세·월세, 멀면 시간을 못 쓴다", "술은 관계를 위한 것", "경매장은 필요 없다"):** 게임 달력 0일 = **2012-03-01**, 판사 나이 26, 정년 66. 갈래는 `prologue.js` `way(f)`(`f.pt` = 합격한 학기)가 정하고, 늦은 임용은 `month.js` putOn이 달력을 그해로 옮긴다(`S.turn.m0`). 달 수로 여는 일은 `m-m0`로 센다. 집은 `market.js` `AREA`·`w.homes`·`w.live`·`w.court`(근무지)·`commute`(`S.turn.road`), 방 크기 `S.turn.k.house`는 여기서 정해 준다. 내기·후원은 `wager.js`: **PAST는 실제 결과이므로 `docs/REAL_EVENTS.md`에 출처를 적고, 검색으로 확인한 것만 넣는다.** 실존 인물 이름은 쓰지 않는다. 사건 날짜는 `VerdictEra`(game_hearings.js)가 배당 연도로 옮기고(`S.caseYear`), 시대보다 이른 사건은 `SINCE`가 막는다. 새 사건 시트는 지금처럼 2026년 날짜로 쓴다.
- **v15.8.0(기획자: "시험은 노력여하에 따라 확률로 합격", "변호사시절도 시간 똑같이 가야", "선택지는 항상 3개-4개"):** 시험은 `prologue.js` `odds(f,line,how)`(확률은 화면에 숫자로)와 `paper()`, 주사위는 `f._d`(=`S.turn.pre.seed`)로 시험마다 한 번. 졸업식부터 임용까지 한 번은 늘 반년(`stepOf`는 없앴다). **이야기 파이프라인(기획자: "전체적 스토리라인 밸런스랑 파이프라인 잘 짜야겠다"):** 이야기·유혹·사람 장면을 더하거나 간격을 바꾸면 `node tests/story-pace.mjs`(40년 × 네 사람, 여섯 선)를 `balance.cjs`와 함께 돌리고 `--write`로 `docs/STORY_PACE.md`를 새로 쓴다. `--again`은 되풀이되는 장면, `--log`는 한 인생의 모든 장면. 큰 줄거리 `story.js`는 나이·연도를 글자로 적지 않고 `kid(f)`·`since(f)`로 계산하며, 오병수의 세 상태(풀려남 `won`·갇힘·죽음 `dead`)마다 말이 맞아야 한다. 법원을 떠난 사람에게 안 맞는 장은 `bench:1`. **새 장면은 선택지를 셋 이상 쓴다**(테스트가 검사, 물건 사기·예/아니오 확인 창은 예외).
- **v15.9.0(기획자: "세 게임 모두 캐릭터의 성장이 굉장히 잘되어있는 게 특징, 우리도 그걸 강화"):** `growth.js` — 벽 `WALL`(30·45·60·80, 80은 30의 장면으로 돌아간다)·이름 `RANK`, 약점 `WEAK`(네 장면, 끝이 둘)·재능의 함정 `TRAP`, 별명 `NICK`(능력 × 고르는 버릇 hard·warm·calm)·효과 `PERK`, 3년 다짐 `VOWS`(3년에 한 번, 첫 장 글 `PAGE`는 매번 다르게), 해마다 기록 `yr`. 저장은 `S.turn.gr`, 화면은 달·학기마다 `VerdictGrowth.pop()` 하나씩. **타고난 한도는 `S.turn.top`, 실제 한도는 `VerdictGrowth.topsNow(t)`**(올린 몫 `gr.up`, 능력마다 최대 10). 한도를 올리는 것을 더하면 `balance.cjs`의 `grown()`에도 넣는다. 장면은 학교·법원·법원 밖 어디서 떠도 말이 맞게 쓴다.
- **v15.10.0(기획자: "무고죄로 신고 … 지능이 높으면 역공, 낮으면 합의 … 평생에 1-2번쯤", "미니게임처럼 오래 걸릴 건 아니고 이벤트성이면 딱 좋지", "위기는 말 그대로 재미요소"):** `crisis.js` — 위기 `C`(w: youth·bench, 발단 a → 고비 b → 결말 end 0·1·2). 한 인생에 두 번(`plan`), 한 번에 카드 세 장을 넘기지 않는다. 확률은 `chance`(능력치, 지치면 깎임)로 버튼에 보이고, 고비에는 값을 치르는 확실한 길이 하나 있다. 지면 안 만난 것보다 나빠야 한다. **무고 이야기는 진짜 피해자를 의심하게 쓰지 않는다**(결말에서 짚는다). 저장은 `S.turn.cr`, `balance.cjs`의 `hit()`가 같이 잰다.
- **v15.11.0(기획자: "투자 회사 한 200개, 서울 경기는 동네단위, 지방은 시세를 등급과 거리로", "청약 재건축 이벤트 아주 좋다", "예금, 적금, 달러, 대출(1,2,사채)만 넣으면 그쪽은 끝"):** `towns.js`(동네 `TOWN`: 값·꼬리표·`out` 거리·`from` 입주 연도, `hide`는 옛 세이브용)와 `firms.js`(손으로 쓴 `WENT`·`RUN`·`BIG`과 시장)는 `market.js`보다 먼저 읽는다. 집 id는 `동네-종류`(`apgu-apt`), 근무지는 여전히 `AREA` 10곳, 거리는 `dist(id, 근무지)`. 산 집은 `h.up`(분양권)·`h.rest`(잔금)·`h.t`(전세 보증금)·`h.re`(재건축 중)·`h.f`(새 집 배수), 값은 늘 `val(h)`, 갚을 돈은 `owedOn(h)`. 은행은 `w.dep·sav·usd·loan`, 달마다 `bankMonth`. 시장은 `firms.js` `make()`(`market.js`의 `EX`): 업종 `IND`마다 자리 `SEAT`에서 회사가 계속 태어나고(id `~업종~자리~번째`, 저장하지 않고 `S.turn.wseed`로 다시 만든다), 규모 `sizeOf`·상태 `state`는 그때 값으로 정한다. 기획자: "과거를 알아서 무조건 성공 … 너무 비현실적이지 않게" → 유명 회사의 운명 `fate`(기억대로 .34), 업종 흐름 `trade`의 시기·세기가 인생마다 다르다. **"계절별로 정답을 정해놓진 말지" → 무엇이 뜨는지는 `eras`가 매번 새로 뽑고, 화면은 단서(`SMELL`)만 보여 주며 무엇을 사라고 말하지 않는다.** 능력이 갈라야 한다: `balance.cjs`의 '흐름을 읽는'·'남 따라 뛰어드는'·'과거를 아는'·'회사를 읽는'·'빚내서 뛰어드는' 선을 지킨다. **재산에 상한은 두지 않는다**(기획자: "81보다 더는 못 벌어?"), 대신 실패하면 대출 인생이 된다(`mkruin`·`w.reh`). **회사 이름은 실제 이름을 쓰지 않는다**(테스트가 검사). 동네 이름은 실제, 단지 이름은 쓰지 않는다. 값은 어림이다. 이쪽(집·돈)은 기획자가 "이제 끝"이라고 했으니 더 늘리기 전에 물어본다.
- **v15.12.0(기획자: "월급여, 재테크, 고정비 같은 것들을 고려하면서 살 수 있게", "이코노미 비즈니스 퍼스트, 3·4·5성급, 같이 가는지, 내가 다 낼 건지, 회식·만남·모임 결제", "저게 정답은 아니고 우리 기조에 맞게"):** `book.js` — 가계부 `CAT`(in·fix·pick·move), 매달 정해 두는 돈 `SET`, 여행 `WAY`(자리 `SEAT`·잠자리 `STAY`·동행 `WITH`), 계산서 `BILL`(한 번씩, `nextBill`이 고른다). 저장은 `S.turn.bk`. 달마다 저절로 드나드는 돈을 새로 넣으면 그 자리에서 `VerdictBook.line(이름, ±만 원)`을 부르고, 새 버튼으로 쓰는 돈은 `ACT`에 이름을 붙인다(안 붙이면 '그 밖에'). 빚이 크면 `stopped`가 씀씀이를 묶는다. 여행 화면은 여기 하나뿐이다(집무실·연인 둘 다 `board`). 값·장면을 고치면 `node tests/book.test.cjs`·`tests/book.mjs`·`balance.cjs`·`story-pace.mjs`를 본다.
- **v15.13.0(기획자: "씀씀이들이 인간관계에서 평판이나 매력으로 작용", "부모님 형제자매 / 연인 _ 깊은 관계·양다리·집안·재산·바람·보이스피싱, 연애 때부터 파악하는 재미 / 친구·동료 _ 연인 발전·질투·투자 조언(맞으면 평생, 틀리면 신뢰를 잃음)"):** `kin.js` — 씀씀이 `hand`(돈 내는 자리마다 `VerdictKin.hand(±n)`), 매력 `charm`, 상대의 집안·재산 `worthOf`(여행 전까지는 `says`=본인 말), 나누는 몫 `split`, 두 사람 `S.turn.l2`(들킬 확률 `caught`, 달이 바뀌면 `normal()`이 원래 연인을 앞에 둔다), 장면 `SC`(한 번씩, 셋 중 하나, 돈 없이 고를 길 하나). 저장은 `S.turn.kn`, 줄은 `['c','kn…',…]`. 친구도 연인이 될 수 있어 `PEOPLE` 모두가 `PR.LOVE`·`LOOK`·`LIKES`에 들어간다(나이가 비슷할 때만). 새 사람은 얼굴이 겹치지 않게. 깊은 밤은 담담하게 쓰고 묘사하지 않는다. 확률은 숫자로 보이되 어느 쪽이 맞는지는 말하지 않는다. 고치면 `tests/kin.test.cjs`·`kin.mjs`·`balance.cjs`·`story-pace.mjs`.
- **v15.14.0(기획자: "로또 … 실제 확률로, 1주일에 한 번 미니게임 요소로", "학생 때는 알바나 과외, 부모님 재산에 따라 용돈, 노트북·휴대폰·카메라가 성장에 도움", "주거를 어디서 할지, 구매하고 세를 주는 것도 선택", "3년마다 옮겨다니는 건 안 좋은 거 같고", "돈이 아닌 계기로도 가까워지고 멀어지고, 내가 아프면, 상대의 직업에 따라, 골프"):** `lotto.js`(실제 확률, 게임 달력 토요일마다 한 번, 천 원 단위로 세다가 만 원이 되면 `S.cash`에서 뺀다, 저장 `S.turn.lt`), `gear.js`(집안 형편 `homeOf`·용돈 `allow`·물건 `GEAR`, `month.js` up()이 `VerdictGear.help`를 거친다, 저장 `S.turn.gd`), `bond.js`(취미 `HOBBY`·`LIKES`, 아픈 날 `DOOR`·`SIDE`·`BED`, 직업 장면 `JOB`, 친구 장면 `TIE`, 저장 `S.turn.bd`, 줄 `['c','bd…',…]`). 새 사람은 `LIKES`에, 새 연인은 `DOOR`·`JOB`에도 한 줄씩 넣는다(테스트가 검사). 집 쓰임새는 `market.js` `uses`·`use`, 발령은 `w.pn`(평생 두 번)·`w.ret`(돌아올 달). 로또 확률·세금 출처는 `docs/REAL_EVENTS.md`.
- **v15.15.0(기획자: "온라인 사진첩 정도는 만들어서 선택해서 기록", "은혜를 갚을 수도, 내가 갚을 수도", "학창 시절은 위아래 4살, 사회에서 만난 관계는 나이 상관없고", "돈자랑을 하면 투자 의혹", "연예인 기자 선생님 의사 회사원 자영업 공무원", "인사만·커피·밥(국밥~파인다이닝)·술·집에 초대해서 컬렉션", "골프 치면서 투자 제안", "재판 과정에서 투자 소스를 미리", "만들 때 제대로 스토리를 몰입감 있게"):** `folk.js` — 사람 `FOLK`(만남 at·nod·say → 고비 two → 몇 년 뒤 three, 고비의 good이 three 글을 가른다), 자리 `SEAT`·취향 `TASTE`·`nearer`, 은혜 `fav(id, 1 나에게 고마움/-1 내가 신세, 이유)`·`OWED`·`OWE`, 기록 속 한 줄 `SECRET`(묻힌 일 insider·leak·noted), 의혹 `sus`·`probeP`, 나이 차 `AGE`·`SCHOOL`. 저장은 `S.turn.fk`, 줄은 `['c','fk…',…]`. **재판에서 안 정보로 돈을 버는 길은 확률이 좋되 돌아올 확률도 크게 둔다**(테스트가 12년 안에 절반 넘게 걸리는지 본다). 새 사람은 `PEOPLE`·`LIKES`·`TASTE`·`AGE`와 얼굴이 다 있어야 한다. `album.js` — 온라인 사진첩, 사진은 `note()`에 적힌 일에서 고르고 그림은 `LOOK`이 글을 보고 정한다. 저장은 `S.turn.al`(60장). **글 속 금액은 `{$300}`처럼 쓰면 그해 물가로 바뀐다**(book·kin·folk). `story-pace`는 돌릴 때마다 조금 흔들리니 두세 번 본다.
- **v15.16.0(기획자: "자서전이랑 편지 만들어서 배포해줘"):** `letters.js` — 해마다 1월 편지(보내는 사람은 11월에 정하고 그때 AI에 미리 부탁, 줄 `['c','letter1',id]`), 은퇴 날 다섯 장짜리 책(`finale.js` farewell에서 부탁, 마지막 카드의 `leRead`). 기억은 `circle.js` `note()`가 적는 줄에서 이름을 찾아 `S.turn.le.mem`에 사람마다 일곱 개. 엔진 글이 늘 먼저 있고 AI 글(`next.ai`·`S.finale.bookAI`)은 읽기 전에 도착했을 때만 쓴다(`lock`·`bookLock`). 서버로는 플레이어가 이미 본 줄만, 플레이어 이름은 빼고 보낸다. Worker 종류 `letter`·`memoir`는 뜻 검사 대신 `checkLetter`·`checkMemoir`(없는 연도·숫자, 외국 글자, 길이, 겪은 일이 들어 있는지)로 거른다. Worker를 고치면 기획자가 `npx wrangler deploy`를 해야 켜진다.
- **v15.17.0(기획자: "npc의 나이 성별 직업들 고증", "컨텐츠 다양성", "네이밍 너무 올드하지 않게", "쓸데없이 많이 잡아먹는다거나 조용한 오류"):** `people_facts.js` — 직업 규칙 `JOBS`(나이·학력·전공·여성 비율), 역할만 있고 직업이 없는 사람 `TIE`→`livingFor`, 세대별 학력 `SCHOOL`, 결혼 `singleP`, 은퇴 `lastAge`, 내 사람들의 나이 `GAP`·직업의 변화 `CAST`·마지막 달 `lastMonth`(20살 이상 위면 `folk.js` `BYE`에 장면이 있어야 한다). 실제 인물에 맞추는 것은 `VerdictFacts.fit` 하나, 이야기가 정한 값은 `p.pin`. **새 사건을 쓰면 증인 역할이 직업인지 관계인지 `F.cardJob(role)`로 확인한다.** `more.js` — 매달 카드 장면 `ACT`(마지막 {…}가 나올 때를 정한다: mon·y·age·kid·wed·alone·bench), 친구 일 `CALL`, 대화 `TALK`, 모임 `GROUP`. 읽은 장면은 `S.turn.sc`. 회사 이름은 요즘 상장사·스타트업처럼 짓고 `firms.js`에 바로 쓴다. 세이브는 12만 자가 넘으면 모아서 쓰므로(`save_store.js`) localStorage를 바로 읽는 코드는 먼저 `VerdictStore.flush()`를 부른다. 서버로는 `VerdictStore.wire()`로 줄여 보내고, 큰 세이브는 2분에 한 번만 올린다.
- **v16.0.0(기획자: "변호사, 판사, 검사가 되는 역할을 모두 고려해보자", "변호사인생 6개월씩 가는 것도 해제하고 시간 똑같이", "판사 역할도 너무 공판에 헤비하지 않게 결정하는데 의의를 두고", "사실 증거 증인은 고증하면서 모든 세계관을 유지"):** `work.js`(순수 규칙: 직업 `JOB`, 월급 `PAY`·`payOf`, 징계 `punish`, 첫 문 `FIRST`, 사건 한 벌 `table`·`winP`·`judged`, 하루 한 장 `DESK`)와 `work_play.js`(화면). 직업은 `VerdictWorkPlay.job()` = `S.turn.d.out?.k||'judge'`, 저장은 `S.turn.wk`. **어떤 직업이든 홈은 `month.js` home 하나, 시간은 한 달.** 자리와 승진은 `destiny.js` `OUT`·`KEY`·`GOALS`, 옮기는 문은 `DOORS`(한 해 한 번), 유혹은 `s:`(직업) · `any`(법원 밖 모두) · `out:1`(판사 유혹이지만 밖에서도 말이 맞음) · `ex:1`(판사였던 사람만). 시작 여부는 `S.run?.n`이 아니라 `VerdictRun.on()`으로 본다. 판사가 아닌 사람에게 뜨는 창은 `tr()`이 '판사님'을 직업 이름으로 바꾸므로, 다른 판사를 가리킬 때는 '옆방 판사'처럼 앞말을 붙인다. 이야기(`story.js`)는 판사였던 적이 없으면 `f._nj`(1 변호사·2 검사)로 글을 나눈다. 연수원·로스쿨을 마친 뒤의 장면은 `prologue.js` `JOBS`(달마다). 월급을 고치면 `balance.cjs`, 유혹을 고치면 `story-pace.mjs`(여섯 사람). `pump.js`(작전주, 줄 `['c','op…']`), `shelf.js`(벼룩시장·집 진열장, `S.turn.sh`, `VerdictMarket.net()`에 들어감). 돈이 드는 장면은 **제일 싼 선택을 언제나 누를 수 있게** 한다(모자라면 빚).
- **v16.1.0(기획자: "고등학교 3학년에 시작해서", "수강신청도 30초 안에 클릭으로", "사건을 더 많이, 40년을 해도 될 만한 양으로", "강력사건, 성범죄 비율을 많이 늘려줘", "가진 돈이 0원이면 사채나 마이너스 통장", "AI 열풍 … 사업체"):** `high.js`(고3, 저장 `S.turn.pre.hs`, 끝나면 `f.uni` 0~3·`f.re` 재수) — 재수하면 `prologue.js` `sh(f)`만큼 모든 때가 두 학기 밀린다(새 장면의 `at`을 글자로 비교하지 말 것). `term.js`(수강신청 경주·시험·학점 `f.gpa`·장소 장면 `SPOT`, 시간 안 재기 `court_slow`). 시작 기본값은 `court_start=high`(테스트는 school·judge를 켠다). `credit.js`: 돈 쓰는 새 버튼은 모자라면 막지 말고 `data-short="값"`(`VerdictMarket.short`)을 붙인다. `wave.js`(AI `S.turn.ai`, 회사 `S.turn.bz`, 줄 `['c','ai…'|'bz…']`). **짧은 사건은 `shorts/*.js`에 한 줄씩 쓴다**(양식은 `a.js` 머리말: 그럴듯해 보이기만 하는 단서 하나 + 진실마다 다른 단서 셋) → `node tests/build-short.cjs` → `node tests/build-sheets.cjs` → `tests/short.test.cjs`. 판사는 '짧은 재판', 다른 직업은 기존 사건과 섞여 나온다. 실제 사건·인물은 옮기지 않는다. 배당 비율은 `game_hearings.js` `HEAT`. 화면 반응은 `polish.js`(눌린 자리에서 열리는 창·바뀐 숫자·못 누르는 이유·`VerdictPolish.undo(글, 되돌리는 함수)`·오프라인), 돈 그림은 `viz.js`, 고른 것과 뺀 것은 `docs/DESIGN_NOTES.md`.
- 문장 말투(기획자 요청 humanizer): 플레이어가 읽는 글은 `.claude/rules/korean-voice.md`를 따른다. humanizer 스킬 자체는 설치돼 있지 않아 규칙을 직접 정리한 것.
- 다음 후보 아이디어: 기자와의 관계를 문자·인터뷰 외 이벤트로 확장.
