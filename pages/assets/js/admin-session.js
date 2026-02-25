const ADMIN_TOKEN_KEY = "atv_admin_token";
const ADMIN_EXPIRES_KEY = "atv_admin_expires";
const ADMIN_API_BASE = "/api";

function getAdminToken() {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  const expires = localStorage.getItem(ADMIN_EXPIRES_KEY);
  if (!token || !expires) return null;
  if (new Date(expires).getTime() < Date.now()) {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_EXPIRES_KEY);
    return null;
  }
  return token;
}

function isAdminLoggedIn() {
  return Boolean(getAdminToken());
}

async function adminApiFetch(path, options = {}) {
  const token = getAdminToken();
  if (!token) throw new Error("No hay sesión admin");
  const headers = Object.assign(
    { "Content-Type": "application/json" },
    options.headers || {}
  );
  headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${ADMIN_API_BASE}${path}`,
    {
      ...options,
      headers,
    }
  );
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Error en la API");
  }
  return response.json();
}

window.AdminSession = {
  getAdminToken,
  isAdminLoggedIn,
  apiFetch: adminApiFetch,
};
