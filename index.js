/* ==========================================================================
   1. CINEMATIC PRELOADER ENGINE
   ========================================================================== */
window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    setTimeout(() => {
        if (preloader) {
            preloader.classList.add('preload-finish');
        }
    }, 2400);
});

/* ==========================================================================
   2. HORIZONTAL CAROUSEL NAVIGATION ENGINE
   ========================================================================== */
const carousel = document.querySelector('.carousel-container');
const navTriggers = document.querySelectorAll('[data-section]');
const headerNavButtons = document.querySelectorAll('.nav-links .nav-btn');

const sectionMap = {
    'home': 0,
    'shopping': 1,
    'testimonials': 2,
    'about': 3
};

function navigateToSection(sectionName) {
    const sectionIndex = sectionName in sectionMap ? sectionMap[sectionName] : 0;
    const translateValue = -sectionIndex * 100;

    if (carousel) {
        carousel.style.transform = `translateX(${translateValue}%)`;
    }

    headerNavButtons.forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-section') === sectionName);
    });
}

navTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const targetSection = trigger.getAttribute('data-section');
        navigateToSection(targetSection);
    });
});

/* ==========================================================================
   3. CINEMATIC BACKGROUND VIDEO TRIMMING ENGINE
   ========================================================================== */
const video = document.getElementById('carVideo');

if (video) {
    video.addEventListener('loadedmetadata', () => {
        if (video.currentTime < 5.0) {
            video.currentTime = 5.0;
        }
    });

    video.addEventListener('timeupdate', () => {
        const endTimeCutoff = video.duration - 2.0;
        if (video.currentTime >= endTimeCutoff) {
            video.currentTime = 5.0;
            video.play().catch(err => console.log("Video loop handled:", err));
        }
    });
}

/* ==========================================================================
   4. SHOWROOM BRAND FILTER & LIVE SEARCH CONTROLLER
   ========================================================================== */
const carCards = document.querySelectorAll('.car-item');
const filterPills = document.querySelectorAll('.pill');
const dropdownBrandLinks = document.querySelectorAll('.car-hv');
const searchInput = document.getElementById('carSearchInput');

function filterShowroom(brand = 'all', searchTerm = '') {
    const query = searchTerm.toLowerCase().trim();

    carCards.forEach(card => {
        const cardBrand = card.getAttribute('data-brand').toLowerCase();
        const cardName = card.getAttribute('data-name').toLowerCase();

        const matchesBrand = (brand.toLowerCase() === 'all') || (cardBrand === brand.toLowerCase());
        const matchesSearch = cardName.includes(query) || cardBrand.includes(query);

        card.style.display = (matchesBrand && matchesSearch) ? 'flex' : 'none';
    });

    filterPills.forEach(pill => {
        pill.classList.toggle('active', pill.getAttribute('data-filter').toLowerCase() === brand.toLowerCase());
    });
}

filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
        const selectedBrand = pill.getAttribute('data-filter');
        if (searchInput) searchInput.value = '';
        filterShowroom(selectedBrand, '');
    });
});

dropdownBrandLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const selectedBrand = link.getAttribute('data-brand');
        navigateToSection('shopping');
        if (searchInput) searchInput.value = '';
        filterShowroom(selectedBrand, '');
        showToast(`Filtered showroom by: ${selectedBrand === 'all' ? 'All Brands' : selectedBrand}`);
    });
});

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        filterShowroom('all', e.target.value);
    });
}

/* ==========================================================================
   5. INTERACTIVE SHOPPING CART ("PRIVATE GARAGE") SYSTEM
   ========================================================================== */
let cart = [];

const cartDrawer = document.getElementById('cartDrawer');
const cartBackdrop = document.getElementById('cartBackdrop');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartCountEl = document.getElementById('cartCount');
const summaryQtyEl = document.getElementById('summaryQty');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const clearCartBtn = document.getElementById('clearCartBtn');

function formatCurrency(amount) {
    return '$' + amount.toLocaleString('en-US');
}

function openCart() {
    cartDrawer.classList.add('open');
    cartBackdrop.classList.add('active');
}

function closeCart() {
    cartDrawer.classList.remove('open');
    cartBackdrop.classList.remove('active');
}

openCartBtn.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);

function addToCart(name, price, img) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ name, price, img, qty: 1 });
    }
    updateCartUI();
    showToast(`${name} reserved in your Private Garage.`);
}

function changeQuantity(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    updateCartUI();
}

function removeFromCart(index) {
    const removedName = cart[index].name;
    cart.splice(index, 1);
    updateCartUI();
    showToast(`${removedName} removed from garage.`);
}

clearCartBtn.addEventListener('click', () => {
    if (cart.length === 0) return;
    cart = [];
    updateCartUI();
    showToast('Private Garage cleared.');
});

