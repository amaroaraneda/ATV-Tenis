const HOME_TOURNAMENTS_LIMIT = 4;
const HOME_RANKING_LIMIT = 5;

function getLatestTournaments(limit) {
  const list = typeof window.getTournaments === "function" ? window.getTournaments() : (typeof tournaments === "undefined" ? [] : tournaments);
  return list
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, limit);
}

function renderHomeTournaments() {
  const container = document.getElementById("homeTournaments");
  if (!container) return;

  const latest = getLatestTournaments(HOME_TOURNAMENTS_LIMIT);
  const html = latest
    .map((tournament) => {
      const date = new Date(tournament.date);
      const dateLabel = Number.isNaN(date.getTime())
        ? ""
        : date.toLocaleDateString("es", { day: "2-digit", month: "short" }).toUpperCase();
      return `
        <article class="home-tournament-card" data-tournament-id="${tournament.id}">
          <div class="home-tournament-media">
            <img src="${resolveAssetPath(tournament.image)}" class="noticia-foto" alt="${tournament.name}">
            ${dateLabel ? `<span class="home-tournament-date">${dateLabel}</span>` : ""}
          </div>
          <div class="home-tournament-body">
            <h4>${tournament.name}</h4>
            <p class="noticia-descripcion">${tournament.location || ""}</p>
            <button class="btn btn-tournament" type="button">Ver detalles</button>
          </div>
        </article>
      `;
    })
    .join("");

  container.innerHTML = html;

  container.querySelectorAll("[data-tournament-id]").forEach((card) => {
    card.addEventListener("click", () => {
      const id = Number(card.dataset.tournamentId);
      if (Number.isNaN(id)) return;
      const detailUrl = `${resolvePagePath('torneo-detalle.html')}?id=${id}`;
      window.location.href = detailUrl;
    });
  });
}

async function loadHomeRankingData(gender, category) {
  try {
    const response = await fetch("/api/rankings.php");
    if (!response.ok) throw new Error("No se pudo cargar ranking");
    const data = await response.json();
    return data?.[gender]?.[category] ?? [];
  } catch (error) {
    console.warn("Usando ranking local.", error);
    const response = await fetch("/data/rankings.json");
    const data = await response.json();
    return data?.[gender]?.[category] ?? [];
  }
}

async function renderHomeRanking() {
  const tableBody = document.getElementById("homeRankingBody");
  const genderButtons = document.querySelectorAll(".home-gender-btn");
  const categorySelect = document.getElementById("homeCategoryFilter");
  const titleEl = document.getElementById("homeRankingTitle");

  if (!tableBody || !categorySelect || genderButtons.length === 0) return;

  const activeGenderButton = document.querySelector(".home-gender-btn.is-active");
  const gender = activeGenderButton?.dataset.gender || "male";
  const category = categorySelect.value;
  const data = await loadHomeRankingData(gender, category);
  const top = data.slice(0, HOME_RANKING_LIMIT);

  titleEl.textContent = `Top ${HOME_RANKING_LIMIT} ${category.replace("sub", "Sub ")}`;

  if (top.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="3" class="text-center">No hay datos disponibles</td>
      </tr>
    `;
    return;
  }

  tableBody.innerHTML = top
    .map((player) => {
      const rowClass = player.position === 1 ? "top-1" : "";
      return `
        <tr class="${rowClass}">
          <td>${player.position}</td>
          <td>${player.name}</td>
          <td class="text-right">${player.points}</td>
        </tr>
      `;
    })
    .join("");
}

document.addEventListener("DOMContentLoaded", async () => {
  if (typeof window.loadTournaments === "function") {
    await window.loadTournaments();
  }
  renderHomeTournaments();
  renderHomeRanking();

  const genderButtons = document.querySelectorAll(".home-gender-btn");
  const categorySelect = document.getElementById("homeCategoryFilter");

  if (genderButtons.length > 0) {
    genderButtons.forEach((button) => {
      button.addEventListener("click", () => {
        genderButtons.forEach((btn) => btn.classList.remove("is-active"));
        button.classList.add("is-active");
        renderHomeRanking();
      });
    });
  }

  if (categorySelect) {
    categorySelect.addEventListener("change", renderHomeRanking);
  }
});
