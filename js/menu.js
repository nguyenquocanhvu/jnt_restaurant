
        (function() {
            'use strict';

            // ---- DOM refs ----
            const themeToggle = document.getElementById('themeToggle');
            const cartToggle = document.getElementById('cartToggle');
            const cartOverlay = document.getElementById('cartOverlay');
            const closeCart = document.getElementById('closeCart');
            const cartList = document.getElementById('cartList');
            const cartTotal = document.getElementById('cartTotal');
            const cartBadge = document.getElementById('cartBadge');
            const checkoutBtn = document.getElementById('checkoutBtn');
            const searchInput = document.getElementById('searchInput');
            const filterTabs = document.querySelectorAll('.filter-tabs .tab');
            const backTop = document.getElementById('backTop');
            const toast = document.getElementById('toast');

            let toastTimer = null;

            // ---- Cart state ----
            let cart = JSON.parse(sessionStorage.getItem('jnt-order') || '[]');

            // ---- Helper: format VND ----
            function formatVND(n) {
                return n.toLocaleString('vi-VN') + ' ₫';
            }

            // ---- Toast ----
            function showToast(msg, emoji = '✅') {
                toast.innerHTML = `<span class="emoji">${emoji}</span> ${msg}`;
                toast.classList.add('show');
                clearTimeout(toastTimer);
                toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
            }

            // ---- Render cart ----
            function renderCart() {
 sessionStorage.setItem('jnt-order', JSON.stringify(cart));
                if (cart.length === 0) {
                    cartList.innerHTML = '<div class="cart-empty">🛒 Chưa có món nào trong giỏ.</div>';
                    cartTotal.textContent = '0 ₫';
                    cartBadge.textContent = '0';
                    cartBadge.classList.remove('pop');
                    return;
                }

                let html = '';
                let total = 0;
                cart.forEach((item, idx) => {
                    const subtotal = item.price * item.qty;
                    total += subtotal;
                    html += `
                        <div class="cart-item">
                            <img src="${item.img || 'assets/brand/logo.png'}" alt="${item.name}" loading="lazy" />
                            <div class="info">
                                <h4>${item.name}</h4>
                                <div class="qty">SL: ${item.qty} × ${formatVND(item.price)}</div>
                                <div class="price">${formatVND(subtotal)}</div>
                            </div>
                            <button class="remove-btn" data-index="${idx}" aria-label="Xóa món">✕</button>
                        </div>
                    `;
                });

                cartList.innerHTML = html;
                cartTotal.textContent = formatVND(total);

                // update badge
                const count = cart.reduce((acc, i) => acc + i.qty, 0);
                cartBadge.textContent = count;
                cartBadge.classList.add('pop');
                setTimeout(() => cartBadge.classList.remove('pop'), 300);

                // attach remove events
                document.querySelectorAll('.cart-item .remove-btn').forEach(btn => {
                    btn.addEventListener('click', function() {
                        const idx = parseInt(this.dataset.index, 10);
                        if (!isNaN(idx)) {
                            const removed = cart[idx];
                            cart.splice(idx, 1);
                            renderCart();
                            showToast(`Đã xóa "${removed.name}"`, '🗑️');
                        }
                    });
                });
            }

            // ---- Add to cart ----
            function addToCart(name, price, imgSrc) {
                const existing = cart.find(item => item.name === name);
                if (existing) {
                    existing.qty += 1;
                    showToast(`Tăng số lượng "${name}"`, '🔄');
                } else {
                    cart.push({ name, price, qty: 1, img: imgSrc });
                    showToast(`Đã thêm "${name}" vào giỏ`, '✅');
                }
                renderCart();
            }

            // ---- Open/close cart ----
            function openCart() {
                cartOverlay.classList.add('open');
                document.body.style.overflow = 'hidden';
            }

            function closeCartFn() {
                cartOverlay.classList.remove('open');
                document.body.style.overflow = '';
            }

            cartToggle.addEventListener('click', openCart);
            closeCart.addEventListener('click', closeCartFn);
            cartOverlay.addEventListener('click', function(e) {
                if (e.target === this) closeCartFn();
            });
            // ESC key
            document.addEventListener('keydown', function(e) {
                if (e.key === 'Escape' && cartOverlay.classList.contains('open')) closeCartFn();
            });

            // ---- Checkout ----
            checkoutBtn.addEventListener('click', function() {
                if (cart.length === 0) {
                    showToast('Giỏ hàng trống!', '⚠️');
                    return;
                }
                try {
                    sessionStorage.setItem('jnt-order', JSON.stringify(cart));
                    window.location.href = 'order.html';
                } catch (error) {
                    console.error('Không thể chuyển giỏ hàng sang biểu mẫu đặt món:', error);
                    showToast('Không thể lưu giỏ hàng. Vui lòng thử lại.', '⚠️');
                }
            });

            // ---- "Thêm vào giỏ" buttons ----
            document.querySelectorAll('.order-btn').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const name = this.dataset.dish;
                    const price = parseInt(this.dataset.price, 10);
                    // find img src from parent .menu-item
                    const itemEl = this.closest('.menu-item');
                    let imgSrc = 'assets/brand/logo.png';
                    if (itemEl) {
                        const img = itemEl.querySelector('img');
                        if (img) imgSrc = img.src;
                    }
                    addToCart(name, price, imgSrc);
                });
            });

            // ---- Search ----
            searchInput.addEventListener('input', function() {
                const q = this.value.trim().toLowerCase();
                document.querySelectorAll('.menu-item').forEach(item => {
                    const name = item.dataset.name || '';
                    const matched = name.toLowerCase().includes(q);
                    if (q === '') {
                        item.classList.remove('hidden');
                    } else {
                        item.classList.toggle('hidden', !matched);
                    }
                });
                // also respect active filter
                applyActiveFilter();
            });

            // ---- Filter tabs ----
            let activeFilter = 'all';

            function applyActiveFilter() {
                const q = searchInput.value.trim().toLowerCase();
                document.querySelectorAll('.menu-section').forEach(section => {
                    const cat = section.dataset.category || '';
                    const showSection = (activeFilter === 'all' || cat === activeFilter);
                    if (!showSection) {
                        section.style.display = 'none';
                        return;
                    }
                    section.style.display = '';
                    // hide items inside
                    section.querySelectorAll('.menu-item').forEach(item => {
                        const name = (item.dataset.name || '').toLowerCase();
                        const matchSearch = q === '' || name.includes(q);
                        const matchFilter = (activeFilter === 'all' || item.dataset.category === activeFilter);
                        item.classList.toggle('hidden', !(matchSearch && matchFilter));
                    });
                });
            }

            filterTabs.forEach(tab => {
                tab.addEventListener('click', function() {
                    filterTabs.forEach(t => t.classList.remove('active'));
                    this.classList.add('active');
                    activeFilter = this.dataset.filter;
                    applyActiveFilter();
                });
            });

            // ---- Theme toggle ----
            let darkMode = false;
            themeToggle.addEventListener('click', function() {
                darkMode = !darkMode;
                document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : '');
                this.textContent = darkMode ? '☀️' : '🌙';
                // lưu preference
                try { localStorage.setItem('jnt-theme', darkMode ? 'dark' : 'light'); } catch (_) {}
            });

            // restore theme
            try {
                const saved = localStorage.getItem('jnt-theme');
                if (saved === 'dark') {
                    darkMode = true;
                    document.documentElement.setAttribute('data-theme', 'dark');
                    themeToggle.textContent = '☀️';
                }
            } catch (_) {}

            // ---- Back to top ----
            window.addEventListener('scroll', function() {
                if (window.scrollY > 400) {
                    backTop.classList.add('visible');
                } else {
                    backTop.classList.remove('visible');
                }
            });
            backTop.addEventListener('click', function() {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });

            // ---- Init ----
            renderCart();

            // ---- Fix: menu items with data-name for search ----
            document.querySelectorAll('.menu-item').forEach(el => {
                const h3 = el.querySelector('h3');
                if (h3) el.dataset.name = h3.textContent.trim();
            });

            // ---- Additional: click on cart badge opens cart ----
            cartBadge.addEventListener('click', function(e) {
                e.stopPropagation();
                openCart();
            });

        renderCart();
})();
    