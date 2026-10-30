# instareelss

내 인스타그램 계정과 연동해, 비슷한 계정들의 떡상 릴스를 모으고 Claude로 "내 계정이 어떻게 발전해야 하는지" 분석하는 웹 대시보드.

## 동작 방식
1. Instagram Graph API로 내 프로필·릴스 인사이트(조회/도달/저장/공유)를 가져온다.
2. 입력한 비교 계정들의 공개 릴스를 Business Discovery로 가져온다.
3. 계정별 "평소 반응(중앙값) 대비 몇 배" 터졌는지로 떡상 릴스를 고른다 (`lib/score.ts`).
4. 내 릴스 + 떡상 릴스를 Claude에 넘겨 패턴과 개선안을 받는다 (`lib/analyze.ts`).

## 준비
- 내 인스타 계정: **비즈니스/크리에이터** + 페이스북 페이지 연결
- Meta 개발자 앱 생성 후 `instagram_basic`, `instagram_manage_insights`, `pages_show_list` 권한의 액세스 토큰 발급
- 비교 계정도 비즈니스/크리에이터 계정이어야 조회됨 (개인 계정은 API로 불가)

```bash
cp .env.example .env.local   # 값 채우기
npm install
npm run dev                  # http://localhost:3000
npm test
```

## 한계
- 타인 릴스의 조회수는 API가 주지 않아 좋아요·댓글 기반 반응률로 판단한다.
- 스크래핑은 사용하지 않는다 (인스타 약관).
- 토큰은 수동 입력 방식이며 만료 시 갱신해야 한다 (OAuth 로그인은 미구현).
