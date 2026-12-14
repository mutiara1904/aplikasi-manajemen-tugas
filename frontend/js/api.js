const API_BASE = (window.APP_CONFIG && window.APP_CONFIG.API_BASE) || "";

async function request(path, { method = "GET", body, redirectOn401 = true } = {}) {
  const options = {
    method,
    credentials: "include",
    headers: {},
  };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, options);
  } catch (err) {
    throw { status: 0, detail: "Tidak dapat terhubung ke server. Pastikan backend berjalan." };
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (_) {
      data = { detail: text };
    }
  }

  if (!response.ok) {
    if (response.status === 401 && redirectOn401 && !isAuthPage()) {
      window.location.href = "login.html";
    }
    const detail = normalizeDetail(data);
    throw { status: response.status, detail };
  }
  return data;
}

function normalizeDetail(data) {
  if (!data) return "Terjadi kesalahan.";
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((d) => (d.loc ? `${d.loc.slice(1).join(".")}: ${d.msg}` : d.msg))
      .join(", ");
  }
  return "Terjadi kesalahan.";
}

function isAuthPage() {
  const file = window.location.pathname.split("/").pop();
  return file === "login.html" || file === "register.html" || file === "index.html" || file === "";
}

window.API = {
  get: (p, opts = {}) => request(p, { ...opts, method: "GET" }),
  post: (p, body, opts = {}) => request(p, { ...opts, method: "POST", body }),
  put: (p, body, opts = {}) => request(p, { ...opts, method: "PUT", body }),
  patch: (p, body, opts = {}) => request(p, { ...opts, method: "PATCH", body }),
  del: (p, opts = {}) => request(p, { ...opts, method: "DELETE" }),
};
