let recipe = null;
let portionsMultiplier = 1;

async function loadRecipe() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) return;

  try {
    const res = await fetch('data/receitas.json');
    const recipes = await res.json();
    recipe = recipes.find(r => r.id === id);
    if (!recipe) return;

    document.getElementById('pageTitle').textContent = recipe.titulo + ' - Receitas da Gabi';
    document.getElementById('pageDescription').content = recipe.descricao;
    renderRecipe();
  } catch (e) {
    console.error('Erro:', e);
  }
}

function getYouTubeEmbed(url) {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

function renderRecipe() {
  const embedUrl = getYouTubeEmbed(recipe.video);
  const videoHtml = embedUrl
    ? `<div class="recipe-video"><iframe src="${embedUrl}" allowfullscreen></iframe></div>`
    : `<div class="recipe-video" style="background:var(--creme-dark);display:flex;align-items:center;justify-content:center;font-size:3rem;">🎬</div>`;

  const html = `
    <div class="recipe-hero">
      ${videoHtml}
      <div class="recipe-photo">
        <img src="${recipe.foto}" alt="${recipe.titulo}" onerror="this.style.display='none'; this.parentElement.innerHTML='🍽️'">
      </div>
    </div>

    <h1 class="recipe-title">${recipe.titulo}</h1>
    <p class="recipe-desc">${recipe.descricao}</p>

    <div class="recipe-meta">
      <div class="meta-item">
        <span class="meta-label">Tempo</span>
        <span class="meta-value">⏱️ ${recipe.tempo}</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Rendimento</span>
        <span class="meta-value">🍽️ ${Math.round(recipe.rendimento * portionsMultiplier)} porções</span>
      </div>
      <div class="meta-item">
        <span class="meta-label">Dificuldade</span>
        <span class="meta-value">📊 ${recipe.dificuldade}</span>
      </div>
    </div>

    <h2 class="section-title">🥕 Ingredientes</h2>
    <div class="portions-control">
      <span>Ajustar porções:</span>
      <button onclick="changePortions(-1)">−</button>
      <span class="portions-value">${Math.round(recipe.rendimento * portionsMultiplier)} porções</span>
      <button onclick="changePortions(1)">+</button>
    </div>
    <ul class="ingredients-list">
      ${recipe.ingredientes.map((ing, i) => `
        <li class="ingredient-item" data-index="${i}">
          <input type="checkbox" id="ing-${i}" onchange="toggleIngredient(${i})">
          <label for="ing-${i}">
            <strong>${formatQuantity(ing.quantidade * portionsMultiplier)}</strong> ${ing.unidade} de ${ing.nome}
          </label>
          <button class="add-to-list-btn" onclick="addToList(${i})" title="Adicionar à lista de compras">🛒</button>
        </li>
      `).join('')}
    </ul>

    <h2 class="section-title">👩‍🍳 Modo de Preparo</h2>
    <ol class="steps-list">
      ${recipe.passos.map(p => `<li class="step-item">${p}</li>`).join('')}
    </ol>

    ${recipe.materiais && recipe.materiais.length > 0 ? `
      <h2 class="section-title">🛍️ Materiais que usei</h2>
      <div class="materials-list">
        ${recipe.materiais.map(m => `
          <div class="material-card">
            <div>${m.nome}</div>
            <a href="${m.link}" target="_blank" rel="nofollow sponsored">Ver na loja →</a>
          </div>
        `).join('')}
      </div>
    ` : ''}

    <div class="youtube-cta">
      <h3>🎬 Quer ver essa receita em vídeo?</h3>
      <p>Assista ao passo a passo completo no meu canal do YouTube!</p>
      <a href="${recipe.video}" target="_blank">▶️ Assistir no YouTube</a>
    </div>
  `;

  document.getElementById('recipeContent').innerHTML = html;
}

function formatQuantity(q) {
  if (q === Math.floor(q)) return q;
  return q.toFixed(1).replace('.', ',');
}

function changePortions(delta) {
  const newMult = portionsMultiplier + delta * 0.5;
  if (newMult < 0.5) return;
  portionsMultiplier = newMult;
  renderRecipe();
}

function toggleIngredient(i) {
  const item = document.querySelector(`.ingredient-item[data-index="${i}"]`);
  item.classList.toggle('checked');
}

function addToList(i) {
  const ing = recipe.ingredientes[i];
  const item = {
    nome: ing.nome,
    quantidade: formatQuantity(ing.quantidade * portionsMultiplier),
    unidade: ing.unidade,
    receita: recipe.titulo
  };
  const list = JSON.parse(localStorage.getItem('shoppingList') || '[]');
  list.push(item);
  localStorage.setItem('shoppingList', JSON.stringify(list));
  alert(`✅ "${item.quantidade} ${item.unidade} de ${item.nome}" adicionado à lista!`);
}

loadRecipe();
