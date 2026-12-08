const ANGGOTA = [
  { nama: "Olivia Saefali", nim: "103112400142" },
  { nama: "Candra Setiawan", nim: "103112400150" },
  { nama: "Puti Afifah Fairuzzana", nim: "103112400194" },
  { nama: "Mutiara Fauziah", nim: "103112400197" },
];

let currentUser = null;

function isCurrentUser(anggota) {
  return Boolean(currentUser && String(currentUser.NIM) === String(anggota.nim));
}

function renderAnggota(list) {
  const grid = document.getElementById("anggotaGrid");
  if (!grid) return;

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state"><strong>Anggota tidak ditemukan</strong>Coba kata kunci lain.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((anggota) => {
      const initial = escapeHtml(anggota.nama.charAt(0).toUpperCase());
      const anda = isCurrentUser(anggota) ? `<span class="profile-badge">Anda</span>` : "";
      return `
      <article class="profile-card">
        <div class="profile-card-top">
          <span class="avatar profile-avatar">${initial}</span>
          <div class="profile-info">
            <div class="profile-name-row">
              <span class="profile-name">${escapeHtml(anggota.nama)}</span>
              ${anda}
            </div>
            <span class="profile-nim">${escapeHtml(anggota.nim)}</span>
          </div>
        </div>
        <button class="btn btn-ghost btn-sm profile-copy" type="button" data-nim="${escapeHtml(anggota.nim)}">Salin NIM</button>
      </article>`;
    })
    .join("");
}

function applyFilter() {
  const input = document.getElementById("searchInput");
  const q = input ? input.value.trim().toLowerCase() : "";
  const filtered = q
    ? ANGGOTA.filter(
        (anggota) =>
          anggota.nama.toLowerCase().includes(q) || anggota.nim.toLowerCase().includes(q)
      )
    : ANGGOTA;
  renderAnggota(filtered);
}

async function copyNim(nim) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(nim);
    } else {
      const temp = document.createElement("textarea");
      temp.value = nim;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
    }
    toast("NIM disalin.");
  } catch (_) {
    toast("Gagal menyalin NIM.", "error");
  }
}

function setAnggotaCount() {
  const count = document.getElementById("anggotaCount");
  if (count) count.textContent = `${ANGGOTA.length} Anggota`;
}

document.addEventListener("DOMContentLoaded", async () => {
  renderShell({ active: "anggota", title: "Anggota", root: ".." });
  currentUser = await guardAndLoadUser("..");
  if (!currentUser) return;

  setAnggotaCount();
  renderAnggota(ANGGOTA);

  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.addEventListener("input", applyFilter);

  const grid = document.getElementById("anggotaGrid");
  if (grid) {
    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".profile-copy");
      if (!btn) return;
      copyNim(btn.getAttribute("data-nim"));
    });
  }
});
