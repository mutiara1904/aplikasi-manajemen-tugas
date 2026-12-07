let allData = [];

function render(data) {
  const wrap = document.getElementById("tableWrap");
  if (!data.length) {
    wrap.innerHTML = `<div class="empty-state"><strong>Belum ada data</strong>Tambahkan mata kuliah pertama.</div>`;
    return;
  }
  const rows = data
    .map(
      (mk) => `
      <tr>
        <td><span class="badge" style="background:var(--primary-soft);color:var(--primary-dark)">${escapeHtml(mk.kode_mata_kuliah)}</span></td>
        <td style="font-weight:600">${escapeHtml(mk.nama_mata_kuliah)}</td>
        <td>${escapeHtml(mk.nama_dosen)}</td>
        <td>
          <div class="table-actions">
            <button class="btn btn-ghost btn-sm" data-edit="${mk.id}">Ubah</button>
            <button class="btn btn-danger btn-sm" data-delete="${mk.id}">Hapus</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
  wrap.innerHTML = `
    <table>
      <thead><tr><th>Kode</th><th>Mata Kuliah</th><th>Dosen</th><th>Aksi</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;

  wrap.querySelectorAll("[data-edit]").forEach((b) =>
    b.addEventListener("click", () => openEdit(b.getAttribute("data-edit")))
  );
  wrap.querySelectorAll("[data-delete]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (!confirmDialog("Hapus mata kuliah ini? Tugas terkait juga akan dihapus.")) return;
      try {
        await API.del(`/api/mata-kuliah/${b.getAttribute("data-delete")}`);
        toast("Mata kuliah dihapus.");
        await load();
      } catch (err) {
        toast(err.detail, "error");
      }
    })
  );
}

async function load() {
  const res = await API.get("/api/mata-kuliah");
  allData = res.data;
  applyFilter();
}

function applyFilter() {
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  const filtered = q
    ? allData.filter(
        (mk) =>
          mk.kode_mata_kuliah.toLowerCase().includes(q) ||
          mk.nama_mata_kuliah.toLowerCase().includes(q) ||
          mk.nama_dosen.toLowerCase().includes(q)
      )
    : allData;
  render(filtered);
}

function openCreate() {
  document.getElementById("modalTitle").textContent = "Tambah Mata Kuliah";
  document.getElementById("dataForm").reset();
  document.getElementById("recordId").value = "";
  document.getElementById("formError").textContent = "";
  openModal("formModal");
}

function openEdit(id) {
  const mk = allData.find((x) => String(x.id) === String(id));
  if (!mk) return;
  document.getElementById("modalTitle").textContent = "Ubah Mata Kuliah";
  document.getElementById("recordId").value = mk.id;
  document.getElementById("kode_mata_kuliah").value = mk.kode_mata_kuliah;
  document.getElementById("nama_mata_kuliah").value = mk.nama_mata_kuliah;
  document.getElementById("nama_dosen").value = mk.nama_dosen;
  document.getElementById("formError").textContent = "";
  openModal("formModal");
}

async function submit(e) {
  e.preventDefault();
  const id = document.getElementById("recordId").value;
  const payload = {
    kode_mata_kuliah: document.getElementById("kode_mata_kuliah").value.trim(),
    nama_mata_kuliah: document.getElementById("nama_mata_kuliah").value.trim(),
    nama_dosen: document.getElementById("nama_dosen").value.trim(),
  };
  const errorEl = document.getElementById("formError");
  if (!payload.kode_mata_kuliah || !payload.nama_mata_kuliah || !payload.nama_dosen) {
    errorEl.textContent = "Semua field wajib diisi.";
    return;
  }
  const btn = document.getElementById("submitBtn");
  btn.disabled = true;
  btn.textContent = "Menyimpan…";
  try {
    if (id) {
      await API.put(`/api/mata-kuliah/${id}`, payload);
      toast("Mata kuliah diperbarui.");
    } else {
      await API.post("/api/mata-kuliah", payload);
      toast("Mata kuliah ditambahkan.");
    }
    closeModal("formModal");
    await load();
  } catch (err) {
    errorEl.textContent = err.detail;
  } finally {
    btn.disabled = false;
    btn.textContent = "Simpan";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  renderShell({ active: "mata-kuliah", title: "Mata Kuliah", root: ".." });
  if (!(await guardAndLoadUser(".."))) return;

  document.querySelectorAll("[data-close]").forEach((b) =>
    b.addEventListener("click", () => closeModal(b.getAttribute("data-close")))
  );
  document.getElementById("addBtn").addEventListener("click", openCreate);
  document.getElementById("dataForm").addEventListener("submit", submit);
  document.getElementById("searchInput").addEventListener("input", applyFilter);

  try {
    await load();
  } catch (err) {
    toast(err.detail || "Gagal memuat data.", "error");
  }
});
