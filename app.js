/* ========================================================================== 
   RoboClub Client Interactivity Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Navigation Menu Controls ---
    const navbar = document.getElementById('main-navbar');
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
    const navLinks = document.querySelectorAll('.nav-link');

    // Apply liquid glass class to desktop nav links
    navLinks.forEach(link => link.classList.add('liquid-glass-nav'));

    // Toggle Scroll Navbar Glassmorphism
    const handleScroll = () => {
        if (window.scrollY > 40) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Run once on page load

    // Mobile Hamburger Menu Toggle
    const toggleMobileMenu = () => {
        const isOpen = mobileMenuOverlay.classList.contains('open');
        if (isOpen) {
            mobileMenuOverlay.classList.remove('open');
            menuToggleBtn.classList.remove('active');
            document.body.style.overflow = '';
        } else {
            mobileMenuOverlay.classList.add('open');
            menuToggleBtn.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };

    if (menuToggleBtn) {
        menuToggleBtn.addEventListener('click', toggleMobileMenu);
    }

    // Close Mobile Menu on Link Click
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuOverlay.classList.remove('open');
            menuToggleBtn.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // --- 2. Active Section Highlighting (ScrollSpy) ---
    const sections = document.querySelectorAll('section[id]');
    const navObserverOptions = {
        root: null,
        rootMargin: '-25% 0px -55% 0px',
        threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });

                mobileNavLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            }
        });
    }, navObserverOptions);

    sections.forEach(section => sectionObserver.observe(section));

    // --- 3. Contact Form Validation & Submission ---
    const contactForm = document.getElementById('club-contact-form');
    const nameInput = document.getElementById('form-name');
    const emailInput = document.getElementById('form-email');
    const messageInput = document.getElementById('form-message');
    const submitBtn = document.getElementById('btn-submit-form');
    const statusAlert = document.getElementById('form-status-alert');

    if (contactForm) {
        const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        const validateInput = (input, errorElId, validationFn, defaultErrorMsg) => {
            const errorEl = document.getElementById(errorElId);
            if (!errorEl || !input) return true;
            const val = input.value.trim();
            const isValid = validationFn(val);
            
            if (!isValid) {
                input.classList.add('is-invalid');
                errorEl.textContent = defaultErrorMsg;
                errorEl.style.display = 'block';
                return false;
            } else {
                input.classList.remove('is-invalid');
                errorEl.style.display = 'none';
                return true;
            }
        };

        if (nameInput) nameInput.addEventListener('blur', () => validateInput(nameInput, 'name-error', val => val.length > 0, 'Name is required'));
        if (emailInput) emailInput.addEventListener('blur', () => validateInput(emailInput, 'email-error', val => emailPattern.test(val), 'Please enter a valid email address'));
        if (messageInput) messageInput.addEventListener('blur', () => validateInput(messageInput, 'message-error', val => val.length > 0, 'Message cannot be empty'));

        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const isNameValid = validateInput(nameInput, 'name-error', val => val.length > 0, 'Name is required');
            const isEmailValid = validateInput(emailInput, 'email-error', val => emailPattern.test(val), 'Please enter a valid email address');
            const isMsgValid = validateInput(messageInput, 'message-error', val => val.length > 0, 'Message cannot be empty');

            if (!isNameValid || !isEmailValid || !isMsgValid) {
                return;
            }

            const clubEmail = 'roboclub@example.com';
            const submitSpan = submitBtn.querySelector('span');
            const subject = encodeURIComponent(`RoboClub website enquiry from ${nameInput.value.trim()}`);
            const body = encodeURIComponent(`Name: ${nameInput.value.trim()}\nEmail: ${emailInput.value.trim()}\n\nMessage:\n${messageInput.value.trim()}`);
            window.location.href = `mailto:${clubEmail}?subject=${subject}&body=${body}`;
            
            if (submitSpan) submitSpan.textContent = 'Email Client Opened';
            if (statusAlert) {
                statusAlert.className = 'form-alert success';
                statusAlert.textContent = 'Your email client has been opened. Please send the message to contact RoboClub.';
                statusAlert.classList.remove('hidden');
            }
            setTimeout(() => { if (submitSpan) submitSpan.textContent = 'Send Message'; }, 3000);
        });
    }

    // --- 4. Enhanced High-Resolution Lightbox Image Zoom System ---
    const createLightbox = () => {
        const lightbox = document.createElement('div');
        lightbox.id = 'lightbox';
        lightbox.className = 'lightbox';
        lightbox.innerHTML = `
            <div class="lightbox-top-bar">
                <div class="lightbox-caption">
                    <span class="lightbox-title" id="lb-title">Image View</span>
                    <span class="lightbox-subtitle" id="lb-desc">RoboClub Gallery</span>
                </div>
                <div class="lightbox-tools">
                    <button class="lb-btn lb-zoom-in" id="lb-zoom-in" title="Zoom In (+)"><i class="fa-solid fa-magnifying-glass-plus"></i></button>
                    <button class="lb-btn lb-zoom-out" id="lb-zoom-out" title="Zoom Out (-)"><i class="fa-solid fa-magnifying-glass-minus"></i></button>
                    <button class="lb-btn lb-zoom-reset" id="lb-zoom-reset" title="Reset Zoom"><i class="fa-solid fa-rotate-left"></i></button>
                    <button class="lb-btn lb-close" id="lb-close" title="Close (Esc)">&times;</button>
                </div>
            </div>
            <button class="lightbox-nav lightbox-prev" id="lb-prev" aria-label="Previous image">&#10094;</button>
            <div class="lightbox-content" id="lb-content">
                <img src="" alt="Zoomed view" class="lightbox-image" id="lb-img">
            </div>
            <button class="lightbox-nav lightbox-next" id="lb-next" aria-label="Next image">&#10095;</button>
        `;
        document.body.appendChild(lightbox);
        return lightbox;
    };

    const lightbox = createLightbox();
    const lbImg = document.getElementById('lb-img');
    const lbTitle = document.getElementById('lb-title');
    const lbDesc = document.getElementById('lb-desc');
    const lbClose = document.getElementById('lb-close');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');
    const lbZoomIn = document.getElementById('lb-zoom-in');
    const lbZoomOut = document.getElementById('lb-zoom-out');
    const lbZoomReset = document.getElementById('lb-zoom-reset');
    const lbContent = document.getElementById('lb-content');

    const imageElements = Array.from(document.querySelectorAll(
        '.gallery-item img, .achievement-photo-card img, .team-card img'
    ));

    let activeIndex = -1;
    let currentZoom = 1;
    let isDragging = false;
    let startX = 0, startY = 0, translateX = 0, translateY = 0;

    const setZoom = (scale) => {
        currentZoom = Math.min(Math.max(scale, 0.8), 3.5);
        if (currentZoom === 1) {
            translateX = 0;
            translateY = 0;
        }
        lbImg.style.transform = `scale(${currentZoom}) translate(${translateX}px, ${translateY}px)`;
    };

    const showLightboxImage = (index) => {
        activeIndex = (index + imageElements.length) % imageElements.length;
        const targetImg = imageElements[activeIndex];
        const parentCard = targetImg.closest('.gallery-item, .achievement-photo-card, .team-card');
        
        lbImg.src = targetImg.currentSrc || targetImg.src;
        lbImg.alt = targetImg.alt || 'RoboClub Image';

        // Extract metadata if available
        let title = parentCard?.getAttribute('data-title') || targetImg.alt || 'RoboClub Gallery';
        let desc = parentCard?.getAttribute('data-desc') || '';

        if (!desc) {
            if (parentCard?.classList.contains('team-card')) {
                const name = parentCard.querySelector('.team-name')?.textContent || '';
                const role = parentCard.querySelector('.team-role')?.textContent || '';
                title = name;
                desc = role;
            } else {
                desc = 'Click + / - to zoom image in high detail';
            }
        }

        lbTitle.textContent = title;
        lbDesc.textContent = desc;

        // Reset zoom state
        currentZoom = 1;
        translateX = 0;
        translateY = 0;
        setZoom(1);
    };

    const openLightbox = (index) => {
        showLightboxImage(index);
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
        if (!mobileMenuOverlay || !mobileMenuOverlay.classList.contains('open')) {
            document.body.style.overflow = '';
        }
    };

    imageElements.forEach((img, idx) => {
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', (e) => {
            e.stopPropagation();
            openLightbox(idx);
        });
    });

    // Zoom Button Handlers
    lbZoomIn.addEventListener('click', (e) => { e.stopPropagation(); setZoom(currentZoom + 0.4); });
    lbZoomOut.addEventListener('click', (e) => { e.stopPropagation(); setZoom(currentZoom - 0.4); });
    lbZoomReset.addEventListener('click', (e) => { e.stopPropagation(); setZoom(1); });

    // Double click to zoom in/reset
    lbImg.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        if (currentZoom > 1.2) {
            setZoom(1);
        } else {
            setZoom(2.2);
        }
    });

    // Navigation and Close Handlers
    lbClose.addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });
    lbPrev.addEventListener('click', (e) => { e.stopPropagation(); showLightboxImage(activeIndex - 1); });
    lbNext.addEventListener('click', (e) => { e.stopPropagation(); showLightboxImage(activeIndex + 1); });

    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target === lbContent) {
            closeLightbox();
        }
    });

    window.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') showLightboxImage(activeIndex - 1);
        else if (e.key === 'ArrowRight') showLightboxImage(activeIndex + 1);
        else if (e.key === '=' || e.key === '+') setZoom(currentZoom + 0.3);
        else if (e.key === '-') setZoom(currentZoom - 0.3);
    });

    // --- 5. Mouse Parallax Glow Effect for Hero Standalone Model ---
    const heroModel = document.querySelector('.hero-standalone-model');
    if (heroModel && window.innerWidth > 768) {
        window.addEventListener('mousemove', (e) => {
            const x = (e.clientX / window.innerWidth - 0.5) * 12;
            const y = (e.clientY / window.innerHeight - 0.5) * 12;
            heroModel.style.transform = `translateY(-6px) rotateY(${x}deg) rotateX(${-y}deg)`;
        }, { passive: true });
    }
});
