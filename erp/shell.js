// =========================================================================
// RADHABRIJ ERP SHOWCASE HOST CONTROLLER
// Manages device state, expand mode, theme toggle, workflow tabs & iframe bridge
// =========================================================================

document.addEventListener("DOMContentLoaded", () => {
  const device = document.getElementById("device");
  const phoneChassis = document.getElementById("phone-chassis");
  const expandBtn = document.getElementById("expand");
  const themeBtn = document.getElementById("theme");
  const resetBtn = document.getElementById("reset-demo-btn");
  const iframe = document.getElementById("erp-iframe");

  // Mobile Navigation Drawer Toggle
  const burger = document.querySelector(".mobile-burger");
  const overlay = document.getElementById("mobile-menu-overlay");

  if (burger && overlay) {
    function toggleMobileMenu(open) {
      const isExpanded = open !== undefined ? open : burger.getAttribute("aria-expanded") !== "true";
      burger.setAttribute("aria-expanded", String(isExpanded));
      overlay.hidden = !isExpanded;
      document.body.classList.toggle("menu-open", isExpanded);
    }

    burger.addEventListener("click", () => toggleMobileMenu());
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.classList.contains("mobile-nav-link") || e.target.classList.contains("mobile-sign-in")) {
        toggleMobileMenu(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !overlay.hidden) {
        toggleMobileMenu(false);
      }
    });
  }

  // Expand / Collapse Fullscreen Mode
  function setExpanded(isOpen) {
    if (!device || !expandBtn) return;
    device.classList.toggle("expanded", isOpen);
    expandBtn.setAttribute("aria-pressed", String(isOpen));
    expandBtn.textContent = isOpen ? "Collapse" : "Expand";
  }

  if (expandBtn) {
    expandBtn.addEventListener("click", () => {
      setExpanded(!device.classList.contains("expanded"));
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && device?.classList.contains("expanded")) {
      setExpanded(false);
    }
  });

  // Dark / Light Theme Toggle in Frame
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const isDark = themeBtn.getAttribute("aria-pressed") === "true";
      const nextDark = !isDark;
      themeBtn.setAttribute("aria-pressed", String(nextDark));
      themeBtn.textContent = nextDark ? "Light Mode" : "Dark Mode";
      iframe?.contentWindow?.postMessage("toggle-theme", "*");
    });
  }

  // Reset Demo Action
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (confirm("Reset demo data? All simulated sales and customer edits will be restored to initial showroom state.")) {
        iframe?.contentWindow?.postMessage("reset-demo", "*");
      }
    });
  }

  // =======================================================================
  // Interactive Workflow Explorer Tab Controller
  // =======================================================================
  const tabButtons = document.querySelectorAll(".workflow-tab-btn");
  const tabPanels = document.querySelectorAll(".workflow-panel");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.target;
      if (!targetId) return;

      // Update button active state
      tabButtons.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });

      // Update panel visibility
      tabPanels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === targetId);
      });
    });
  });

  // Launch in Smartphone Action
  const launchButtons = document.querySelectorAll(".launch-workflow-btn");
  launchButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.dataset.launch;
      if (targetTab && iframe?.contentWindow) {
        // Send switch-tab instruction to ERP app
        iframe.contentWindow.postMessage({ action: "switch-tab", tab: targetTab }, "*");
      }

      // Smooth scroll to smartphone
      if (device) {
        device.scrollIntoView({ behavior: "smooth", block: "center" });

        // Highlight flash on phone chassis
        if (phoneChassis) {
          phoneChassis.style.transition = "box-shadow 0.3s ease";
          phoneChassis.style.boxShadow = "0 0 0 2px #A7CBFF, 0 0 50px rgba(52, 94, 196, 0.7)";
          setTimeout(() => {
            phoneChassis.style.boxShadow = "";
          }, 1000);
        }
      }
    });
  });
});

