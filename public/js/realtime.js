const socket = io();

function renderProducts(products) {
  const ul = document.getElementById('productsList');
  ul.innerHTML = '';
  products.forEach(p => {
    const li = document.createElement('li');
    li.dataset.id = p.id;
    li.innerHTML = `<strong>${p.title}</strong> - $${p.price} (stock: ${p.stock}) <button class="deleteBtn" data-id="${p.id}">Eliminar</button>`;
    ul.appendChild(li);
  });
}

socket.on('productsUpdated', async (payload) => {
  const products = Array.isArray(payload) ? payload : await payload;
  renderProducts(products);
});

document.getElementById('productForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  const data = Object.fromEntries(new FormData(form).entries());
  socket.emit('createProduct', data);
  form.reset();
});

document.getElementById('productsList').addEventListener('click', (e) => {
  if (e.target.matches('.deleteBtn')) {
    const id = e.target.dataset.id;
    socket.emit('deleteProduct', id);
  }
});