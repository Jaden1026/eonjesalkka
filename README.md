# 언제살까

우리 돈으로 언제 집을 살 수 있는지, 내게 맞는 청약이 언제인지 알려 주는 웹앱이에요. 휴대폰 홈 화면에 추가하면 앱처럼 열려요.

## 공고가 새로 들어오는 방법

하루 두 번(오전 6시 17분, 오후 6시 17분 무렵) `scripts/update.mjs`가 청약홈과 마이홈포털의 수도권 공고를 받아 `public/notices.json`에 저장하고 사이트를 다시 올려요. 바로 받고 싶으면 **Actions → 언제살까 → Run workflow**를 누르세요.

- 못 받은 곳이 있으면 지난 공고를 그대로 쓰고, 실행 기록에 노란 경고가 남아요.
- 공공데이터에 늦게 올라오는 SH 공고는 `manual.json`에 직접 넣어요. 끝난 공고는 자동으로 빠져요.

## 처음 한 번 할 설정

1. **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `DATA_GO_KR_KEY`
   - Secret: 공공데이터포털 마이페이지에 있는 일반 인증키
2. **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 골라요.
3. **Actions → 언제살까 → Run workflow**를 눌러 처음 한 번 실행해요.

인증키는 1번 칸에만 넣어요. 파일, 이슈, 채팅에는 적지 마세요.

## 개인정보

입력한 소득과 자금은 쓰는 사람의 브라우저에만 저장돼요. 서버로 보내지 않아요.

## 자료

- 실거래가: 국토교통부 실거래가 공개시스템에서 내려받은 파일
- 청약 공고: 한국부동산원 청약홈 분양정보, 국토교통부 마이홈포털 공공주택 모집공고(공공데이터포털)
- 지도: © OpenStreetMap 기여자(ODbL)
