document.addEventListener('DOMContentLoaded', () => {
    // Page Transition Overlay
    const transitionOverlay = document.getElementById('page-transition');
    if (transitionOverlay) {
        setTimeout(() => {
            transitionOverlay.classList.add('loaded');
        }, 500);
    }

    // Sticky Header Logic
    const header = document.querySelector('header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.style.padding = '0.8rem 5%';
                header.style.boxShadow = '0 10px 30px rgba(0,0,0,0.08)';
                header.style.background = 'rgba(255, 255, 255, 0.98)';
            } else {
                header.style.padding = '1.5rem 5%';
                header.style.boxShadow = 'none';
                header.style.background = 'rgba(255, 255, 255, 0.95)';
            }
        });
    }

    // Parallax Scroll Effect
    window.addEventListener('scroll', () => {
        const parallaxBgs = document.querySelectorAll('.hero-parallax-bg, .highlight-bg');
        parallaxBgs.forEach(bg => {
            const speed = 0.4;
            const rect = bg.parentElement.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                const offset = (window.innerHeight - rect.top) * speed;
                bg.style.transform = `translateY(${offset * 0.1}px)`;
            }
        });
    });

    // Scroll Reveal Animation
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.product-card, .highlight-content, .section-title, .service-box, .story-section').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(40px)';
        el.style.transition = 'all 1s cubic-bezier(0.23, 1, 0.32, 1)';
        observer.observe(el);
    });

    // Smooth scroll for internal links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });

    // --- CART LOGIC WITH LOCALSTORAGE ---
    let cart = JSON.parse(localStorage.getItem('elysian_cart')) || [];
    let hasSample = cart.some(item => item.price === 0 && item.id.startsWith('sample-'));

    const cartDrawer = document.getElementById('cart-drawer');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartCloseBtn = document.getElementById('cart-close');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSubtotalEl = document.getElementById('cart-subtotal-price');
    const cartSamplesContainer = document.getElementById('cart-samples');

    function saveCart() {
        localStorage.setItem('elysian_cart', JSON.stringify(cart));
    }

    function openCart() {
        if (cartDrawer) {
            cartDrawer.classList.add('open');
            cartOverlay.classList.add('open');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeCart() {
        if (cartDrawer) {
            cartDrawer.classList.remove('open');
            cartOverlay.classList.remove('open');
            document.body.style.overflow = '';
        }
    }

    if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    function renderCart() {
        if (!cartItemsContainer) return;
        
        cartItemsContainer.innerHTML = '';
        let subtotal = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-message" style="color: var(--text-muted); text-align: center; margin-top: 2rem;">Your selection is currently empty.</div>';
            if (cartSamplesContainer) cartSamplesContainer.style.display = 'none';
        } else {
            cart.forEach((item, index) => {
                subtotal += item.price;
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">${item.price > 0 ? '$' + item.price.toFixed(2) : 'Complimentary'}</div>
                        <button class="cart-item-remove" data-index="${index}">Remove</button>
                    </div>
                `;
                cartItemsContainer.appendChild(itemEl);
            });

            if (cartSamplesContainer) {
                cartSamplesContainer.style.display = hasSample ? 'none' : 'block';
            }
        }

        if (cartSubtotalEl) cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;

        document.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.target.getAttribute('data-index'));
                if (cart[index].price === 0 && cart[index].id.startsWith('sample-')) {
                    hasSample = false;
                }
                cart.splice(index, 1);
                saveCart();
                renderCart();
            });
        });
    }

    // Quick Add Button Logic
    document.body.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-quick-add')) {
            const btn = e.target;
            const card = btn.closest('[data-id]');
            const product = {
                id: card.getAttribute('data-id'),
                name: card.getAttribute('data-name'),
                price: parseFloat(card.getAttribute('data-price')),
                image: card.getAttribute('data-image')
            };

            btn.classList.add('loading');
            btn.disabled = true;

            setTimeout(() => {
                btn.classList.remove('loading');
                btn.disabled = false;
                cart.push(product);
                saveCart();
                renderCart();
                openCart();
            }, 600);
        }

        if (e.target.classList.contains('btn-add-sample')) {
            const sampleItem = e.target.closest('.sample-item');
            const product = {
                id: sampleItem.getAttribute('data-id'),
                name: sampleItem.getAttribute('data-name'),
                price: 0,
                image: sampleItem.getAttribute('data-image')
            };
            hasSample = true;
            cart.push(product);
            saveCart();
            renderCart();
        }
    });

    // Initial render
    renderCart();
});
