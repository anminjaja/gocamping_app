import { GOCAMPING_API_KEY } from "./config.js";

const BASE_URL = "https://apis.data.go.kr/B551011/GoCamping";

// 1. API 요청 주소(URL) 조립 함수
function buildUrl(endpoint, extraParams = {}) {
  const url = new URL(`${BASE_URL}/${endpoint}`);

  // Encoding 키를 넣었을 때도 이중 인코딩 오류가 나지 않도록 안전하게 처리
  let serviceKey = GOCAMPING_API_KEY.trim();
  try {
    serviceKey = decodeURIComponent(serviceKey);
  } catch (e) {
    // 이미 Decoding 키인 경우 그대로 사용
  }

  const params = {
    serviceKey,
    numOfRows: 50,
    pageNo: 1,
    MobileOS: "ETC",
    MobileApp: "GoCampingMapApp",
    _type: "json",
    ...extraParams
  };

  Object.keys(params).forEach((key) => {
    url.searchParams.append(key, params[key]);
  });

  return url.toString();
}

// 2. 원본 응답 데이터를 앱에서 쓰기 좋은 객체 배열로 정제하는 함수
function parseCampingItems(data) {

  const items = data?.response?.body?.items?.item;
  if (!items) return [];

  const itemList = Array.isArray(items) ? items : [items];

  return itemList
    .map((item) => ({
      id: String(item.contentId),
      name: item.facltNm || "이름 정보 없음",
      addr: item.addr1 || "주소 정보 없음",
      lat: parseFloat(item.mapY), // 위도 (카카오맵 Y좌표)
      lng: parseFloat(item.mapX), // 경도 (카카오맵 X좌표)
      image: item.firstImageUrl || "",
      induty: item.induty || "일반야영장",
      tel: item.tel || "전화번호 정보 없음",
      intro: item.lineIntro || item.intro || "등록된 소개글이 없습니다.",
      animal: item.animalCmgCl || "정보 없음"
    }))
    // 위도·경도 좌표값이 정상적인 숫자인 캠핑장만 필터링
    .filter((camp) => !isNaN(camp.lat) && !isNaN(camp.lng) && camp.lat !== 0 && camp.lng !== 0);
}

// 3. 초기 화면용 전체 캠핑장 목록 조회
export async function fetchCampingList() {
  const requestUrl = buildUrl("basedList");
  const response = await fetch(requestUrl);

  if (!response.ok) {
    throw new Error(`고캠핑 목록 API 호출 실패 (상태 코드: ${response.status})`);
  }

  const data = await response.json();
  return parseCampingItems(data);
}

// 4. 검색어 기반 캠핑장 조회
export async function searchCampingByKeyword(keyword) {
  const requestUrl = buildUrl("searchList", { keyword });
  const response = await fetch(requestUrl);

  if (!response.ok) {
    throw new Error(`고캠핑 검색 API 호출 실패 (상태 코드: ${response.status})`);
  }

  const data = await response.json();
  return parseCampingItems(data);
}