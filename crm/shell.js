// =========================================================================
// RADHABRIJ CRM SHOWCASE HOST CONTROLLER
// Manages device state, expand mode, theme toggle, workflows & simulation triggers
// =========================================================================

document.addEventListener("DOMContentLoaded", () => {
  const device = document.getElementById("device");
  const phoneChassis = document.getElementById("phone-chassis");
  const expandBtn = document.getElementById("crm-expand-btn");
  const themeBtn = document.getElementById("crm-theme-btn");
  const resetBtn = document.getElementById("crm-reset-btn");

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
      const currentTheme = device.getAttribute("data-phone-theme") || "dark";
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      device.setAttribute("data-phone-theme", nextTheme);
      themeBtn.setAttribute("aria-pressed", String(nextTheme === "dark"));
      themeBtn.textContent = nextTheme === "dark" ? "Light Mode" : "Dark Mode";
      
      // Sync internal toggle buttons if any
      document.querySelectorAll("[data-set-phone-theme]").forEach(btn => {
        btn.setAttribute("aria-pressed", String(btn.dataset.setPhoneTheme === nextTheme));
      });
    });
  }

  // Reset Demo Action
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      if (confirm("Reset CRM demo data? All simulated leads, calls and notes will be restored to default showroom state.")) {
        if (typeof seed === "function") {
          data = seed();
          serial = 10;
          if (typeof call !== "undefined" && call) {
            clearInterval(callTimer);
            call = null;
          }
          if (typeof render === "function") render("home");
          if (typeof renderAgent === "function") renderAgent();
          if (typeof notify === "function") notify("Demo data restored to initial factory state");
        }
      }
    });
  }

  // =======================================================================
  // INTERACTIVE WORKFLOW EXPLORER
  // =======================================================================
  const workflowTabs = document.querySelectorAll(".workflow-tab-btn");
  const workflowPanels = document.querySelectorAll(".workflow-panel");

  function switchWorkflow(targetId) {
    workflowTabs.forEach(btn => {
      const isTarget = btn.dataset.workflow === targetId;
      btn.classList.toggle("active", isTarget);
      btn.setAttribute("aria-selected", String(isTarget));
    });

    workflowPanels.forEach(panel => {
      const isTarget = panel.id === `panel-${targetId}`;
      panel.classList.toggle("active", isTarget);
      panel.hidden = !isTarget;
    });
  }

  workflowTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      switchWorkflow(tab.dataset.workflow);
    });
  });

  // Action Buttons: "Simulate in Smartphone"
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-workflow-action]");
    if (!btn) return;

    const action = btn.dataset.workflowAction;
    
    // Smooth scroll to phone
    device?.scrollIntoView({ behavior: "smooth", block: "center" });

    // Flash chassis
    if (phoneChassis) {
      phoneChassis.classList.remove("highlight-flash");
      void phoneChassis.offsetWidth;
      phoneChassis.classList.add("highlight-flash");
    }

    setTimeout(() => {
      if (action === "99acres" && typeof receive === "function") {
        receive("99acres");
      } else if (action === "magicbricks" && typeof receive === "function") {
        receive("Magicbricks");
      } else if (action === "housing" && typeof receive === "function") {
        receive("Housing.com");
      } else if (action === "assign") {
        if (typeof phoneSwitchWorkspace === "function") {
          phoneSwitchWorkspace("admin");
        }
        const unassigned = data.leads.find(l => !l.agent) || data.leads[0];
        if (unassigned && typeof phoneAssignOpen === "function") {
          selected = unassigned.id;
          if (typeof render === "function") render("detail");
          phoneAssignOpen(unassigned);
        }
      } else if (action === "call") {
        const lead = data.leads.find(l => l.agent) || data.leads[0];
        if (lead) {
          if (typeof openAgent === "function") {
            openAgent(lead.agent || "Priya Sharma", "detail");
          }
          agentLead = lead.id;
          if (typeof startCall === "function") {
            startCall("agent", lead.id);
          }
        }
      } else if (action === "gps") {
        if (typeof phoneSwitchWorkspace === "function") {
          phoneSwitchWorkspace("admin");
        }
        if (typeof render === "function") {
          render("gps");
        }
        data.gps.sharing = true;
        data.gps.offline = false;
        if (typeof playRoute === "function") {
          playRoute();
        }
      } else if (action === "whatsapp") {
        const lead = data.leads[0];
        if (lead && typeof chatOpenThread === "function") {
          chatOpenThread("admin", lead.id, lead.agent || "Admin");
        }
      }
    }, 400);
  });
});
