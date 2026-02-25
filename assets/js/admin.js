const ADMIN_API_BASE = "/api";
const ADMIN_TOKEN_KEY = "atv_admin_token";
const ADMIN_EXPIRES_KEY = "atv_admin_expires";

function getAdminToken() {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  const expires = localStorage.getItem(ADMIN_EXPIRES_KEY);
  if (!token || !expires) return null;
  if (new Date(expires).getTime() < Date.now()) return null;
  return token;
}

function setAdminSession(token, expiresAt) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
  localStorage.setItem(ADMIN_EXPIRES_KEY, expiresAt);
}

function clearAdminSession() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_EXPIRES_KEY);
}

async function adminRequest(path, options = {}) {
  const token = getAdminToken();
  const headers = Object.assign(
    { "Content-Type": "application/json" },
    options.headers || {}
  );
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${ADMIN_API_BASE}${path}`, {
    ...options,
    headers,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Error en la API");
  }
  return response.json();
}

async function adminLogin(email, password) {
  const data = await adminRequest("/auth.php", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setAdminSession(data.token, data.expiresAt);
  return data.user;
}

async function adminLogout() {
  try {
    await adminRequest("/auth.php", { method: "DELETE" });
  } catch (error) {
    console.warn(error);
  }
  clearAdminSession();
}

async function fetchNews() {
  return adminRequest("/news.php", { method: "GET" });
}

async function createNews(payload) {
  return adminRequest("/news.php", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function updateNews(payload) {
  return adminRequest("/news.php", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

async function deleteNews(id) {
  return adminRequest("/news.php", {
    method: "DELETE",
    body: JSON.stringify({ id }),
  });
}

async function fetchTournaments() {
  return adminRequest("/tournaments.php", { method: "GET" });
}

async function saveTournament(payload) {
  const method = payload.id ? "PUT" : "POST";
  return adminRequest("/tournaments.php", {
    method,
    body: JSON.stringify(payload),
  });
}

async function deleteTournament(id) {
  return adminRequest("/tournaments.php", {
    method: "DELETE",
    body: JSON.stringify({ id }),
  });
}

async function fetchRankings() {
  return adminRequest("/rankings.php", { method: "GET" });
}

async function saveRanking(payload) {
  return adminRequest("/rankings.php", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

window.ATV_ADMIN = {
  getAdminToken,
  adminLogin,
  adminLogout,
  fetchNews,
  createNews,
  updateNews,
  deleteNews,
  fetchTournaments,
  saveTournament,
  deleteTournament,
  fetchRankings,
  saveRanking,
};
