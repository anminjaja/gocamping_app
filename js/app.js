import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import { auth, db } from "./firebase.js";
import { fetchCampingList, searchCampingByKeyword } from "./api.js";
import { initMap, displayMarkers, focusLocation } from "./map.js";

// HTML 요소 참조
const navGuest = document.getElementById("nav-guest");
const navUser = document.getElementById("nav-user");
const userEmailEl = document.getElementById("user-email");
const btnLogout = document.getElementById("btn-logout");

const regionSelect = document.getElementById("region-select");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const tabAll = document.getElementById("tab-all");
const tabFavorites = document.getElementById("tab-favorites");
const listStatus = document.getElementById("list-status");
const campingListEl = document.getElementById("camping-list");

const detailCard = document.getElementById("detail-card");
const btnCloseDetail = document.getElementById("btn-close-detail");
const detailImg = document.getElementById("detail-img");
const detailInduty = document.getElementById("detail-induty");
const detailName = document.getElementById("detail-name");
const detailAddr = document.getElementById("detail-addr");
const detailTel = document.getElementById("detail-tel");
const detailIntro = document.getElementById("detail-intro");
const btnFavorite = document.getElementById("btn-favorite");

const DEFAULT_IMAGE =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="170" viewBox="0 0 320 170">
      <rect width="320" height="170" fill="#e9ecef"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6c757d" font-family="sans-serif" font-size="14">등록된 대표 이미지가 없습니다</text>
    </svg>`
  );

// 시·도 표기 변형(예: 충북 / 충청북도) 매칭 테이블
const REGION_ALIASES = {
  충북: ["충북", "충청북"],
  충남: ["충남", "충청남"],
  전북: ["전북", "전라북"],
  전남: ["전남", "전라남"],
  경북: ["경북", "경상북"],
  경남: ["경남", "경상남"]
};

// 앱 상태 관리 변수
let currentUser = null;
let allCamps = [];
let favoriteMap = new Map();
let selectedCamp = null;
let currentTab = "all"; // "all" 또는 "favorites"
let currentRegion = "ALL"; // "ALL" 또는 시·도 이름
let currentFilter = "ALL"; // "ALL", 야영장 업종명, 또는 "PET"

// 1. 앱 시작 초기화
function initApp() {
  initMap("map");
  bindEvents();
  loadInitialCamps();
}

// 2. 로그인 상태 변화 감지 (Firebase Auth)
onAuthStateChanged(auth, async (user) => {
  currentUser = user;

  if (user) {
    navGuest.style.display = "none";
    navUser.style.display = "flex";
    userEmailEl.textContent = user.email;
    await loadUserFavorites(user.uid);
  } else {
    navGuest.style.display = "block";
    navUser.style.display = "none";
    userEmailEl.textContent = "";
    favoriteMap.clear();

    if (currentTab === "favorites") {
      switchTab("all");
    }
  }

  updateFavoriteButton();
});

// 3. Firestore에서 로그인한 사용자의 찜 목록 불러오기
async function loadUserFavorites(uid) {
  favoriteMap.clear();
  try {
    const favCol = collection(db, "users", uid, "favorites");
    const snapshot = await getDocs(favCol);
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      favoriteMap.set(String(data.id), data);
    });
  } catch (error) {
    console.error("찜 목록 불러오기 실패:", error);
  }
}

// 4. 초기 캠핑장 목록 로드
async function loadInitialCamps() {
  listStatus.textContent = "캠핑장 데이터를 불러오는 중입니다...";
  try {
    allCamps = await fetchCampingList();
    refreshView();
  } catch (error) {
    console.error(error);
    listStatus.textContent = "데이터를 불러오지 못했습니다. API 키를 확인해 주세요.";
  }
}

// 5. 지역 일치 여부 판별 함수
function matchesRegion(camp, region) {
  if (region === "ALL") return true;

  const targetPrefixes = REGION_ALIASES[region] || [region];
  const doNm = camp.doNm || "";
  const addr = camp.addr || "";

  return targetPrefixes.some(
    (prefix) => doNm.startsWith(prefix) || addr.startsWith(prefix)
  );
}

// 6. 선택된 지역 + 캠핑 유형/반려동물 조건에 맞게 배열 걸러내기
function applyFilter(camps) {
  return camps.filter((camp) => {
    // 지역 조건 검사
    if (!matchesRegion(camp, currentRegion)) return false;

    // 유형 / 반려동물 조건 검사
    if (currentFilter === "ALL") return true;
    if (currentFilter === "PET") {
      return camp.animal && !camp.animal.includes("불가능") && camp.animal !== "정보 없음";
    }
    return camp.induty && camp.induty.includes(currentFilter);
  });
}

// 7. 현재 탭(전체/찜)과 지역·유형 필터를 조합해 화면에 반영
function refreshView() {
  const baseList = currentTab === "favorites" ? Array.from(favoriteMap.values()) : allCamps;
  const filteredList = applyFilter(baseList);
  renderCampingList(filteredList);
}

// 8. 좌측 목록과 우측 지도 마커 동시 렌더링
function renderCampingList(camps) {
  campingListEl.innerHTML = "";

  if (!camps || camps.length === 0) {
    listStatus.textContent =
      currentTab === "favorites"
        ? "선택한 조건에 맞는 찜한 캠핑장이 없습니다."
        : "선택한 조건에 맞는 캠핑장이 없습니다.";
    displayMarkers([], null);
    return;
  }

  const regionLabel = currentRegion === "ALL" ? "전체 지역" : currentRegion;
  listStatus.textContent = `[${regionLabel}] 총 ${camps.length}개의 캠핑장이 표시됩니다.`;

  camps.forEach((camp) => {
    const li = document.createElement("li");
    li.className = "camping-item";
    li.innerHTML = `
      <h3>${camp.name}</h3>
      <p>${camp.addr}</p>
    `;
    li.addEventListener("click", () => selectCamping(camp));
    campingListEl.appendChild(li);
  });

  displayMarkers(camps, (camp) => selectCamping(camp));
}

// 9. 캠핑장 선택 시 지도 이동 및 상세 카드 표시
function selectCamping(camp) {
  selectedCamp = camp;
  focusLocation(camp.lat, camp.lng);

  detailImg.src = camp.image || DEFAULT_IMAGE;
  detailImg.onerror = () => {
    detailImg.src = DEFAULT_IMAGE;
  };
  detailInduty.textContent = camp.induty;
  detailName.textContent = camp.name;
  detailAddr.textContent = `📍 ${camp.addr}`;
  detailTel.textContent = `📞 ${camp.tel}`;
  detailIntro.textContent = camp.intro;

  updateFavoriteButton();
  detailCard.style.display = "block";
}

// 10. 상세 카드의 찜하기 버튼 상태 갱신
function updateFavoriteButton() {
  if (!selectedCamp) return;

  const isFav = favoriteMap.has(String(selectedCamp.id));
  if (isFav) {
    btnFavorite.textContent = "♥ 찜 완료";
    btnFavorite.classList.add("active");
  } else {
    btnFavorite.textContent = "♡ 찜하기";
    btnFavorite.classList.remove("active");
  }
}

// 11. 탭 전환 ("전체 목록" <-> "내 찜 목록")
function switchTab(tabName) {
  currentTab = tabName;

  if (tabName === "all") {
    tabAll.classList.add("active");
    tabFavorites.classList.remove("active");
    refreshView();
  } else {
    if (!currentUser) {
      alert("내 찜 목록은 로그인 후 확인할 수 있습니다.");
      return;
    }
    tabFavorites.classList.add("active");
    tabAll.classList.remove("active");
    refreshView();
  }
}

// 12. 각종 버튼 및 폼 이벤트 연결
function bindEvents() {
  // 지역 카테고리 선택 변경 시 즉시 해당 지역만 필터링
  regionSelect.addEventListener("change", () => {
    currentRegion = regionSelect.value;
    detailCard.style.display = "none";
    refreshView();
  });

  // 캠핑장 이름 검색 실행 (선택한 지역 내에서 이름 일치 항목 표시)
  searchForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const keyword = searchInput.value.trim();

    currentTab = "all";
    tabAll.classList.add("active");
    tabFavorites.classList.remove("active");
    detailCard.style.display = "none";

    if (!keyword) {
      await loadInitialCamps();
      return;
    }

    listStatus.textContent = `'${keyword}' 캠핑장 검색 중...`;
    try {
      const results = await searchCampingByKeyword(keyword);
      // 캠핑장 이름에 검색어가 포함된 결과만 추출
      allCamps = results.filter((camp) =>
        camp.name.toLowerCase().includes(keyword.toLowerCase())
      );
      refreshView();
    } catch (error) {
      console.error(error);
      listStatus.textContent = "검색 중 오류가 발생했습니다.";
    }
  });

  // 캠핑 유형 / 반려동물 필터 버튼 클릭
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      detailCard.style.display = "none";
      refreshView();
    });
  });

  // 탭 클릭
  tabAll.addEventListener("click", () => switchTab("all"));
  tabFavorites.addEventListener("click", () => switchTab("favorites"));

  // 로그아웃
  btnLogout.addEventListener("click", async () => {
    await signOut(auth);
    alert("로그아웃 되었습니다.");
  });

  // 상세 카드 닫기
  btnCloseDetail.addEventListener("click", () => {
    detailCard.style.display = "none";
  });

  // 찜하기 / 찜 해제 토글 (Firestore 저장 및 삭제)
  btnFavorite.addEventListener("click", async () => {
    if (!currentUser) {
      alert("찜하기 기능은 로그인 후 이용할 수 있습니다.");
      window.location.href = "auth.html";
      return;
    }
    if (!selectedCamp) return;

    const campId = String(selectedCamp.id);
    const favDocRef = doc(db, "users", currentUser.uid, "favorites", campId);

    try {
      if (favoriteMap.has(campId)) {
        await deleteDoc(favDocRef);
        favoriteMap.delete(campId);
      } else {
        await setDoc(favDocRef, selectedCamp);
        favoriteMap.set(campId, selectedCamp);
      }

      updateFavoriteButton();

      if (currentTab === "favorites") {
        refreshView();
      }
    } catch (error) {
      console.error("찜하기 처리 실패:", error);
      alert("찜하기 저장 중 오류가 발생했습니다.");
    }
  });
}

// 앱 실행
initApp();