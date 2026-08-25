/* ========================================================================== 
   RoboClub Client Interactivity Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // References for the Spline 3D Applications
    let heroBotApp = null;
    let robotApp = null;
    let eventsApp = null;
    let heroBotLoaded = false;
    let robotLoaded = false;
    let eventsLoaded = false;
    let heroBotLoading = false;
    let robotLoading = false;
    let eventsLoading = false;

    // Helper to trigger actions inside Spline scenes programmatically
    const triggerSplineEvent = (splineApp, eventType) => {
        if (!splineApp) return;
        try {
            if (!splineApp._cachedTriggerObjects) {
                const allObjs = splineApp.getAllObjects();
                splineApp._cachedTriggerObjects = allObjs
                    .map(obj => obj.name)
                    .filter(name => {
                        if (!name) return false;
                        const lowercaseName = name.toLowerCase();
                        return !lowercaseName.includes('camera') && 
                               !lowercaseName.includes('light') && 
                               !lowercaseName.includes('stage') && 
                               !lowercaseName.includes('bg') && 
                               !lowercaseName.includes('ambient');
                    });
            }
            splineApp._cachedTriggerObjects.forEach(name => {
                splineApp.emitEvent(eventType, name);
            });
        } catch (e) {
            console.warn('Error triggering event on Spline elements:', e);
        }
    };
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
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Run once in case user loads page scrolled down

    // Mobile Hamburger Menu Toggle
    const toggleMobileMenu = () => {
        const isOpen = mobileMenuOverlay.classList.contains('open');
        if (isOpen) {
            mobileMenuOverlay.classList.remove('open');
            menuToggleBtn.classList.remove('active');
            document.body.style.overflow = ''; // Unlock background scrolling
        } else {
            mobileMenuOverlay.classList.add('open');
            menuToggleBtn.classList.add('active');
            document.body.style.overflow = 'hidden'; // Lock background scrolling
        }
    };

    menuToggleBtn.addEventListener('click', toggleMobileMenu);

    // Close Mobile Menu on Link Click
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuOverlay.classList.remove('open');
            menuToggleBtn.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // --- 2. Active Section Highlighting (ScrollSpy) ---
    const sections = document.querySelectorAll('section');
    const navObserverOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px', // Triggers when section occupies central screen area
        threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                
                // Highlight desktop links
                navLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });

                // Highlight mobile links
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


    // --- 3. Form Validation and Submit Handling ---
    const contactForm = document.getElementById('club-contact-form');
    const nameInput = document.getElementById('form-name');
    const emailInput = document.getElementById('form-email');
    const messageInput = document.getElementById('form-message');
    const submitBtn = document.getElementById('btn-submit-form');
    const statusAlert = document.getElementById('form-status-alert');

    // Validation patterns
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    const validateInput = (input, errorElId, validationFn, defaultErrorMsg) => {
        const errorEl = document.getElementById(errorElId);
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

    // Live validation feedback on blur/input
    nameInput.addEventListener('blur', () => validateInput(nameInput, 'name-error', val => val.length > 0, 'Name is required'));
    emailInput.addEventListener('blur', () => validateInput(emailInput, 'email-error', val => emailPattern.test(val), 'Please enter a valid email address'));
    messageInput.addEventListener('blur', () => validateInput(messageInput, 'message-error', val => val.length > 0, 'Message cannot be empty'));

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Perform validation
        const isNameValid = validateInput(nameInput, 'name-error', val => val.length > 0, 'Name is required');
        const isEmailValid = validateInput(emailInput, 'email-error', val => emailPattern.test(val), 'Please enter a valid email address');
        const isMsgValid = validateInput(messageInput, 'message-error', val => val.length > 0, 'Message cannot be empty');

        if (!isNameValid || !isEmailValid || !isMsgValid) {
            return;
        }

        // Static sites cannot send mail themselves. Open the visitor's configured
        // mail client with a complete, editable message instead of showing a false success state.
        const clubEmail = 'roboclub@example.com';
        const submitSpan = submitBtn.querySelector('span');
        const subject = encodeURIComponent(`RoboClub website enquiry from ${nameInput.value.trim()}`);
        const body = encodeURIComponent(`Name: ${nameInput.value.trim()}\nEmail: ${emailInput.value.trim()}\n\nMessage:\n${messageInput.value.trim()}`);
        window.location.href = `mailto:${clubEmail}?subject=${subject}&body=${body}`;
        submitSpan.textContent = 'Email Client Opened';
        statusAlert.className = 'form-alert success';
        statusAlert.textContent = 'Your email client has been opened with this message. Please send it there to contact RoboClub.';
        statusAlert.classList.remove('hidden');
        setTimeout(() => { submitSpan.textContent = 'Send Message'; }, 2500);
    });


    // --- 4. Smooth Mouse-Tracking (Interpolated Tilt Coordinates) ---
    // Variables for interpolation
    let mouse = { x: 0, y: 0 };
    let target = { x: 0, y: 0 };
    let isMoving = false;
    let timer = null;

    // Checks for touch device support
    const isTouchDevice = () => {
        return (('ontouchstart' in window) || 
                (navigator.maxTouchPoints > 0) || 
                (navigator.msMaxTouchPoints > 0));
    };

    const hasTouch = isTouchDevice();

    // FIX BUG 5: throttle mousemove — only process one update per rAF frame
    let mousePending = false;
    let pendingMouseX = 0, pendingMouseY = 0;

    // FIX BUG 3: cache viewport size; update only on resize (debounced)
    let cachedInnerWidth = window.innerWidth;
    let cachedInnerHeight = window.innerHeight;
    let resizeTimer = null;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            cachedInnerWidth = window.innerWidth;
            cachedInnerHeight = window.innerHeight;
            scrollDirty = true;
        }, 100);
    });

    // Mouse movement listener
    if (!hasTouch) {
        window.addEventListener('mousemove', (e) => {
            // Buffer the latest position; rAF will consume it once per frame
            pendingMouseX = e.clientX;
            pendingMouseY = e.clientY;
            mousePending = true;

            isMoving = true;
            clearTimeout(timer);
            timer = setTimeout(() => { isMoving = false; }, 2000);
        });

        // Mouse leaves viewport detection
        document.addEventListener('mouseleave', () => { isMoving = false; });
    }

    // Animation variables
    let time = 0;
    const maxPixelOffset = 100; // Limit offset range in pixels for coordinates
    const lerpFactor = 0.08;   // Smooth easing value (0.01 to 0.1 recommended for Spline-like ease)

    // FIX BUG 1: cache stage nodes once — never query the DOM inside rAF
    const cachedStages = Array.from(document.querySelectorAll('.stage-container'));

    // FIX BUG 2: scroll-dirty flag — only call getBoundingClientRect when scroll changed
    let lastScrollY = -1;
    let scrollDirty = true;
    window.addEventListener('scroll', () => { scrollDirty = true; }, { passive: true });

    // Cached section metrics to prevent layout thrashing on scroll
    let heroHeight = 0;
    let projectsTop = 0;
    let projectsHeight = 0;
    const heroSection = document.getElementById('home');
    const heroCanvas = document.getElementById('hero-canvas3d');
    const projectsSection = document.getElementById('projects');
    const projectsCanvas = document.getElementById('projects-canvas3d');

    const updateSectionMetrics = () => {
        if (heroSection) heroHeight = heroSection.offsetHeight || window.innerHeight;
        if (projectsSection) {
            projectsTop = projectsSection.offsetTop;
            projectsHeight = projectsSection.offsetHeight || 800;
        }
    };
    updateSectionMetrics();

    // Update section metrics on resize (debounced)
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            cachedInnerWidth = window.innerWidth;
            cachedInnerHeight = window.innerHeight;
            updateSectionMetrics();
            scrollDirty = true;
        }, 150);
    });

    // Performance state cache to prevent style thrashing
    let lastTiltX = null;
    let lastTiltY = null;
    let lastMouseX = null;
    let lastMouseY = null;
    let lastHeroBotOpacity = null;
    let lastHeroBotScale = null;
    let lastRobotOpacity = null;
    let lastRobotScale = null;

    const updateCoordinates = () => {
        time += 0.015; // Animation timer increment rate

        // Consume buffered mouse position
        if (mousePending && !hasTouch && isMoving) {
            target.x = (pendingMouseX / cachedInnerWidth) - 0.5;
            target.y = (pendingMouseY / cachedInnerHeight) - 0.5;
            mousePending = false;
        }
        
        if (hasTouch || !isMoving) {
            // On mobile or idle: generate smooth circular floating coordinates
            const idleRadius = 0.15;
            target.x = Math.sin(time * 0.7) * idleRadius;
            target.y = Math.cos(time * 1.0) * idleRadius;
        }

        // Apply Linear Interpolation (lerp)
        mouse.x += (target.x - mouse.x) * lerpFactor;
        mouse.y += (target.y - mouse.y) * lerpFactor;

        // Convert the relative coordinates to pixels and round to reduce style writes
        const tiltX = Math.round(mouse.x * maxPixelOffset * 10) / 10;
        const tiltY = Math.round(mouse.y * maxPixelOffset * 10) / 10;

        // Only update style variables if they actually change
        if (tiltX !== lastTiltX || tiltY !== lastTiltY) {
            cachedStages.forEach(stage => {
                stage.style.setProperty('--tilt-x', `${tiltX}px`);
                stage.style.setProperty('--tilt-y', `${tiltY}px`);
            });
            lastTiltX = tiltX;
            lastTiltY = tiltY;
        }

        // Pass coordinates to Spline only if changed
        const splineMouseX = Math.round(mouse.x * 1000) / 10;
        const splineMouseY = Math.round(mouse.y * 1000) / 10;

        if (splineMouseX !== lastMouseX || splineMouseY !== lastMouseY) {
            if (heroBotApp && heroVisible) {
                try {
                    heroBotApp.setVariable('mouseX', splineMouseX);
                    heroBotApp.setVariable('mouseY', splineMouseY);
                } catch (e) {}
            }
            if (robotApp && projectsVisible) {
                try {
                    robotApp.setVariable('mouseX', splineMouseX);
                    robotApp.setVariable('mouseY', splineMouseY);
                } catch (e) {}
            }
            lastMouseX = splineMouseX;
            lastMouseY = splineMouseY;
        }

        // Apply scroll-based effects with ZERO layout reflows (no getBoundingClientRect inside scroll loop)
        if (scrollDirty) {
            scrollDirty = false;
            const scrollY = window.scrollY || window.pageYOffset || 0;

            if (heroBotLoaded && heroCanvas && heroVisible) {
                const scrolledFraction = Math.max(0, Math.min(1, scrollY / (heroHeight || 1)));
                const opacity = Math.round((1 - scrolledFraction) * 100) / 100;
                const baseScale = cachedInnerWidth > 768 ? 1.05 : 0.85;
                const scale = Math.round(((1 - scrolledFraction * 0.15) * baseScale) * 100) / 100;

                if (opacity !== lastHeroBotOpacity || scale !== lastHeroBotScale) {
                    heroCanvas.style.opacity = opacity;
                    heroCanvas.style.transform = `scale(${scale})`;
                    lastHeroBotOpacity = opacity;
                    lastHeroBotScale = scale;
                }
            }

            if (robotLoaded && projectsCanvas && projectsVisible) {
                const sectionCenter = projectsTop + projectsHeight / 2;
                const viewportCenter = scrollY + cachedInnerHeight / 2;
                const distanceFromCenter = Math.abs(sectionCenter - viewportCenter);
                const fadeDistance = projectsHeight / 2 + cachedInnerHeight / 2;
                const fraction = Math.max(0, Math.min(1, distanceFromCenter / fadeDistance));
                const baseScale = cachedInnerWidth > 768 ? 1.1 : 0.9;
                const opacity = Math.round((1 - fraction) * 100) / 100;
                const scale = Math.round(((1 - fraction * 0.15) * baseScale) * 100) / 100;

                if (opacity !== lastRobotOpacity || scale !== lastRobotScale) {
                    projectsCanvas.style.opacity = opacity;
                    projectsCanvas.style.transform = `scale(${scale})`;
                    lastRobotOpacity = opacity;
                    lastRobotScale = scale;
                }
            }
        }

        requestAnimationFrame(updateCoordinates);
    };

    // Begin Animation Loop
    updateCoordinates();

    // Bind event listeners to Project cards to control Robot animations
    const setupRobotTriggers = () => {
        const projectCards = document.querySelectorAll('.project-card');

        projectCards.forEach(card => {
            if (!card) return;

            // Hover enter
            card.addEventListener('mouseenter', () => {
                triggerSplineEvent(robotApp, 'mouseHover');
            });

            // Click / press
            card.addEventListener('click', () => {
                triggerSplineEvent(robotApp, 'mouseDown');
                setTimeout(() => {
                    triggerSplineEvent(robotApp, 'mouseUp');
                }, 400);
            });
        });
    };

    // --- 5. Spline 3D Integration & Lazy Loading ---
    // Visibility tracking flags to pause offscreen WebGL updates & variable setting
    let heroVisible = true;
    let projectsVisible = false;
    let eventsVisible = false;

    const markSceneUnavailable = (canvas, loader, sceneName, error) => {
        console.error(`Error loading ${sceneName} Spline scene:`, error);
        // Keep the canvas in the layout so a later IntersectionObserver pass can retry it.
        if (canvas) canvas.style.opacity = '0';
        if (loader) loader.classList.add('fade-out');
    };

    const loadSplineHeroBot = async () => {
        const canvas = document.getElementById('hero-canvas3d');
        const loader = document.getElementById('hero-stage-loader');
        if (!canvas || heroBotApp || heroBotLoading) return;

        heroBotLoading = true;
        try {
            const { Application } = await import('@splinetool/runtime');
            heroBotApp = new Application(canvas);
            await heroBotApp.load('https://prod.spline.design/eh3W4nCSwvdrTYvH/scene.splinecode');
                console.log('Hero Bot 3D scene loaded.');
                heroBotLoaded = true;
                scrollDirty = true;
                if (loader) loader.classList.add('fade-out');
                // Fast snappy fade-in for hero robot
                canvas.style.transition = 'opacity 0.35s ease-out, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
                canvas.style.opacity = '1';
        } catch (error) {
            heroBotApp = null;
            markSceneUnavailable(canvas, loader, 'Hero Bot', error);
        } finally {
            heroBotLoading = false;
        }
    };

    const loadSplineEvents = async () => {
        const canvas = document.getElementById('events-canvas3d');
        const loader = document.getElementById('events-stage-loader');
        if (!canvas || eventsApp || eventsLoading) return;

        eventsLoading = true;
        try {
            const { Application } = await import('@splinetool/runtime');
            eventsApp = new Application(canvas);
            await eventsApp.load('https://prod.spline.design/Szd0ltP0E3nZhe83/scene.splinecode');
                console.log('Events 3D scene loaded.');
                eventsLoaded = true;
                if (loader) loader.classList.add('fade-out');
                canvas.style.transition = 'opacity 0.35s ease-out, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
                canvas.style.opacity = '1';
                canvas.style.transform = 'scale(1)';
        } catch (error) {
            eventsApp = null;
            markSceneUnavailable(canvas, loader, 'Events', error);
        } finally {
            eventsLoading = false;
        }
    };

    const loadSplineRobot = async () => {
        const canvas = document.getElementById('projects-canvas3d');
        const loader = document.getElementById('projects-stage-loader');
        if (!canvas || robotApp || robotLoading) return;

        robotLoading = true;
        try {
            const { Application } = await import('@splinetool/runtime');
            robotApp = new Application(canvas);
            await robotApp.load('https://prod.spline.design/c2a6WyyEhJUJHoGQ/scene.splinecode');
                console.log('Robot 3D scene loaded.');
                robotLoaded = true;
                if (loader) loader.classList.add('fade-out');
                canvas.style.transition = 'opacity 0.35s ease-out, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
                canvas.style.opacity = '1';

                // Bind triggers to card web elements for Robot animations
                setupRobotTriggers();
        } catch (error) {
            robotApp = null;
            markSceneUnavailable(canvas, loader, 'Robot', error);
        } finally {
            robotLoading = false;
        }
    };

    // Adaptive IntersectionObserver for lazy loading Spline assets
    const isMobileViewport = window.innerWidth <= 768;
    const splineObserverOptions = {
        root: null,
        rootMargin: isMobileViewport ? '150px 0px' : '400px 0px', // Mobile-friendly threshold to prevent memory spikes
        threshold: 0
    };

    const splineObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const stageId = entry.target.id;
                if (stageId === 'hero-3d-stage') {
                    loadSplineHeroBot();
                } else if (stageId === 'projects-3d-stage') {
                    loadSplineRobot();
                } else if (stageId === 'events-3d-stage') {
                    loadSplineEvents();
                }
            }
        });
    }, splineObserverOptions);

    // Track active visibility of each stage to throttle offscreen WebGL processing
    const visibilityObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const stageId = entry.target.id;
            const isVisible = entry.isIntersecting;
            if (stageId === 'hero-3d-stage') {
                heroVisible = isVisible;
            } else if (stageId === 'projects-3d-stage') {
                projectsVisible = isVisible;
            } else if (stageId === 'events-3d-stage') {
                eventsVisible = isVisible;
            }
            // Toggle visibility styling to save GPU rendering resources when offscreen
            const canvas = entry.target.querySelector('canvas');
            if (canvas) {
                canvas.style.visibility = isVisible ? 'visible' : 'hidden';
            }
        });
    }, { root: null, rootMargin: '100px 0px', threshold: 0.05 });

    const heroStage = document.getElementById('hero-3d-stage');
    const projectsStage = document.getElementById('projects-3d-stage');
    const eventsStage = document.getElementById('events-3d-stage');
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const prefersLightweightExperience = connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || '');
    const useSpline = !prefersLightweightExperience && !window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;
    
    // Keep the hero scene across responsive layouts. Supporting sections use
    // their CSS fallback so only one WebGL scene competes for GPU resources.
    if (heroStage && useSpline) {
        loadSplineHeroBot();
        visibilityObserver.observe(heroStage);
    } else if (heroStage) {
        heroStage.classList.add('spline-fallback');
    }
    if (projectsStage) {
        projectsStage.classList.add('spline-fallback');
    }
    if (eventsStage) {
        eventsStage.classList.add('spline-fallback');
    }

    // --- 6. Lightbox for Gallery & Achievement Images ---
    const lightbox = document.createElement('div');
    lightbox.id = 'lightbox';
    lightbox.className = 'lightbox';
    lightbox.innerHTML = `
        <button class="lightbox-close" aria-label="Close Lightbox">&times;</button>
        <button class="lightbox-nav lightbox-prev" aria-label="Previous image">&#10094;</button>
        <div class="lightbox-content">
            <img src="" alt="Zoomed view" class="lightbox-image">
        </div>
        <button class="lightbox-nav lightbox-next" aria-label="Next image">&#10095;</button>
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector('.lightbox-image');
    const lightboxClose = lightbox.querySelector('.lightbox-close');
    const lightboxPrevious = lightbox.querySelector('.lightbox-prev');
    const lightboxNext = lightbox.querySelector('.lightbox-next');
    const imagesToBind = Array.from(document.querySelectorAll('.gallery-item img, .achievement-photo-card img'));
    let activeImageIndex = -1;

    const showLightboxImage = (index) => {
        activeImageIndex = (index + imagesToBind.length) % imagesToBind.length;
        const image = imagesToBind[activeImageIndex];
        lightboxImg.src = image.currentSrc || image.src;
        lightboxImg.alt = image.alt || 'RoboClub Image';
    };

    const openLightbox = (index) => {
        showLightboxImage(index);
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // prevent scrolling behind modal
    };

    const closeLightbox = () => {
        lightbox.classList.remove('active');
        const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
        if (!mobileMenuOverlay || !mobileMenuOverlay.classList.contains('open')) {
            document.body.style.overflow = '';
        }
    };

    // Attach click events to gallery items and achievements photos
    imagesToBind.forEach((img, index) => {
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', (e) => {
            e.stopPropagation();
            openLightbox(index);
        });
    });

    // Close on clicking backdrop, close button, or pressing escape key
    lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) closeLightbox();
    });
    lightbox.querySelector('.lightbox-content').addEventListener('click', (event) => {
        event.stopPropagation();
    });
    lightboxClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeLightbox();
    });
    lightboxPrevious.addEventListener('click', (event) => {
        event.stopPropagation();
        showLightboxImage(activeImageIndex - 1);
    });
    lightboxNext.addEventListener('click', (event) => {
        event.stopPropagation();
        showLightboxImage(activeImageIndex + 1);
    });
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        } else if (e.key === 'ArrowLeft' && lightbox.classList.contains('active')) {
            showLightboxImage(activeImageIndex - 1);
        } else if (e.key === 'ArrowRight' && lightbox.classList.contains('active')) {
            showLightboxImage(activeImageIndex + 1);
        }
    });
});
