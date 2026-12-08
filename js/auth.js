import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { auth } from "./firebase.js";

// HTML 요소 가져오기
const tabLogin = document.getElementById("tab-login");
const tabSignup = document.getElementById("tab-signup");
const authTitle = document.getElementById("auth-title");
const authForm = document.getElementById("auth-form");
const emailInput = document.getElementById("auth-email");
const passwordInput = document.getElementById("auth-password");
const confirmGroup = document.getElementById("auth-password-confirm-group");
const confirmInput = document.getElementById("auth-password-confirm");
const errorMsg = document.getElementById("auth-error");
const btnSubmit = document.getElementById("btn-auth-submit");

// 현재 화면 상태 (false: 로그인 모드, true: 회원가입 모드)
let isSignupMode = false;

// 1. 로그인 탭 클릭 시 화면 전환
tabLogin.addEventListener("click", () => {
  isSignupMode = false;
  tabLogin.classList.add("active");
  tabSignup.classList.remove("active");
  authTitle.textContent = "로그인";
  btnSubmit.textContent = "로그인";
  confirmGroup.style.display = "none";
  confirmInput.required = false;
  errorMsg.textContent = "";
});

// 2. 회원가입 탭 클릭 시 화면 전환
tabSignup.addEventListener("click", () => {
  isSignupMode = true;
  tabSignup.classList.add("active");
  tabLogin.classList.remove("active");
  authTitle.textContent = "회원가입";
  btnSubmit.textContent = "회원가입";
  confirmGroup.style.display = "block";
  confirmInput.required = true;
  errorMsg.textContent = "";
});

// 3. 폼 제출(로그인 또는 회원가입 실행)
authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorMsg.textContent = "";

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  try {
    if (isSignupMode) {
      // 회원가입 처리
      const confirmPassword = confirmInput.value;
      if (password !== confirmPassword) {
        errorMsg.textContent = "비밀번호가 서로 일치하지 않습니다.";
        return;
      }

      await createUserWithEmailAndPassword(auth, email, password);
      alert("회원가입이 완료되었습니다!");
      window.location.href = "index.html";
    } else {
      // 로그인 처리
      await signInWithEmailAndPassword(auth, email, password);
      window.location.href = "index.html";
    }
  } catch (error) {
    errorMsg.textContent = getKoreanErrorMessage(error.code);
  }
});

// 4. Firebase 영어 에러 코드를 한국어 안내 문구로 변환
function getKoreanErrorMessage(code) {
  switch (code) {
    case "auth/email-already-in-use":
      return "이미 가입된 이메일 주소입니다.";
    case "auth/invalid-email":
      return "올바른 이메일 형식을 입력해 주세요.";
    case "auth/weak-password":
      return "비밀번호는 최소 6자 이상이어야 합니다.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "이메일 또는 비밀번호가 올바르지 않습니다.";
    default:
      return "오류가 발생했습니다. 다시 시도해 주세요. (" + code + ")";
  }
}