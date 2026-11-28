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

  // 2) Smooth scrolling & Active link updates
  const videoNavLinks = document.querySelectorAll(".video-hero-viewport .nav-link, .mobile-nav-link");

  const updateActiveNav = (targetId) => {
    videoNavLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href === "#" + targetId || (targetId === "main" && href === "#home")) {
        link.classList.add("active");
      } else {
        link.classList.remove("active");
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            updateActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-15% 0px -65% 0px", threshold: 0 }
    );

    ["home", "capabilities", "products", "explore", "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  // 3) Mobile Menu Toggle & Overlay
  const burger = document.querySelector(".mobile-burger");
  const overlay = document.getElementById("mobile-menu-overlay");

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

  // 4) Master Web Animations Timeline for Capabilities Section
  const initCapabilitiesAnimation = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const capSection = document.getElementById("capabilities");
    if (!capSection) return;

    let hasRun = false;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasRun) {
            hasRun = true;
            runCapabilitiesTimeline(capSection);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(capSection);

    function runCapabilitiesTimeline(section) {
      const strip = section.querySelector(".cap-strip");
      const rule = section.querySelector(".cap-strip-rule");
      const headline = section.querySelector(".cap-headline");
      const amberWord = section.querySelector(".cap-amber");
      const lede = section.querySelector(".cap-lede");
      const cards = section.querySelectorAll(".cap-card");
      const radar = section.querySelector(".radar-svg");
      const chart = section.querySelector(".chart-svg");
      const report = section.querySelector(".report-svg");

      // Strip items rise
      if (strip) {
        strip.animate(
          [
            { opacity: 0, transform: "translateY(16px)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          { duration: 650, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }

      // Rule after 01 draws
      if (rule) {
        rule.animate(
          [
            { transform: "scaleX(0)", opacity: 0 },
            { transform: "scaleX(1)", opacity: 1 }
          ],
          { duration: 600, delay: 180, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }

      // Headline rises inside fixed mask
      if (headline) {
        headline.animate(
          [
            { opacity: 0, transform: "translateY(100%)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          { duration: 800, delay: 120, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }

      // "Clarity" fades up and glows
      if (amberWord) {
        amberWord.animate(
          [
            { opacity: 0, filter: "drop-shadow(0 0 0 rgba(233,147,30,0))" },
            { opacity: 1, filter: "drop-shadow(0 0 20px rgba(233,147,30,0.45))" }
          ],
          { duration: 900, delay: 240, easing: "ease-out", fill: "forwards" }
        );
      }

      // Lede settles
      if (lede) {
        lede.animate(
          [
            { opacity: 0, transform: "translateY(14px)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          { duration: 750, delay: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }

      // Cards rise in reading order
      cards.forEach((card, index) => {
        card.animate(
          [
            { opacity: 0, transform: "translateY(36px)" },
            { opacity: 1, transform: "translateY(0)" }
          ],
          { duration: 800, delay: 380 + index * 140, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      });

      // Radar pops in from 72%
      if (radar) {
        radar.animate(
          [
            { opacity: 0, transform: "scale(0.72)" },
            { opacity: 1, transform: "scale(1.04)" },
            { opacity: 1, transform: "scale(1)" }
          ],
          { duration: 900, delay: 520, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "forwards" }
        );
      }

      // Chart wipes up
      if (chart) {
        chart.animate(
          [
            { clipPath: "inset(100% 0 0 0)", opacity: 0 },
            { clipPath: "inset(0% 0 0 0)", opacity: 1 }
          ],
          { duration: 850, delay: 660, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }

      // Report sheets wipe in from the left
      if (report) {
        report.animate(
          [
            { clipPath: "inset(0 100% 0 0)", opacity: 0 },
            { clipPath: "inset(0 0% 0 0)", opacity: 1 }
          ],
          { duration: 850, delay: 800, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "forwards" }
        );
      }
    }
  };

  initCapabilitiesAnimation();

});
