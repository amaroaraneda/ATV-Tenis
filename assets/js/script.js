document.write(`
<header class="navbar navbar-expand-lg navbar-light">
    <a class="navbar-brand" href="/pages/index.html">
        <img src="/assets/images/ATV.png" width="120" height="65" alt="Logo">
    </a>
    <button class="navbar-toggler" type="button" data-toggle="collapse" data-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav">
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle" id="navbarDropdown2" role="button" aria-haspopup="true" aria-expanded="false">ATV</a>
                <div class="dropdown-menu" aria-labelledby="navbarDropdown2">
                    <a class="dropdown-item" href="/pages/index.html">Inicio</a>
                    <a class="dropdown-item" href="/pages/atv_que_es.html">¿Que es la ATV?</a>
                </div>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="/pages/torneos.html">Torneos y Actividades</a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="/pages/galeria.html">Registro Visual</a>
            </li>
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle" id="navbarDropdown2" role="button" aria-haspopup="true" aria-expanded="false">Ranking Menores/RUR</a>
                <div class="dropdown-menu" aria-labelledby="navbarDropdown2">
                    <a class="dropdown-item" href="/pages/ranking.html">RUR</a>
                    <a class="dropdown-item" href="/pages/Ranking Menores.html">Ranking Menores</a>
                </div>
            </li>
                        <li class="nav-item">
                <a class="nav-link" href="/pages/faq.html">FAQ</a>
            </li>
            <li class="nav-item">
                <a class="nav-link" href="/pages/contacto.html">Contacto</a>
            </li>
            <li class="nav-item admin-link">
                <a class="nav-link nav-link-admin" href="/pages/admin.html" aria-label="Acceso administrador">
                    <i class="fas fa-user-shield"></i>
                </a>
            </li>
        </ul>
    </div>
</header>
`);

document.write(`
<footer class="footer">
  <div class="container-footer">
    <div class="row">
      <div class="col-md-4">
        <h3>Información</h3>
        <p>La Asociación Deportiva Regional de Tenis de la V Región “ATV”, es el único organismo deportivo reconocido y miembro de la Federación Deportiva Nacional de Tenis de Chile “FETECH” en la V Región</p>
        <div class="social-icons">
          <a href="https://www.instagram.com/atvtenis" class="text-black mr-3"><i class="fab fa-instagram fa-2x"></i></a>
        </div>
      </div>

      <div class="col-md-1">
        <h3>Enlaces</h3>
        <ul class="quick-links">
          <li><a href="/pages/index.html">Inicio</a></li>
          <li><a href="/pages/ranking.html">Ranking</a></li>
          <li><a href="/pages/contacto.html">Contacto</a></li>
        </ul>
      </div>
      <div class="col-md-6">
        <img src="/assets/images/ATV.png" width="140" height="85" alt="Logo">
        <a href="https://estadioespanol.cl/sitio/">
        <img src="/assets/images/Estadio.png" width="100" height="85" alt="Logo">
        </a>
        <a href="https://clubdetenisquillota-cl.matchpoint.com.es/index.aspx#1">
        </a>
        <a href="https://www.instagram.com/clubdetenisandes/">
        <img src="/assets/images/andes.png" width="140" height="85" alt="Logo">
        </a>
        <img src="/assets/images/LOGO.png" width="140" height="85" alt="Logo">
        <img src="/assets/images/logo-s-e.png" width="85" height="85" alt="Logo">
        <img src="/assets/images/logo-s-f.png" width="85" height="85" alt="Logo">
        <img src="/assets/images/mindep.png" width="140" height="85" alt="Logo">

      </div>
    </div>
    <!-- Nuevo div para el texto de crédito -->
    <div class="footer-credit">
      Desarrollado por Amaro Araneda
    </div>
  </div>
</footer>

`);




