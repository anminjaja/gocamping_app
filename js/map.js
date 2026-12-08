let map = null;
let markers = [];

// 1. 카카오맵 초기화 (대한민국 중심 좌표 기준)
export function initMap(containerId) {
  if (typeof kakao === "undefined" || !kakao.maps) {
    console.error("카카오맵 SDK가 로드되지 않았습니다. index.html의 앱 키와 도메인 설정을 확인하세요.");
    return;
  }

  const container = document.getElementById(containerId);
  const options = {
    center: new kakao.maps.LatLng(36.5, 127.8),
    level: 12
  };

  map = new kakao.maps.Map(container, options);
}

// 2. 기존에 찍힌 마커 모두 지우기
export function clearMarkers() {
  markers.forEach((marker) => marker.setMap(null));
  markers = [];
}

// 3. 캠핑장 목록을 받아 지도에 마커 표시 및 영역 자동 맞춤
export function displayMarkers(campingList, onMarkerClick) {
  if (!map) return;
  clearMarkers();

  if (!campingList || campingList.length === 0) return;

  const bounds = new kakao.maps.LatLngBounds();

  campingList.forEach((camp) => {
    const position = new kakao.maps.LatLng(camp.lat, camp.lng);
    const marker = new kakao.maps.Marker({
      map,
      position,
      title: camp.name
    });

    // 마커 클릭 시 상세 정보 카드 열기 이벤트 연결
    kakao.maps.event.addListener(marker, "click", () => {
      if (onMarkerClick) onMarkerClick(camp);
    });

    markers.push(marker);
    bounds.extend(position);
  });

  // 표시된 마커들이 한눈에 들어오도록 지도 범위 조정
  map.setBounds(bounds);
}

// 4. 특정 캠핑장 좌표로 지도 확대 및 이동
export function focusLocation(lat, lng) {
  if (!map) return;
  const moveLatLng = new kakao.maps.LatLng(lat, lng);
  map.setLevel(5);
  map.panTo(moveLatLng);
}