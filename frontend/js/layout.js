const NAV_ITEMS = [
  { key: "dashboard", label: "Dasbor", href: "dashboard.html", icon: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" },
  { key: "anggota", label: "Anggota", href: "pages/anggota.html", icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" },
  { key: "mata-kuliah", label: "Mata Kuliah", href: "pages/mata-kuliah.html", icon: "M4 4h16v16H4zM8 8h8M8 12h8M8 16h5" },
  { key: "tugas", label: "Tugas", href: "pages/tugas.html", icon: "M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" },
];

function iconSvg(path) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
}

function renderShell({ active, title, root = ".." }) {
  const sidebar = document.getElementById("sidebar");
  const topbar = document.getElementById("topbar");

  if (sidebar) {
    sidebar.innerHTML = `
      <div class="sidebar-user">
        <span class="avatar" id="sidebarAvatar">M</span>
        <strong class="sidebar-user-name" id="sidebarUserName">Memuat…</strong>
      </div>
      <nav class="nav">
        ${NAV_ITEMS.map(
          (item) => `
          <a class="nav-link ${item.key === active ? "active" : ""}" href="${root}/${item.href}">
            ${iconSvg(item.icon)}<span>${item.label}</span>
          </a>`
        ).join("")}
      </nav>
      <div class="sidebar-bottom">
        <a class="nav-link ${active === "pengaturan" ? "active" : ""}" href="${root}/pages/pengaturan.html">
          ${iconSvg("M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z")}<span>Pengaturan</span>
        </a>
        <button class="nav-link sidebar-logout" id="logoutBtn" type="button">
          ${iconSvg("M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9")}<span>Logout</span>
        </button>
      </div>
    `;
  }

  if (topbar) {
    topbar.innerHTML = `
      <div class="topbar-left">
        <button class="icon-btn menu-btn" id="menuBtn" aria-label="Menu">☰</button>
        <h1 class="page-title">${title}</h1>
      </div>
    `;
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await API.post("/api/logout");
      } catch (_) {}
      window.location.href = `${root}/login.html`;
    });
  }

  const menuBtn = document.getElementById("menuBtn");
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      document.body.classList.toggle("sidebar-open");
    });
  }
}

function setSidebarUser(user) {
  if (!user) return;
  const initial = (user.nama || "M").charAt(0).toUpperCase();

  const sidebarAvatar = document.getElementById("sidebarAvatar");
  if (sidebarAvatar) sidebarAvatar.textContent = initial;

  const sidebarUserName = document.getElementById("sidebarUserName");
  if (sidebarUserName) sidebarUserName.textContent = user.nama;

  const pill = document.getElementById("userPill");
  if (pill) pill.innerHTML = `<span class="avatar">${initial}</span><span>${user.nama}</span>`;
}

async function guardAndLoadUser(root = "..") {
  try {
    const res = await API.get("/api/me");
    const user = res.data;
    setSidebarUser(user);
    return user;
  } catch (err) {
    window.location.href = `${root}/login.html`;
    return null;
  }
}

function toast(message, type = "success") {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add("toast-out");
    setTimeout(() => el.remove(), 250);
  }, 2800);
}

function confirmDialog(message) {
  return window.confirm(message);
}

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

function statusClass(status) {
  if (status === "Selesai") return "status-done";
  if (status === "Sedang Dikerjakan") return "status-progress";
  return "status-todo";
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add("open");
}
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove("open");
}

document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal")) {
    e.target.classList.remove("open");
  }
});
