const API_BASE = 'http://localhost/TestOrderApi/api';

async function fetchWithAuth(url, options = {}) {
  const token = localStorage.getItem('token');

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }

  const response = await fetch(url, { ...options, headers });

  if (response.status === 401) {
    localStorage.clear();
    window.location.href = 'index.html';
    return response;
  }

  return response;
}

function showMessage(elementId, text) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
}

function hideMessage(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = '';
  el.classList.remove('show');
}

function clearAuthMessages() {
  hideMessage('auth-error');
  hideMessage('auth-success');
}

function clearOrderMessages() {
  hideMessage('order-error');
  hideMessage('order-success');
}

function clearProductMessages() {
  hideMessage('product-error');
  hideMessage('product-success');
}

function clearCartMessages() {
  hideMessage('cart-error');
  hideMessage('cart-success');
}

function showLogin() {
  document.getElementById('login-form').classList.remove('hidden');
  document.getElementById('register-form').classList.add('hidden');
  clearAuthMessages();
}

function showRegister() {
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('register-form').classList.remove('hidden');
  clearAuthMessages();
}

async function register(e) {
  e.preventDefault();
  clearAuthMessages();

  const fullName = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;

  if (!fullName || !email || !password) {
    showMessage('auth-error', 'Please fill in all fields.');
    return;
  }

  const btn = document.getElementById('register-btn');
  btn.disabled = true;
  btn.textContent = 'Registering...';

  try {
    const res = await fetch(API_BASE + '/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password }),
    });

    if (res.ok) {
      document.getElementById('register-form').reset();
      showLogin();
      showMessage('auth-success', 'Registration successful! Please login.');
    } else {
      const data = await res.json().catch(() => null);
      const msg = (data && (data.message || data.title)) || 'Registration failed. Please try again.';
      showMessage('auth-error', msg);
    }
  } catch (err) {
    showMessage('auth-error', 'Network error. Please check your connection.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Register';
  }
}

