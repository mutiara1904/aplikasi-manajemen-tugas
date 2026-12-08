const ANGGOTA = [
  { nama: "Olivia Saefali", nim: "103112400142" },
  { nama: "Candra Setiawan", nim: "103112400150" },
  { nama: "Puti Afifah Fairuzzana", nim: "103112400194" },
  { nama: "Mutiara Fauziah", nim: "103112400197" },
];

function renderAnggota() {
  const grid = document.getElementById("anggotaGrid");
  if (!grid) return;

  grid.innerHTML = ANGGOTA.map((anggota) => {
    const initial = escapeHtml(anggota.nama.charAt(0).toUpperCase());
    return `
      <div class="profile-card">
        <span class="avatar">${initial}</span>
        <span class="profile-name">${escapeHtml(anggota.nama)}</span>
        <span class="profile-nim">${escapeHtml(anggota.nim)}</span>
      </div>`;
  }).join("");
}

document.addEventListener("DOMContentLoaded", async () => {
  renderShell({ active: "anggota", title: "Anggota", root: ".." });
  if (!(await guardAndLoadUser(".."))) return;

  renderAnggota();
});
