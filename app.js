const limit = 10;
let skip = 0;
let total = 0;
let currentSearch = "";
let currentCategory = "";
let currentSort = null;

const table = document.getElementById("productsTable");
const pageInfo = document.getElementById("pageInfo");
const searchInput = document.getElementById("searchInput");

const categorySelect = document.getElementById("categorySelect");
const addCategorySelect = document.getElementById("addCategorySelect");

fetch("https://dummyjson.com/products/category-list")
  .then(res => res.json())
  .then(categories => {
    if (categorySelect) {
      categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        categorySelect.appendChild(option);
      });
    }

    if (addCategorySelect) {
      categories.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        addCategorySelect.appendChild(option);
      });
    }
  });

function cargarProductos() {
  let url = `https://dummyjson.com/products?limit=${limit}&skip=${skip}`;

  if (currentSearch) {
    url = `https://dummyjson.com/products/search?q=${currentSearch}&limit=${limit}&skip=${skip}`;
  }

  if (currentCategory) {
    url = `https://dummyjson.com/products/category/${currentCategory}?limit=${limit}&skip=${skip}`;
  }

  if (currentSort) {
    url += `&sortBy=${currentSort.field}&order=${currentSort.order}`;
  }

  fetch(url)
    .then(res => res.json())
    .then(data => {
      total = data.total;
      renderTabla(data.products);
      actualizarPaginacion();
    });
}

function renderTabla(products) {
  if (!table) return;

  table.innerHTML = "";
  products.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.id}</td>
      <td><img src="${p.thumbnail}"></td>
      <td>${p.title}</td>
      <td>$${p.price}</td>
      <td>${p.category}</td>
      <td>
        <button onclick="editarProducto(${p.id})">Editar</button>
        <button onclick="eliminarProducto(${p.id})">Eliminar</button>
      </td>
    `;
    table.appendChild(tr);
  });
}

function actualizarPaginacion() {
  if (!pageInfo) return;
  const pagina = Math.floor(skip / limit) + 1;
  const totalPaginas = Math.ceil(total / limit);
  pageInfo.textContent = `Página ${pagina} de ${totalPaginas}`;
}

const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");

if (nextBtn) {
  nextBtn.onclick = () => {
    if (skip + limit < total) {
      skip += limit;
      cargarProductos();
    }
  };
}

if (prevBtn) {
  prevBtn.onclick = () => {
    if (skip > 0) {
      skip -= limit;
      cargarProductos();
    }
  };
}

function buscar() {
  currentSearch = searchInput.value.trim();
  currentCategory = "";
  skip = 0;
  cargarProductos();
}

const searchBtn = document.getElementById("searchBtn");

if (searchBtn) {
  searchBtn.onclick = buscar;
}

if (searchInput) {
  searchInput.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      buscar();
    }
  });
}

if (categorySelect) {
  categorySelect.onchange = e => {
    currentCategory = e.target.value;
    currentSearch = "";
    skip = 0;
    cargarProductos();
  };
}

const sortSelect = document.getElementById("sortSelect");

if (sortSelect) {
  sortSelect.onchange = e => {
    if (!e.target.value) return;
    const [field, order] = e.target.value.split("-");
    currentSort = { field, order };
    cargarProductos();
  };
}

function eliminarProducto(id) {
  if (!confirm("¿Eliminar producto?")) return;
  fetch(`https://dummyjson.com/products/${id}`, { method: "DELETE" })
    .then(() => {
      alert("Producto eliminado");
      cargarProductos();
    });
}

function editarProducto(id) {
  const title = prompt("Nuevo título");
  const price = prompt("Nuevo precio");
  fetch(`https://dummyjson.com/products/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, price })
  })
  .then(() => {
    alert("Producto actualizado");
    cargarProductos();
  });
}

function crearProducto() {
  const titleInput = document.getElementById("title");
  const priceInput = document.getElementById("price");

  if (!titleInput || !priceInput || !addCategorySelect) return;

  const title = titleInput.value.trim();
  const price = priceInput.value;
  const category = addCategorySelect.value;

  if (!title || !price || !category) {
    alert("Completa todos los campos");
    return;
  }

  fetch("https://dummyjson.com/products/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, price, category })
  })
  .then(res => res.json())
  .then(() => {
    alert("Producto creado correctamente");
    location.href = "index.html";
  });
}

if (table) {
  cargarProductos();
}