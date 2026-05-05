/* ============================================================
   HOFIT COSMETICS — Interactions
   Scroll reveals · 3D tilt · counters · header · mobile menu · etc.
   ============================================================ */

(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Year in footer
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- Header: scrolled state + back-to-top ---------- */
    const header = document.getElementById('header');
    const backTop = document.querySelector('.back-to-top');
    const onScroll = () => {
        if (header) {
            if (window.scrollY > 24) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        }
        if (backTop) {
            if (window.scrollY > 600) backTop.classList.add('visible');
            else backTop.classList.remove('visible');
        }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Mobile menu ---------- */
    const toggle = document.querySelector('.menu-toggle');
    const mobile = document.getElementById('mobile-menu');

    if (toggle && mobile) {
        const openMenu = (open) => {
            toggle.setAttribute('aria-expanded', String(open));
            mobile.hidden = !open;
            document.body.style.overflow = open ? 'hidden' : '';
        };
        toggle.addEventListener('click', () => {
            const isOpen = toggle.getAttribute('aria-expanded') === 'true';
            openMenu(!isOpen);
        });
        // Close on link click
        mobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => openMenu(false)));
        // Close on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') openMenu(false);
        });
        // Close when resizing back to desktop
        window.addEventListener('resize', () => {
            if (window.innerWidth > 980 && toggle.getAttribute('aria-expanded') === 'true') openMenu(false);
        });
    }

    /* ---------- Reveal on scroll ---------- */
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -80px 0px', threshold: 0.05 });
        revealEls.forEach(el => io.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('is-visible'));
    }

    /* ---------- Animated counters ---------- */
    const counters = document.querySelectorAll('.stat-num[data-count]');
    if ('IntersectionObserver' in window) {
        const cio = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    cio.unobserve(entry.target);
                }
            });
        }, { threshold: 0.4 });
        counters.forEach(c => cio.observe(c));
    } else {
        counters.forEach(c => { c.textContent = c.dataset.count; });
    }

    function animateCount(el) {
        const target = parseInt(el.dataset.count, 10) || 0;
        if (prefersReducedMotion) { el.textContent = target.toLocaleString('he-IL'); return; }
        const duration = 1600;
        const start = performance.now();
        const tick = (now) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(target * eased);
            el.textContent = val.toLocaleString('he-IL');
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    /* ---------- 3D Tilt (RTL-safe) ---------- */
    const tiltEls = document.querySelectorAll('[data-tilt]');
    if (!prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
        tiltEls.forEach(el => {
            const inner = el.querySelector('.tilt-inner') || el;
            let rect;

            const onEnter = () => { rect = el.getBoundingClientRect(); inner.style.transition = 'transform .12s linear'; };
            const onMove = (e) => {
                if (!rect) rect = el.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                const rotY = (x - 0.5) * -16;
                const rotX = (y - 0.5) * 12;
                inner.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`;
            };
            const onLeave = () => {
                inner.style.transition = 'transform .6s cubic-bezier(.22,.9,.36,1)';
                inner.style.transform = '';
                rect = null;
            };

            el.addEventListener('mouseenter', onEnter);
            el.addEventListener('mousemove', onMove);
            el.addEventListener('mouseleave', onLeave);
        });
    }

    /* ---------- Hero card subtle parallax on scroll ---------- */
    const heroCard = document.querySelector('.tilt-card');
    if (heroCard && !prefersReducedMotion) {
        const heroSection = document.getElementById('hero');
        let raf = null;
        const onHeroScroll = () => {
            if (raf) return;
            raf = requestAnimationFrame(() => {
                const rect = heroSection.getBoundingClientRect();
                if (rect.bottom < 0 || rect.top > window.innerHeight) { raf = null; return; }
                const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
                heroCard.style.transform = `rotateY(${-12 + progress * 6}deg) rotateX(${6 - progress * 4}deg) translateY(${progress * -30}px)`;
                raf = null;
            });
        };
        window.addEventListener('scroll', onHeroScroll, { passive: true });
    }

    /* ---------- Floating shapes mouse parallax (desktop) ---------- */
    const shapes = document.querySelectorAll('.floating-shapes .shape');
    if (shapes.length && !prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
        let mx = 0, my = 0, tx = 0, ty = 0;
        document.addEventListener('mousemove', (e) => {
            mx = (e.clientX / window.innerWidth - 0.5) * 2;
            my = (e.clientY / window.innerHeight - 0.5) * 2;
        });
        const lerp = (a, b, t) => a + (b - a) * t;
        const tick = () => {
            tx = lerp(tx, mx, 0.06);
            ty = lerp(ty, my, 0.06);
            shapes.forEach((s, i) => {
                const depth = (i + 1) * 8;
                s.style.transform = `translate(${tx * depth}px, ${ty * depth}px)`;
            });
            requestAnimationFrame(tick);
        };
        tick();
    }

    /* ---------- Smooth scroll with header offset ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            const id = a.getAttribute('href');
            if (!id || id === '#') return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            const headerH = header ? header.offsetHeight : 0;
            const y = target.getBoundingClientRect().top + window.scrollY - headerH - 8;
            window.scrollTo({ top: y, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    });

    /* ---------- Back to top click ---------- */
    if (backTop) {
        backTop.removeAttribute('hidden');
        backTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    /* ---------- FAQ: only one open at a time (optional, smoother UX) ---------- */
    const faqs = document.querySelectorAll('.faq-item');
    faqs.forEach(item => {
        item.addEventListener('toggle', () => {
            if (item.open) {
                faqs.forEach(other => { if (other !== item) other.open = false; });
            }
        });
    });

    /* ---------- Active nav link highlight ---------- */
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-list a, .mobile-menu a');
    if ('IntersectionObserver' in window && sections.length) {
        const so = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;
                    navLinks.forEach(a => {
                        const matches = a.getAttribute('href') === `#${id}`;
                        a.style.color = matches ? 'var(--c-wine)' : '';
                    });
                }
            });
        }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
        sections.forEach(s => so.observe(s));
    }

    /* ---------- Hero title line entrance ---------- */
    const heroLines = document.querySelectorAll('.hero-title .line');
    if (heroLines.length && !prefersReducedMotion) {
        heroLines.forEach((line, i) => {
            line.style.opacity = '0';
            line.style.transform = 'translateY(80%)';
            line.style.transition = `opacity .9s cubic-bezier(.22,.9,.36,1) ${0.1 + i * 0.12}s, transform .9s cubic-bezier(.22,.9,.36,1) ${0.1 + i * 0.12}s`;
        });
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                heroLines.forEach(line => {
                    line.style.opacity = '1';
                    line.style.transform = 'translateY(0)';
                });
            });
        });
    }
})();
