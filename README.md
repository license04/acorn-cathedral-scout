# 도토리 성당 탐색기

Next.js 기반의 Vercel 배포용 시작 프로젝트입니다.

## 현재 구현
- 서버 번호 입력
- 서버 지도 API 호출을 서버에서 수행 (API 키를 브라우저에 노출하지 않음)
- 응답 데이터 중 `skin_id === 1014`인 유저만 표시
- 닉네임, 좌표, 성당 레벨, 전투력, 연맹 표시
- 좌표 복사 및 하트 수집 체크

## 중요한 API 제약
이 프로젝트는 Tracker API의 `/v1/map/{server}?layers=cities` 엔드포인트를 호출합니다.
이전에 확인한 바에 따르면 해당 엔드포인트는 Pro 권한이 필요했고, API 키에 Pro 권한이 연결되지 않으면 `403 pro_required`를 반환했습니다.
플랫폼을 바꿔도 Tracker의 권한 조건은 바뀌지 않습니다.

또한 실제 응답의 필드명이 문서와 다를 수 있습니다. 현재 코드는 일반적인 응답 필드명을 지원하도록 작성했으며, 실제 Pro 응답으로 확인한 뒤 필드 매핑을 조정해야 합니다. API 오류가 발생하면 데모 유저를 만들지 않고 오류를 표시합니다.

## 로컬 실행
1. Node.js 20 이상 설치
2. 프로젝트 폴더에서 `npm install`
3. `.env.example`을 `.env.local`로 복사
4. `.env.local`의 `LAT_API_KEY`에 API 키 입력
5. `npm run dev`

## Vercel 배포
1. GitHub에 새 저장소를 만들고 이 프로젝트 파일을 업로드합니다.
2. Vercel에서 GitHub 저장소를 Import 합니다.
3. Vercel 프로젝트 Settings → Environment Variables에 `LAT_API_KEY`를 추가합니다.
4. Deploy를 누릅니다.

API 키는 GitHub에 올리지 말고, 반드시 Vercel Environment Variables에만 등록하세요.
