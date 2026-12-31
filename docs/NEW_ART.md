# 그림 연결 현황

상품 172점은 일반 상품 64점, 술 24종, 생활용품 12종의 세 등급, 수집품 48점으로 구성된다. 여행지 24곳은 `art/trip`, 사무실 16곳은 `art/office`에 저장한다.

- 일반 상품과 술은 `art/catalog/<id>.webp`, 생활용품은 `art/item/<id>-<0~2>.webp`, 수집품은 `art/item/<id>.webp`를 사용한다.
- 아파트, 오피스텔, 빌라는 `art/residence`의 개별 그림 204장을 쓴다. 추가 주거 129곳은 `art/catalog/home-<종류>.webp` 6장을 유형별로 공유한다.
- 기존 세 종류 건물은 `art/building`의 개별 그림 30장을 쓴다. 추가 건물 48채는 `art/catalog/bld-<3~7>.webp` 5장을 유형별로 공유한다.
- 그림 변경 후 `python tests/add-art.py`로 오프라인 목록을 갱신하고 `node tests/edition-art.test.cjs`로 누락과 중복을 확인한다.

아래 표는 추가된 상품과 주거·건물의 유형을 정리한 것이다.

## 가방 (7)

| id | 이름 |
|---|---|
| eco | 캔버스 에코백 |
| north | 노스페이스 백팩 |
| coach | 코치 크로스백 |
| tumi | 투미 서류가방 |
| prada | 프라다 나일론 백팩 |
| bottega | 보테가 베네타 토트백 |
| hermes | 에르메스 버킨백 |

## 시계 (7)

| id | 이름 |
|---|---|
| swatch | 스와치 |
| applew | 애플워치 |
| tissot | 티쏘 PRX |
| hamilton | 해밀턴 카키 필드 |
| cartier | 까르띠에 탱크 |
| omega | 오메가 스피드마스터 |
| royal | 오데마 피게 로열 오크 |

## 자동차 (14)

| id | 이름 |
|---|---|
| ray | 기아 레이 |
| k5 | 기아 K5 |
| cooper | 미니 쿠퍼 |
| grandeur | 현대 그랜저 |
| carnival | 기아 카니발 |
| ev6 | 기아 EV6 |
| model3 | 테슬라 모델 3 |
| g80 | 제네시스 G80 |
| xc60 | 볼보 XC60 |
| gv80 | 제네시스 GV80 |
| defender | 랜드로버 디펜더 |
| cayenne | 포르쉐 카이엔 |
| roma | 페라리 로마 |
| cullinan | 롤스로이스 컬리넌 |

## 반지 (4)

| id | 이름 |
|---|---|
| k14 | 14K 커플링 |
| pearl | 진주 반지 한 쌍 |
| love | 까르띠에 러브링 한 쌍 |
| winston | 해리 윈스턴 다이아몬드 반지 |

## 술 (13)

| id | 이름 |
|---|---|
| rice | 막걸리 여섯 병 |
| andong | 안동소주 |
| pear | 이강주 선물 상자 |
| natural | 내추럴 와인 |
| barolo | 바롤로 |
| napa | 나파 밸리 와인 |
| craft | 수제 맥주 한 상자 |
| cava | 스페인 카바 |
| krug | 크루그 |
| salon | 살롱 샴페인 |
| bourbon | 버번 위스키 |
| cognac | 코냑 XO |
| sherry | 셰리 통 위스키 18년산 |

## 생활용품 (6)

| id | 이름 |
|---|---|
| earphone | 이어폰 |
| lamp | 책상 스탠드 |
| shoes | 운동화 |
| dress | 구두 |
| coffee | 커피 기계 |
| bed | 매트리스 |

## 집 (9)

| id | 이름 |
|---|---|
| home-apt | 아파트 |
| home-off | 오피스텔 |
| home-villa | 빌라 |
| home-room | 원룸 |
| home-house | 단독주택 |
| home-hanok | 한옥 |
| home-towny | 타운하우스 |
| home-pent | 펜트하우스 |
| home-sea | 바닷가 별장 |

## 건물 (8)

| id | 이름 |
|---|---|
| bld-0 | 골목 상가 |
| bld-1 | 역 앞 상가 |
| bld-2 | 오피스 빌딩 |
| bld-3 | 꼬마빌딩 |
| bld-4 | 원룸 건물 |
| bld-5 | 카페 건물 |
| bld-6 | 호텔 |
| bld-7 | 물류창고 |
