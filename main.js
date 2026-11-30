document.addEventListener("DOMContentLoaded", () => {
  // 2) Smooth scrolling & Active link updates
  const videoNavLinks = document.querySelectorAll(".site-navigation .nav-link, .mobile-nav-link");

  const navigation = document.querySelector(".site-navigation");
  const updateGlass = () => navigation.classList.toggle("scrolled", window.scrollY > 16);
  updateGlass();
  window.addEventListener("scroll", updateGlass, { passive: true });

  const updateActiveNav = (targetId) => {
    videoNavLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href === "#" + targetId || (targetId === "main" && href === "#home")) {
        link.classList.add("active");
        link.setAttribute("aria-current", "location");
      } else {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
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

    ["home", "capabilities", "products", "about", "clients", "contact"].forEach((id) => {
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
    overlay.inert = false;
    overlay.removeAttribute("hidden");
    document.body.classList.add("menu-open");
    overlay.querySelector("a").focus();
  };

  const closeMobileMenu = () => {
    if (!overlay || !burger) return;
    burger.setAttribute("aria-expanded", "false");
    overlay.inert = true;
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
      if (e.key === "Tab" && !overlay.hidden) {
        const links = overlay.querySelectorAll("a");
        if (!e.shiftKey && document.activeElement === links[links.length - 1]) {
          e.preventDefault();
          burger.focus();
        } else if (e.shiftKey && document.activeElement === burger) {
          e.preventDefault();
          links[links.length - 1].focus();
        }
      }
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
        closeMobileMenu();
        burger.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 840 && burger.getAttribute("aria-expanded") === "true") {
        closeMobileMenu();
      }
    });
  }

  const showcase = document.querySelector(".solutions-showcase");
  if (showcase && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        target.classList.toggle("in-view", isIntersecting);
        if (isIntersecting) {
          target.classList.add("reveal-now");
          target.classList.remove("await-reveal");
        }
      }
    }, {threshold: 0.08});
    showcase.querySelectorAll(":scope > p, h2, .solution-panel").forEach(el => {
      el.classList.add("await-reveal");
      observer.observe(el);
    });
    if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
      showcase.querySelectorAll(".solution-panel").forEach(card => {
        let frame = 0;
        let x, y;
        card.addEventListener("pointermove", event => {
          x = event.clientX;
          y = event.clientY;
          if (frame) return;
          frame = requestAnimationFrame(() => {
            const bounds = card.getBoundingClientRect();
            card.style.setProperty("--x", (x - bounds.left) + "px");
            card.style.setProperty("--y", (y - bounds.top) + "px");
            frame = 0;
          });
        });
      });
    }
  }

  // 5) Clients Section — in-view observer
  const clientsSection = document.getElementById("clients");
  if (clientsSection && "IntersectionObserver" in window) {
    const clientsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            clientsSection.classList.add("in-view");
            clientsObserver.unobserve(clientsSection);
          }
        });
      },
      { threshold: 0.1 }
    );
    clientsObserver.observe(clientsSection);
  }

  const video = document.querySelector(".bg-video");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function updatePlayback() {
    if (motion.matches) video.pause();
    else video.play().catch(() => {});
  }
  motion.addEventListener("change", updatePlayback);
  updatePlayback();
});
