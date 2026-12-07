let mahasiswaList = [];
let mataKuliahList = [];
let searchTimer = null;

function render(data) {
  const wrap = document.getElementById("tableWrap");
  if (!data.length) {
    wrap.innerHTML = `<div class="empty-state"><strong>Tidak ada tugas</strong>Tambahkan tugas atau ubah filter pencarian.</div>`;
    return;
  }
  const rows = data
    .map(
      (t) => `
      <tr>
        <td>
          <div style="font-weight:600">${escapeHtml(t.nama_tugas)}</div>
          <div style="color:var(--text-soft);font-size:12px">${escapeHtml(t.deskripsi || "-")}</div>
        </td>
        <td>${escapeHtml(t.nama_mahasiswa || "-")}<div style="color:var(--text-soft);font-size:12px">${escapeHtml(t.NIM_mahasiswa || "")}</div></td>
        <td>${escapeHtml(t.nama_mata_kuliah || "-")}</td>
        <td>${formatDate(t.deadline)}</td>
        <td>
          <select class="form-control" style="padding:6px 8px;font-size:12.5px" data-status="${t.id}">
            ${["Belum Dikerjakan", "Sedang Dikerjakan", "Selesai"]
              .map((s) => `<option ${s === t.status ? "selected" : ""}>${s}</option>`)
              .join("")}
          </select>
        </td>
        <td>
          <div class="table-actions">
            <button class="btn btn-ghost btn-sm" data-edit="${t.id}">Ubah</button>
            <button class="btn btn-danger btn-sm" data-delete="${t.id}">Hapus</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
  wrap.innerHTML = `
    <table>
      <thead><tr><th>Tugas</th><th>Mahasiswa</th><th>Mata Kuliah</th><th>Deadline</th><th>Status</th><th>Aksi</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>`;

  wrap.querySelectorAll("[data-status]").forEach((sel) =>
    sel.addEventListener("change", async (e) => {
      try {
        await API.patch(`/api/tugas/${e.target.getAttribute("data-status")}/status`, { status: e.target.value });
        toast("Status tugas diperbarui.");
        await load();
      } catch (err) {
        toast(err.detail, "error");
      }
    })
  );
  wrap.querySelectorAll("[data-edit]").forEach((b) =>
    b.addEventListener("click", () => openEdit(b.getAttribute("data-edit")))
  );
  wrap.querySelectorAll("[data-delete]").forEach((b) =>
    b.addEventListener("click", async () => {
      if (!confirmDialog("Hapus tugas ini?")) return;
      try {
        await API.del(`/api/tugas/${b.getAttribute("data-delete")}`);
        toast("Tugas dihapus.");
        await load();
      } catch (err) {
        toast(err.detail, "error");
      }
    })
  );
}

function buildQuery() {
  const params = new URLSearchParams();
  const q = document.getElementById("searchInput").value.trim();
  const mhs = document.getElementById("filterMahasiswa").value;
  const mk = document.getElementById("filterMatkul").value;
  const st = document.getElementById("filterStatus").value;
  if (q) params.set("q", q);
  if (mhs) params.set("mahasiswa_id", mhs);
  if (mk) params.set("mata_kuliah_id", mk);
  if (st) params.set("status_filter", st);
  return params.toString();
}

async function load() {
  const qs = buildQuery();
  const res = await API.get(`/api/tugas${qs ? `?${qs}` : ""}`);
  render(res.data);
}

async function loadRefs() {
  const [mhsRes, mkRes] = await Promise.all([
    API.get("/api/mahasiswa"),
    API.get("/api/mata-kuliah"),
  ]);
  mahasiswaList = mhsRes.data;
  mataKuliahList = mkRes.data;

  document.getElementById("filterMahasiswa").innerHTML =
    '<option value="">Semua mahasiswa</option>' +
    mahasiswaList.map((m) => `<option value="${m.id}">${escapeHtml(m.nama)}</option>`).join("");
  document.getElementById("filterMatkul").innerHTML =
    '<option value="">Semua mata kuliah</option>' +
    mataKuliahList.map((mk) => `<option value="${mk.id}">${escapeHtml(mk.nama_mata_kuliah)}</option>`).join("");

  document.getElementById("mahasiswa_id").innerHTML =
    '<option value="">— Pilih mahasiswa —</option>' +
    mahasiswaList.map((m) => `<option value="${m.id}">${escapeHtml(m.nama)} · ${escapeHtml(m.NIM)}</option>`).join("");
  document.getElementById("mata_kuliah_id").innerHTML =
    '<option value="">— Pilih mata kuliah —</option>' +
    mataKuliahList.map((mk) => `<option value="${mk.id}">${escapeHtml(mk.kode_mata_kuliah)} · ${escapeHtml(mk.nama_mata_kuliah)}</option>`).join("");
}

function openCreate() {
  document.getElementById("modalTitle").textContent = "Tambah Tugas";
  document.getElementById("dataForm").reset();
  document.getElementById("recordId").value = "";
  document.getElementById("formError").textContent = "";
  openModal("formModal");
}

async function openEdit(id) {
  try {
    const res = await API.get(`/api/tugas/${id}`);
    const t = res.data;
    document.getElementById("modalTitle").textContent = "Ubah Tugas";
    document.getElementById("recordId").value = t.id;
    document.getElementById("nama_tugas").value = t.nama_tugas;
    document.getElementById("deskripsi").value = t.deskripsi || "";
    document.getElementById("deadline").value = t.deadline;
    document.getElementById("status").value = t.status;
    document.getElementById("mahasiswa_id").value = t.mahasiswa_id;
    document.getElementById("mata_kuliah_id").value = t.mata_kuliah_id;
    document.getElementById("formError").textContent = "";
    openModal("formModal");
  } catch (err) {
    toast(err.detail, "error");
  }
}

async function submit(e) {
  e.preventDefault();
  const id = document.getElementById("recordId").value;
  const payload = {
    nama_tugas: document.getElementById("nama_tugas").value.trim(),
    deskripsi: document.getElementById("deskripsi").value.trim(),
    deadline: document.getElementById("deadline").value,
    status: document.getElementById("status").value,
    mahasiswa_id: Number(document.getElementById("mahasiswa_id").value),
    mata_kuliah_id: Number(document.getElementById("mata_kuliah_id").value),
  };
  const errorEl = document.getElementById("formError");
  if (!payload.nama_tugas || !payload.deadline || !payload.mahasiswa_id || !payload.mata_kuliah_id) {
    errorEl.textContent = "Nama tugas, deadline, mahasiswa, dan mata kuliah wajib diisi.";
    return;
  }
  const btn = document.getElementById("submitBtn");
  btn.disabled = true;
  btn.textContent = "Menyimpan…";
  try {
    if (id) {
      await API.put(`/api/tugas/${id}`, payload);
      toast("Tugas diperbarui.");
    } else {
      await API.post("/api/tugas", payload);
      toast("Tugas ditambahkan.");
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
  renderShell({ active: "tugas", title: "Tugas", root: ".." });
  if (!(await guardAndLoadUser(".."))) return;

  document.querySelectorAll("[data-close]").forEach((b) =>
    b.addEventListener("click", () => closeModal(b.getAttribute("data-close")))
  );
  document.getElementById("addBtn").addEventListener("click", openCreate);
  document.getElementById("dataForm").addEventListener("submit", submit);

  const doSearch = async () => load();
  document.getElementById("searchInput").addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(doSearch, 300);
  });
  ["filterMahasiswa", "filterMatkul", "filterStatus"].forEach((idEl) =>
    document.getElementById(idEl).addEventListener("change", doSearch)
  );

  try {
    await loadRefs();
    await load();
  } catch (err) {
    toast(err.detail || "Gagal memuat data.", "error");
  }
});
