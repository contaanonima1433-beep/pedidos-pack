const cartItems = document.getElementById('cart-items');
const totalValue = document.getElementById('total');
const form = document.getElementById('checkout-form');
const formMessage = document.getElementById('form-message');
const adminForm = document.getElementById('admin-form');
const adminMessage = document.getElementById('admin-message');
const whatsappInput = document.getElementById('whatsapp-target');
const saveWhatsapp = document.getElementById('save-whatsapp');
const whatsappMessage = document.getElementById('whatsapp-message');

let cart = [];
let products = [
  { name: 'Pacote de Moedas', description: 'Ideal para quem quer mais recursos no RP.', price: 29.9 },
  { name: 'VIP Mensal', description: 'Benefícios especiais, prioridade e vantagens exclusivas.', price: 79.9 },
  { name: 'Skin Épica', description: 'Transforme o visual do seu personagem com estilo.', price: 59.9 },
  { name: 'Pacote de Recursos', description: 'Itens de sobrevivência e utilidades para o seu dia a dia no RP.', price: 39.9 }
];
let whatsappTarget = '';

function formatCurrency(value) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function renderProducts() {
  const productsGrid = document.querySelector('.products-grid');
  productsGrid.innerHTML = '';

  products.forEach((product) => {
    const article = document.createElement('article');
    article.className = 'product-card';
    article.innerHTML = `
      <h3>${product.name}</h3>
      <p>${product.description}</p>
      <div class="price">R$ ${product.price.toFixed(2).replace('.', ',')}</div>
      <button class="btn small" data-name="${product.name}" data-price="${product.price}">Adicionar</button>
    `;
    productsGrid.appendChild(article);
  });

  document.querySelectorAll('.product-card button').forEach((button) => {
    button.addEventListener('click', () => {
      addToCart(button.dataset.name, Number(button.dataset.price));
      formMessage.textContent = 'Item adicionado ao carrinho!';
    });
  });
}

function renderCart() {
  cartItems.innerHTML = '';

  if (cart.length === 0) {
    cartItems.innerHTML = '<li>Nenhum item no carrinho.</li>';
    totalValue.textContent = '0,00';
    return;
  }

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  cart.forEach((item) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${item.name}</span><strong>${formatCurrency(item.price)}</strong>`;
    cartItems.appendChild(li);
  });

  totalValue.textContent = formatCurrency(total).replace('R$', '').trim();
}

function addToCart(name, price) {
  cart.push({ name, price });
  renderCart();
}

function saveWhatsappTarget() {
  const value = whatsappInput.value.trim();
  if (!value) {
    whatsappMessage.textContent = 'Informe o número ou link do WhatsApp.';
    return;
  }
  whatsappTarget = value;
  whatsappMessage.textContent = 'Link de WhatsApp salvo com sucesso!';
}

function getWhatsappUrl() {
  if (!whatsappTarget) return '';
  if (whatsappTarget.startsWith('http')) {
    return whatsappTarget;
  }
  const cleaned = whatsappTarget.replace(/\D/g, '');
  return `https://wa.me/${cleaned}?text=`;
}

document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderCart();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const name = data.get('name');
  const contact = data.get('contact');
  const notes = data.get('notes');

  if (cart.length === 0) {
    formMessage.textContent = 'Adicione pelo menos um item antes de confirmar.';
    return;
  }

  const orderText = [`Pedido RP`, `Nome: ${name}`, `Contato: ${contact}`, `Observações: ${notes || 'Nenhuma'}`, `Itens:`].concat(
    cart.map((item) => `- ${item.name} | ${formatCurrency(item.price)}`)
  ).join('%0A');

  const whatsappUrl = getWhatsappUrl();

  if (!whatsappUrl) {
    formMessage.textContent = 'O sistema de pedidos ainda não foi configurado. Tente novamente mais tarde.';
    return;
  }

  const fullUrl = whatsappUrl + orderText;
  window.location.href = fullUrl;
  form.reset();
  cart = [];
  renderCart();
});

adminForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(adminForm);
  const name = data.get('adminName');
  const description = data.get('adminDescription');
  const price = parseFloat(data.get('adminPrice'));

  if (!name || isNaN(price)) {
    adminMessage.textContent = 'Preencha nome e preço corretamente.';
    return;
  }

  products.push({ name, description: description || 'Sem descrição', price });
  renderProducts();
  adminMessage.textContent = 'Produto adicionado ao catálogo!';
  adminForm.reset();
});

saveWhatsapp.addEventListener('click', saveWhatsappTarget);

renderCart();
