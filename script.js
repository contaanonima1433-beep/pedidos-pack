const cartItems = document.getElementById('cart-items');
const totalValue = document.getElementById('total');
const form = document.getElementById('checkout-form');
const formMessage = document.getElementById('form-message');

let cart = [];

function formatCurrency(value) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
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

document.querySelectorAll('.product-card button').forEach((button) => {
  button.addEventListener('click', () => {
    addToCart(button.dataset.name, Number(button.dataset.price));
    formMessage.textContent = 'Item adicionado ao carrinho!';
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const data = new FormData(form);
  const name = data.get('name');
  const contact = data.get('contact');

  if (cart.length === 0) {
    formMessage.textContent = 'Adicione pelo menos um item antes de confirmar.';
    return;
  }

  formMessage.textContent = `Pedido enviado para ${name || 'o cliente'} via ${contact}. Aguarde o contato para finalizar a compra.`;
  form.reset();
  cart = [];
  renderCart();
});

renderCart();
