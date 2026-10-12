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

    // --- 2b. Team Year / Batch Tab Switcher ---
    const teamTabBtns = document.querySelectorAll('.team-tab-btn');
    const teamBatchSections = document.querySelectorAll('.team-batch-section');

    teamTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetBatchId = btn.getAttribute('data-batch');
            
            teamTabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            teamBatchSections.forEach(section => {
                if (section.id === targetBatchId) {
                    section.classList.add('active');
                } else {
                    section.classList.remove('active');
                }
            });
        });
    });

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

    // --- 5. Interactive Electronic Circuit Canvas Engine ---
    const circuitCanvas = document.getElementById('hero-circuit-canvas');
    const heroSection = document.getElementById('home');

    if (circuitCanvas && heroSection) {
        const ctx = circuitCanvas.getContext('2d');
        let width, height;
        let dpr = window.devicePixelRatio || 1;

        let mouse = { x: -1000, y: -1000, active: false };
        let traces = [];
        let pulses = [];
        let nodes = [];
        let animFrameId = null;

        // Resize Canvas
        const resizeCanvas = () => {
            const rect = heroSection.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            dpr = window.devicePixelRatio || 1;

            circuitCanvas.width = width * dpr;
            circuitCanvas.height = height * dpr;
            ctx.scale(dpr, dpr);

            initCircuitNetwork();
        };

        // Generate PCB Grid Traces & Via Nodes
        const initCircuitNetwork = () => {
            traces = [];
            pulses = [];
            nodes = [];

            const gridStep = 45;
            const cols = Math.ceil(width / gridStep);
            const rows = Math.ceil(height / gridStep);

            // Generate distinct PCB trace paths across the background
            const traceCount = Math.min(55, Math.floor((width * height) / 22000));

            for (let i = 0; i < traceCount; i++) {
                let gx = Math.floor(Math.random() * (cols - 4)) + 2;
                let gy = Math.floor(Math.random() * (rows - 4)) + 2;

                let x = gx * gridStep;
                let y = gy * gridStep;

                let path = [{ x, y }];
                let segments = Math.floor(Math.random() * 4) + 3;
                let currentDir = Math.floor(Math.random() * 4); // 0: right, 1: down, 2: left, 3: up

                for (let s = 0; s < segments; s++) {
                    const length = (Math.floor(Math.random() * 4) + 2) * gridStep;
                    
                    if (Math.random() > 0.5) {
                        const diagOffset = gridStep * 1.5;
                        if (currentDir === 0) { x += length; y += (Math.random() > 0.5 ? diagOffset : -diagOffset); }
                        else if (currentDir === 1) { y += length; x += (Math.random() > 0.5 ? diagOffset : -diagOffset); }
                        else if (currentDir === 2) { x -= length; y += (Math.random() > 0.5 ? diagOffset : -diagOffset); }
                        else { y -= length; x += (Math.random() > 0.5 ? diagOffset : -diagOffset); }
                    } else {
                        if (currentDir === 0) x += length;
                        else if (currentDir === 1) y += length;
                        else if (currentDir === 2) x -= length;
                        else y -= length;
                    }

                    x = Math.max(20, Math.min(width - 20, x));
                    y = Math.max(20, Math.min(height - 20, y));

                    path.push({ x, y });
                    currentDir = (currentDir + (Math.random() > 0.5 ? 1 : 3)) % 4;
                }

                const color = i % 3 === 0 ? '#06B6D4' : (i % 3 === 1 ? '#8B5CF6' : '#10B981');
                traces.push({ path, color, width: Math.random() > 0.7 ? 2 : 1.2 });

                // Add Via Node at trace terminals
                nodes.push({ x: path[0].x, y: path[0].y, radius: 3.5, color });
                nodes.push({ x: path[path.length - 1].x, y: path[path.length - 1].y, radius: 3.5, color });
            }

            // Spawn initial electrical energy pulses
            for (let i = 0; i < 24; i++) {
                spawnPulse();
            }
        };

        const spawnPulse = () => {
            if (traces.length === 0) return;
            const trace = traces[Math.floor(Math.random() * traces.length)];
            pulses.push({
                trace,
                segmentIndex: 0,
                progress: 0,
                speed: 0.012 + Math.random() * 0.018,
                size: 3 + Math.random() * 3,
                color: trace.color
            });
        };

        // Mouse Tracking
        heroSection.addEventListener('mousemove', (e) => {
            const rect = heroSection.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
            mouse.active = true;
        }, { passive: true });

        heroSection.addEventListener('mouseleave', () => {
            mouse.active = false;
        });

        // Main Circuit Animation Loop
        const drawCircuit = () => {
            ctx.clearRect(0, 0, width, height);

            // 1. Draw Base Subdued PCB Traces
            traces.forEach(t => {
                ctx.beginPath();
                ctx.moveTo(t.path[0].x, t.path[0].y);
                for (let i = 1; i < t.path.length; i++) {
                    ctx.lineTo(t.path[i].x, t.path[i].y);
                }
                ctx.strokeStyle = t.color === '#06B6D4' ? 'rgba(6, 182, 212, 0.14)' : (t.color === '#8B5CF6' ? 'rgba(139, 92, 246, 0.14)' : 'rgba(34, 197, 94, 0.12)');
                ctx.lineWidth = t.width;
                ctx.stroke();
            });

            // 2. Draw Via Nodes / Solder Terminals
            nodes.forEach(n => {
                const distToMouse = Math.hypot(n.x - mouse.x, n.y - mouse.y);
                const isHovered = mouse.active && distToMouse < 120;

                ctx.beginPath();
                ctx.arc(n.x, n.y, isHovered ? n.radius * 1.6 : n.radius, 0, Math.PI * 2);
                ctx.fillStyle = isHovered ? '#ffffff' : (n.color === '#06B6D4' ? 'rgba(6, 182, 212, 0.45)' : 'rgba(139, 92, 246, 0.45)');
                ctx.fill();

                ctx.beginPath();
                ctx.arc(n.x, n.y, isHovered ? n.radius * 2.5 : n.radius * 1.5, 0, Math.PI * 2);
                ctx.strokeStyle = isHovered ? n.color : 'rgba(255, 255, 255, 0.18)';
                ctx.lineWidth = 1;
                ctx.stroke();

                if (isHovered) {
                    ctx.shadowColor = n.color;
                    ctx.shadowBlur = 15;
                    ctx.fillStyle = n.color;
                    ctx.fill();
                    ctx.shadowBlur = 0;
                }
            });

            // 3. Update & Render Energy Pulses
            for (let i = pulses.length - 1; i >= 0; i--) {
                const p = pulses[i];
                const p1 = p.trace.path[p.segmentIndex];
                const p2 = p.trace.path[p.segmentIndex + 1];

                if (!p1 || !p2) {
                    pulses.splice(i, 1);
                    spawnPulse();
                    continue;
                }

                p.progress += p.speed;

                if (p.progress >= 1) {
                    p.progress = 0;
                    p.segmentIndex++;
                    if (p.segmentIndex >= p.trace.path.length - 1) {
                        pulses.splice(i, 1);
                        spawnPulse();
                        continue;
                    }
                }

                const currX = p1.x + (p2.x - p1.x) * p.progress;
                const currY = p1.y + (p2.y - p1.y) * p.progress;

                // Glowing Head
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 12;
                ctx.beginPath();
                ctx.arc(currX, currY, p.size, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fill();
                ctx.shadowBlur = 0;

                // Pulse Trail Line
                const trailX = p1.x + (p2.x - p1.x) * Math.max(0, p.progress - 0.25);
                const trailY = p1.y + (p2.y - p1.y) * Math.max(0, p.progress - 0.25);

                const grad = ctx.createLinearGradient(trailX, trailY, currX, currY);
                grad.addColorStop(0, 'transparent');
                grad.addColorStop(1, p.color);

                ctx.beginPath();
                ctx.moveTo(trailX, trailY);
                ctx.lineTo(currX, currY);
                ctx.strokeStyle = grad;
                ctx.lineWidth = p.size * 0.8;
                ctx.stroke();
            }

            // 4. Draw Mouse Electrical Aura
            if (mouse.active) {
                const mouseGrad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 160);
                mouseGrad.addColorStop(0, 'rgba(6, 182, 212, 0.16)');
                mouseGrad.addColorStop(0.5, 'rgba(139, 92, 246, 0.08)');
                mouseGrad.addColorStop(1, 'transparent');

                ctx.fillStyle = mouseGrad;
                ctx.beginPath();
                ctx.arc(mouse.x, mouse.y, 160, 0, Math.PI * 2);
                ctx.fill();
            }

            animFrameId = requestAnimationFrame(drawCircuit);
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        drawCircuit();
    }
});
