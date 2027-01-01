# 법무관 사건 100건 (v1.9)

기획자: "법무관으로 갔을때 사건을 해마다 실제로 군검사나 국선변호 일도 하면 … 월에 한개씩 … 실제 기사를 서치해서 100개정도 만들어봐"

- 글은 `service_data.js`, 규칙과 화면은 `service.js`, 검사는 `tests/service.test.cjs`·`tests/service.mjs`.
- 2027-01-01에 아래 주제로 기사·판결 소개를 찾았다. **빌린 것은 '무엇을 두고 다퉜나'뿐이다.** 사람·부대·장소·숫자·결말은 모두 지어냈고, 진실은 판마다 새로 정해진다.
- 100건이 기사 100편과 하나씩 짝을 이루는 것은 아니다. 주제 하나에서 여러 건을 만들었고, 기사를 찾지 못한 것은 맨 아래에 따로 적었다.
- 변호사 사무실 글(로톡 등)은 법의 요건을 이해하는 데만 썼다.

## 찾은 기사와 판결에서 쟁점을 빌린 것
| 쟁점 | 찾은 곳 | 사건 |
|---|---|---|
| 늦게 돌아온 병사: 돌아올 마음이 있었나 | lawtalk.co.kr/posts/40583 · 236275 | `bus` `fever` `limit` |
| 상관 욕: 누구에게, 누가 들었나 | m.seoul.co.kr/news/2024/02/11/20240211500027 · lawtimes.co.kr 226360 | `notebook` `range` |
| '장난이었다'는 폭행과 가혹행위 | segye.com/newsView/20140805000157 · v.daum.net/v/20251101110915349 | `towel` `shower` `ramen` |
| 초소에서 잠들거나 자리를 비움 | insight.co.kr/news/413081 · lawtimes.co.kr/news/7708 | `post` `fence` |
| 꾀병인가 정말 아픈가 | inews24.com/view/1638725 · lawtalk.co.kr/posts/114005 | `back` `ear` `finger` |
| 탄피와 총알의 숫자 | m.seoul.co.kr/news/2023/04/25/20230425500153 · segye.com/newsView/20240206514877 | `shell` `bullet` |
| 부대 물건과 기름을 빼돌림 | munhwa.com/article/11235775 · lawtalk.co.kr/posts/196254 | `blanket` `fuel` `parts` `radio` |
| 거짓말로 빌린 돈과 도박 | lawwin.co.kr/news/1515 | `loan` `card` `wallet` |
| 생활관과 회식에서의 추행 | segye.com/view/20240729507055 · nocutnews.co.kr/news/5897405 | `dark` `dinner` `quarters` |
| 훈련 사고의 책임 | lawtimes.co.kr 211839 · lawtalk.co.kr/posts/148386 | `heat` `order` |
| 수류탄: 불량인가 실수인가 | khan.co.kr/article/201602161823411 · mt.co.kr 2024052111115597831 | `grenade` `shot` |
| 가짜 휴가 서류 | insight.co.kr/news/401979 · 516381 · khan.co.kr/article/202512051355001 | `leave` `stamp` |
| 하지 않은 초과근무 | ytn.co.kr/_ln/0103_201905221142296653 | `overtime` |
| 납품 비리와 뇌물 | khan.co.kr/article/201108232141285 · newdaily.co.kr 2019042600160 | `bread` `promo` `bid` `fund` `giftcard` |
| 식당 재료를 밖으로 | segye.com/view/20240705507925 · v.daum.net/v/20240630063017087 | `beef` |
| 시험 결과를 바꿔 적음 | segye.com/newsView/20230808514884 · 20141201004176 | `vest` `fit` `drill` |
| 비밀을 찍거나 가져감 | lawtimes.co.kr 226237 · 223733 | `photo` `usb` |
| 음주운전을 숨김, 운전자를 바꿈 | insight.co.kr/news/67089 · lawtalk.co.kr/posts/187681 | `swap` `pilot` |
| 병사에게 집안일을 시킴 | khan.co.kr/article/201710112206005 · 201708062153015 | `garden` `tutor` |
| 군대에서 다쳤나, 원래 아팠나 | lawtimes.co.kr 108847 · wikitree.co.kr/articles/1152782 | `knee` |
| 군 병원의 진료 | weekly.khan.co.kr/article/202508221431011 · medicaltimes.com 1094210 | `chart` `needle` |
| 군인을 사칭한 주문 | ajunews.com/view/20240612135631324 · insight.co.kr/news/470953 | `noshow` |
| 신고한 사람이 겪는 일 | v.daum.net/v/20240630063017087 | `leak` |
| 군대에 안 가려고 | lawtimes.co.kr 159485 · 173575 | `weight` |
| 어촌계 돈과 장부 | daeryunlaw.com/broadcast/6163(국제신문) · asiae.co.kr 2026012711553983780 | `fund2` `ledger` |
| 바다에서 캔 것은 누구 것인가 | lawtimes.co.kr 47908 | `cucumber` `abalone` |
| 배끼리 부딪힘 | segye.com/newsView/20220109506345 · twig24.com 20250427500020 | `collision` `net` |
| 염전과 배의 품삯 | lawtimes.co.kr/news/120958 · khan.co.kr/article/202607301659011 · knnews.co.kr 1442969 | `salt` `wage` `deck` |
| 먼저 받은 뱃삯 | bigcase.ai(광주지법 해남지원 2018고단111) · khan.co.kr/article/202512051200001 | `advance` |
| 무덤과 땅의 경계 | lawtimes.co.kr 196637 · 222573 · 203619 | `grave` `wall` `sale` |
| 기억이 흐린 부모의 재산 | wikitree.co.kr/articles/1091541 · lawtalk.co.kr/posts/207489 | `gift` `carer` `seal` `will` `brothers` |
| 마을회관의 농약 | segye.com/newsView/20151212000066 · khan.co.kr/article/202605281537011 | `soju` |
| 면세유와 보조금 | kbmaeil.com/article/202502200909858 · news.jkn.co.kr/post/892206 · newsis.com NISX20261226_0003924202 | `taxfree` `cold` |

## 기사를 찾지 못해 흔한 분쟁에서 지어낸 것
`punch` `gate` `truck` `hillfire` `dog` `lens` `letters` `fishing` `bite` `goat` `solar` `guesthouse` `parcel` `hwatu` `phone` `iou` `guarantee` `vote` `diver` `school` `oil` `well` `movein` `offering` `power` `match`
