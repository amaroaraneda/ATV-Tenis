async function loadNewsForAdminActions() {
  if (!window.AdminSession?.isAdminLoggedIn()) return;
  try {
    const news = await window.AdminSession.apiFetch("/news.php", { method: "GET" });
    renderNewsAdminActions(news);
    bindNewsAdminActions();
  } catch (error) {
    console.warn("Admin actions noticias", error);
  }
}

function renderNewsAdminActions(news) {
  const container = document.getElementById("homeNewsGrid");
  if (!container) return;

  const cards = container.querySelectorAll("[data-noticia]");
  cards.forEach((card, index) => {
    const item = news[index];
    if (!item) return;
    card.style.position = "relative";
    const actions = document.createElement("div");
    actions.className = "admin-item-actions";
    actions.innerHTML = `
      <button class="admin-action-btn" data-news-edit="${item.id}" title="Editar">
        <i class="fas fa-pen"></i>
      </button>
      <button class="admin-action-btn admin-action-btn--danger" data-news-delete="${item.id}" title="Eliminar">
        <i class="fas fa-trash"></i>
      </button>
    `;
    card.appendChild(actions);
  });
}

function bindNewsAdminActions() {
  document.querySelectorAll("[data-news-edit]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const id = Number(btn.dataset.newsEdit);
      window.location.href = `/pages/admin.html#news-${id}`;
    });
  });

  document.querySelectorAll("[data-news-delete]").forEach((btn) => {
    btn.addEventListener("click", async (event) => {
      event.stopPropagation();
      const id = Number(btn.dataset.newsDelete);
      if (!confirm("¿Eliminar noticia?")) return;
      await window.AdminSession.apiFetch("/news.php", {
        method: "DELETE",
        body: JSON.stringify({ id }),
      });
      window.location.reload();
    });
  });
}

document.addEventListener("DOMContentLoaded", loadNewsForAdminActions);
