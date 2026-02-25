function getTournamentIdFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  return Number.isNaN(id) ? null : id;
}

async function renderTournamentDetail() {
  const id = getTournamentIdFromQuery();
  if (typeof window.loadTournaments === "function") {
    await window.loadTournaments();
  }
  const list = typeof window.getTournaments === "function" ? window.getTournaments() : (typeof tournaments === "undefined" ? [] : tournaments);
  const tournament = list.find((item) => item.id === id);

  const title = document.getElementById("tournamentDetailTitle");
  const image = document.getElementById("tournamentDetailImage");
  const date = document.getElementById("tournamentDetailDate");
  const location = document.getElementById("tournamentDetailLocation");
  const category = document.getElementById("tournamentDetailCategory");
  const description = document.getElementById("tournamentDetailDescription");
  const actions = document.getElementById("tournamentDetailActions");
  const tabs = document.getElementById("tournamentDetailTabs");
  const tabContent = document.getElementById("tournamentDetailTabContent");

  if (!tournament || !title || !image) {
    document.body.classList.add("tournament-detail-not-found");
    if (title) {
      title.textContent = "Torneo no encontrado";
    }
    return;
  }

  title.textContent = tournament.name;
  image.src = resolveAssetPath(tournament.image);
  image.alt = tournament.name;

  date.textContent = new Date(tournament.date).toLocaleDateString("es");
  location.textContent = tournament.location;
  category.textContent = tournament.category.toUpperCase();
  description.innerHTML = formatTournamentDescription(tournament.description || "");

  if (tournament.externalUrl) {
    actions.innerHTML = `
      <a class="btn btn-tournament" href="${tournament.externalUrl}" target="_blank" rel="noopener">Inscribirse</a>
    `;
  }

  if (!tournament.brackets || tournament.brackets.length === 0) {
    tabs.innerHTML = "";
    tabContent.innerHTML = `
      <div class="bracket-placeholder">
        <i class="fas fa-trophy"></i>
        <p>Cuadros no disponibles por ahora.</p>
      </div>
    `;
    return;
  }

  let tabsHtml = '<ul class="nav nav-tabs" id="bracketTabs" role="tablist">';
  let contentHtml = '<div class="tab-content" id="bracketTabsContent">';

  tournament.brackets.forEach((bracket, index) => {
    const tabId = `${bracket.category.replace(/\s+/g, "")}-${bracket.gender.replace(/\s+/g, "")}`;
    const isActive = index === 0;

    tabsHtml += `
      <li class="nav-item">
        <a class="nav-link ${isActive ? "active" : ""}"
          id="${tabId}-tab"
          data-toggle="tab"
          href="#${tabId}"
          role="tab">
          ${bracket.category} ${bracket.gender}
        </a>
      </li>`;

    contentHtml += `
      <div class="tab-pane fade ${isActive ? "show active" : ""}"
        id="${tabId}"
        role="tabpanel">
        <div class="bracket-image-container">
          ${bracket.bracketImage
            ? `<img src="${resolveAssetPath(bracket.bracketImage)}" class="bracket-image" alt="Cuadro ${bracket.category} ${bracket.gender}">`
            : `<div class="bracket-placeholder">
                <i class="fas fa-trophy"></i>
                <p>Cuadro no disponible</p>
              </div>`
          }
        </div>
      </div>`;
  });

  tabsHtml += "</ul>";
  contentHtml += "</div>";

  tabs.innerHTML = tabsHtml;
  tabContent.innerHTML = contentHtml;
}

function formatTournamentDescription(html) {
  if (!html) return "";
  return html.replace(/^###\s*(.+)$/gm, (_, title) => {
    return `<h3 class="tournament-detail-section-title">${title}</h3>`;
  });
}

document.addEventListener("DOMContentLoaded", renderTournamentDetail);
