const loginPage = document.getElementById("loginPage");
const adminPanel = document.getElementById("adminPanel");
const logoutBtn = document.getElementById("logoutBtn");
const loginForm = document.getElementById("loginForm");
const loginAlert = document.getElementById("loginAlert");

const newsSection = document.getElementById("newsSection");
const newsList = document.getElementById("newsList");
const newsFormWrapper = document.getElementById("newsFormWrapper");
const newsForm = document.getElementById("newsForm");
const newsAlert = document.getElementById("newsAlert");

const tournamentSection = document.getElementById("tournamentsSection");
const tournamentList = document.getElementById("tournamentList");
const tournamentFormWrapper = document.getElementById("tournamentFormWrapper");
const tournamentForm = document.getElementById("tournamentForm");
const tournamentAlert = document.getElementById("tournamentAlert");

const rankingsSection = document.getElementById("rankingsSection");
const togglePassword = document.getElementById("togglePassword");
const rankingEditor = document.getElementById("rankingEditor");
const rankingAlert = document.getElementById("rankingAlert");

const state = {
  news: [],
  tournaments: [],
  rankings: {},
};

function showAlert(el, message, success = false) {
  el.textContent = message;
  el.classList.toggle("is-success", success);
}

function toggleSectionVisibility(isLogged) {
  loginPage.style.display = isLogged ? "none" : "flex";
  adminPanel.style.display = isLogged ? "block" : "none";
}

async function refreshAll() {
  state.news = await window.ATV_ADMIN.fetchNews();
  state.tournaments = await window.ATV_ADMIN.fetchTournaments();
  state.rankings = await window.ATV_ADMIN.fetchRankings();
  renderNews();
  renderTournaments();
}