async function login(e) {
  e.preventDefault();
  clearAuthMessages();

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  if (!email || !password) {
    showMessage('auth-error', 'Please fill in all fields.');
    return;
  }

  const btn = document.getElementById('login-btn');
  btn.disabled = true;
  btn.textContent = 'Logging in...';

  try {
    const res = await fetch(API_BASE + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json().catch(() => null);

    if (res.ok && data) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('fullName', data.fullName || data.name || email);
	  localStorage.setItem('customer-id', data.customerId);
      window.location.href = 'products.html';
    } else {
      const msg = (data && (data.message || data.title)) || 'Invalid email or password.';
      showMessage('auth-error', msg);
    }
  } catch (err) {
    showMessage('auth-error', 'Network error. Please check your connection.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Login';
  }
}

function setActiveNav() {
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  var navLinks = document.querySelectorAll('.nav-links .nav-link');
  navLinks.forEach(function (link) {
    var href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

async function loadProducts() {
  var gridEl = document.getElementById('products-grid');
  var loadingEl = document.getElementById('products-loading');
  var noProductsEl = document.getElementById('no-products');

  gridEl.innerHTML = '';
  loadingEl.classList.remove('hidden');
  noProductsEl.classList.add('hidden');

  try {
    var res = await fetch(API_BASE + '/products', {
      headers: { 'Content-Type': 'application/json' },
    });

    if (!res.ok) {
      loadingEl.textContent = 'Failed to load products.';
      return;
    }

    var products = await res.json();
    loadingEl.classList.add('hidden');

    if (!products || products.length === 0) {
      noProductsEl.classList.remove('hidden');
      return;
    }

    products.forEach(function (product) {
      var col = document.createElement('div');
      col.className = 'col';

      var stockNum = product.stock != null ? product.stock : (product.stockQuantity != null ? product.stockQuantity : 0);
      var inStock = stockNum > 0;
      var stockBadge = inStock
        ? '<span class="badge bg-success">In Stock: ' + stockNum + '</span>'
        : '<span class="badge bg-danger">Out of Stock</span>';
      var price = product.price != null ? product.price : 0;

      col.innerHTML =
        '<div class="card h-100 shadow-sm product-card">' +
          '<div class="card-body d-flex flex-column">' +
            '<h5 class="card-title">' + escapeHtml(product.name || product.productName || '') + '</h5>' +
            '<p class="card-text text-muted small">' + escapeHtml(product.description || '') + '</p>' +
            '<div class="mb-2">' +
              '<span class="fs-5 fw-bold text-primary">$' + price.toFixed(2) + '</span>' +
            '</div>' +
            '<div class="mb-3">' + stockBadge + '</div>' +
            '<div class="mt-auto">' +
              '<div class="input-group">' +
                '<input type="number" class="form-control" min="1" max="' + stockNum + '" value="1" id="qty-' + product.id + '" ' + (inStock ? '' : 'disabled') + ' />' +
                '<button class="btn btn-primary" data-product-id="' + product.id + '" ' + (inStock ? '' : 'disabled') + '>' +
                  (inStock ? '<i class="bi bi-cart-plus"></i> Add' : 'Unavailable') +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      gridEl.appendChild(col);
    });

  } catch (err) {
    loadingEl.textContent = 'Network error. Could not load products.';
  }
}

async function addToCart(productId) {
  clearProductMessages();

  var qtyInput = document.getElementById('qty-' + productId);
  var quantity = qtyInput ? parseInt(qtyInput.value, 10) : 1;

  if (!quantity || quantity < 1) {
    showMessage('product-error', 'Please enter a valid quantity.');
    return;
  }

  try {
    var res = await fetchWithAuth(API_BASE + '/cart', {
      method: 'POST',
      body: JSON.stringify({ productId: parseInt(productId, 10), quantity: quantity }),
    });

    if (res.ok) {
      showMessage('product-success', 'Item added to cart!');
      // Auto-hide success message after 3 seconds
      setTimeout(function () { hideMessage('product-success'); }, 3000);
    } else {
      var data = await res.json().catch(function () { return null; });
      var msg = (data && (data.message || data.title)) || 'Failed to add item to cart.';
      showMessage('product-error', msg);
    }
  } catch (err) {
    showMessage('product-error', 'Network error. Please try again.');
  }
}

async function loadCart() {
  var tableEl = document.getElementById('cart-table');
  var bodyEl = document.getElementById('cart-body');
  var emptyEl = document.getElementById('cart-empty');
  var loadingEl = document.getElementById('cart-loading');
  var summaryEl = document.getElementById('cart-summary');

  tableEl.classList.add('hidden');
  emptyEl.classList.add('hidden');
  summaryEl.classList.add('hidden');
  loadingEl.classList.remove('hidden');

  try {
    var res = await fetchWithAuth(API_BASE + '/cart');

    if (!res.ok) {
      loadingEl.textContent = 'Failed to load cart.';
      return;
    }

    var cartItems = await res.json();
    loadingEl.classList.add('hidden');

    if (!cartItems || cartItems.length === 0) {
      emptyEl.classList.remove('hidden');
      return;
    }

    bodyEl.innerHTML = '';
    var total = 0;

    cartItems.forEach(function (item) {
      var tr = document.createElement('tr');

      var unitPrice = item.unitPrice != null ? item.unitPrice : (item.price != null ? item.price : 0);
      var qty = item.quantity || 0;
      var subtotal = unitPrice * qty;
      total += subtotal;
      var productName = item.productName || item.product?.name || '';

      tr.innerHTML =
        '<td>' + escapeHtml(productName) + '</td>' +
        '<td>$' + unitPrice.toFixed(2) + '</td>' +
        '<td><input type="number" class="form-control cart-qty-input" min="1" value="' + qty + '" data-cart-item-id="' + item.id + '" /></td>' +
        '<td>$' + subtotal.toFixed(2) + '</td>' +
        '<td><button class="btn btn-outline-danger btn-sm" data-remove-id="' + item.id + '">Remove</button></td>';

      bodyEl.appendChild(tr);
    });

    document.getElementById('cart-total-amount').textContent = total.toFixed(2);
    tableEl.classList.remove('hidden');
    summaryEl.classList.remove('hidden');

  } catch (err) {
    loadingEl.textContent = 'Network error. Could not load cart.';
  }
}

async function updateCartItem(cartItemId, quantity) {
  clearCartMessages();

  if (!quantity || quantity < 1) {
    showMessage('cart-error', 'Quantity must be at least 1.');
    return;
  }

  try {
    var res = await fetchWithAuth(API_BASE + '/cart/' + cartItemId, {
      method: 'PUT',
      body: JSON.stringify({ quantity: quantity }),
    });

    if (res.ok) {
      await loadCart();
    } else {
      var data = await res.json().catch(function () { return null; });
      var msg = (data && (data.message || data.title)) || 'Failed to update quantity.';
      showMessage('cart-error', msg);
      await loadCart();
    }
  } catch (err) {
    showMessage('cart-error', 'Network error. Please try again.');
  }
}

async function removeCartItem(cartItemId) {
  clearCartMessages();

  try {
    var res = await fetchWithAuth(API_BASE + '/cart/' + cartItemId, {
      method: 'DELETE',
    });

    if (res.ok) {
      await loadCart();
    } else {
      var data = await res.json().catch(function () { return null; });
      var msg = (data && (data.message || data.title)) || 'Failed to remove item.';
      showMessage('cart-error', msg);
    }
  } catch (err) {
    showMessage('cart-error', 'Network error. Please try again.');
  }
}

async function clearCart() {
  clearCartMessages();

  if (!confirm('Are you sure you want to clear your entire cart?')) {
    return;
  }

  try {
    var res = await fetchWithAuth(API_BASE + '/cart', {
      method: 'DELETE',
    });

    if (res.ok) {
      await loadCart();
    } else {
      var data = await res.json().catch(function () { return null; });
      var msg = (data && (data.message || data.title)) || 'Failed to clear cart.';
      showMessage('cart-error', msg);
    }
  } catch (err) {
    showMessage('cart-error', 'Network error. Please try again.');
  }
}

async function checkout() {
  clearCartMessages();

  var btn = document.getElementById('checkout-btn');
  btn.disabled = true;
  btn.textContent = 'Processing...';

  try {
    var res = await fetchWithAuth(API_BASE + '/orders/checkout', {
      method: 'POST',
    });

    if (res.ok) {
      showMessage('cart-success', 'Order placed successfully! Redirecting to your orders...');
      setTimeout(function () {
        window.location.href = 'orders.html';
      }, 2000);
    } else if (res.status === 403) {
      var data = await res.json().catch(function () { return null; });
      showBanNotice(data);
      showMessage('cart-error', 'You are banned from creating orders.');
    } else {
      var data = await res.json().catch(function () { return null; });
      var msg = (data && (data.message || data.title)) || 'Checkout failed. Please try again.';
      showMessage('cart-error', msg);
    }
  } catch (err) {
    showMessage('cart-error', 'Network error. Please try again.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Checkout';
  }
}

async function loadOrders() {
  const tableEl = document.getElementById('orders-table');
  const bodyEl = document.getElementById('orders-body');
  const noOrdersEl = document.getElementById('no-orders');
  const loadingEl = document.getElementById('orders-loading');

  tableEl.classList.add('hidden');
  noOrdersEl.classList.add('hidden');
  loadingEl.classList.remove('hidden');

  try {
	const customerId = localStorage.getItem('customer-id');
    const res = await fetchWithAuth(API_BASE + '/orders/customer/' + customerId);

    if (!res.ok) {
      loadingEl.textContent = 'Failed to load orders.';
      return;
    }

    const orders = await res.json();
    loadingEl.classList.add('hidden');

    if (!orders || orders.length === 0) {
      noOrdersEl.classList.remove('hidden');
      return;
    }

    bodyEl.innerHTML = '';

    orders.forEach(function (order) {
      const tr = document.createElement('tr');

      const createdDate = order.createdAt || order.createdDate || order.orderDate;
      const formattedDate = createdDate
        ? new Date(createdDate).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '-';

      var itemsHtml = '';
      var items = order.items || order.orderItems || [];
      if (items.length > 0) {
        itemsHtml = '<ul class="order-items-list">';
        items.forEach(function (item) {
          var name = item.productName || item.product?.name || 'Item';
          var qty = item.quantity || 0;
          var price = item.unitPrice != null ? item.unitPrice : (item.price != null ? item.price : 0);
          itemsHtml += '<li>' + escapeHtml(name) + ' x ' + qty + ' @ $' + price.toFixed(2) + '</li>';
        });
        itemsHtml += '</ul>';
      } else {
        var productName = order.productName || '';
        var quantity = order.quantity || 0;
        if (productName) {
          itemsHtml = escapeHtml(productName) + ' x ' + quantity;
        } else {
          itemsHtml = '-';
        }
      }

      var totalAmount = order.totalAmount != null ? order.totalAmount : (order.total != null ? order.total : 0);
      var totalFormatted = '$' + totalAmount.toFixed(2);

      tr.innerHTML =
        '<td>' + escapeHtml(String(order.id)) + '</td>' +
        '<td>' + itemsHtml + '</td>' +
        '<td>' + totalFormatted + '</td>' +
        '<td>' + formattedDate + '</td>' +
        '<td><button class="btn btn-outline-danger btn-sm" data-order-id="' + order.id + '">Delete</button></td>';

      bodyEl.appendChild(tr);
    });

    tableEl.classList.remove('hidden');
  } catch (err) {
    loadingEl.textContent = 'Network error. Could not load orders.';
  }
}

async function deleteOrder(id) {
  clearOrderMessages();

  if (!confirm('Are you sure you want to delete order #' + id + '?')) {
    return;
  }

  try {
    const res = await fetchWithAuth(API_BASE + '/orders/' + id, {
      method: 'DELETE',
    });

    if (res.ok) {
      const data = await res.json().catch(() => null);
      if (data && (data.bannedUntil || data.banEnd || data.isBanned)) {
        showBanNotice(data);
      }
      showMessage('order-success', 'Order deleted successfully.');
      await loadOrders();
    } else if (res.status === 403) {
      const data = await res.json().catch(() => null);
      showBanNotice(data);
      showMessage('order-error', 'You are banned from this action.');
    } else {
      const data = await res.json().catch(() => null);
      const msg = (data && (data.message || data.title)) || 'Failed to delete order.';
      showMessage('order-error', msg);
    }
  } catch (err) {
    showMessage('order-error', 'Network error. Please try again.');
  }
}

function showBanNotice(data) {
  const noticeEl = document.getElementById('ban-notice');
  const banUntilEl = document.getElementById('ban-until');
  if (!noticeEl) return;

  const banEnd = data && (data.bannedUntil || data.banEnd || data.banExpiry);
  if (banEnd) {
    banUntilEl.textContent = new Date(banEnd).toLocaleString();
  } else {
    banUntilEl.textContent = 'further notice';
  }

  noticeEl.classList.add('show');
}

function hideBanNotice() {
  const el = document.getElementById('ban-notice');
  if (el) el.classList.remove('show');
}

function logout() {
  localStorage.clear();
  window.location.href = 'index.html';
}

function escapeHtml(text) {
  var div = document.createElement('div');
  div.appendChild(document.createTextNode(text));
  return div.innerHTML;
}

(function init() {
  var token = localStorage.getItem('token');

  // --- Auth page (index.html) ---
  var loginForm = document.getElementById('login-form');
  var registerForm = document.getElementById('register-form');

  if (loginForm && registerForm) {
    // Already logged in, go to products
    if (token) {
      window.location.href = 'products.html';
      return;
    }

    document.getElementById('show-register-link').addEventListener('click', function (e) {
      e.preventDefault();
      showRegister();
    });

    document.getElementById('show-login-link').addEventListener('click', function (e) {
      e.preventDefault();
      showLogin();
    });

    loginForm.addEventListener('submit', login);
    registerForm.addEventListener('submit', register);

    return;
  }

  var logoutBtn = document.getElementById('logout-btn');

  if (logoutBtn) {
    if (!token) {
      window.location.href = 'index.html';
      return;
    }

    var nameEl = document.getElementById('customer-name');
    if (nameEl) {
      nameEl.textContent = localStorage.getItem('fullName') || 'User';
    }

    logoutBtn.addEventListener('click', logout);

    setActiveNav();
  }

  var productsGrid = document.getElementById('products-grid');

  if (productsGrid) {
    loadProducts();

    productsGrid.addEventListener('click', function (e) {
      var btn = e.target.closest('.btn-primary[data-product-id]');
      if (btn) {
        var productId = btn.getAttribute('data-product-id');
        addToCart(productId);
      }
    });

    return;
  }

  var cartTable = document.getElementById('cart-table');

  if (cartTable) {
    loadCart();

    var cartBody = document.getElementById('cart-body');
    cartBody.addEventListener('click', function (e) {
      var btn = e.target.closest('.btn-outline-danger[data-remove-id]');
      if (btn) {
        var cartItemId = btn.getAttribute('data-remove-id');
        removeCartItem(cartItemId);
      }
    });

    cartBody.addEventListener('change', function (e) {
      if (e.target && e.target.matches('.cart-qty-input[data-cart-item-id]')) {
        var cartItemId = e.target.getAttribute('data-cart-item-id');
        var newQty = parseInt(e.target.value, 10);
        updateCartItem(cartItemId, newQty);
      }
    });

    var clearCartBtn = document.getElementById('clear-cart-btn');
    if (clearCartBtn) {
      clearCartBtn.addEventListener('click', clearCart);
    }

    var checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', checkout);
    }

    return;
  }

  var ordersBody = document.getElementById('orders-body');

  if (ordersBody) {
    ordersBody.addEventListener('click', function (e) {
      var btn = e.target.closest('.btn-outline-danger[data-order-id]');
      if (btn) {
        var orderId = btn.getAttribute('data-order-id');
        deleteOrder(orderId);
      }
    });

    loadOrders();
  }
})();
