// ورود و ثبت‌نام: ظاهری و نمایشی؛ اعتبارسنجی انجام می‌شود اما اطلاعات به سرور فرستاده نمی‌شود
import { navigate, setView } from "../core/router.js";
import { isLoggedIn, login } from "../core/user.js";
import { escapeHtml } from "../core/utils.js";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const PHONE_PATTERN = /^09\d{9}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toLatin(text) {
  return String(text).replace(/[۰-۹]/g, (d) => PERSIAN_DIGITS.indexOf(d));
}

function field(name, label, { type = "text", placeholder = "", autocomplete = "off" } = {}) {
  return `
    <label class="auth-field">
      <span>${label}</span>
      <input name="${name}" type="${type}" placeholder="${escapeHtml(placeholder)}" autocomplete="${autocomplete}">
    </label>
  `;
}

const LOGIN_FORM = `
  <form class="auth-form" data-form="login" novalidate>
    ${field("contact", "شماره موبایل یا ایمیل", { placeholder: "09123456789" })}
    ${field("password", "رمز عبور", { type: "password", autocomplete: "current-password" })}
    <button type="button" class="auth-forgot">فراموشی رمز عبور</button>
    <button type="submit" class="btn btn-primary btn-md auth-submit">ورود</button>
  </form>
`;

const REGISTER_FORM = `
  <form class="auth-form" data-form="register" novalidate hidden>
    <div class="auth-row">
      ${field("firstName", "نام")}
      ${field("lastName", "نام خانوادگی")}
    </div>
    ${field("phone", "شماره موبایل", { placeholder: "09123456789" })}
    ${field("email", "ایمیل (اختیاری)", { type: "email" })}
    ${field("password", "رمز عبور (حداقل ۶ کاراکتر)", { type: "password", autocomplete: "new-password" })}
    ${field("repeat", "تکرار رمز عبور", { type: "password", autocomplete: "new-password" })}
    <button type="submit" class="btn btn-primary btn-md auth-submit">ثبت‌نام</button>
  </form>
`;

export function renderAuth() {
  if (isLoggedIn()) {
    navigate("/account");
    return;
  }

  setView(`
    <section class="auth-page">
      <div class="auth-card">
        <header class="auth-head">
          <span class="auth-logo">NEXORA</span>
          <p>به حساب کاربری خود وارد شوید یا حساب جدید بسازید.</p>
        </header>
        <div class="auth-tabs" role="tablist">
          <button type="button" data-mode="login" class="is-active">ورود</button>
          <button type="button" data-mode="register">ثبت‌نام</button>
        </div>
        ${LOGIN_FORM}
        ${REGISTER_FORM}
        <p class="auth-msg" hidden></p>
      </div>
      <p class="auth-note">این بخش نمایشی است و اطلاعات واقعی ذخیره یا بررسی نمی‌شود.</p>
    </section>
  `);

  bind();
}

function bind() {
  const page = document.querySelector(".auth-page");
  const msg = page.querySelector(".auth-msg");

  const say = (text, ok = false) => {
    msg.textContent = text;
    msg.className = `auth-msg ${ok ? "is-ok" : "is-error"}`;
    msg.hidden = false;
  };

  page.querySelectorAll(".auth-tabs button").forEach((tab) => {
    tab.addEventListener("click", () => {
      const mode = tab.dataset.mode;
      page.querySelectorAll(".auth-tabs button").forEach((b) => b.classList.toggle("is-active", b === tab));
      page.querySelector('[data-form="login"]').hidden = mode !== "login";
      page.querySelector('[data-form="register"]').hidden = mode !== "register";
      msg.hidden = true;
    });
  });

  page.querySelector(".auth-forgot").addEventListener("click", () => {
    say("بازیابی رمز عبور در نسخه نمایشی فعال نیست.");
  });

  page.querySelector('[data-form="login"]').addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const contact = toLatin(data.contact ?? "").trim();
    const isPhone = PHONE_PATTERN.test(contact);

    if (!contact) return say("شماره موبایل یا ایمیل را وارد کنید.");
    if (!isPhone && !EMAIL_PATTERN.test(contact)) return say("شماره موبایل یا ایمیل معتبر نیست.");
    if ((data.password ?? "").length < 6) return say("رمز عبور حداقل ۶ کاراکتر است.");

    login({ phone: isPhone ? contact : "", email: isPhone ? "" : contact });
    navigate("/account");
  });

  page.querySelector('[data-form="register"]').addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    const phone = toLatin(data.phone ?? "").trim();
    const email = (data.email ?? "").trim();

    if (!data.firstName?.trim() || !data.lastName?.trim()) return say("نام و نام خانوادگی را وارد کنید.");
    if (!PHONE_PATTERN.test(phone)) return say("شماره موبایل معتبر نیست. مثال: 09123456789");
    if (email && !EMAIL_PATTERN.test(email)) return say("ایمیل معتبر نیست.");
    if ((data.password ?? "").length < 6) return say("رمز عبور حداقل ۶ کاراکتر است.");
    if (data.password !== data.repeat) return say("رمز عبور و تکرار آن یکی نیستند.");

    login({ firstName: data.firstName.trim(), lastName: data.lastName.trim(), phone, email });
    navigate("/account");
  });
}