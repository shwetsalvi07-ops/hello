(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasGsap = typeof window.gsap !== "undefined";

    /* ----------------------------------------------------------
       1. Typed.js Initialization
    ---------------------------------------------------------- */
    const typedTarget = document.getElementById("element");
    if (typedTarget && typeof window.Typed !== "undefined") {
        new window.Typed("#element", {
            strings: ["Web Development.", "Web Design.", "Problem Solving."],
            typeSpeed: 60,
            backSpeed: 40,
            loop: true,
        });
    }

    /* ----------------------------------------------------------
       2. Scroll-to-Top Button
    ---------------------------------------------------------- */
    const scrollTopBtn = document.getElementById("scrollTopBtn");
    if (scrollTopBtn) {
        const updateScrollTop = () => {
            scrollTopBtn.classList.toggle("visible", window.scrollY > 300);
        };
        window.addEventListener("scroll", updateScrollTop, { passive: true });
        updateScrollTop();
    }

    /* ----------------------------------------------------------
       3. Richer Intro Animation
    ---------------------------------------------------------- */
    function initIntro() {
        const overlay = document.getElementById("introOverlay");
        const nameEl = document.getElementById("introName");
        const stageEl = document.getElementById("introStage");
        const ringEl = document.getElementById("introRing");
        const ringProgress = document.getElementById("ringProgress");
        const counterEl = document.getElementById("introCounter");
        const introAvatarWrap = document.getElementById("introAvatarWrap");
        const navAvatarSlot = document.getElementById("navAvatarSlot");
        const navAvatarImg = document.getElementById("navAvatarImg");
        const navStaggerItems = Array.from(document.querySelectorAll(".nav-stagger"));

        if (!overlay || !nameEl || !stageEl || !ringProgress || !counterEl || !introAvatarWrap || !navAvatarSlot || !navAvatarImg) {
            document.body.classList.remove("intro-active");
            return;
        }

        const finishImmediately = () => {
            overlay.style.display = "none";
            navAvatarImg.style.opacity = "1";
            navStaggerItems.forEach((item) => {
                item.style.opacity = "1";
                item.style.transform = "none";
            });
            document.body.classList.remove("intro-active");
        };

        if (prefersReducedMotion || !hasGsap) {
            finishImmediately();
            return;
        }

        // Build per-letter spans for "Shwet Salvi"
        const fullName = "Shwet Salvi";
        nameEl.textContent = "";
        const letters = [];
        for (const char of fullName) {
            const span = document.createElement("span");
            if (char === " ") {
                span.className = "intro-space";
                span.innerHTML = "&nbsp;";
            } else {
                span.className = "intro-letter";
                span.textContent = char;
                letters.push(span);
            }
            span.setAttribute("aria-hidden", "true");
            nameEl.appendChild(span);
        }

        const radius = 90;
        const circumference = 2 * Math.PI * radius;

        gsap.set(letters, { opacity: 0, y: 28, filter: "blur(6px)" });
        gsap.set(stageEl, { opacity: 0, scale: 0.86 });
        gsap.set(ringProgress, {
            strokeDasharray: circumference,
            strokeDashoffset: circumference,
        });
        gsap.set(navAvatarImg, { opacity: 0 });
        gsap.set(navStaggerItems, { opacity: 0, y: -14 });

        const counterState = { value: 0 };
        const tl = gsap.timeline({
            defaults: { ease: "power3.out" },
        });

        // Phase 1: Staggered per-letter fade-up of "Shwet Salvi"
        tl.to(letters, {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.55,
            stagger: 0.045,
        });

        // Phase 2: Fade out name as profile image and ring appear
        tl.to(
            nameEl,
            {
                opacity: 0,
                y: -18,
                filter: "blur(5px)",
                duration: 0.45,
                ease: "power2.inOut",
            },
            "+=0.25"
        );

        tl.to(
            stageEl,
            {
                opacity: 1,
                scale: 1,
                duration: 0.55,
                ease: "power3.out",
            },
            "<0.12"
        );

        // Phase 3: Ring progress + percentage counter
        tl.addLabel("ringStart", ">-0.1");

        tl.to(
            ringProgress,
            {
                strokeDashoffset: 0,
                duration: 1.35,
                ease: "power2.inOut",
            },
            "ringStart"
        );

        tl.to(
            counterState,
            {
                value: 100,
                duration: 1.35,
                ease: "power2.inOut",
                onUpdate: () => {
                    counterEl.textContent = `${Math.round(counterState.value)}%`;
                },
            },
            "ringStart"
        );

        // Phase 4: Fade ring & counter, then fly avatar to the navbar slot
        tl.to(
            [ringEl, counterEl],
            {
                opacity: 0,
                scale: 0.9,
                duration: 0.3,
                ease: "power2.in",
            },
            "+=0.14"
        );

        tl.add(() => {
            const fromRect = introAvatarWrap.getBoundingClientRect();
            const toRect = navAvatarSlot.getBoundingClientRect();
            const dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
            const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
            const targetScale = fromRect.width > 0 ? toRect.width / fromRect.width : 0.27;

            const flightTl = gsap.timeline();

            flightTl.to(introAvatarWrap, {
                x: dx,
                y: dy,
                scale: targetScale,
                duration: 0.72,
                ease: "power3.inOut",
            });

            flightTl.add(() => {
                gsap.set(navAvatarImg, { opacity: 1 });
                document.body.classList.remove("intro-active");
            });

            flightTl.to(overlay, {
                opacity: 0,
                duration: 0.28,
                ease: "power2.out",
                onComplete: () => {
                    overlay.style.display = "none";
                },
            });

            // Phase 5: After the avatar lands, stagger visible navbar items in one by one
            const visibleNavItems = [];
            const hiddenNavItems = [];
            navStaggerItems.forEach((el) => {
                const style = window.getComputedStyle(el);
                if (el.getClientRects().length > 0 && style.visibility !== "hidden") {
                    visibleNavItems.push(el);
                } else {
                    hiddenNavItems.push(el);
                }
            });

            if (hiddenNavItems.length > 0) {
                gsap.set(hiddenNavItems, { clearProps: "opacity,transform" });
            }

            flightTl.to(
                visibleNavItems,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.42,
                    stagger: 0.08,
                    ease: "power3.out",
                    clearProps: "opacity,transform",
                },
                "<0.05"
            );
        });
    }

    /* ----------------------------------------------------------
       4. Compact Accessible Navigation Dropdown
    ---------------------------------------------------------- */
    function initDropdown() {
        const trigger = document.getElementById("menuTrigger");
        const menu = document.getElementById("dropdownMenu");
        if (!trigger || !menu) return;

        const links = Array.from(menu.querySelectorAll(".dropdown-link"));
        let isOpen = false;
        let activeTl = null;

        const getFocusableElements = () =>
            Array.from(
                menu.querySelectorAll(
                    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
            ).filter((el) => !el.hasAttribute("hidden"));

        const openMenu = () => {
            if (isOpen) return;
            isOpen = true;

            if (activeTl) {
                activeTl.kill();
                activeTl = null;
            }

            menu.hidden = false;
            trigger.setAttribute("aria-expanded", "true");
            trigger.classList.add("is-open");

            if (prefersReducedMotion || !hasGsap) {
                menu.style.opacity = "1";
                menu.style.transform = "scale(1)";
                menu.style.filter = "none";
                links.forEach((link) => {
                    link.style.opacity = "1";
                    link.style.transform = "none";
                });
                if (links[0]) {
                    links[0].focus({ preventScroll: true });
                }
                return;
            }

            gsap.set(menu, {
                transformOrigin: "top right",
                scale: 0.86,
                opacity: 0,
                filter: "blur(8px)",
            });
            gsap.set(links, { opacity: 0, y: -8 });

            activeTl = gsap.timeline({
                onComplete: () => {
                    activeTl = null;
                },
            });

            activeTl.to(menu, {
                scale: 1,
                opacity: 1,
                filter: "blur(0px)",
                duration: 0.28,
                ease: "power3.out",
            });

            activeTl.to(
                links,
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.22,
                    stagger: 0.04,
                    ease: "power2.out",
                },
                0.05
            );

            requestAnimationFrame(() => {
                if (isOpen && links[0]) {
                    links[0].focus({ preventScroll: true });
                }
            });
        };

        const closeMenu = ({ restoreFocus = false } = {}) => {
            if (!isOpen) return;
            isOpen = false;

            if (activeTl) {
                activeTl.kill();
                activeTl = null;
            }

            trigger.setAttribute("aria-expanded", "false");
            trigger.classList.remove("is-open");

            if (restoreFocus) {
                trigger.focus({ preventScroll: true });
            }

            if (prefersReducedMotion || !hasGsap) {
                menu.hidden = true;
                return;
            }

            activeTl = gsap.timeline({
                onComplete: () => {
                    if (!isOpen) {
                        menu.hidden = true;
                    }
                    activeTl = null;
                },
            });

            activeTl.to(links, {
                opacity: 0,
                y: -8,
                duration: 0.16,
                stagger: { each: 0.03, from: "end" },
                ease: "power2.in",
            });

            activeTl.to(
                menu,
                {
                    scale: 0.86,
                    opacity: 0,
                    filter: "blur(8px)",
                    duration: 0.22,
                    ease: "power2.in",
                },
                0.04
            );
        };

        trigger.addEventListener("click", (e) => {
            e.stopPropagation();
            if (isOpen) {
                closeMenu({ restoreFocus: true });
            } else {
                openMenu();
            }
        });

        // Close on link click
        links.forEach((link) => {
            link.addEventListener("click", () => {
                closeMenu({ restoreFocus: false });
            });
        });

        // Close on outside click
        document.addEventListener("pointerdown", (e) => {
            if (!isOpen) return;
            if (menu.contains(e.target) || trigger.contains(e.target)) return;

            const targetIsFocusable =
                e.target instanceof Element &&
                Boolean(e.target.closest('a[href], button, input, select, textarea, [tabindex]'));

            closeMenu({ restoreFocus: !targetIsFocusable && menu.contains(document.activeElement) });
        });

        // Close on Esc + Trap Tab focus inside dropdown
        document.addEventListener("keydown", (e) => {
            if (!isOpen) return;

            if (e.key === "Escape") {
                e.preventDefault();
                closeMenu({ restoreFocus: true });
                return;
            }

            if (e.key === "Tab") {
                const focusable = getFocusableElements();
                if (focusable.length === 0) return;

                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (e.shiftKey) {
                    if (document.activeElement === first || !menu.contains(document.activeElement)) {
                        e.preventDefault();
                        last.focus();
                    }
                } else {
                    if (document.activeElement === last || !menu.contains(document.activeElement)) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            }
        });
    }

    /* ----------------------------------------------------------
       5. Floating Magnetic & Touch Social Links
    ---------------------------------------------------------- */
    function initMagneticSocials() {
        if (prefersReducedMotion || !hasGsap) return;

        const socialGroups = Array.from(document.querySelectorAll(".social-links"));
        if (socialGroups.length === 0) return;

        const maxOffset = 10; // ~8-12px magnetic pull
        const maxTilt = 14;   // subtle 3D tilt in degrees
        const activeRadius = 78;

        const resetIcon = (icon) => {
            icon.classList.remove("is-magnetic-active", "is-touch-active");
            gsap.to(icon, {
                x: 0,
                y: 0,
                rotateX: 0,
                rotateY: 0,
                scale: 1,
                duration: 0.72,
                ease: "elastic.out(1, 0.45)",
                overwrite: "auto",
            });
        };

        socialGroups.forEach((group) => {
            const icons = Array.from(group.querySelectorAll(".social-link"));
            if (icons.length === 0) return;

            group.addEventListener("pointermove", (e) => {
                if (e.pointerType === "touch") return;

                icons.forEach((icon) => {
                    const rect = icon.getBoundingClientRect();
                    const cx = rect.left + rect.width / 2;
                    const cy = rect.top + rect.height / 2;
                    const dx = e.clientX - cx;
                    const dy = e.clientY - cy;
                    const distance = Math.hypot(dx, dy);

                    if (distance < activeRadius) {
                        const proximity = 1 - distance / activeRadius;
                        const normX = Math.max(-1, Math.min(1, dx / (rect.width / 2 + 18)));
                        const normY = Math.max(-1, Math.min(1, dy / (rect.height / 2 + 18)));
                        const strength = 0.55 + 0.45 * proximity;

                        icon.classList.add("is-magnetic-active");
                        gsap.to(icon, {
                            x: normX * maxOffset * strength,
                            y: normY * maxOffset * strength,
                            rotateY: normX * maxTilt,
                            rotateX: -normY * maxTilt,
                            scale: 1.08,
                            transformPerspective: 520,
                            duration: 0.28,
                            ease: "power3.out",
                            overwrite: "auto",
                        });
                    } else if (icon.classList.contains("is-magnetic-active")) {
                        resetIcon(icon);
                    }
                });
            });

            group.addEventListener("pointerleave", () => {
                icons.forEach(resetIcon);
            });

            icons.forEach((icon) => {
                icon.addEventListener("pointerdown", (e) => {
                    if (e.pointerType !== "touch") return;
                    icon.classList.add("is-touch-active");
                    gsap.to(icon, {
                        y: -4,
                        scale: 1.12,
                        duration: 0.2,
                        ease: "power2.out",
                        overwrite: "auto",
                    });
                });

                icon.addEventListener("pointerup", (e) => {
                    if (e.pointerType === "touch") {
                        resetIcon(icon);
                    }
                });

                icon.addEventListener("pointercancel", () => resetIcon(icon));
            });
        });
    }

    /* ----------------------------------------------------------
       6. Tap / Click Support for Education Cards
    ---------------------------------------------------------- */
    function initEducationCards() {
        const eduItems = Array.from(document.querySelectorAll(".edu-item"));
        if (eduItems.length === 0) return;

        const toggleItem = (item) => {
            const willExpand = !item.classList.contains("is-expanded");
            item.classList.toggle("is-expanded", willExpand);
            item.setAttribute("aria-expanded", String(willExpand));
        };

        eduItems.forEach((item) => {
            item.addEventListener("click", () => {
                toggleItem(item);
            });

            item.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleItem(item);
                }
            });
        });
    }

    /* ----------------------------------------------------------
       7. Touch Press Feedback for Skill Cards
    ---------------------------------------------------------- */
    function initTouchCardFeedback() {
        const cards = Array.from(document.querySelectorAll(".skill-card"));
        if (cards.length === 0) return;

        cards.forEach((card) => {
            const release = () => card.classList.remove("is-touch-active");

            card.addEventListener("pointerdown", (e) => {
                if (e.pointerType !== "touch") return;
                card.classList.add("is-touch-active");
            });

            card.addEventListener("pointerup", () => {
                setTimeout(release, 180);
            });
            card.addEventListener("pointercancel", release);
        });
    }

    /* ----------------------------------------------------------
       8. Scroll Reveal Animations (Desktop & Mobile)
    ---------------------------------------------------------- */
    function initScrollReveals() {
        if (prefersReducedMotion || !hasGsap || !("IntersectionObserver" in window)) return;

        const revealGroups = [
            { selector: "#about-me h2, #about-me .about-img, #about-me p, #about-me .btn", stagger: 0.08 },
            { selector: "#skills h2, #skills .skill-card", stagger: 0.06 },
            { selector: "#education h2, #education .section-subtitle, #education .edu-item", stagger: 0.08 },
            { selector: "#projects h2, #projects .project-row", stagger: 0.12 },
            { selector: "#contact .footer-sec", stagger: 0.09 },
        ];

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const section = entry.target;
                    const targets = section._revealTargets;
                    if (!targets || targets.length === 0) {
                        observer.unobserve(section);
                        return;
                    }

                    gsap.to(targets, {
                        opacity: 1,
                        y: 0,
                        duration: 0.55,
                        stagger: section._revealStagger || 0.08,
                        ease: "power3.out",
                        clearProps: "opacity,transform",
                    });
                    observer.unobserve(section);
                });
            },
            { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
        );

        revealGroups.forEach(({ selector, stagger }) => {
            const elements = Array.from(document.querySelectorAll(selector));
            if (elements.length === 0) return;

            const container = elements[0].closest("section, footer");
            if (!container) return;

            gsap.set(elements, { opacity: 0, y: 24 });
            container._revealTargets = elements;
            container._revealStagger = stagger;
            observer.observe(container);
        });
    }

    initIntro();
    initDropdown();
    initMagneticSocials();
    initEducationCards();
    initTouchCardFeedback();
    initScrollReveals();
})();
