(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------- Ember particle canvas ----------------
  function initEmbers() {
    const canvas = document.getElementById("ember-canvas");
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext("2d");
    const hero = canvas.closest(".hero-section");
    let width, height, particles;

    function resize() {
      width = canvas.width = hero.offsetWidth;
      height = canvas.height = hero.offsetHeight;
    }

    function makeParticle() {
      return {
        x: Math.random() * width,
        y: height + Math.random() * 40,
        r: 1 + Math.random() * 2.2,
        speed: 0.25 + Math.random() * 0.6,
        drift: (Math.random() - 0.5) * 0.4,
        alpha: 0.15 + Math.random() * 0.5,
        flicker: Math.random() * 0.02
      };
    }

    function initParticles() {
      const count = Math.max(30, Math.floor((width * height) / 22000));
      particles = Array.from({ length: count }, makeParticle);
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.speed;
        p.x += p.drift;
        p.alpha += (Math.random() - 0.5) * p.flicker;
        p.alpha = Math.max(0.05, Math.min(0.75, p.alpha));

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(204, 0, 0, ${p.alpha})`;
        ctx.shadowColor = "rgba(255, 40, 40, 0.6)";
        ctx.shadowBlur = 6;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    resize();
    initParticles();
    tick();
    window.addEventListener("resize", () => {
      resize();
      initParticles();
    });
  }

  // ---------------- Scroll reveal ----------------
  function initReveal(selector) {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;
    if (reduceMotion) {
      els.forEach(el => el.classList.add("in-view"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });
    els.forEach(el => observer.observe(el));
  }

  // ---------------- Card tilt ----------------
  function initTilt() {
    if (reduceMotion) return;
    const grid = document.getElementById("product-grid");
    if (!grid) return;

    grid.addEventListener("mousemove", (e) => {
      const card = e.target.closest(".card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = ((y / rect.height) - 0.5) * -8;
      const rotateY = ((x / rect.width) - 0.5) * 8;
      card.style.transform = `translateY(-6px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    grid.addEventListener("mouseleave", (e) => {
      grid.querySelectorAll(".card").forEach(card => {
        card.style.transform = "";
      });
    }, true);

    grid.addEventListener("mouseout", (e) => {
      const card = e.target.closest(".card");
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transform = "";
      }
    });
  }

  // ---------------- Header shrink on scroll ----------------
  function initHeaderShrink() {
    const header = document.querySelector("header");
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initEmbers();
    initReveal(".reveal");
    initHeaderShrink();
    initTilt();
  });

  // Product cards are injected after DOMContentLoaded by cart.js
  document.addEventListener("products-rendered", () => {
    initReveal(".reveal-card");
  });
})();
