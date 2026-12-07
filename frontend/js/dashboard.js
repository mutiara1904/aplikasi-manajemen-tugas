let currentUser = null;
let mataKuliahList = [];
let searchTimer = null;

async function loadDashboard() {
  const res = await API.get("/api/dashboard");
  const { mahasiswa, ringkasan, tugas } = res.data;

  document.getElementById("greetTitle").textContent =
    `Halo, ${mahasiswa.nama}!`;
  document.getElementById("greetSub").textContent =
    `NIM ${mahasiswa.NIM} · ${mahasiswa.program_studi}`;
  document.getElementById("statTotal").textContent = ringkasan.total;
  document.getElementById("statTodo").textContent = ringkasan.belum_dikerjakan;
  document.getElementById("statProgress").textContent =
    ringkasan.sedang_dikerjakan;
  document.getElementById("statDone").textContent = ringkasan.selesai;

  const progressCount = document.getElementById("heroProgressCount");
  const progressPercent = document.getElementById("heroProgressPercent");
  const progressBar = document.getElementById("heroProgressBar");

  const pct = ringkasan.total
    ? Math.round((ringkasan.selesai / ringkasan.total) * 100)
    : 0;

  if (progressCount) {
    progressCount.textContent = `${ringkasan.selesai} dari ${ringkasan.total} selesai`;
  }

  if (progressPercent) {
    progressPercent.textContent = `${pct}%`;
  }

  if (progressBar) {
    progressBar.style.width = `${pct}%`;
  }
  renderTasks(tugas);
}

async function loadMataKuliah() {
  const res = await API.get("/api/mata-kuliah");
  mataKuliahList = res.data;
  const select = document.getElementById("mata_kuliah_id");
  select.innerHTML =
    '<option value="">— Pilih mata kuliah —</option>' +
    mataKuliahList
      .map(
        (mk) =>
          `<option value="${mk.id}">${escapeHtml(mk.kode_mata_kuliah)} · ${escapeHtml(mk.nama_mata_kuliah)}</option>`,
      )
      .join("");
}

