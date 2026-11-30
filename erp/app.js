// =========================================================================
// LOTUS ERP — MOBILE APPLICATION CONTROLLER & RENDER ENGINE
// Implements verified modules: Dashboard, POS Billing, Inventory, Reports,
// Manufacturing, Fabric Rolls, Custom Orders, OTP Delivery, Role Switcher
// =========================================================================

(function() {
  const ERP = window.LotusERP;
  let currentTab = 'dashboard';
  let activeRole = 'Owner';
  let cartItems = [];
  let barcodeModalOpen = false;

  const rolesList = ['Owner', 'Manager', 'Accountant', 'Sales', 'Warehouse'];

  // DOM Elements
  const viewport = document.getElementById('screen-viewport');
  const roleBadge = document.getElementById('current-role-label');
  const tabButtons = document.querySelectorAll('.tab-btn');
  const toastEl = document.getElementById('app-toast');
  const toastText = document.getElementById('toast-message');
  const toastIcon = document.getElementById('toast-icon');

  function showToast(msg, type = 'success') {
    if (!toastEl) return;
    toastText.textContent = msg;
    toastIcon.className = 'toast-icon ' + type;
    toastIcon.textContent = type === 'success' ? '✓' : (type === 'error' ? '✕' : 'ℹ');
    toastEl.classList.add('show');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2800);
  }

  window.showAppToast = showToast;

  function setRole(newRole) {
    activeRole = newRole;
    if (roleBadge) roleBadge.textContent = newRole;
    showToast(`Switched view to ${newRole} mode`, 'info');
    renderCurrentTab();
  }

  window.switchAppRole = function() {
    const nextIdx = (rolesList.indexOf(activeRole) + 1) % rolesList.length;
    setRole(rolesList[nextIdx]);
  };

  // Switch Tab
  function switchTab(tabKey) {
    currentTab = tabKey;
    tabButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabKey);
    });
    renderCurrentTab();
  }

  window.switchAppTab = switchTab;

  // Render Engine
  function renderCurrentTab() {
    if (!viewport) return;
    const state = ERP.getState();

    switch (currentTab) {
      case 'dashboard':
        renderDashboard(state);
        break;
      case 'billing':
        renderBilling(state);
        break;
      case 'inventory':
        renderInventory(state);
        break;
      case 'reports':
        renderReports(state);
        break;
      case 'more':
        renderMore(state);
        break;
    }
  }

  // 1. DASHBOARD MODULE
  function renderDashboard(state) {
    const d = ERP.computeDashboard();
    const canViewFinancials = ERP.checkPermission(activeRole, 'dashboard_view');

    viewport.innerHTML = `
      <div class="section-title-row">
        <span class="section-title">Overview</span>
        <span class="section-action" onclick="window.switchAppRole()">Role: ${activeRole} ▾</span>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">Today's Sales</span>
          <span class="kpi-value">${canViewFinancials ? ERP.inr(d.today_sales) : '••••••'}</span>
          <span class="kpi-trend positive">↑ 18.4% vs last wk</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Today's Profit</span>
          <span class="kpi-value">${canViewFinancials ? ERP.inr(d.today_profit) : '••••••'}</span>
          <span class="kpi-trend positive">Net margin 42%</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Inventory Value</span>
          <span class="kpi-value">${ERP.inr(d.inventory_value)}</span>
          <span class="kpi-trend neutral">${d.total_products} items</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Low Stock Alert</span>
          <span class="kpi-value" style="color: ${d.low_stock_count > 0 ? 'var(--warning)' : 'inherit'};">${d.low_stock_count}</span>
          <span class="kpi-trend warning">Reorder required</span>
        </div>
      </div>

      <!-- Quick Action Strip -->
      <div class="section-title-row">
        <span class="section-title">Quick Actions</span>
      </div>
      <div class="quick-action-strip">
        <button class="action-pill-btn" onclick="window.switchAppTab('billing')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
          New Sale
        </button>
        <button class="action-pill-btn" onclick="window.openDeliverySheet()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-2 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>
          Deliveries (${state.deliveries.filter(dl => dl.status !== 'Delivered').length})
        </button>
        <button class="action-pill-btn" onclick="window.openManufacturingSheet()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l-5.5 9h11zM12 22l5.5-9h-11z"/></svg>
          Batch Mfg
        </button>
        <button class="action-pill-btn" onclick="window.openRollsSheet()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
          Roll Cuts
        </button>
      </div>

      <!-- Weekly Sales Trend Line Chart (SVG) -->
      <div class="glass-card">
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <div>
            <span style="font-size: 11px; font-weight: 600; color: var(--text-muted); text-transform: uppercase;">Weekly Revenue Velocity</span>
            <div style="font-size: 17px; font-weight: 750; color: var(--text-main);">${ERP.inr(d.monthly_sales)} MTD</div>
          </div>
          <span style="font-size: 11px; font-weight: 700; color: var(--success); background: var(--success-bg); padding: 3px 8px; border-radius: 6px;">+24.6%</span>
        </div>
        <div class="chart-container">
          <svg class="chart-svg" viewBox="0 0 300 80" preserveAspectRatio="none">
            <defs>
              <linearGradient id="chart-glow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#447BD1" stop-opacity="0.35"/>
                <stop offset="100%" stop-color="#447BD1" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <path d="M 0,65 Q 40,48 80,55 T 160,25 T 230,35 T 300,12 L 300,80 L 0,80 Z" fill="url(#chart-glow)"/>
            <path d="M 0,65 Q 40,48 80,55 T 160,25 T 230,35 T 300,12" fill="none" stroke="#447BD1" stroke-width="3" stroke-linecap="round"/>
            <circle cx="160" cy="25" r="4" fill="#447BD1" stroke="#FFF" stroke-width="2"/>
            <circle cx="300" cy="12" r="4.5" fill="#447BD1" stroke="#FFF" stroke-width="2.5"/>
          </svg>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 10px; color: var(--text-subtle); margin-top: 4px;">
          <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Today</span>
        </div>
      </div>

      <!-- Recent Invoices List -->
      <div class="section-title-row">
        <span class="section-title">Recent Invoices</span>
        <span class="section-action" onclick="window.switchAppTab('reports')">View All</span>
      </div>
      <div class="glass-card" style="padding: 6px 16px;">
        ${d.recent_invoices.map(inv => `
          <div class="data-row">
            <div class="data-row-main">
              <div class="data-avatar">${inv.kind === 'sale' ? '₹' : '📦'}</div>
              <div>
                <div class="data-title">${inv.invoice_number} · ${inv.customer_name}</div>
                <div class="data-subtitle">${inv.items.length} items · ${inv.payment_method} · ${inv.created_at.slice(11, 16)}</div>
              </div>
            </div>
            <div class="data-side">
              <div class="data-primary-val">${ERP.inr(inv.total)}</div>
              <span class="status-badge ${inv.balance_due === 0 ? 'paid' : 'in-production'}">
                ${inv.balance_due === 0 ? 'Paid' : 'Due ' + ERP.inr(inv.balance_due)}
              </span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // 2. POS & BILLING MODULE
  function renderBilling(state) {
    const canCreateInvoice = ERP.checkPermission(activeRole, 'invoices_create');
    const { subtotal, tax, total } = ERP.computeInvoiceTotals(cartItems);

    viewport.innerHTML = `
      <div class="section-title-row">
        <span class="section-title">New POS Tax Invoice</span>
        <span class="section-action" onclick="window.clearCart()">Clear</span>
      </div>

      <!-- Customer Selector & Barcode Quick Trigger -->
      <div class="glass-card" style="padding: 12px 14px; margin-bottom: 10px;">
        <div style="display: flex; gap: 8px; align-items: center;">
          <div style="flex: 1;">
            <label class="form-label" style="margin-bottom: 2px;">Customer / B2B Party</label>
            <select id="billing-customer-select" class="form-select" style="padding: 8px 10px; font-size: 13px;">
              <option value="">Walk-in Retail Customer</option>
              ${state.parties.map(p => `
                <option value="${p.id}">${p.name} (${p.phone})</option>
              `).join('')}
            </select>
          </div>
          <button class="btn-secondary" style="height: 38px; margin-top: 16px; display: flex; align-items: center; gap: 4px;" onclick="window.simulateBarcodeScan()">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M4 6h2v12H4zm3 0h1v12H7zm3 0h2v12h-2zm4 0h1v12h-1zm3 0h3v12h-3zm-9 14h2v2H8zm4 0h2v2h-2zm-8-2h16v2H4z"/></svg>
            Scan
          </button>
        </div>
      </div>

      <!-- Product Catalogue Quick Add Tiles -->
      <div class="section-title-row">
        <span class="section-title">Catalog Items</span>
        <span class="section-action">${state.products.length} Products</span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px;">
        ${state.products.map(p => {
          const inCart = cartItems.find(c => c.product_id === p.id);
          const isOutOfStock = p.stock <= 0;
          return `
            <div class="glass-card interactive" style="padding: 10px 12px; margin-bottom: 0; border-color: ${inCart ? 'var(--accent-primary)' : 'var(--glass-border)'};" onclick="window.toggleCartItem('${p.id}')">
              <div style="font-size: 12.5px; font-weight: 700; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.name}</div>
              <div style="display: flex; justify-content: space-between; align-items: baseline; margin-top: 4px;">
                <span style="font-size: 13.5px; font-weight: 800; color: var(--text-accent);">${ERP.inr(p.selling_price)}</span>
                <span style="font-size: 10px; font-weight: 600; color: ${isOutOfStock ? 'var(--danger)' : 'var(--text-muted)'};">
                  ${isOutOfStock ? 'OUT OF STOCK' : p.stock + ' ' + p.unit}
                </span>
              </div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px;">
                <span style="font-size: 9.5px; background: rgba(68,123,209,0.1); color: var(--accent-primary); padding: 2px 5px; border-radius: 4px;">GST ${p.gst_rate}%</span>
                <span style="font-size: 11px; font-weight: 700; color: var(--accent-primary);">${inCart ? `In Cart (${inCart.quantity})` : '+ Add'}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Active Cart Table -->
      <div class="section-title-row">
        <span class="section-title">Invoice Items (${cartItems.length})</span>
      </div>
      <div class="glass-card" style="padding: 8px 14px; margin-bottom: 80px;">
        ${cartItems.length === 0 ? `
          <div style="text-align: center; padding: 24px 0; color: var(--text-subtle);">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" style="opacity: 0.3; margin-bottom: 6px;"><path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/></svg>
            <p style="font-size: 12.5px; font-weight: 600;">No items in cart</p>
            <p style="font-size: 11px;">Tap any product above or scan barcode</p>
          </div>
        ` : `
          ${cartItems.map(it => `
            <div class="data-row">
              <div style="flex: 1;">
                <div class="data-title">${it.name}</div>
                <div class="data-subtitle">${ERP.inr(it.price)} ea · GST ${it.gst_rate}%</div>
              </div>
              <div style="display: flex; align-items: center; gap: 8px;">
                <button class="btn-secondary" style="padding: 2px 8px; font-size: 14px;" onclick="window.updateCartQty('${it.product_id}', -1)">−</button>
                <span style="font-size: 13.5px; font-weight: 700; min-width: 20px; text-align: center;">${it.quantity}</span>
                <button class="btn-secondary" style="padding: 2px 8px; font-size: 14px;" onclick="window.updateCartQty('${it.product_id}', 1)">+</button>
                <div style="width: 65px; text-align: right; font-weight: 750; font-size: 13px;">${ERP.inr(it.price * it.quantity)}</div>
              </div>
            </div>
          `).join('')}

          <div style="margin-top: 12px; padding-top: 10px; border-top: 1px dashed var(--glass-border-subtle); font-size: 12px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px; color: var(--text-muted);">
              <span>Taxable Subtotal</span><span>${ERP.inr(subtotal)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 6px; color: var(--text-muted);">
              <span>Applicable GST (CGST + SGST)</span><span>${ERP.inr(tax)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 14.5px; font-weight: 800; color: var(--text-main);">
              <span>Grand Total</span><span style="color: var(--accent-primary);">${ERP.inr(total)}</span>
            </div>
          </div>
        `}
      </div>

      <!-- Sticky Floating Checkout Bar -->
      ${cartItems.length > 0 ? `
        <div class="cart-checkout-bar">
          <div class="cart-summary-text">
            <small>${cartItems.reduce((a, c) => a + c.quantity, 0)} items · incl. GST</small>
            <strong>${ERP.inr(total)}</strong>
          </div>
          <button class="btn-primary" style="width: auto; padding: 10px 22px;" onclick="window.openCheckoutSheet(${total})" ${!canCreateInvoice ? 'disabled' : ''}>
            ${canCreateInvoice ? 'Generate Invoice →' : 'No Permission'}
          </button>
        </div>
      ` : ''}
    `;
  }

  // Cart Handlers
  window.toggleCartItem = function(prodId) {
    const state = ERP.getState();
    const prod = state.products.find(p => p.id === prodId);
    if (!prod) return;

    if (prod.stock <= 0) {
      showToast(`Cannot add ${prod.name}: Out of Stock`, 'error');
      return;
    }

    const existing = cartItems.find(c => c.product_id === prodId);
    if (existing) {
      if (existing.quantity >= prod.stock) {
        showToast(`Stock limit reached for ${prod.name} (${prod.stock} avail)`, 'error');
        return;
      }
      existing.quantity += 1;
    } else {
      cartItems.push({
        product_id: prod.id,
        name: prod.name,
        price: prod.selling_price,
        quantity: 1,
        gst_rate: prod.gst_rate,
        discount: 0
      });
    }
    showToast(`Added ${prod.name} to invoice`);
    renderBilling(state);
  };

  window.updateCartQty = function(prodId, delta) {
    const state = ERP.getState();
    const prod = state.products.find(p => p.id === prodId);
    const item = cartItems.find(c => c.product_id === prodId);
    if (!item) return;

    if (delta > 0 && prod && item.quantity >= prod.stock) {
      showToast(`Cannot exceed current stock (${prod.stock} ${prod.unit})`, 'error');
      return;
    }

    item.quantity += delta;
    if (item.quantity <= 0) {
      cartItems = cartItems.filter(c => c.product_id !== prodId);
    }
    renderBilling(state);
  };

  window.clearCart = function() {
    cartItems = [];
    showToast('Cleared cart items');
    renderBilling(ERP.getState());
  };

  window.simulateBarcodeScan = function() {
    const state = ERP.getState();
    // Pick an in-stock item
    const item = state.products.find(p => p.stock > 0) || state.products[0];
    showToast(`Barcode Scanned: ${item.sku} (${item.name})`, 'info');
    window.toggleCartItem(item.id);
  };

  // 3. INVENTORY MODULE
  function renderInventory(state) {
    const canManage = ERP.checkPermission(activeRole, 'products_write');

    viewport.innerHTML = `
      <div class="section-title-row">
        <span class="section-title">Stock Catalogue</span>
        ${canManage ? `<span class="section-action" onclick="window.openNewProductSheet()">+ New Product</span>` : ''}
      </div>

      <div class="glass-card" style="padding: 10px 14px; margin-bottom: 12px;">
        <input type="text" id="inventory-search" class="form-input" placeholder="🔍 Search by SKU, product name, or category..." oninput="window.filterInventory(this.value)" style="padding: 8px 12px; font-size: 13px;">
      </div>

      <div id="inventory-list-container">
        ${renderInventoryRows(state.products)}
      </div>
    `;
  }

  function renderInventoryRows(products) {
    return products.map(p => `
      <div class="glass-card interactive" style="padding: 13px 15px; margin-bottom: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: baseline;">
          <div>
            <div style="font-size: 14px; font-weight: 700; color: var(--text-main);">${p.name}</div>
            <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">
              ${p.sku} · ${p.category} · HSN ${p.hsn} · ${p.warehouse}
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 15px; font-weight: 800; color: var(--text-accent);">${ERP.inr(p.selling_price)}</div>
            <div style="font-size: 10.5px; color: var(--text-subtle);">Cost: ${ERP.inr(p.purchase_price)}</div>
          </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--glass-border-subtle);">
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="font-size: 12px; font-weight: 750; color: ${p.stock <= p.low_stock_alert ? 'var(--danger)' : 'var(--success)'};">
              ${p.stock} ${p.unit} in stock
            </span>
            ${p.stock <= p.low_stock_alert ? `<span class="status-badge in-production">Low Stock</span>` : ''}
          </div>
          <span style="font-size: 11px; background: rgba(68,123,209,0.12); color: var(--accent-primary); padding: 3px 8px; border-radius: 6px; font-weight: 600;">
            GST ${p.gst_rate}%
          </span>
        </div>
      </div>
    `).join('');
  }

  window.filterInventory = function(query) {
    const state = ERP.getState();
    const q = (query || '').toLowerCase().trim();
    const filtered = state.products.filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
    const container = document.getElementById('inventory-list-container');
    if (container) {
      container.innerHTML = renderInventoryRows(filtered);
    }
  };

  // 4. REPORTS & GST AUDITING MODULE
  function renderReports(state) {
    const canAudit = ERP.checkPermission(activeRole, 'reports_view');
    const canExport = ERP.checkPermission(activeRole, 'reports_export');

    if (!canAudit) {
      viewport.innerHTML = `
        <div class="glass-card" style="text-align: center; padding: 40px 16px;">
          <div style="font-size: 32px; margin-bottom: 10px;">🔒</div>
          <h3 style="margin-bottom: 6px;">Restricted Access</h3>
          <p style="font-size: 12.5px; color: var(--text-muted);">Your current demo role (<strong>${activeRole}</strong>) does not have permission to view Financial Auditing & GST reports.</p>
          <button class="btn-primary" style="margin-top: 16px; width: auto; display: inline-flex;" onclick="window.switchAppRole()">Switch Role (Owner / Accountant)</button>
        </div>
      `;
      return;
    }

    // Rate-wise GST calculation matching server.py
    const rateSummary = {};
    let totalTaxable = 0;
    let totalTax = 0;

    state.invoices.filter(i => i.kind === 'sale').forEach(inv => {
      inv.items.forEach(it => {
        const rate = it.gst_rate || 0;
        const line = (it.price * it.quantity) - (it.discount || 0);
        const tax = line * rate / 100;
        const key = rate + '%';
        if (!rateSummary[key]) {
          rateSummary[key] = { rate, taxable: 0, cgst: 0, sgst: 0, total_tax: 0 };
        }
        rateSummary[key].taxable += line;
        rateSummary[key].cgst += tax / 2;
        rateSummary[key].sgst += tax / 2;
        rateSummary[key].total_tax += tax;
        totalTaxable += line;
        totalTax += tax;
      });
    });

    viewport.innerHTML = `
      <div class="section-title-row">
        <span class="section-title">GST & Financial Auditing</span>
        ${canExport ? `<span class="section-action" onclick="window.downloadGstCsv()">⬇ Export CSV</span>` : ''}
      </div>

      <!-- GST Summary Card -->
      <div class="glass-card">
        <span style="font-size: 11px; font-weight: 600; color: var(--text-muted); text-transform: uppercase;">GST Collection Summary (MTD)</span>
        <div style="display: flex; justify-content: space-between; align-items: baseline; margin: 4px 0 10px;">
          <div style="font-size: 22px; font-weight: 800; color: var(--accent-primary);">${ERP.inr(totalTax)}</div>
          <span style="font-size: 12px; color: var(--text-muted);">Taxable: ${ERP.inr(totalTaxable)}</span>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px;">
          <thead>
            <tr style="color: var(--text-subtle); border-bottom: 1px solid var(--glass-border); text-align: left;">
              <th style="padding: 6px 0;">Rate</th>
              <th style="text-align: right;">Taxable</th>
              <th style="text-align: right;">CGST</th>
              <th style="text-align: right;">SGST</th>
            </tr>
          </thead>
          <tbody>
            ${Object.values(rateSummary).map(r => `
              <tr style="border-bottom: 1px solid var(--glass-border-subtle);">
                <td style="padding: 8px 0; font-weight: 700;">${r.rate}%</td>
                <td style="text-align: right;">${ERP.inr(r.taxable)}</td>
                <td style="text-align: right;">${ERP.inr(r.cgst)}</td>
                <td style="text-align: right; font-weight: 600; color: var(--text-accent);">${ERP.inr(r.sgst)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Sales Register -->
      <div class="section-title-row">
        <span class="section-title">Sales Register (${state.invoices.length})</span>
      </div>
      <div class="glass-card" style="padding: 6px 16px;">
        ${state.invoices.map(inv => `
          <div class="data-row">
            <div class="data-row-main">
              <div class="data-avatar">#</div>
              <div>
                <div class="data-title">${inv.invoice_number} · ${inv.customer_name}</div>
                <div class="data-subtitle">${inv.created_at.slice(0, 10)} · ${inv.payment_method}</div>
              </div>
            </div>
            <div class="data-side">
              <div class="data-primary-val">${ERP.inr(inv.total)}</div>
              <div style="font-size: 10px; color: var(--text-subtle);">Tax: ${ERP.inr(inv.tax)}</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  window.downloadGstCsv = function() {
    const state = ERP.getState();
    let csv = "Invoice Number,Date,Customer,Subtotal,Tax,Total,Payment Method\n";
    state.invoices.forEach(inv => {
      csv += `"${inv.invoice_number}","${inv.created_at.slice(0,10)}","${inv.customer_name}",${inv.subtotal},${inv.tax},${inv.total},"${inv.payment_method}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "RadhaBrij_ERP_Sales_Register.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Downloaded Sales Register CSV", "success");
  };

  // 5. MORE MODULE (Manufacturing, Fabric Rolls, Deliveries, Custom Orders)
  function renderMore(state) {
    viewport.innerHTML = `
      <div class="section-title-row">
        <span class="section-title">Specialized ERP Modules</span>
      </div>

      <!-- Module Grid -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px;">
        <div class="glass-card interactive" style="padding: 14px; margin-bottom: 0;" onclick="window.openDeliverySheet()">
          <div style="font-size: 24px; margin-bottom: 6px;">🚚</div>
          <div style="font-size: 13.5px; font-weight: 700; color: var(--text-main);">OTP Deliveries</div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${state.deliveries.length} Dispatches</div>
        </div>
        <div class="glass-card interactive" style="padding: 14px; margin-bottom: 0;" onclick="window.openManufacturingSheet()">
          <div style="font-size: 24px; margin-bottom: 6px;">🏭</div>
          <div style="font-size: 13.5px; font-weight: 700; color: var(--text-main);">Manufacturing</div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${state.manufacturing.length} Batches</div>
        </div>
        <div class="glass-card interactive" style="padding: 14px; margin-bottom: 0;" onclick="window.openRollsSheet()">
          <div style="font-size: 24px; margin-bottom: 6px;">🧵</div>
          <div style="font-size: 13.5px; font-weight: 700; color: var(--text-main);">Fabric Rolls</div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${state.rolls.length} Active Rolls</div>
        </div>
        <div class="glass-card interactive" style="padding: 14px; margin-bottom: 0;" onclick="window.openCustomOrdersSheet()">
          <div style="font-size: 24px; margin-bottom: 6px;">📐</div>
          <div style="font-size: 13.5px; font-weight: 700; color: var(--text-main);">Custom Orders</div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${state.custom_orders.length} Custom Jobs</div>
        </div>
      </div>

      <!-- Role Switching Section -->
      <div class="glass-card">
        <span style="font-size: 11px; font-weight: 600; color: var(--text-muted); text-transform: uppercase;">Simulated RBAC Persona</span>
        <p style="font-size: 12px; color: var(--text-main); margin: 6px 0 10px;">Experience how the ERP permissions adjust interface privileges for different staff roles:</p>
        <div style="display: flex; flex-wrap: wrap; gap: 6px;">
          ${rolesList.map(r => `
            <button class="btn-secondary" style="padding: 6px 12px; font-size: 11.5px; border-color: ${activeRole === r ? 'var(--accent-primary)' : 'var(--glass-border)'}; background: ${activeRole === r ? 'var(--badge-bg)' : 'var(--glass-surface)'}; font-weight: ${activeRole === r ? '700' : '500'};" onclick="window.setRoleFromMore('${r}')">
              ${r}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  window.setRoleFromMore = setRole;

  // BOTTOM SHEET SYSTEM & ACTIONS
  const sheetOverlay = document.getElementById('bottom-sheet-overlay');
  const sheetContent = document.getElementById('sheet-content');

  function openSheet(html) {
    if (!sheetOverlay || !sheetContent) return;
    sheetContent.innerHTML = html;
    sheetOverlay.classList.add('active');
  }

  function closeSheet() {
    if (!sheetOverlay) return;
    sheetOverlay.classList.remove('active');
  }

  window.closeAppSheet = closeSheet;

  // Deliveries Sheet
  window.openDeliverySheet = function() {
    const state = ERP.getState();
    openSheet(`
      <div class="sheet-header">
        <h3>Dispatch & Secure OTP Delivery</h3>
        <button class="sheet-close-btn" onclick="window.closeAppSheet()">✕</button>
      </div>
      <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 14px;">Simulates doorstep delivery confirmation requiring customer 4-digit OTP code.</p>

      ${state.deliveries.map(del => `
        <div class="glass-card" style="padding: 12px 14px; margin-bottom: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline;">
            <div>
              <strong style="font-size: 13.5px;">${del.delivery_number}</strong>
              <div style="font-size: 12px; color: var(--text-main); margin-top: 2px;">${del.customer_name} (${del.customer_phone})</div>
              <div style="font-size: 11px; color: var(--text-muted);">${del.address}</div>
            </div>
            <span class="status-badge ${del.status === 'Delivered' ? 'delivered' : 'out'}">${del.status}</span>
          </div>

          <div style="margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--glass-border-subtle); display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 11px; color: var(--text-subtle);">
              OTP: <strong style="color: var(--text-accent); letter-spacing: 2px;">${del.otp}</strong>
            </span>
            ${del.status !== 'Delivered' ? `
              <div style="display: flex; gap: 6px;">
                <input type="text" id="otp-input-${del.id}" placeholder="Enter OTP" maxlength="4" style="width: 76px; padding: 4px 6px; font-size: 12px; border-radius: 6px; border: 1px solid var(--glass-border);">
                <button class="btn-primary" style="padding: 4px 10px; font-size: 11px; width: auto;" onclick="window.confirmOtpDelivery('${del.id}')">Verify</button>
              </div>
            ` : `<span style="font-size: 11px; color: var(--success); font-weight: 700;">✓ Verified & Handed Over</span>`}
          </div>
        </div>
      `).join('')}
    `);
  };

  window.confirmOtpDelivery = function(delId) {
    const input = document.getElementById(`otp-input-${delId}`);
    if (!input) return;
    try {
      ERP.confirmDelivery(delId, input.value, 'digital_proof_signature_pass');
      showToast('Delivery successfully confirmed via OTP!');
      window.openDeliverySheet();
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  // Manufacturing Batch Sheet
  window.openManufacturingSheet = function() {
    const state = ERP.getState();
    openSheet(`
      <div class="sheet-header">
        <h3>Manufacturing Batches</h3>
        <button class="sheet-close-btn" onclick="window.closeAppSheet()">✕</button>
      </div>

      <div class="glass-card" style="padding: 12px; margin-bottom: 14px;">
        <h4 style="font-size: 12.5px; font-weight: 700; margin-bottom: 8px;">Record New Production Batch</h4>
        <div class="form-group">
          <label class="form-label">Finished Product</label>
          <select id="mfg-product" class="form-select">
            ${state.products.map(p => `<option value="${p.id}">${p.name} (Current: ${p.stock})</option>`).join('')}
          </select>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;" class="form-group">
          <div>
            <label class="form-label">Units Produced</label>
            <input type="number" id="mfg-qty" class="form-input" value="10">
          </div>
          <div>
            <label class="form-label">Labor Cost (₹)</label>
            <input type="number" id="mfg-labor" class="form-input" value="3500">
          </div>
        </div>
        <button class="btn-primary" onclick="window.submitManufacturingBatch()">Produce & Add to Stock</button>
      </div>

      <div class="section-title" style="margin-bottom: 6px;">Completed Batches</div>
      ${state.manufacturing.map(m => `
        <div class="glass-card" style="padding: 10px 12px; margin-bottom: 8px;">
          <div style="display: flex; justify-content: space-between;">
            <strong>${m.batch_number}</strong>
            <span class="status-badge ready">Completed</span>
          </div>
          <div style="font-size: 12.5px; margin-top: 2px;">${m.product_name} (+${m.quantity} units)</div>
          <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">Total Cost: ${ERP.inr(m.total_cost)} (₹${m.per_unit_cost}/unit)</div>
        </div>
      `).join('')}
    `);
  };

  window.submitManufacturingBatch = function() {
    const prodSelect = document.getElementById('mfg-product');
    const qtyInput = document.getElementById('mfg-qty');
    const laborInput = document.getElementById('mfg-labor');

    const state = ERP.getState();
    const prod = state.products.find(p => p.id === prodSelect.value);
    const qty = parseFloat(qtyInput.value) || 1;

    ERP.createManufacturing({
      product_id: prod.id,
      product_name: prod.name,
      quantity: qty,
      raw_materials: [
        { item: 'Standard Assembly Kit', quantity: qty, cost: qty * 800 }
      ],
      labor_cost: parseFloat(laborInput.value) || 0,
      wastage: 200,
      notes: 'Automated factory run'
    });

    showToast(`Batch completed! Added ${qty} units to ${prod.name}`);
    window.closeAppSheet();
    renderCurrentTab();
  };

  // Fabric Rolls Sheet
  window.openRollsSheet = function() {
    const state = ERP.getState();
    openSheet(`
      <div class="sheet-header">
        <h3>Fabric Roll Inventory & Consumption</h3>
        <button class="sheet-close-btn" onclick="window.closeAppSheet()">✕</button>
      </div>

      ${state.rolls.map(r => {
        const remaining = r.total_length - r.used_length;
        const pct = ((r.used_length / r.total_length) * 100).toFixed(0);
        return `
          <div class="glass-card" style="padding: 12px; margin-bottom: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: baseline;">
              <div>
                <strong>${r.roll_number}</strong>
                <div style="font-size: 13px; font-weight: 600;">${r.name}</div>
                <div style="font-size: 11px; color: var(--text-muted);">${r.color} · ${r.pattern}</div>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 15px; font-weight: 800; color: var(--accent-primary);">${remaining.toFixed(1)} m</div>
                <div style="font-size: 10px; color: var(--text-subtle);">of ${r.total_length}m</div>
              </div>
            </div>

            <!-- Visual Progress Meter -->
            <div style="height: 6px; background: rgba(0,0,0,0.08); border-radius: 3px; margin: 8px 0; overflow: hidden;">
              <div style="height: 100%; width: ${pct}%; background: var(--accent-primary); border-radius: 3px;"></div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
              <span style="font-size: 11px; color: var(--text-muted);">${pct}% cut consumed</span>
              <div style="display: flex; gap: 4px;">
                <input type="number" id="cut-len-${r.id}" placeholder="Mtrs" style="width: 60px; padding: 4px 6px; font-size: 11.5px; border-radius: 6px; border: 1px solid var(--glass-border);">
                <button class="btn-secondary" style="padding: 4px 8px; font-size: 11px;" onclick="window.cutRollLength('${r.id}')">Cut</button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    `);
  };

  window.cutRollLength = function(rollId) {
    const input = document.getElementById(`cut-len-${rollId}`);
    if (!input) return;
    try {
      ERP.consumeRoll(rollId, input.value, 'Showroom cutting counter');
      showToast(`Successfully cut ${input.value}m from roll!`);
      window.openRollsSheet();
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  // Custom Orders Sheet
  window.openCustomOrdersSheet = function() {
    const state = ERP.getState();
    openSheet(`
      <div class="sheet-header">
        <h3>Custom Stitching & Tailored Orders</h3>
        <button class="sheet-close-btn" onclick="window.closeAppSheet()">✕</button>
      </div>

      ${state.custom_orders.map(co => `
        <div class="glass-card" style="padding: 12px; margin-bottom: 10px;">
          <div style="display: flex; justify-content: space-between;">
            <strong>${co.order_number}</strong>
            <span class="status-badge ${co.status === 'Ready' ? 'ready' : 'in-production'}">${co.status}</span>
          </div>
          <div style="font-size: 13px; font-weight: 600; margin-top: 3px;">${co.customer_name}</div>
          <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">
            ${co.items[0]?.product_name || 'Bespoke Order'} · Due: ${co.expected_delivery}
          </div>
          <div style="margin-top: 8px; padding-top: 6px; border-top: 1px solid var(--glass-border-subtle); display: flex; justify-content: space-between; font-size: 11.5px;">
            <span>Advance: ${ERP.inr(co.advance_paid)}</span>
            <strong style="color: var(--accent-primary);">Est: ${ERP.inr(co.items[0]?.price || 0)}</strong>
          </div>
        </div>
      `).join('')}
    `);
  };

  // Checkout Sheet
  window.openCheckoutSheet = function(total) {
    const state = ERP.getState();
    const custSelect = document.getElementById('billing-customer-select');
    const custId = custSelect ? custSelect.value : null;
    const cust = state.parties.find(p => p.id === custId);
    const custName = cust ? cust.name : 'Walk-in Retail Customer';

    openSheet(`
      <div class="sheet-header">
        <h3>Complete POS Sale & Print</h3>
        <button class="sheet-close-btn" onclick="window.closeAppSheet()">✕</button>
      </div>

      <div style="margin-bottom: 14px;">
        <div style="font-size: 12px; color: var(--text-muted);">Billing to: <strong>${custName}</strong></div>
        <div style="font-size: 26px; font-weight: 800; color: var(--accent-primary); margin: 6px 0;">${ERP.inr(total)}</div>
      </div>

      <div class="form-group">
        <label class="form-label">Payment Mode</label>
        <select id="checkout-payment-mode" class="form-select">
          <option value="Cash">Cash</option>
          <option value="UPI" selected>UPI / QR Scan</option>
          <option value="Card">Debit / Credit Card</option>
          <option value="Bank">Bank NEFT/RTGS</option>
          <option value="Credit">Store Credit / Ledger</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Amount Collected (₹)</label>
        <input type="number" id="checkout-amount-paid" class="form-input" value="${total}">
      </div>

      <div class="form-group">
        <label class="form-label">Order Notes / Delivery Instructions</label>
        <input type="text" id="checkout-notes" class="form-input" placeholder="e.g. Deliver to 4th floor penthouse">
      </div>

      <button class="btn-primary" style="margin-top: 12px;" onclick="window.confirmSale('${custId}', '${custName}')">
        Confirm & Issue GST Invoice
      </button>
    `);
  };

  window.confirmSale = function(custId, custName) {
    const mode = document.getElementById('checkout-payment-mode').value;
    const paid = document.getElementById('checkout-amount-paid').value;
    const notes = document.getElementById('checkout-notes').value;

    try {
      const inv = ERP.createInvoice({
        kind: 'sale',
        customer_id: custId,
        customer_name: custName,
        items: cartItems,
        amount_paid: paid,
        payment_method: mode,
        notes: notes
      });

      cartItems = [];
      window.closeAppSheet();
      showToast(`Invoice ${inv.invoice_number} created & stock updated!`, 'success');
      switchTab('reports');
    } catch (e) {
      showToast(e.message, 'error');
    }
  };

  // Add New Product Sheet
  window.openNewProductSheet = function() {
    openSheet(`
      <div class="sheet-header">
        <h3>Add Catalog Product</h3>
        <button class="sheet-close-btn" onclick="window.closeAppSheet()">✕</button>
      </div>

      <div class="form-group">
        <label class="form-label">Product Name</label>
        <input type="text" id="new-prod-name" class="form-input" placeholder="e.g. Luxury Linen Curtain">
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;" class="form-group">
        <div>
          <label class="form-label">Category</label>
          <input type="text" id="new-prod-cat" class="form-input" value="Home Decor">
        </div>
        <div>
          <label class="form-label">Unit</label>
          <input type="text" id="new-prod-unit" class="form-input" value="pcs">
        </div>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;" class="form-group">
        <div>
          <label class="form-label">Selling Price (₹)</label>
          <input type="number" id="new-prod-price" class="form-input" value="1200">
        </div>
        <div>
          <label class="form-label">Opening Stock</label>
          <input type="number" id="new-prod-stock" class="form-input" value="25">
        </div>
      </div>

      <button class="btn-primary" onclick="window.submitNewProduct()">Save Product</button>
    `);
  };

  window.submitNewProduct = function() {
    const name = document.getElementById('new-prod-name').value;
    const cat = document.getElementById('new-prod-cat').value;
    const unit = document.getElementById('new-prod-unit').value;
    const price = parseFloat(document.getElementById('new-prod-price').value) || 0;
    const stock = parseFloat(document.getElementById('new-prod-stock').value) || 0;

    if (!name) {
      showToast('Please enter a product name', 'error');
      return;
    }

    const state = ERP.getState();
    state.products.unshift({
      id: 'prod-' + Date.now(),
      name,
      category: cat,
      purchase_price: Math.round(price * 0.6),
      selling_price: price,
      gst_rate: 12,
      stock,
      unit,
      hsn: '9404',
      brand: 'Radhabrij',
      color: 'Custom',
      sku: 'SKU-' + String(Date.now()).slice(-4),
      warehouse: 'Central Hub',
      low_stock_alert: 5
    });

    ERP.saveState(state);
    showToast(`Added ${name} to catalogue!`);
    window.closeAppSheet();
    renderCurrentTab();
  };

  // Listen to external reset event
  window.addEventListener('message', (e) => {
    if (e.data === 'reset-demo') {
      ERP.resetState();
      cartItems = [];
      showToast('Demo data restored to initial factory state');
      renderCurrentTab();
    } else if (e.data === 'toggle-theme') {
      document.body.classList.toggle('dark-mode');
    } else if (e.data && e.data.action === 'switch-tab') {
      if (typeof switchTab === 'function' && e.data.tab) {
        switchTab(e.data.tab);
      }
    }
  });

  // Tab buttons click listeners
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
    });
  });

  
  // Check URL query param or hash for initial tab
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab') || 'dashboard';
  if (['dashboard', 'billing', 'inventory', 'reports', 'more'].includes(initialTab)) {
    currentTab = initialTab;
    tabButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === initialTab);
    });
  }

  // Initial render
  renderCurrentTab();
})();
