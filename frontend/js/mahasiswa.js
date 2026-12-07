let allData = [];

function render(data) {
  const wrap = document.getElementById("tableWrap");
  if (!data.length) {
    wrap.innerHTML = `<div class="empty-state"><strong>Belum ada data</strong>Tambahkan mahasiswa pertama.</div>`;
    return;
  }
  const rows = data
    .map(
      (m) => `
      <tr>
        <td style="font-weight:600">${escapeHtml(m.nama)}</td>
        <td>${escapeHtml(m.NIM)}</td>
        <td>${escapeHtml(m.program_studi)}</td>
        <td>
          <div class="table-actions">
            <button class="btn btn-ghost btn-sm" data-edit="${m.id}">Ubah</button>
            <button class="btn btn-danger btn-sm" data-delete="${m.id}">Hapus</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
  wrap.innerHTML = `
    <table>
      <thead><tr><th>Nama</th><th>NIM</th><th>Program Studi</th><th>Aksi</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;

  wrap.querySelectorAll("[data-edit]").forEach((b) =>
    b.addEventListener("click", () => openEdit(b.getAttribute("data-edit")))
  );
  wrap.querySelectorAll("[data-delete]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (!confirmDialog("Hapus mahasiswa ini? Tugas terkait juga akan dihapus.")) return;
      try {
        await API.del(`/api/mahasiswa/${b.getAttribute("data-delete")}`);
        toast("Mahasiswa dihapus.");
        await load();
      } catch (err) {
        toast(err.detail, "error");
      }
    })
  );
}

async function load() {
  const res = await API.get("/api/mahasiswa");
  allData = res.data;
  applyFilter();
}

function applyFilter() {
  const q = document.getElementById("searchInput").value.trim().toLowerCase();
  const filtered = q
    ? allData.filter((m) => m.nama.toLowerCase().includes(q) || m.NIM.toLowerCase().includes(q))
    : allData;
  render(filtered);
}

function openCreate() {
  document.getElementById("modalTitle").textContent = "Tambah Mahasiswa";
  document.getElementById("dataForm").reset();
  document.getElementById("recordId").value = "";
  document.getElementById("formError").textContent = "";
  document.getElementById("pwHint").style.display = "none";
  openModal("formModal");
}

function openEdit(id) {
  const m = allData.find((x) => String(x.id) === String(id));
  if (!m) return;
  document.getElementById("modalTitle").textContent = "Ubah Mahasiswa";
  document.getElementById("recordId").value = m.id;
  document.getElementById("nama").value = m.nama;
  document.getElementById("NIM").value = m.NIM;
  document.getElementById("program_studi").value = m.program_studi;
  document.getElementById("password").value = "";
  document.getElementById("pwHint").style.display = "inline";
  document.getElementById("formError").textContent = "";
  openModal("formModal");
}

async function submit(e) {
  e.preventDefault();
  const id = document.getElementById("recordId").value;
  const payload = {
    nama: document.getElementById("nama").value.trim(),
    NIM: document.getElementById("NIM").value.trim(),
    program_studi: document.getElementById("program_studi").value.trim(),
  };
  const password = document.getElementById("password").value;
  const errorEl = document.getElementById("formError");

  if (!payload.nama || !payload.NIM || !payload.program_studi) {
    errorEl.textContent = "Nama, NIM, dan program studi wajib diisi.";
    return;
  }
  if (!id) {
    if (!password) {
      errorEl.textContent = "Password wajib diisi untuk mahasiswa baru.";
      return;
    }
    payload.password = password;
  } else if (password) {
    payload.password = password;
  }

  const btn = document.getElementById("submitBtn");
  btn.disabled = true;
  btn.textContent = "Menyimpan…";
  try {
    if (id) {
      await API.put(`/api/mahasiswa/${id}`, payload);
      toast("Mahasiswa diperbarui.");
    } else {
      await API.post("/api/mahasiswa", payload);
      toast("Mahasiswa ditambahkan.");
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
  renderShell({ active: "mahasiswa", title: "Mahasiswa", root: ".." });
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