function renderTasks(tasks) {
  const wrap = document.getElementById("taskTableWrap");
  if (!tasks || tasks.length === 0) {
    wrap.innerHTML = `
      <div class="empty-state">
        <strong>Belum ada tugas</strong>
        Tambahkan tugas pertama Anda dengan tombol “Tambah Tugas”.
      </div>`;
    return;
  }

  const rows = tasks
    .map(
      (t) => `
      <tr>
        <td>
          <div style="font-weight:600">${escapeHtml(t.nama_tugas)}</div>
          <div style="color:var(--text-soft);font-size:12px">${escapeHtml(t.deskripsi || "-")}</div>
        </td>
        <td>${escapeHtml(t.nama_mata_kuliah || "-")}</td>
        <td>${formatDate(t.deadline)}</td>
        <td>
          <select class="form-control" style="padding:6px 8px;font-size:12.5px" data-status="${t.id}">
            ${["Belum Dikerjakan", "Sedang Dikerjakan", "Selesai"]
              .map(
                (s) =>
                  `<option ${s === t.status ? "selected" : ""}>${s}</option>`,
              )
              .join("")}
          </select>
        </td>
        <td>
          <div class="table-actions">
            <button class="btn btn-ghost btn-sm" data-edit="${t.id}">Ubah</button>
            <button class="btn btn-danger btn-sm" data-delete="${t.id}">Hapus</button>
          </div>
        </td>
      </tr>`,
    )
    .join("");

  wrap.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Tugas</th>
          <th>Mata Kuliah</th>
          <th>Deadline</th>
          <th>Status</th>
          <th>Aksi</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>`;

  wrap.querySelectorAll("[data-status]").forEach((sel) => {
    sel.addEventListener("change", async (e) => {
      const id = e.target.getAttribute("data-status");
      try {
        await API.patch(`/api/tugas/${id}/status`, { status: e.target.value });
        toast("Status tugas diperbarui.");
        await loadDashboard();
      } catch (err) {
        toast(err.detail, "error");
      }
    });
  });

  wrap.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () =>
      openEdit(btn.getAttribute("data-edit")),
    );
  });

  wrap.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirmDialog("Hapus tugas ini?")) return;
      try {
        await API.del(`/api/tugas/${btn.getAttribute("data-delete")}`);
        toast("Tugas dihapus.");
        await loadDashboard();
      } catch (err) {
        toast(err.detail, "error");
      }
    });
  });
}

async function openEdit(id) {
  try {
    const res = await API.get(`/api/tugas/${id}`);
    const t = res.data;
    document.getElementById("taskModalTitle").textContent = "Ubah Tugas";
    document.getElementById("taskId").value = t.id;
    document.getElementById("nama_tugas").value = t.nama_tugas;
    document.getElementById("deskripsi").value = t.deskripsi || "";
    document.getElementById("deadline").value = t.deadline;
    document.getElementById("status").value = t.status;
    document.getElementById("mata_kuliah_id").value = t.mata_kuliah_id;
    document.getElementById("taskError").textContent = "";
    openModal("taskModal");
  } catch (err) {
    toast(err.detail, "error");
  }
}

function openCreate() {
  document.getElementById("taskModalTitle").textContent = "Tambah Tugas";
  document.getElementById("taskForm").reset();
  document.getElementById("taskId").value = "";
  document.getElementById("taskError").textContent = "";
  openModal("taskModal");
}

async function submitTask(e) {
  e.preventDefault();
  const id = document.getElementById("taskId").value;
  const payload = {
    nama_tugas: document.getElementById("nama_tugas").value.trim(),
    deskripsi: document.getElementById("deskripsi").value.trim(),
    deadline: document.getElementById("deadline").value,
    status: document.getElementById("status").value,
    mata_kuliah_id: Number(document.getElementById("mata_kuliah_id").value),
  };
  const errorEl = document.getElementById("taskError");

  if (!payload.nama_tugas || !payload.deadline || !payload.mata_kuliah_id) {
    errorEl.textContent = "Nama tugas, deadline, dan mata kuliah wajib diisi.";
    return;
  }

  const btn = document.getElementById("taskSubmitBtn");
  btn.disabled = true;
  btn.textContent = "Menyimpan…";
  try {
    if (id) {
      await API.put(`/api/tugas/${id}`, payload);
      toast("Tugas diperbarui.");
    } else {
      await API.post("/api/tugas", {
        ...payload,
        mahasiswa_id: currentUser.id,
      });
      toast("Tugas ditambahkan.");
    }
    closeModal("taskModal");
    await loadDashboard();
  } catch (err) {
    errorEl.textContent = err.detail;
  } finally {
    btn.disabled = false;
    btn.textContent = "Simpan";
  }
}

async function searchTasks(q) {
  try {
    const res = await API.get(
      `/api/tugas?mahasiswa_id=${currentUser.id}&q=${encodeURIComponent(q)}`,
    );
    renderTasks(res.data);
  } catch (err) {
    toast(err.detail, "error");
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  renderShell({ active: "dashboard", title: "Dasbor", root: "." });
  currentUser = await guardAndLoadUser(".");
  if (!currentUser) return;

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () =>
      closeModal(btn.getAttribute("data-close")),
    );
  });
  document.getElementById("addTaskBtn").addEventListener("click", openCreate);
  document.getElementById("taskForm").addEventListener("submit", submitTask);
  document.getElementById("searchInput").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    const q = e.target.value.trim();
    searchTimer = setTimeout(() => {
      if (q) searchTasks(q);
      else loadDashboard();
    }, 300);
  });

  try {
    await Promise.all([loadMataKuliah(), loadDashboard()]);
  } catch (err) {
    toast(err.detail || "Gagal memuat data.", "error");
  }
});
