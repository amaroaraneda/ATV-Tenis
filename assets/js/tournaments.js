// Datos locales están en /data/tournaments.json si necesitas seed inicial.
const STATIC_TOURNAMENTS = [];

let tournaments = [];

async function loadTournaments() {
  try {
    const response = await fetch("/api/tournaments.php");
    if (!response.ok) {
      throw new Error("No se pudo cargar torneos desde la API");
    }
    const data = await response.json();
    tournaments = Array.isArray(data)
      ? data.map((item) => ({
          ...item,
          brackets: Array.isArray(item.brackets) ? item.brackets : [],
        }))
      : [];
  } catch (error) {
    console.warn("Usando datos locales de torneos.", error);
    try {
      const response = await fetch("/data/tournaments.json");
      const data = await response.json();
      tournaments = Array.isArray(data) ? data : STATIC_TOURNAMENTS.slice();
    } catch (innerError) {
      console.warn("No se pudo cargar /data/tournaments.json", innerError);
      tournaments = STATIC_TOURNAMENTS.slice();
    }
  }

  return tournaments;
}


const ASSET_BASE = window.location.pathname.includes('/pages/') ? '/pages/assets' : '/assets';

const FILTERS = {
  category: "all",
  month: "all",
  search: "",
  page: 1,
  perPage: 9,
  sort: "desc",
};

function resolveAssetPath(path) {
  if (!path) return path;
  if (path.startsWith('/assets/')) {
    return path.replace(/^\/assets/, ASSET_BASE);
  }
  return path;
}

function resolvePagePath(path) {
  if (!path) return path;
  if (window.location.pathname.includes('/pages/')) {
    return `/pages/${path}`;
  }
  return `/${path}`;
}

// Función para formatear la fecha
function formatDate(dateString) {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.toLocaleString("es", { month: "short" }).toUpperCase();
  return { day, month };
}

