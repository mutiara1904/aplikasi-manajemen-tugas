function setFormError(el, message) {
  if (el) el.textContent = message || "";
}

function setupLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;
  const errorEl = document.getElementById("loginError");
  const btn = document.getElementById("loginBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setFormError(errorEl, "");
    btn.disabled = true;
    btn.textContent = "Memproses…";
    try {
      await API.post(
        "/api/login",
        {
          NIM: document.getElementById("nim").value.trim(),
          password: document.getElementById("password").value,
        },
        { redirectOn401: false }
      );
      window.location.href = "dashboard.html";
    } catch (err) {
      setFormError(errorEl, err.detail || "Login gagal.");
      btn.disabled = false;
      btn.textContent = "Login";
    }
  });
}

function setupRegister() {
  const form = document.getElementById("registerForm");
  if (!form) return;
  const errorEl = document.getElementById("registerError");
  const btn = document.getElementById("registerBtn");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setFormError(errorEl, "");
    const payload = {
      nama: document.getElementById("nama").value.trim(),
      NIM: document.getElementById("nim").value.trim(),
      program_studi: document.getElementById("program_studi").value.trim(),
      password: document.getElementById("password").value,
    };
    if (!payload.nama || !payload.NIM || !payload.program_studi || !payload.password) {
      setFormError(errorEl, "Semua field wajib diisi.");
      return;
    }
    btn.disabled = true;
    btn.textContent = "Mendaftar…";
    try {
      await API.post("/api/register", payload, { redirectOn401: false });
      sessionStorage.setItem("flash", "Registrasi berhasil. Silakan login.");
      window.location.href = "login.html";
    } catch (err) {
      setFormError(errorEl, err.detail || "Registrasi gagal.");
      btn.disabled = false;
      btn.textContent = "Daftar";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupLogin();
  setupRegister();
  const flash = sessionStorage.getItem("flash");
  if (flash && document.getElementById("loginError")) {
    sessionStorage.removeItem("flash");
    const el = document.getElementById("loginInfo");
    if (el) el.textContent = flash;
  }
});
