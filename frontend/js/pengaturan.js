let currentUser = null;

function fillProfileForm(user) {
  document.getElementById("nama").value = user.nama || "";
  document.getElementById("nim").value = user.NIM || "";
  document.getElementById("program_studi").value = user.program_studi || "";
}

async function submitProfile(e) {
  e.preventDefault();
  const errorEl = document.getElementById("profileError");
  errorEl.textContent = "";

  const payload = {
    nama: document.getElementById("nama").value.trim(),
    NIM: document.getElementById("nim").value.trim(),
    program_studi: document.getElementById("program_studi").value.trim(),
  };

  if (!payload.nama || !payload.NIM || !payload.program_studi) {
    errorEl.textContent = "Nama, NIM, dan program studi wajib diisi.";
    return;
  }

  const btn = document.getElementById("profileSubmitBtn");
  btn.disabled = true;
  btn.textContent = "Menyimpan…";
  try {
    const res = await API.put(`/api/mahasiswa/${currentUser.id}`, payload);
    currentUser = res.data;
    fillProfileForm(currentUser);
    setSidebarUser(currentUser);
    toast("Profil berhasil diperbarui.");
  } catch (err) {
    errorEl.textContent = err.detail || "Gagal menyimpan profil.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Simpan Profil";
  }
}

async function submitPassword(e) {
  e.preventDefault();
  const errorEl = document.getElementById("passwordError");
  errorEl.textContent = "";

  const password = document.getElementById("new_password").value;
  const confirm = document.getElementById("confirm_password").value;

  if (!password || !confirm) {
    errorEl.textContent = "Kata sandi baru dan konfirmasi wajib diisi.";
    return;
  }
  if (password !== confirm) {
    errorEl.textContent = "Konfirmasi kata sandi tidak cocok.";
    return;
  }

  const btn = document.getElementById("passwordSubmitBtn");
  btn.disabled = true;
  btn.textContent = "Memperbarui…";
  try {
    await API.put(`/api/mahasiswa/${currentUser.id}`, { password });
    document.getElementById("passwordForm").reset();
    toast("Kata sandi berhasil diperbarui.");
  } catch (err) {
    errorEl.textContent = err.detail || "Gagal memperbarui kata sandi.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Perbarui Kata Sandi";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  renderShell({ active: "pengaturan", title: "Pengaturan", root: ".." });
  currentUser = await guardAndLoadUser("..");
  if (!currentUser) return;

  fillProfileForm(currentUser);
  document.getElementById("profileForm").addEventListener("submit", submitProfile);
  document.getElementById("passwordForm").addEventListener("submit", submitPassword);
});
