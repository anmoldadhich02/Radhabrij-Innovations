document.addEventListener("DOMContentLoaded", () => {
  // 1) Stats Counter animation
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  const statCards = document.querySelectorAll(".stat-card");
  let animated = false;

  const animateStats = () => {
    if (animated) return;
    animated = true;

    statCards.forEach((card, i) => {
      const target = parseFloat(card.dataset.target) || 0;
      const suffix = card.dataset.suffix || "";
      const decimals = parseInt(card.dataset.decimals, 10) || 0;
      const valueEl = card.querySelector(".stat-value");
      if (!valueEl) return;

      const duration = 1500 + i * 80;
      const startOffset = 480 + i * 90;

      setTimeout(() => {
        const startTime = performance.now();

        const tick = (now) => {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = easeOutCubic(progress);
          const current = eased * target;

          valueEl.textContent = current.toFixed(decimals) + suffix;

          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            valueEl.textContent = target.toFixed(decimals) + suffix;
          }
        };

        requestAnimationFrame(tick);
      }, startOffset);
    });
  };

  const footer = document.querySelector(".stats-footer");
  if (footer && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateStats();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(footer);
  } else {
    animateStats();
  }

  // 2) Desktop & Mobile Navigation Active link switching
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        navLinks.forEach((l) => {
          if (l.getAttribute("href") === href) {
            l.classList.add("active");
          } else {
            l.classList.remove("active");
          }
        });
      }
    });
  });

  // 3) Mobile Menu Toggle & Overlay
  const burger = document.querySelector(".mobile-burger");
  const overlay = document.getElementById("mobile-menu-overlay");
  const menuSheet = document.getElementById("mobile-menu");

  const openMobileMenu = () => {
    if (!overlay || !burger) return;
    burger.setAttribute("aria-expanded", "true");
    overlay.removeAttribute("hidden");
    document.body.classList.add("menu-open");
  };

  const closeMobileMenu = () => {
    if (!overlay || !burger) return;
    burger.setAttribute("aria-expanded", "false");
    overlay.setAttribute("hidden", "");
    document.body.classList.remove("menu-open");
  };

  if (burger && overlay) {
    burger.addEventListener("click", () => {
      const isExpanded = burger.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        closeMobileMenu();
      }
    });

    document.querySelectorAll(".mobile-nav-link, .mobile-sign-in").forEach((l) => {
      l.addEventListener("click", () => {
        closeMobileMenu();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        closeMobileMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 720 && burger.getAttribute("aria-expanded") === "true") {
        closeMobileMenu();
      }
    });
  }
});
