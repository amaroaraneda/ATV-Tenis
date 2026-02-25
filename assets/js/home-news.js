async function loadHomeNews() {
  try {
    const response = await fetch("/api/news.php");
    if (!response.ok) throw new Error("No se pudo cargar noticias");
    return await response.json();
  } catch (error) {
    console.warn("Sin noticias desde API", error);
    return [];
  }
}

function renderHomeNews(items) {
  const container = document.getElementById("homeNewsGrid");
  if (!container) return;

  const featured = items[0];
  const rest = items.slice(1, 4);

  const cards = [];
  if (featured) {
    cards.push(`
      <div class="home-news-feature" data-noticia>
        <img src="${featured.image_url || ""}" class="noticia-foto" alt="${featured.title || "Noticia"}">
        <div class="titulo-noticia">
          <h3>${featured.title || ""}</h3>
          <p class="noticia-descripcion">${featured.summary || featured.content || ""}</p>
          <p class="noticia-fecha">${featured.published_at || ""}</p>
        </div>
      </div>
    `);
  }

  rest.forEach((item) => {
    cards.push(`
      <div class="home-news-card" data-noticia>
        <img src="${item.image_url || ""}" class="noticia-foto" alt="${item.title || "Noticia"}">
        <div class="titulo-noticia">
          <h4>${item.title || ""}</h4>
          <p class="noticia-descripcion">${item.summary || item.content || ""}</p>
        </div>
      </div>
    `);
  });

  if (cards.length === 0) {
    container.innerHTML = "<p>No hay noticias disponibles.</p>";
    return;
  }

  container.innerHTML = cards.join("");
}

document.addEventListener("DOMContentLoaded", async () => {
  const news = await loadHomeNews();
  renderHomeNews(news);
});
