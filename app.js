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

    // --- 5. Star Wars 3D Hyperspace Starfield + Specialized Aerospace Grid ---
    const spaceCanvas = document.getElementById('hero-circuit-canvas');
    const heroSection = document.getElementById('home');
    const coordsReadout = document.getElementById('orbital-coords');
    const warpPill = document.getElementById('hero-warp-pill');
    const warpPillText = document.getElementById('warp-pill-text');
    const holoWarpBtn = document.getElementById('holo-warp-btn');
    const warpBtnLabel = document.getElementById('warp-btn-label');
    const holoSpeedTag = document.getElementById('holo-speed-tag');

    // Global warp factor shared between Hyperspace Starfield & 3D Hologram
    let warpTarget = 0; // 0 = cruise, 1 = lightspeed jump
    let warpLevel = 0;
    let warpLocked = false;

    const triggerHaptic = (kind = 'tap') => {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            try {
                if (kind === 'select') navigator.vibrate([10, 22, 8]);
                else if (kind === 'warp') navigator.vibrate([18, 25, 30, 18]);
                else if (kind === 'release') navigator.vibrate(5);
                else navigator.vibrate(7);
            } catch (_) {
                // Ignore restricted vibration calls
            }
        }
    };

    const setWarpState = (active) => {
        warpTarget = active ? 1 : 0;
        if (heroSection) heroSection.classList.toggle('is-warping', active);
        if (warpPill) warpPill.classList.toggle('active', active);
        if (holoWarpBtn) holoWarpBtn.classList.toggle('active', active);
        if (warpPillText) warpPillText.textContent = active ? 'LIGHTSPEED' : 'HYPERSPACE';
        if (warpBtnLabel) warpBtnLabel.textContent = active ? 'DISENGAGE' : 'ENGAGE WARP';
        if (active) triggerHaptic('warp');
    };

    const toggleWarp = () => {
        warpLocked = !warpLocked;
        setWarpState(warpLocked);
    };

    if (warpPill) warpPill.addEventListener('click', toggleWarp);
    if (holoWarpBtn) holoWarpBtn.addEventListener('click', toggleWarp);

    // Spacebar lightspeed shortcut (ignores input/textarea focus)
    window.addEventListener('keydown', (e) => {
        const tag = document.activeElement?.tagName;
        if (e.code === 'Space' && !e.repeat && tag !== 'INPUT' && tag !== 'TEXTAREA' && window.scrollY < window.innerHeight * 0.8) {
            e.preventDefault();
            setWarpState(true);
        }
    });
    window.addEventListener('keyup', (e) => {
        if (e.code === 'Space' && !warpLocked) {
            setWarpState(false);
        }
    });

    if (spaceCanvas && heroSection) {
        const ctx = spaceCanvas.getContext('2d');
        let width = 0, height = 0;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        let pointer = { x: -1000, y: -1000, active: false };
        let stars3D = [];
        const STAR_COUNT = 260;

        const resetStar = (s, randomZ = false) => {
            s.x = (Math.random() * 2 - 1) * width;
            s.y = (Math.random() * 2 - 1) * height;
            s.z = randomZ ? Math.random() * width : width;
            s.pz = s.z;
            s.tint = Math.random() > 0.72 ? '125,211,252' : (Math.random() > 0.5 ? '226,232,240' : '165,180,252');
        };

        const initSpaceField = () => {
            stars3D = [];
            for (let i = 0; i < STAR_COUNT; i++) {
                const s = {};
                resetStar(s, true);
                stars3D.push(s);
            }
        };

        const resizeCanvas = () => {
            const rect = heroSection.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            dpr = Math.min(window.devicePixelRatio || 1, 2);

            spaceCanvas.width = Math.round(width * dpr);
            spaceCanvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            initSpaceField();
        };

        const updatePointer = (clientX, clientY) => {
            const rect = heroSection.getBoundingClientRect();
            pointer.x = clientX - rect.left;
            pointer.y = clientY - rect.top;
            pointer.active = true;
            if (coordsReadout) {
                const cx = Math.max(0, Math.round(pointer.x)).toString().padStart(3, '0');
                const cy = Math.max(0, Math.round(pointer.y)).toString().padStart(3, '0');
                coordsReadout.textContent = `X ${cx} · Y ${cy}`;
            }
        };

        heroSection.addEventListener('pointermove', (e) => {
            updatePointer(e.clientX, e.clientY);
        }, { passive: true });

        heroSection.addEventListener('pointerleave', () => {
            pointer.active = false;
        });

        const drawHyperspace = () => {
            warpLevel += (warpTarget - warpLevel) * 0.065;
            if (holoSpeedTag) {
                const vel = (0.35 + warpLevel * 9.65).toFixed(2);
                holoSpeedTag.textContent = warpLevel > 0.25 ? `WARP // ${vel}c` : `VEL // ${vel}c`;
            }

            ctx.clearRect(0, 0, width, height);

            // 1. Specialized Aerospace Engineering Grid (Kept clean beneath stars)
            const minor = 32;
            const major = 128;
            const gridAlphaBoost = 1 - warpLevel * 0.45;

            ctx.beginPath();
            for (let x = 0; x <= width; x += minor) {
                ctx.moveTo(x + 0.5, 0);
                ctx.lineTo(x + 0.5, height);
            }
            for (let y = 0; y <= height; y += minor) {
                ctx.moveTo(0, y + 0.5);
                ctx.lineTo(width, y + 0.5);
            }
            ctx.strokeStyle = `rgba(148, 163, 184, ${(0.028 * gridAlphaBoost).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.beginPath();
            for (let x = 0; x <= width; x += major) {
                ctx.moveTo(x + 0.5, 0);
                ctx.lineTo(x + 0.5, height);
            }
            for (let y = 0; y <= height; y += major) {
                ctx.moveTo(0, y + 0.5);
                ctx.lineTo(width, y + 0.5);
            }
            ctx.strokeStyle = `rgba(56, 189, 248, ${(0.055 * gridAlphaBoost + 0.015).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Precision '+' Crosshair Intersections near pointer
            for (let x = major; x < width; x += major) {
                for (let y = major; y < height; y += major) {
                    const dist = pointer.active ? Math.hypot(x - pointer.x, y - pointer.y) : 999;
                    const hl = dist < 190 ? (1 - dist / 190) : 0;
                    const arm = 3.5 + hl * 2;
                    ctx.beginPath();
                    ctx.moveTo(x - arm, y + 0.5);
                    ctx.lineTo(x + arm + 1, y + 0.5);
                    ctx.moveTo(x + 0.5, y - arm);
                    ctx.lineTo(x + 0.5, y + arm + 1);
                    ctx.strokeStyle = hl > 0
                        ? `rgba(56, 189, 248, ${(0.22 + hl * 0.55).toFixed(3)})`
                        : `rgba(148, 163, 184, ${(0.15 * gridAlphaBoost).toFixed(3)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }

            // 2. True 3D Star Wars Hyperspace Starfield (Crisp vector streaks, zero balls)
            const vanishX = width * 0.5 + (pointer.active ? (pointer.x - width * 0.5) * 0.14 : 0);
            const vanishY = height * 0.5 + (pointer.active ? (pointer.y - height * 0.5) * 0.14 : 0);
            const speed = 1.6 + warpLevel * 38;
            const streakStretch = 1.15 + warpLevel * 4.8;

            for (let i = 0; i < stars3D.length; i++) {
                const s = stars3D[i];
                s.pz = s.z;
                s.z -= speed;
                if (s.z <= 8) {
                    resetStar(s, false);
                    continue;
                }

                const sx = (s.x / s.z) * (width * 0.45) + vanishX;
                const sy = (s.y / s.z) * (width * 0.45) + vanishY;
                const tailZ = Math.min(width, s.pz + (s.pz - s.z) * streakStretch);
                const px = (s.x / tailZ) * (width * 0.45) + vanishX;
                const py = (s.y / tailZ) * (width * 0.45) + vanishY;

                if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) {
                    resetStar(s, false);
                    continue;
                }

                const depthAlpha = Math.min(1, (1 - s.z / width) * 1.25);
                const alpha = (0.25 + depthAlpha * (0.55 + warpLevel * 0.35)).toFixed(3);
                const lineW = 0.7 + depthAlpha * (0.85 + warpLevel * 1.15);

                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(sx, sy);
                ctx.strokeStyle = `rgba(${s.tint}, ${alpha})`;
                ctx.lineWidth = lineW;
                ctx.stroke();
            }

            // 3. Snapped Coordinate Reticle Tracking Pointer
            if (pointer.active) {
                const snapX = Math.round(pointer.x / minor) * minor;
                const snapY = Math.round(pointer.y / minor) * minor;
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
                ctx.lineWidth = 1;
                ctx.strokeRect(snapX - 4.5, snapY - 4.5, 9, 9);

                ctx.beginPath();
                ctx.moveTo(snapX - 24, snapY + 0.5);
                ctx.lineTo(snapX - 7, snapY + 0.5);
                ctx.moveTo(snapX + 8, snapY + 0.5);
                ctx.lineTo(snapX + 25, snapY + 0.5);
                ctx.moveTo(snapX + 0.5, snapY - 24);
                ctx.lineTo(snapX + 0.5, snapY - 7);
                ctx.moveTo(snapX + 0.5, snapY + 8);
                ctx.lineTo(snapX + 0.5, snapY + 25);
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
                ctx.stroke();
            }

            requestAnimationFrame(drawHyperspace);
        };

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        drawHyperspace();
    }

    // --- 6. Precision Haptic Feedback Engine (Vibration + Spotlight + Magnetic + Ripple) ---
    const hapticSurfaces = document.querySelectorAll('.haptic-surface');
    hapticSurfaces.forEach(surface => {
        const hapticKind = surface.getAttribute('data-haptic') || 'tap';

        const setLocalCoords = (clientX, clientY) => {
            const rect = surface.getBoundingClientRect();
            const x = clientX - rect.left;
            const y = clientY - rect.top;
            surface.style.setProperty('--mx', `${x}px`);
            surface.style.setProperty('--my', `${y}px`);
            return { x, y };
        };

        const spawnRipple = (x, y) => {
            const ripple = document.createElement('span');
            ripple.className = 'haptic-ripple';
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            surface.appendChild(ripple);
            ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
        };

        surface.addEventListener('pointermove', (e) => {
            setLocalCoords(e.clientX, e.clientY);
        }, { passive: true });

        surface.addEventListener('pointerdown', (e) => {
            const { x, y } = setLocalCoords(e.clientX, e.clientY);
            surface.classList.add('is-pressing');
            spawnRipple(x, y);
            triggerHaptic(hapticKind);
        }, { passive: true });

        const release = () => surface.classList.remove('is-pressing');
        surface.addEventListener('pointerup', release, { passive: true });
        surface.addEventListener('pointercancel', release, { passive: true });
        surface.addEventListener('pointerleave', release, { passive: true });
    });

    // Spring magnetic pull on desktop primary/secondary CTAs
    const magneticItems = document.querySelectorAll('.haptic-magnetic');
    magneticItems.forEach(el => {
        el.addEventListener('pointermove', (e) => {
            if (window.matchMedia('(pointer: coarse)').matches || el.classList.contains('is-pressing')) return;
            const rect = el.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
            const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
            el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        }, { passive: true });

        el.addEventListener('pointerleave', () => {
            el.style.transform = '';
        }, { passive: true });
    });

    // --- 7. Interactive 3D Star Wars Wireframe Hologram Console ---
    const orbitalPanel = document.getElementById('hero-orbital-panel');
    const holoViewport = document.getElementById('holo-viewport');
    const holoCanvas = document.getElementById('hero-holo-canvas');
    const holoMeshTag = document.getElementById('holo-mesh-tag');
    const holoAngleTag = document.getElementById('holo-angle-tag');
    const focusLabelEl = document.getElementById('orbital-focus-label');
    const focusValueEl = document.getElementById('orbital-focus-value');
    const domainTiles = document.querySelectorAll('.domain-tile');

    if (orbitalPanel && holoViewport && holoCanvas) {
        const hctx = holoCanvas.getContext('2d');
        let hw = 0, hh = 0;

        // Build clean 3D wireframe mesh builders (zero solar orbits!)
        const buildTacticalSphere = (r = 92) => {
            const verts = [], edges = [];
            const latSteps = 7, lonSteps = 14;
            for (let i = 0; i <= latSteps; i++) {
                const phi = (i / latSteps) * Math.PI;
                for (let j = 0; j < lonSteps; j++) {
                    const theta = (j / lonSteps) * Math.PI * 2;
                    verts.push([
                        r * Math.sin(phi) * Math.cos(theta),
                        r * Math.cos(phi),
                        r * Math.sin(phi) * Math.sin(theta)
                    ]);
                }
            }
            for (let i = 0; i <= latSteps; i++) {
                for (let j = 0; j < lonSteps; j++) {
                    const curr = i * lonSteps + j;
                    const nextLon = i * lonSteps + ((j + 1) % lonSteps);
                    edges.push([curr, nextLon]);
                    if (i < latSteps) edges.push([curr, curr + lonSteps]);
                }
            }
            return { verts, edges };
        };

        const buildIcosahedron = (r = 98) => {
            const t = (1 + Math.sqrt(5)) / 2;
            const raw = [
                [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
                [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
                [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
            ];
            const verts = raw.map(([x, y, z]) => {
                const len = Math.hypot(x, y, z);
                return [(x / len) * r, (y / len) * r, (z / len) * r];
            });
            const edges = [];
            for (let i = 0; i < verts.length; i++) {
                for (let j = i + 1; j < verts.length; j++) {
                    const d = Math.hypot(
                        verts[i][0] - verts[j][0],
                        verts[i][1] - verts[j][1],
                        verts[i][2] - verts[j][2]
                    );
                    if (d < r * 1.15) edges.push([i, j]);
                }
            }
            return { verts, edges };
        };

        const buildCubeLattice = (size = 64) => {
            const verts = [], edges = [];
            const coords = [-size, 0, size];
            for (const x of coords) {
                for (const y of coords) {
                    for (const z of coords) {
                        verts.push([x, y, z]);
                    }
                }
            }
            for (let i = 0; i < verts.length; i++) {
                for (let j = i + 1; j < verts.length; j++) {
                    const d = Math.hypot(
                        verts[i][0] - verts[j][0],
                        verts[i][1] - verts[j][1],
                        verts[i][2] - verts[j][2]
                    );
                    if (Math.abs(d - size) < 1) edges.push([i, j]);
                }
            }
            return { verts, edges };
        };

        const buildTorus = (R = 72, r = 28) => {
            const verts = [], edges = [];
            const segU = 18, segV = 10;
            for (let u = 0; u < segU; u++) {
                const a = (u / segU) * Math.PI * 2;
                for (let v = 0; v < segV; v++) {
                    const b = (v / segV) * Math.PI * 2;
                    verts.push([
                        (R + r * Math.cos(b)) * Math.cos(a),
                        r * Math.sin(b),
                        (R + r * Math.cos(b)) * Math.sin(a)
                    ]);
                }
            }
            for (let u = 0; u < segU; u++) {
                for (let v = 0; v < segV; v++) {
                    const curr = u * segV + v;
                    edges.push([curr, u * segV + ((v + 1) % segV)]);
                    edges.push([curr, ((u + 1) % segU) * segV + v]);
                }
            }
            return { verts, edges };
        };

        const buildOctaCore = (r = 96) => {
            const verts = [
                [r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r],
                [r * 0.45, 0, 0], [-r * 0.45, 0, 0], [0, r * 0.45, 0], [0, -r * 0.45, 0], [0, 0, r * 0.45], [0, 0, -r * 0.45]
            ];
            const outerPairs = [
                [0, 2], [0, 3], [0, 4], [0, 5],
                [1, 2], [1, 3], [1, 4], [1, 5],
                [2, 4], [4, 3], [3, 5], [5, 2]
            ];
            const edges = [...outerPairs];
            outerPairs.forEach(([a, b]) => edges.push([a + 6, b + 6]));
            for (let i = 0; i < 6; i++) edges.push([i, i + 6]);
            return { verts, edges };
        };

        const meshes = {
            default: buildTacticalSphere(),
            comp: buildIcosahedron(),
            entc: buildCubeLattice(),
            mech: buildTorus(),
            ar: buildOctaCore()
        };

        const domainMap = {
            default: { accent: '#38bdf8', rgb: '56,189,248', tag: 'MESH // SPHERE-01', label: 'TACTICAL CORE', value: 'Autonomous Systems & Combat Robotics' },
            comp: { accent: '#38bdf8', rgb: '56,189,248', tag: 'MESH // NEURAL-ICO', label: 'SOFTWARE & AI', value: 'ROS2 Navigation, Computer Vision & Autonomy' },
            entc: { accent: '#a78bfa', rgb: '167,139,250', tag: 'MESH // MCU-LATTICE', label: 'EMBEDDED & E&TC', value: 'STM32 Firmware, Custom PCBs & RF Telemetry' },
            mech: { accent: '#fbbf24', rgb: '251,191,36', tag: 'MESH // TORUS-CAD', label: 'MECHANICAL DESIGN', value: 'CAD Assemblies, Fabrication & Kinematics' },
            ar: { accent: '#34d399', rgb: '52,211,153', tag: 'MESH // GYRO-CORE', label: 'AUTOMATION & CONTROL', value: 'PID Loops, Sensor Fusion & SLAM' }
        };

        let activeDomain = 'default';
        let lockedDomain = null;
        let rotX = 0.35, rotY = 0.2;
        let velX = 0, velY = 0.006;
        let dragging = false;
        let lastDrag = { x: 0, y: 0 };

        const resizeHolo = () => {
            const rect = holoViewport.getBoundingClientRect();
            hw = rect.width;
            hh = rect.height;
            const hdpr = Math.min(window.devicePixelRatio || 1, 2);
            holoCanvas.width = Math.round(hw * hdpr);
            holoCanvas.height = Math.round(hh * hdpr);
            hctx.setTransform(hdpr, 0, 0, hdpr, 0, 0);
        };

        const applyDomain = (key) => {
            activeDomain = key || 'default';
            const cfg = domainMap[activeDomain];
            orbitalPanel.style.setProperty('--panel-accent', cfg.accent);
            if (focusLabelEl) focusLabelEl.textContent = cfg.label;
            if (focusValueEl) focusValueEl.textContent = cfg.value;
            if (holoMeshTag) holoMeshTag.textContent = cfg.tag;
        };

        domainTiles.forEach(tile => {
            const key = tile.getAttribute('data-domain');
            tile.addEventListener('pointerenter', (e) => {
                if (e.pointerType === 'mouse') applyDomain(key);
            });
            tile.addEventListener('pointerleave', (e) => {
                if (e.pointerType === 'mouse') applyDomain(lockedDomain || 'default');
            });
            tile.addEventListener('click', () => {
                velY += 0.05; // Tactile spin impulse on switch!
                if (lockedDomain === key) {
                    lockedDomain = null;
                    domainTiles.forEach(t => t.classList.remove('active'));
                    applyDomain('default');
                } else {
                    lockedDomain = key;
                    domainTiles.forEach(t => t.classList.remove('active'));
                    tile.classList.add('active');
                    applyDomain(key);
                }
            });
        });

        holoViewport.addEventListener('pointerdown', (e) => {
            dragging = true;
            lastDrag.x = e.clientX;
            lastDrag.y = e.clientY;
            holoViewport.setPointerCapture?.(e.pointerId);
            triggerHaptic('tap');
        });

        holoViewport.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            const dx = e.clientX - lastDrag.x;
            const dy = e.clientY - lastDrag.y;
            velY = dx * 0.011;
            velX = dy * 0.011;
            rotY += velY;
            rotX += velX;
            lastDrag.x = e.clientX;
            lastDrag.y = e.clientY;
        });

        const endDrag = () => {
            if (!dragging) return;
            dragging = false;
            triggerHaptic('release');
        };
        holoViewport.addEventListener('pointerup', endDrag);
        holoViewport.addEventListener('pointercancel', endDrag);

        const renderHolo = () => {
            if (!dragging) {
                const spinBoost = 1 + warpLevel * 4.5;
                rotY += 0.0045 * spinBoost + velY;
                rotX += velX;
                velX *= 0.94;
                velY *= 0.94;
            }

            hctx.clearRect(0, 0, hw, hh);
            const cx = hw / 2;
            const cy = hh / 2;
            const cfg = domainMap[activeDomain];
            const mesh = meshes[activeDomain] || meshes.default;

            // Subtle precision reticle frame around hologram
            hctx.strokeStyle = `rgba(${cfg.rgb}, 0.22)`;
            hctx.lineWidth = 1;
            hctx.beginPath();
            hctx.arc(cx, cy, Math.min(hw, hh) * 0.42, 0, Math.PI * 2);
            hctx.stroke();

            // Corner lock brackets
            const br = Math.min(hw, hh) * 0.46;
            const arm = 12;
            hctx.strokeStyle = `rgba(${cfg.rgb}, 0.48)`;
            [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
                hctx.beginPath();
                hctx.moveTo(cx + sx * (br - arm), cy + sy * br);
                hctx.lineTo(cx + sx * br, cy + sy * br);
                hctx.lineTo(cx + sx * br, cy + sy * (br - arm));
                hctx.stroke();
            });

            // Project 3D vertices with perspective
            const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
            const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
            const fov = 320;
            const scale = Math.min(hw, hh) / 270;

            const projected = mesh.verts.map(([vx, vy, vz]) => {
                const x1 = vx * cosY - vz * sinY;
                const z1 = vx * sinY + vz * cosY;
                const y2 = vy * cosX - z1 * sinX;
                const z2 = vy * sinX + z1 * cosX;
                const factor = fov / (fov + z2 + 120);
                return [cx + x1 * factor * scale, cy + y2 * factor * scale, z2];
            });

            // Draw depth-sorted crisp vector edges (no glowing blobs!)
            for (let i = 0; i < mesh.edges.length; i++) {
                const [a, b] = mesh.edges[i];
                const pa = projected[a];
                const pb = projected[b];
                const avgZ = (pa[2] + pb[2]) * 0.5;
                const depth = Math.max(0.14, Math.min(1, 0.58 - avgZ / 190));
                hctx.beginPath();
                hctx.moveTo(pa[0], pa[1]);
                hctx.lineTo(pb[0], pb[1]);
                hctx.strokeStyle = `rgba(${cfg.rgb}, ${(depth * (0.78 + warpLevel * 0.22)).toFixed(3)})`;
                hctx.lineWidth = depth > 0.65 ? 1.25 : 0.75;
                hctx.stroke();
            }

            if (holoAngleTag) {
                const ax = (((rotX * 180) / Math.PI) % 360 + 360) % 360;
                const ay = (((rotY * 180) / Math.PI) % 360 + 360) % 360;
                holoAngleTag.textContent = `${Math.round(ax).toString().padStart(3, '0')}° / ${Math.round(ay).toString().padStart(3, '0')}°`;
            }

            requestAnimationFrame(renderHolo);
        };

        window.addEventListener('resize', resizeHolo);
        resizeHolo();
        renderHolo();
    }

    // Animated Count-Up Stats Row
    const statNumbers = document.querySelectorAll('.hero-stat-num[data-target]');
    statNumbers.forEach(el => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const startVal = parseInt(el.getAttribute('data-start') || '0', 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 1200;
        const startTime = performance.now() + 180;

        const tick = (now) => {
            if (now < startTime) {
                requestAnimationFrame(tick);
                return;
            }
            const t = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            const current = Math.round(startVal + (target - startVal) * eased);
            el.textContent = `${current}${suffix}`;
            if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    });
});
