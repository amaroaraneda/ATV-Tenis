async function loadRankingAdminActions() {
  if (!window.AdminSession?.isAdminLoggedIn()) return;
  const table = document.querySelector(".ranking-table");
  if (!table) return;
  table.style.position = "relative";

  const actions = document.createElement("div");
  actions.className = "admin-item-actions";
  actions.style.top = "10px";
  actions.style.right = "10px";
  actions.innerHTML = `
    <button class="admin-action-btn" data-ranking-edit="true" title="Editar">
      <i class="fas fa-pen"></i>
    </button>
  `;
  table.appendChild(actions);

  actions.querySelector("[data-ranking-edit]").addEventListener("click", (event) => {
    event.stopPropagation();
    window.location.href = "/pages/admin.html#ranking";
  });
}

document.addEventListener("DOMContentLoaded", loadRankingAdminActions);
