// Cargar datos del ranking desde el archivo JSON
async function loadRankingData(gender, category) {
    try {
        const response = await fetch('/api/rankings.php');
        if (!response.ok) throw new Error('No se pudo cargar ranking');
        const data = await response.json();
        return data?.[gender]?.[category] || [];
    } catch (error) {
        console.warn('Usando ranking local.', error);
        try {
            const response = await fetch('/data/rankings.json');
            const data = await response.json();
            return data?.[gender]?.[category] || [];
        } catch (innerError) {
            console.error('Error loading ranking:', innerError);
            return [];
        }
    }
}

function sortRankingData(data, sortValue) {
  const sorted = [...data];

  switch (sortValue) {
    case 'position-desc':
      sorted.sort((a, b) => (b.position ?? 0) - (a.position ?? 0));
      break;
    case 'name-asc':
      sorted.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'es', { sensitivity: 'base' }));
      break;
    case 'name-desc':
      sorted.sort((a, b) => String(b.name || '').localeCompare(String(a.name || ''), 'es', { sensitivity: 'base' }));
      break;
    case 'position-asc':
    default:
      sorted.sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
      break;
  }

  return sorted;
}

async function renderRankingTable(gender, category, sortValue) {
  const tableBody = document.getElementById("rankingTableBody");
  if (!tableBody) return;

  try {
    const data = await loadRankingData(gender, category);
    const sortedData = sortRankingData(data, sortValue);
    tableBody.innerHTML = '';

    if (sortedData.length === 0) {
      const row = document.createElement('tr');
      row.innerHTML = '<td colspan="3" class="text-center">No hay datos disponibles para esta categoría</td>';
      tableBody.appendChild(row);
      return;
    }

    sortedData.forEach(player => {
      const row = document.createElement('tr');

      // 🔸 Si es el primer lugar, aplica estilo especial
      if (player.position === 1) {
        row.classList.add('top-1');
      }

      row.innerHTML = `
        <td>${player.position}</td>
        <td class="name-cell">${player.name}</td>
        <td>${player.points}</td>
      `;
      tableBody.appendChild(row);
    });
  } catch (error) {
    console.error('Error rendering table:', error);
    tableBody.innerHTML = '<tr><td colspan="3" class="text-center">Error al cargar los datos</td></tr>';
  }
}


document.addEventListener('DOMContentLoaded', function() {
    const genderSelect = document.getElementById('genderFilter');
    const categorySelect = document.getElementById('categoryFilter');
    const sortableHeaders = document.querySelectorAll('th.sortable');
    let currentSort = {
      key: 'position',
      direction: 'asc'
    };

    if (genderSelect && categorySelect) {
        genderSelect.addEventListener('change', updateTable);
        categorySelect.addEventListener('change', updateTable);

        sortableHeaders.forEach(header => {
          header.addEventListener('click', () => {
            const key = header.dataset.sort;
            if (!key) return;

            if (currentSort.key === key) {
              currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
            } else {
              currentSort.key = key;
              currentSort.direction = 'asc';
            }

            updateSortIndicators();
            updateTable();
          });
        });

        function updateTable() {
            const gender = genderSelect.value;
            const category = categorySelect.value;
            const sortValue = `${currentSort.key}-${currentSort.direction}`;
            renderRankingTable(gender, category, sortValue);
        }

        function updateSortIndicators() {
          sortableHeaders.forEach(header => {
            const key = header.dataset.sort;
            if (key === currentSort.key) {
              header.setAttribute('aria-sort', currentSort.direction === 'asc' ? 'ascending' : 'descending');
            } else {
              header.setAttribute('aria-sort', 'none');
            }
          });
        }

        // Inicializar tabla
        updateSortIndicators();
        updateTable();
    }
});


