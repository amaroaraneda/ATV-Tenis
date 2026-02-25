async function loadTournamentAdminActions() {
  if (!window.AdminSession?.isAdminLoggedIn()) return;
  try {
    const tournaments = await window.AdminSession.apiFetch("/tournaments.php", { method: "GET" });
    renderTournamentAdminActions(tournaments);
    bindTournamentAdminActions();
  } catch (error) {
    console.warn("Admin actions torneos", error);
  }
}

function renderTournamentAdminActions(tournaments) {
  const cards = document.querySelectorAll(".tournament-card");
  cards.forEach((card) => {
    const id = Number(card.dataset.tournamentId);
    const item = tournaments.find((t) => Number(t.id) === id);
    if (!item) return;
    card.style.position = "relative";
    const actions = document.createElement("div");
    actions.className = "admin-item-actions";
    actions.innerHTML = `
      <button class="admin-action-btn" data-tournament-edit="${item.id}" title="Editar">
        <i class="fas fa-pen"></i>
      </button>
      <button class="admin-action-btn admin-action-btn--danger" data-tournament-delete="${item.id}" title="Eliminar">
        <i class="fas fa-trash"></i>
      </button>
    `;
    card.appendChild(actions);
  });
}

function bindTournamentAdminActions() {
  document.querySelectorAll("[data-tournament-edit]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const id = Number(btn.dataset.tournamentEdit);
      window.location.href = `/pages/admin.html#tournament-${id}`;
    });
  });

  document.querySelectorAll("[data-tournament-delete]").forEach((btn) => {
    btn.addEventListener("click", async (event) => {
      event.stopPropagation();
      const id = Number(btn.dataset.tournamentDelete);
      if (!confirm("¿Eliminar torneo?")) return;
      await window.AdminSession.apiFetch("/tournaments.php", {
        method: "DELETE",
        body: JSON.stringify({ id }),
      });
      window.location.reload();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.addEventListener("tournaments:rendered", loadTournamentAdminActions, { once: true });
  setTimeout(loadTournamentAdminActions, 800);
});
