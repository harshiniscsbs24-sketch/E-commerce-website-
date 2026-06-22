// --- Mock Backend Data (Simulating MongoDB/APIs) ---
const mockProducts = [
    { id: '101', name: 'Wireless Noise-Cancelling Headphones', price: 299.99, img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=500&q=80' },
    { id: '102', name: 'Minimalist Smartwatch', price: 199.50, img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80' },
    { id: '103', name: 'Professional DSLR Camera', price: 899.00, img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=500&q=80' },
    { id: '104', name: 'Ergonomic Office Chair', price: 249.00, img: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=500&q=80' }
];

// --- Application State ---
let cart = [];
let currentUserRole = localStorage.getItem('shopstore_role') || 'guest'; // guest, user, admin

// --- DOM Elements ---
const productGrid = document.getElementById('product-grid');
const cartBtn = document.getElementById('cart-btn');
const closeCartBtn = document.getElementById('close-cart');
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotalPrice = document.getElementById('cart-total-price');
const checkoutBtn = document.getElementById('checkout-btn');

const loginBtn = document.getElementById('login-btn');
const roleBadge = document.getElementById('user-role-badge');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    if (currentUserRole !== 'guest') {
        loginBtn.innerText = 'Logout';
        if (currentUserRole === 'admin') {
            roleBadge.classList.remove('hidden');
        }
    }
    
    renderProducts();
    updateCartUI();
});

// --- Product Management (API Simulation) ---
function renderProducts() {
    productGrid.innerHTML = '';
    mockProducts.forEach(product => {
        const div = document.createElement('div');
        div.className = 'product-card';
        
        // Simulating role-based visibility
        let adminControls = '';
        if (currentUserRole === 'admin') {
            adminControls = `
                <div class="admin-controls">
                    <button onclick="alert('API Call: Edit product ${product.id} in MongoDB')">Edit</button>
                    <button onclick="alert('API Call: Delete product ${product.id} from MongoDB')">Delete</button>
                </div>
            `;
        }

        div.innerHTML = `
            <img src="${product.img}" alt="${product.name}" class="product-img">
            <div class="product-info">
                <div class="product-title">${product.name}</div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="btn-primary w-100" onclick="addToCart('${product.id}')">Add to Cart</button>
                ${adminControls}
            </div>
        `;
        productGrid.appendChild(div);
    });
}

// --- Cart Functionality ---
window.addToCart = (productId) => {
    const product = mockProducts.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    updateCartUI();
    
    // Auto-open sidebar
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
};

window.updateQty = (productId, change) => {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.qty += change;
        if (item.qty <= 0) {
            cart = cart.filter(i => i.id !== productId);
        }
        updateCartUI();
    }
}

function updateCartUI() {
    cartCount.innerText = cart.reduce((sum, item) => sum + item.qty, 0);
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        cartTotalPrice.innerText = '$0.00';
        return;
    }

    cartItemsContainer.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        total += item.price * item.qty;
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>$${item.price.toFixed(2)}</p>
            </div>
            <div class="cart-item-actions">
                <button class="qty-btn" onclick="updateQty('${item.id}', -1)">-</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="updateQty('${item.id}', 1)">+</button>
            </div>
        `;
        cartItemsContainer.appendChild(div);
    });

    cartTotalPrice.innerText = '$' + total.toFixed(2);
}

// Checkout (API Order Management Simulation)
checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return alert('Cart is empty!');
    
    // Simulate auth check
    if (currentUserRole === 'guest') {
        alert('Please login to place an order.');
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        window.location.href = 'login.html';
        return;
    }
    
    // Mock Order API
    checkoutBtn.innerText = 'Processing Order...';
    setTimeout(() => {
        alert('Order placed successfully via Backend APIs! Order ID: ' + Math.floor(Math.random() * 100000) + '\nSaved to MongoDB.');
        cart = [];
        updateCartUI();
        checkoutBtn.innerText = 'Checkout';
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
    }, 1500);
});

// --- UI Toggles ---
cartBtn.addEventListener('click', () => {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
});

closeCartBtn.addEventListener('click', () => {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
});

cartOverlay.addEventListener('click', () => {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
});

// --- User Authentication (Role Management) ---
loginBtn.addEventListener('click', (e) => {
    if (currentUserRole !== 'guest') {
        // Logout
        e.preventDefault();
        localStorage.removeItem('shopstore_role');
        currentUserRole = 'guest';
        loginBtn.innerText = 'Login';
        roleBadge.classList.add('hidden');
        renderProducts(); // Re-render to hide admin controls
    }
});
