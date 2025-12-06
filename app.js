// ===== Firebase Config =====
const firebaseConfig = {
  apiKey: "AIzaSyBd2FS1QS16_XG0uj2b3sOt4eUp6LnsbSo",
  authDomain: "mywebsite-2bb24.firebaseapp.com",
  projectId: "mywebsite-2bb24",
  storageBucket: "mywebsite-2bb24.firebasestorage.app",
  messagingSenderId: "426065715494",
  appId: "1:426065715494:web:03b493ee916fc3bc8ce1e7",
  measurementId: "G-K4ZB6288JT",
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
let confirmationResultGlobal = null;

// reCAPTCHA
window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier(
  "recaptcha-container",
  {
    size: "invisible",
    callback: function (response) {},
  }
);

// DOM Elements
const phoneSection = document.getElementById("phone-section");
const codeSection = document.getElementById("code-section");
const statusEl = document.getElementById("status");

// ===== Show notification =====
function showStatus(message, success = false) {
  statusEl.innerText = message;
  statusEl.style.background = success
    ? "rgba(0,200,83,0.9)"
    : "rgba(0,0,0,0.8)";
  statusEl.classList.add("show");
  setTimeout(() => statusEl.classList.remove("show"), 4000);
}

// ===== Send Code =====
document.getElementById("sendCode").addEventListener("click", () => {
  let inputNumber = document
    .getElementById("phoneNumber")
    .value.trim()
    .replace(/\s+/g, "")
    .replace(/-/g, "");

  let phoneNumber = "";
  if (/^05\d{8}$/.test(inputNumber))
    phoneNumber = "+966" + inputNumber.slice(1);
  else if (/^9665\d{8}$/.test(inputNumber)) phoneNumber = "+" + inputNumber;
  else if (/^\+9665\d{8}$/.test(inputNumber)) phoneNumber = inputNumber;
  else {
    showStatus("رقم جوال غير صالح");
    return;
  }

  auth
    .signInWithPhoneNumber(phoneNumber, window.recaptchaVerifier)
    .then((confirmationResult) => {
      confirmationResultGlobal = confirmationResult;
      phoneSection.classList.remove("active");
      codeSection.classList.add("active");
      showStatus("تم إرسال الرمز بنجاح", true);
    })
    .catch((error) => showStatus(error.message));
});

// ===== Verify Code =====
document.getElementById("verifyCode").addEventListener("click", () => {
  const code = document.getElementById("verificationCode").value.trim();
  if (!/^\d{6}$/.test(code)) {
    showStatus("الرجاء إدخال رمز سداسي صالح");
    return;
  }
  if (!confirmationResultGlobal) {
    showStatus("الرجاء إرسال الرمز أولاً");
    return;
  }

  confirmationResultGlobal
    .confirm(code)
    .then((result) => (window.location.href = "home.html"))
    .catch((error) => showStatus("رمز غير صحيح، حاول مرة أخرى"));
});
