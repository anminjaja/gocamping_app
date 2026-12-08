# ⛺ 고캠핑 지도 웹앱 (GoCamping Map Web App)

한국관광공사 고캠핑 공공데이터 API와 카카오맵 API, Firebase를 연동하여 전국 캠핑장을 검색하고 개인별 관심 캠핑장을 저장할 수 있는 위치 기반 웹 애플리케이션입니다.

## 🌐 배포 주소
- **웹앱 바로가기:** https://anminjaja.github.io/gocamping_app/

## 🛠 사용 기술
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES Modules)
- **Open API:** 한국관광공사_고캠핑 정보 조회서비스_GW, Kakao Maps SDK
- **Backend / Auth / DB:** Firebase Authentication (이메일/비밀번호), Cloud Firestore
- **Deployment:** GitHub Pages

## 📁 폴더 구조
```plaintext
gocamping_app/
├── index.html              # 메인 지도, 검색, 캠핑장 목록 및 상세 카드 화면
├── auth.html               # 로그인 / 회원가입 화면
├── css/
│   ├── style.css           # 메인 웹앱 레이아웃 및 반응형 스타일
│   └── auth.css            # 로그인 / 회원가입 페이지 스타일
├── js/
│   ├── config.js           # Firebase 및 공공데이터 API 인증키 설정
│   ├── firebase.js         # Firebase 앱, Auth, Firestore 초기화 모듈
│   ├── auth.js             # 회원가입, 로그인 및 에러 메시지 처리 모듈
│   ├── api.js              # 고캠핑 API 호출 및 JSON 데이터 가공 모듈
│   ├── map.js              # 카카오맵 생성, 마커 표시 및 좌표 이동 모듈
│   └── app.js              # 전체 UI 이벤트, 검색 및 찜하기 통합 컨트롤러
└── README.md               # 프로젝트 소개 및 구조 문서