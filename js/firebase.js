import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./config.js";

// 설정값을 바탕으로 Firebase 앱 초기화
const app = initializeApp(firebaseConfig);

// 다른 파일(auth.js, app.js)에서 가져다 쓸 수 있도록 인증 및 DB 객체 내보내기
export const auth = getAuth(app);
export const db = getFirestore(app);