function renderNews() {
  newsList.innerHTML = state.news
    .map((item) => {
      return `
        <div class="admin-item">
          <h4>${item.title}</h4>
          <small>${item.published_at || ""}</small>
          <div class="admin-actions">
            <button class="btn btn-sm btn-outline-primary" data-news-edit="${item.id}">Editar</button>
            <button class="btn btn-sm btn-outline-danger" data-news-delete="${item.id}">Eliminar</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderTournaments() {
  tournamentList.innerHTML = state.tournaments
    .map((item) => {
      return `
        <div class="admin-item">
          <h4>${item.name}</h4>
          <small>${item.date || ""} · ${item.category || ""}</small>
          <div class="admin-actions">
            <button class="btn btn-sm btn-outline-primary" data-tournament-edit="${item.id}">Editar</button>
            <button class="btn btn-sm btn-outline-danger" data-tournament-delete="${item.id}">Eliminar</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function resetNewsForm() {
  newsForm.reset();
  document.getElementById("newsId").value = "";
  newsAlert.textContent = "";
}

function resetTournamentForm() {
  tournamentForm.reset();
  document.getElementById("tournamentId").value = "";
  tournamentAlert.textContent = "";
}

function showNewsForm(show) {
  newsFormWrapper.classList.toggle("is-visible", show);
}

function showTournamentForm(show) {
  tournamentFormWrapper.classList.toggle("is-visible", show);
}

document.getElementById("newNewsBtn").addEventListener("click", () => {
  resetNewsForm();
  document.getElementById("newsFormTitle").textContent = "Nueva noticia";
  showNewsForm(true);
});

document.getElementById("cancelNewsBtn").addEventListener("click", () => {
  showNewsForm(false);
});

document.getElementById("newTournamentBtn").addEventListener("click", () => {
  resetTournamentForm();
  document.getElementById("tournamentFormTitle").textContent = "Nuevo torneo";
  showTournamentForm(true);
});

document.getElementById("cancelTournamentBtn").addEventListener("click", () => {
  showTournamentForm(false);
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginAlert.textContent = "";
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();
  try {
    await window.ATV_ADMIN.adminLogin(email, password);
    toggleSectionVisibility(true);
    await refreshAll();
  } catch (error) {
    showAlert(loginAlert, error.message || "Error de login");
  }
});

logoutBtn.addEventListener("click", async () => {
  await window.ATV_ADMIN.adminLogout();
  toggleSectionVisibility(false);
});

togglePassword.addEventListener("click", () => {
  const input = document.getElementById("loginPassword");
  const isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  togglePassword.textContent = isHidden ? "Ocultar" : "Mostrar";
});

newsList.addEventListener("click", (event) => {
  const editId = event.target.getAttribute("data-news-edit");
  const deleteId = event.target.getAttribute("data-news-delete");
  if (editId) {
    const item = state.news.find((n) => String(n.id) === editId);
    if (!item) return;
    document.getElementById("newsFormTitle").textContent = "Editar noticia";
    document.getElementById("newsId").value = item.id;
    document.getElementById("newsTitle").value = item.title || "";
    document.getElementById("newsSummary").value = item.summary || "";
    document.getElementById("newsContent").value = item.content || "";
    document.getElementById("newsImage").value = item.image_url || "";
    document.getElementById("newsPublished").value = item.published_at || "";
    showNewsForm(true);
  }
  if (deleteId) {
    window.ATV_ADMIN.deleteNews(Number(deleteId)).then(refreshAll);
  }
});

tournamentList.addEventListener("click", (event) => {
  const editId = event.target.getAttribute("data-tournament-edit");
  const deleteId = event.target.getAttribute("data-tournament-delete");
  if (editId) {
    const item = state.tournaments.find((t) => String(t.id) === editId);
    if (!item) return;
    document.getElementById("tournamentFormTitle").textContent = "Editar torneo";
    document.getElementById("tournamentId").value = item.id;
    document.getElementById("tournamentName").value = item.name || "";
    document.getElementById("tournamentDate").value = item.date || "";
    document.getElementById("tournamentCategory").value = item.category || "";
    document.getElementById("tournamentLocation").value = item.location || "";
    document.getElementById("tournamentImage").value = item.image || "";
    document.getElementById("tournamentDescription").value = item.description || "";
    document.getElementById("tournamentStatus").value = item.status || "";
    document.getElementById("tournamentExternal").value = item.externalUrl || "";
    document.getElementById("tournamentBrackets").value = JSON.stringify(item.brackets || [], null, 2);
    showTournamentForm(true);
  }
  if (deleteId) {
    window.ATV_ADMIN.deleteTournament(Number(deleteId)).then(refreshAll);
  }
});

newsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  newsAlert.textContent = "";
  const payload = {
    id: Number(document.getElementById("newsId").value || 0) || undefined,
    title: document.getElementById("newsTitle").value.trim(),
    summary: document.getElementById("newsSummary").value.trim(),
    content: document.getElementById("newsContent").value.trim(),
    image_url: document.getElementById("newsImage").value.trim(),
    published_at: document.getElementById("newsPublished").value,
  };

  try {
    if (payload.id) {
      await window.ATV_ADMIN.updateNews(payload);
    } else {
      await window.ATV_ADMIN.createNews(payload);
    }
    showAlert(newsAlert, "Guardado", true);
    showNewsForm(false);
    await refreshAll();
  } catch (error) {
    showAlert(newsAlert, error.message || "Error");
  }
});

tournamentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  tournamentAlert.textContent = "";

  let brackets = [];
  const raw = document.getElementById("tournamentBrackets").value.trim();
  if (raw) {
    try {
      brackets = JSON.parse(raw);
    } catch (error) {
      showAlert(tournamentAlert, "JSON de cuadros inválido");
      return;
    }
  }

  const payload = {
    id: Number(document.getElementById("tournamentId").value || 0) || undefined,
    name: document.getElementById("tournamentName").value.trim(),
    date: document.getElementById("tournamentDate").value,
    category: document.getElementById("tournamentCategory").value.trim(),
    location: document.getElementById("tournamentLocation").value.trim(),
    image: document.getElementById("tournamentImage").value.trim(),
    description: document.getElementById("tournamentDescription").value.trim(),
    status: document.getElementById("tournamentStatus").value.trim(),
    externalUrl: document.getElementById("tournamentExternal").value.trim(),
    brackets,
  };

  try {
    await window.ATV_ADMIN.saveTournament(payload);
    showAlert(tournamentAlert, "Guardado", true);
    showTournamentForm(false);
    await refreshAll();
  } catch (error) {
    showAlert(tournamentAlert, error.message || "Error");
  }
});

document.getElementById("loadRankingBtn").addEventListener("click", () => {
  const gender = document.getElementById("rankingGender").value;
  const category = document.getElementById("rankingCategory").value;
  const rows = state.rankings?.[gender]?.[category] || [];
  rankingEditor.value = JSON.stringify(rows, null, 2);
});

document.getElementById("saveRankingBtn").addEventListener("click", async () => {
  const gender = document.getElementById("rankingGender").value;
  const category = document.getElementById("rankingCategory").value;
  rankingAlert.textContent = "";
  try {
    const rows = JSON.parse(rankingEditor.value || "[]");
    await window.ATV_ADMIN.saveRanking({ gender, category, rows });
    showAlert(rankingAlert, "Ranking guardado", true);
    state.rankings = await window.ATV_ADMIN.fetchRankings();
  } catch (error) {
    showAlert(rankingAlert, "JSON inválido o error en API");
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  const isLogged = Boolean(window.ATV_ADMIN.getAdminToken());
  toggleSectionVisibility(isLogged);
  if (isLogged) {
    await refreshAll();
  }
});