function updateCartUI() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    cartCountEl.textContent = totalQty;
    summaryQtyEl.textContent = totalQty;
    cartTotalEl.textContent = formatCurrency(totalAmount);
    checkoutBtn.disabled = cart.length === 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div class="empty-cart-msg">
                <i class="fas fa-car-side"></i>
                <p>Your private garage is currently empty.</p>
                <span>Explore our showroom to reserve your next vehicle.</span>
            </div>
        `;
        return;
    }

    cartItemsContainer.innerHTML = cart.map((item, index) => `
        <div class="cart-item-card">
            <img src="${item.img}" alt="${item.name}">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <span class="item-unit-price">${formatCurrency(item.price)}</span>
                <div class="qty-controls">
                    <button class="qty-btn" onclick="changeQuantity(${index}, -1)">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn" onclick="changeQuantity(${index}, 1)">+</button>
                </div>
            </div>
            <button class="remove-item-btn" onclick="removeFromCart(${index})" title="Remove">
                <i class="fas fa-trash-alt"></i>
            </button>
        </div>
    `).join('');
}

// Attach Add-to-Cart listeners to all showroom cards
document.querySelectorAll('.add-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const card = e.target.closest('.car-item');
        const name = card.getAttribute('data-name');
        const price = Number(card.getAttribute('data-price'));
        const img = card.getAttribute('data-img');
        addToCart(name, price, img);
    });
});

/* ==========================================================================
   6. VEHICLE QUICK-VIEW SPECS & CHECKOUT MODAL
   ========================================================================== */
const modalBackdrop = document.getElementById('modalBackdrop');
const modalBody = document.getElementById('modalBody');
const modalCloseBtn = document.getElementById('modalCloseBtn');

function openModal(htmlContent) {
    modalBody.innerHTML = htmlContent;
    modalBackdrop.classList.add('active');
}

function closeModal() {
    modalBackdrop.classList.remove('active');
}

modalCloseBtn.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
});

// Quick-View Specifications Button on each car card
document.querySelectorAll('.quick-view-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const card = e.target.closest('.car-item');
        const name = card.getAttribute('data-name');
        const brand = card.getAttribute('data-brand');
        const price = Number(card.getAttribute('data-price'));
        const img = card.getAttribute('data-img');
        const hp = card.getAttribute('data-hp');
        const zero = card.getAttribute('data-zero');
        const engine = card.getAttribute('data-engine');

        openModal(`
            <img src="${img}" alt="${name}" class="modal-car-img">
            <span class="section-tag">${brand}</span>
            <h2 style="margin-bottom: 6px;">${name}</h2>
            <p style="color:#61adad; font-size:1.4rem; font-weight:700;">${formatCurrency(price)}</p>
            <div class="modal-specs-grid">
                <div class="modal-spec-item"><span>POWER OUTPUT</span><strong>${hp}</strong></div>
                <div class="modal-spec-item"><span>0 - 60 MPH</span><strong>${zero}</strong></div>
                <div class="modal-spec-item"><span>POWERTRAIN</span><strong>${engine}</strong></div>
            </div>
            <p style="color:#bbb; font-size:0.9rem; line-height:1.5; margin-bottom:20px;">
                Includes DOV 150-Point Master Technician Certification, full factory provenance dossier, and enclosed global transport.
            </p>
            <button class="checkout-btn" onclick="addToCart('${name}', ${price}, '${img}'); closeModal(); openCart();">
                <i class="fas fa-plus"></i> Reserve in Private Garage
            </button>
        `);
    });
});

// Private Acquisition Checkout Flow
checkoutBtn.addEventListener('click', () => {
    closeCart();
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

    openModal(`
        <span class="section-tag">EXECUTIVE ACQUISITION DESK</span>
        <h2>Complete Vehicle Reservation</h2>
        <p style="color:#aaa; font-size:0.9rem; margin-top:4px;">
            Total Allocation: <strong style="color:#61adad;">${formatCurrency(totalAmount)}</strong>
        </p>
        <form class="checkout-form" id="acquisitionForm">
            <input type="text" placeholder="Full Legal Name / Corporate Entity" required>
            <input type="email" placeholder="Private Email Address" required>
            <input type="tel" placeholder="Direct Phone / WhatsApp Number" required>
            <select required>
                <option value="">Select Acquisition Method</option>
                <option value="wire">International Bank Wire / Escrow</option>
                <option value="finance">DOV Bespoke Capital Financing</option>
                <option value="crypto">Institutional Digital Asset Settlement</option>
            </select>
            <button type="submit" class="checkout-btn">Confirm Acquisition Request</button>
        </form>
    `);

    document.getElementById('acquisitionForm').addEventListener('submit', (e) => {
        e.preventDefault();
        cart = [];
        updateCartUI();
        openModal(`
            <div style="text-align:center; padding: 20px 10px;">
                <i class="fas fa-check-circle" style="font-size:3.5rem; color:#61adad; margin-bottom:16px;"></i>
                <h2>Dossier Dispatched</h2>
                <p style="color:#ccc; margin:12px 0 22px; line-height:1.6;">
                    Thank you. Your senior DOV Acquisition Advisor has received your allocation request and will contact you within 2 hours with wire instructions and delivery scheduling.
                </p>
                <button class="checkout-btn" onclick="closeModal()">Return to Showroom</button>
            </div>
        `);
    });
});

/* ==========================================================================
   7. TOAST NOTIFICATION HELPER
   ========================================================================== */
function showToast(message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-check-circle" style="color:#61adad;"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}