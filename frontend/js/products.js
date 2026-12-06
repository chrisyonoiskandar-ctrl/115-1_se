let draftItems = [];

async function loadProducts() {
  const category = document.getElementById("category-select").value;
  const keyword = document.getElementById("keyword-input").value.trim();

  const params = new URLSearchParams();
  params.set("active_only", "true");
  if (category && category !== "全部") {
    params.set("category", category);
  }
  if (keyword) {
    params.set("keyword", keyword);
  }

  const grid = document.getElementById("product-grid");
  grid.innerHTML = '<p class="grid-status">載入中...</p>';

  try {
    const res = await fetch(`${API_BASE}/api/products?${params.toString()}`);
    const products = await res.json();

    if (!products.length) {
      grid.innerHTML = '<p class="grid-status">找不到符合條件的產品。</p>';
      return;
    }

    grid.innerHTML = products
      .map(
        (p) => `
        <article class="product-card">
          <figure class="product-media">
            <img src="${p.image_url}" alt="${p.name}" loading="lazy" />
          </figure>
          <div class="product-body">
            <div class="product-meta">
              <span class="code">${p.id}</span>
              <span class="product-cat">${p.category}</span>
            </div>
            <h3>${p.name}</h3>
            <p class="product-specs">${p.specs}</p>
            <div class="product-foot">
              <div class="price-text num">NT$ ${p.price.toLocaleString()}</div>
              <div class="product-actions">
                <button type="button" class="btn btn--quiet btn--sm" onclick="addToDraft('${p.id}', '${p.name}', ${p.price})">加入暫存清單</button>
                <a class="btn btn--primary btn--sm" href="/inquiry.html?product=${encodeURIComponent(p.id)}">立即詢價</a>
              </div>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  } catch (err) {
    grid.innerHTML = `<p class="grid-status grid-status--error">載入產品失敗：${err.message}</p>`;
  }
}

function addToDraft(id, name, price) {
  draftItems.push({ id, name, price });
  renderDraftList();
}

function renderDraftList() {
  const ul = document.getElementById("draft-list");
  if (!draftItems.length) {
    ul.innerHTML = '<li class="muted">尚未加入任何產品</li>';
    return;
  }
  ul.innerHTML = draftItems
    .map(
      (item, idx) => `
      <li>
        <span class="code draft-item-code">#${idx + 1} ${item.id}</span>
        <span class="draft-item-name">${item.name}</span>
        <span class="num draft-item-price">NT$ ${item.price.toLocaleString()}</span>
      </li>
    `
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  renderUserPanel();
  loadProducts();

  document.getElementById("btn-search").addEventListener("click", loadProducts);
  document.getElementById("category-select").addEventListener("change", loadProducts);
  document.getElementById("keyword-input").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      loadProducts();
    }
  });
});
