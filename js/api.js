import { GOCAMPING_API_KEY } from "./config.js";

const BASE_URL = "https://apis.data.go.kr/B551011/GoCamping";

function buildUrl(endpoint, extraParams = {}) {
  const url = new URL(`${BASE_URL}/${endpoint}`);

  let serviceKey = GOCAMPING_API_KEY.trim();
  try {
    serviceKey = decodeURIComponent(serviceKey);
  } catch (e) {
    // 이미 Decoding 키인 경우 그대로 사용
  }

  const params = {
    serviceKey,
    numOfRows: 1500,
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

function parseCampingItems(data) {
  const items = data?.response?.body?.items?.item;
  if (!items) return [];

  const itemList = Array.isArray(items) ? items : [items];

  return itemList
    .map((item) => ({
      id: String(item.contentId),
      name: item.facltNm || "이름 정보 없음",
      doNm: item.doNm || "",
      addr: item.addr1 || "주소 정보 없음",
      lat: parseFloat(item.mapY),
      lng: parseFloat(item.mapX),
      image: item.firstImageUrl || "",
      induty: item.induty || "일반야영장",
      animal: item.animalCmgCl || "정보 없음",
      tel: item.tel || "전화번호 정보 없음",
      intro: item.lineIntro || item.intro || "등록된 소개글이 없습니다."
    }))
    .filter((camp) => !isNaN(camp.lat) && !isNaN(camp.lng) && camp.lat !== 0 && camp.lng !== 0);
}

export async function fetchCampingList() {
  const requestUrl = buildUrl("basedList");
  const response = await fetch(requestUrl);

  if (!response.ok) {
    throw new Error(`고캠핑 목록 API 호출 실패 (상태 코드: ${response.status})`);
  }

  const data = await response.json();
  return parseCampingItems(data);
}

export async function searchCampingByKeyword(keyword) {
  const requestUrl = buildUrl("searchList", { keyword });
  const response = await fetch(requestUrl);

  if (!response.ok) {
    throw new Error(`고캠핑 검색 API 호출 실패 (상태 코드: ${response.status})`);
  }

  const data = await response.json();
  return parseCampingItems(data);
}