document.addEventListener("DOMContentLoaded", function () {
    // Datos de los jugadores (puedes obtener estos datos de tu base de datos)
    var players = [
    ];

    // Función para renderizar la tabla según el filtro seleccionado
    function renderTable(filter) {
        var tableBody = document.getElementById("tableBody");
        tableBody.innerHTML = ""; // Limpiar tabla antes de volver a renderizar
        var filteredPlayers = players.filter(function (player) {
            return filter === "todos" || player.division === filter;
        });
        filteredPlayers.forEach(function (player, index) {
            var row = tableBody.insertRow();
            row.insertCell().textContent = index + 1;
            row.insertCell().textContent = player.name;
            row.insertCell().textContent = player.age;
            row.insertCell().textContent = player.points;
        });
    }

    // Inicializar tabla con el filtro "Todos"
    renderTable("todos");

    // Event listener para el cambio de filtro
    document.getElementById("divisionFilter").addEventListener("change", function () {
        renderTable(this.value);
    });

    // Event listener para el click en los títulos de las columnas para ordenar la tabla
    document.querySelectorAll('th').forEach(function (th, index) {
        th.addEventListener('click', function () {
            var sortBy = index; // Obtener el índice de la columna
            sortTable(sortBy);
        });
    });

    // Función para ordenar la tabla
    function sortTable(n) {
        var table, rows, switching, i, x, y, shouldSwitch, dir, switchcount = 0;
        table = document.getElementById("rankingTable");
        switching = true;
        // Establece la dirección de ordenación como ascendente
        dir = "asc";
        /* Haz un bucle que continuará hasta que
        no se hayan realizado más cambios: */
        while (switching) {
            // Empieza diciendo: no se han realizado cambios
            switching = false;
            rows = table.rows;
            /* Recorre todas las filas de la tabla (excepto la
            primera, que contiene los encabezados de las columnas): */
            for (i = 1; i < (rows.length - 1); i++) {
                // Empieza diciendo que no debería haber cambio
                shouldSwitch = false;
                /* Obtiene los dos elementos que deseas comparar,
                uno de la fila actual y otro de la siguiente: */
                x = rows[i].getElementsByTagName("TD")[n];
                y = rows[i + 1].getElementsByTagName("TD")[n];
                /* Comprueba si las dos filas deben cambiar de lugar,
                según la dirección, asc o desc: */
                if (dir == "asc") {
                    if (x.innerHTML.toLowerCase() > y.innerHTML.toLowerCase()) {
                        // Si es así, marca como cambio y rompe el bucle
                        shouldSwitch = true;
                        break;
                    }
                } else if (dir == "desc") {
                    if (x.innerHTML.toLowerCase() < y.innerHTML.toLowerCase()) {
                        // Si es así, marca como cambio y rompe el bucle
                        shouldSwitch = true;
                        break;
                    }
                }
            }
            if (shouldSwitch) {
                /* Si se marcó un cambio, hazlo
                y marca que se ha realizado un cambio: */
                rows[i].parentNode.insertBefore(rows[i + 1], rows[i]);
                switching = true;
                // Cada vez que se realiza un cambio, aumenta este recuento en 1
                switchcount++;
            } else {
                /* Si no se han realizado cambios Y la dirección es "asc",
                establece la dirección en "desc" y ejecuta el bucle while de nuevo. */
                if (switchcount == 0 && dir == "asc") {
                    dir = "desc";
                    switching = true;
                }
            }
        }
    }
});


// Mantener el código existente y añadir:

document.addEventListener('DOMContentLoaded', function() {
    // Modal de Noticias
    const modal = document.getElementById('noticiaModal');
    const modalImagen = modal.querySelector('.noticia-modal-imagen');
    const modalTitulo = modal.querySelector('.noticia-modal-titulo');
    const modalDescripcion = modal.querySelector('.noticia-modal-descripcion');
    const closeBtn = modal.querySelector('.noticia-modal-close');

    // Abrir modal al hacer clic en una noticia
    document.querySelectorAll('[data-noticia]').forEach(noticia => {
        noticia.addEventListener('click', () => {
            const imagenEl = noticia.querySelector('.noticia-foto');
            const tituloEl = noticia.querySelector('h3, h4');
            const descripcionEl = noticia.querySelector('.noticia-descripcion');

            const imagen = imagenEl ? imagenEl.src : '';
            const titulo = tituloEl ? tituloEl.textContent.trim() : 'Detalle de la noticia';
            const descripcion = descripcionEl ? descripcionEl.textContent.trim() : '';

            modalImagen.src = imagen;
            modalImagen.alt = imagenEl ? imagenEl.alt : titulo;
            modalTitulo.textContent = titulo;
            modalDescripcion.textContent = descripcion;
            modalDescripcion.style.display = descripcion ? 'block' : 'none';
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        });
    });

    // Cerrar modal
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });

    // Cerrar modal al hacer clic fuera de la imagen
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });
});