// Función para renderizar un torneo
function renderTournamentCard(tournament) {
  const { day, month } = formatDate(tournament.date);
  const hasExternal = Boolean(tournament.externalUrl);
  const detailUrl = `${resolvePagePath('torneo-detalle.html')}?id=${tournament.id}`;
  return `
        <div class="col-md-4 mb-4">
            <div class="tournament-card" data-tournament-id="${tournament.id}">
                <div class="tournament-date">
                    <span class="day">${day}</span>
                    <span class="month">${month}</span>
                </div>
                <div class="tournament-image">
                    <img src="${resolveAssetPath(tournament.image)}" alt="${tournament.name}">
                    <div class="tournament-category">${String(tournament.category || "").toUpperCase()}</div>
                    ${
                      hasExternal
                        ? `<span class="tournament-badge">Inscripciones</span>`
                        : ``
                    }
                </div>
                <div class="tournament-info">
                    <h3>${tournament.name}</h3>
                    <p class="location"><i class="fas fa-map-marker-alt"></i> ${tournament.location}</p>
                    <div class="tournament-actions">
                      <a class="btn btn-tournament" href="${detailUrl}">Ver detalles</a>
                      ${
                        hasExternal
                          ? `<a class="btn btn-outline-primary btn-outline-tournament" href="${tournament.externalUrl}" target="_blank" rel="noopener">Inscribirse</a>`
                          : ``
                      }
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Función para mostrar detalles del torneo
function showTournamentDetails(tournamentId) {
  const tournament = tournaments.find((t) => t.id === tournamentId);
  if (!tournament) return;

  // Si el torneo tiene una URL externa, redirigir
  if (tournament.externalUrl) {
    window.open(tournament.externalUrl, '_blank');
    return;
  }

  const detailUrl = `${resolvePagePath('torneo-detalle.html')}?id=${tournament.id}`;
  window.location.href = detailUrl;
}

// Event Listeners
document.addEventListener("DOMContentLoaded", async function () {
  await loadTournaments();
  initializeFilters();
  applyFilters();
});

function displayTournaments(filteredTournaments) {
  const container = document.querySelector(".tournaments-section .row");
  if (!container) return;
  container.innerHTML = filteredTournaments.map(renderTournamentCard).join("");
}

function normalizeCategory(value) {
  if (!value) return "";
  return String(value).toLowerCase();
}

function getMonthNumber(dateString) {
  const date = new Date(dateString);
  return date.getMonth() + 1;
}

function matchesSearch(tournament, searchTerm) {
  if (!searchTerm) return true;
  const haystack = [
    tournament.name,
    tournament.location,
    tournament.category,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(searchTerm);
}

function filterTournaments(data) {
  const categoryFilter = FILTERS.category;
  const monthFilter = FILTERS.month;
  const searchTerm = FILTERS.search.trim().toLowerCase();
  const sortDirection = FILTERS.sort;

  return data
    .slice()
    .sort((a, b) => {
      const delta = new Date(b.date) - new Date(a.date);
      return sortDirection === "desc" ? delta : -delta;
    })
    .filter((tournament) => {
      const category = normalizeCategory(tournament.category);
      const matchesCategory =
        categoryFilter === "all" || category === categoryFilter;

      const monthNumber = getMonthNumber(tournament.date);
      const matchesMonth =
        monthFilter === "all" || Number(monthFilter) === monthNumber;

      const matchesText = matchesSearch(tournament, searchTerm);

      return matchesCategory && matchesMonth && matchesText;
    });
}

function paginate(items) {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / FILTERS.perPage));
  const currentPage = Math.min(Math.max(1, FILTERS.page), totalPages);
  const start = (currentPage - 1) * FILTERS.perPage;
  const end = start + FILTERS.perPage;

  return {
    currentPage,
    totalPages,
    totalItems,
    pageItems: items.slice(start, end),
  };
}

function renderPagination(totalPages, currentPage) {
  const pagination = document.getElementById("tournamentsPagination");
  if (!pagination) return;

  if (totalPages <= 1) {
    pagination.innerHTML = "";
    return;
  }

  let html = "";
  const prevDisabled = currentPage === 1 ? "disabled" : "";
  const nextDisabled = currentPage === totalPages ? "disabled" : "";

  html += `
    <li class="page-item ${prevDisabled}">
      <button class="page-link" data-page="${currentPage - 1}" aria-label="Anterior">&laquo;</button>
    </li>`;

  for (let page = 1; page <= totalPages; page += 1) {
    const active = page === currentPage ? "active" : "";
    html += `
      <li class="page-item ${active}">
        <button class="page-link" data-page="${page}">${page}</button>
      </li>`;
  }

  html += `
    <li class="page-item ${nextDisabled}">
      <button class="page-link" data-page="${currentPage + 1}" aria-label="Siguiente">&raquo;</button>
    </li>`;

  pagination.innerHTML = html;
}

function updateCount(totalItems) {
  const count = document.getElementById("tournamentsCount");
  if (!count) return;
  count.textContent = `${totalItems} torneo${totalItems === 1 ? "" : "s"}`;
}

function updateSortButton() {
  const button = document.getElementById("sortToggle");
  if (!button) return;
  button.textContent = FILTERS.sort === "desc" ? "Más recientes" : "Más antiguos";
}

function applyFilters() {
  const filtered = filterTournaments(tournaments);
  const { pageItems, totalPages, currentPage, totalItems } = paginate(filtered);

  displayTournaments(pageItems);
  renderPagination(totalPages, currentPage);
  updateCount(totalItems);
  updateSortButton();
  document.dispatchEvent(new CustomEvent("tournaments:rendered"));
}

function initializeFilters() {
  const categoryFilter = document.getElementById("categoryFilter");
  const monthFilter = document.getElementById("monthFilter");
  const searchInput = document.getElementById("searchInput");
  const pagination = document.getElementById("tournamentsPagination");
  const sortToggle = document.getElementById("sortToggle");

  if (categoryFilter) {
    categoryFilter.addEventListener("change", (event) => {
      FILTERS.category = event.target.value;
      FILTERS.page = 1;
      applyFilters();
    });
  }

  if (monthFilter) {
    monthFilter.addEventListener("change", (event) => {
      FILTERS.month = event.target.value;
      FILTERS.page = 1;
      applyFilters();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      FILTERS.search = event.target.value || "";
      FILTERS.page = 1;
      applyFilters();
    });
  }

  if (pagination) {
    pagination.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.matches("button[data-page]")) return;

      const page = Number(target.dataset.page);
      if (Number.isNaN(page)) return;
      FILTERS.page = page;
      applyFilters();
    });
  }

  if (sortToggle) {
    sortToggle.addEventListener("click", () => {
      FILTERS.sort = FILTERS.sort === "desc" ? "asc" : "desc";
      FILTERS.page = 1;
      applyFilters();
    });
  }
}

window.loadTournaments = loadTournaments;
window.getTournaments = () => tournaments;



