let allRecipes = [];
let currentFilter = 'todas';
let currentSearch = '';

async function loadRecipes() {
  try {
    const res = await fetch('data/receitas.json');
    allRecipes = await res.json();
    renderRecipes();
  } catch (e) {
    console.error('Erro ao carregar receitas:', e);
  }
}

function renderRecipes() {
  const grid = document.getElementById('recipesGrid');
  const noResults = document.getElementById('noResults');
  if (!grid) return;

  const filtered = allRecipes.filter(r => {
    const matchFilter = currentFilter === 'todas'
      || r.categoria === currentFilter
      || (r.tags && r.tags.includes(currentFilter));
    const matchSearch = currentSearch === ''
      || r.titulo.toLowerCase().includes(currentSearch)
      || r.ingredientes.some(i => i.nome.toLowerCase().includes(currentSearch));
    return matchFilter && matchSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '';
    noResults.style.display = 'block';
    return;
  }
  noResults.style.display = 'none';

  grid.innerHTML = filtered.map(r => `
    <a href="receita.html?id=${r.id}" class="recipe-card">
      <div class="recipe-card-img">
        <img src="${r.foto}" alt="${r.titulo}" onerror="this.style.display='none'; this.parentElement.innerHTML='🍽️'">
      </div>
      <div class="recipe-card-body">
        <h3 class="recipe-card-title">${r.titulo}</h3>
        <div class="recipe-card-meta">
          <span>⏱️ ${r.tempo}</span>
          <span>🍽️ ${r.rendimento} porções</span>
          <span>📊 ${r.dificuldade}</span>
        </div>
      </div>
    </a>
  `).join('');
}

// Filtros
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderRecipes();
  });
});

// Busca
const searchInput = document.getElementById('searchInput');
if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value.toLowerCase().trim();
    renderRecipes();
  });
}

loadRecipes();
