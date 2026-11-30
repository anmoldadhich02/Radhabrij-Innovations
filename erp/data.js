// =========================================================================
// LOTUS ERP SEED DATA & VERIFIED BUSINESS LOGIC STORE
// =========================================================================

const INITIAL_DATA = {
  user: {
    id: 'usr-admin-01',
    name: 'Anmol Dadhich',
    email: 'admin@radhabrij.com',
    business_name: 'Radhabrij Furnishing & Decor ERP',
    role: 'Owner' // Options: Owner, Manager, Accountant, Sales, Warehouse
  },
  products: [
    { id: 'prod-01', name: 'Royal King Mattress 6x6', category: 'Mattress', purchase_price: 8500, selling_price: 14999, gst_rate: 18, stock: 12, unit: 'pcs', hsn: '9404', brand: 'DreamRest', color: 'Ivory', sku: 'SKU-MAT001', warehouse: 'Central Hub', low_stock_alert: 5 },
    { id: 'prod-02', name: 'Silk Curtain Fabric (Champagne)', category: 'Curtain', purchase_price: 220, selling_price: 450, gst_rate: 5, stock: 340, unit: 'mtr', hsn: '5407', brand: 'LuxeDrape', color: 'Beige', sku: 'SKU-CRT002', warehouse: 'Cutting Mill', low_stock_alert: 50 },
    { id: 'prod-03', name: 'Velvet Sofa Upholstery Fabric', category: 'Sofa Fabric', purchase_price: 380, selling_price: 799, gst_rate: 5, stock: 180, unit: 'mtr', hsn: '5801', brand: 'PlushHome', color: 'Emerald', sku: 'SKU-SOF003', warehouse: 'Cutting Mill', low_stock_alert: 40 },
    { id: 'prod-04', name: 'Persian Handcrafted Carpet 5x7', category: 'Carpet', purchase_price: 4200, selling_price: 8999, gst_rate: 12, stock: 8, unit: 'pcs', hsn: '5701', brand: 'HeritageWeaves', color: 'Maroon', sku: 'SKU-CPT004', warehouse: 'Central Hub', low_stock_alert: 3 },
    { id: 'prod-05', name: 'Designer Geometric Cushion Set', category: 'Cushions', purchase_price: 180, selling_price: 499, gst_rate: 12, stock: 45, unit: 'set', hsn: '6304', brand: 'CasaCraft', color: 'Multi', sku: 'SKU-CSH005', warehouse: 'Central Hub', low_stock_alert: 10 },
    { id: 'prod-06', name: 'Premium Egyptian Cotton Bedsheet', category: 'Bedsheets', purchase_price: 550, selling_price: 1299, gst_rate: 5, stock: 22, unit: 'set', hsn: '6302', brand: 'SoftNest', color: 'White', sku: 'SKU-BED006', warehouse: 'Central Hub', low_stock_alert: 8 },
    { id: 'prod-07', name: 'Textured European Wallpaper Roll', category: 'Wallpaper', purchase_price: 850, selling_price: 1799, gst_rate: 12, stock: 4, unit: 'roll', hsn: '4814', brand: 'WallArt', color: 'Charcoal Grey', sku: 'SKU-WLP007', warehouse: 'Central Hub', low_stock_alert: 5 },
    { id: 'prod-08', name: 'Orthopedic Memory Foam Pillow', category: 'Pillows', purchase_price: 320, selling_price: 799, gst_rate: 12, stock: 60, unit: 'pcs', hsn: '9404', brand: 'DreamRest', color: 'Pure White', sku: 'SKU-PLW008', warehouse: 'Central Hub', low_stock_alert: 15 }
  ],
  parties: [
    { id: 'pty-01', name: 'Rakesh Sharma', phone: '9876543210', party_type: 'customer', opening_balance: 0, address: 'Kothrud, Pune, MH', gstin: '' },
    { id: 'pty-02', name: 'Meera Interior Studio', phone: '9820098200', party_type: 'customer', opening_balance: 4500, address: 'Bandra West, Mumbai, MH', gstin: '27ABCDE1234F1Z5' },
    { id: 'pty-03', name: 'Sunrise Luxury Villas', phone: '9911223344', party_type: 'customer', opening_balance: 0, address: 'Indiranagar, Bengaluru, KA', gstin: '29XYZAB1234G1Z9' },
    { id: 'pty-04', name: 'FabricWorld Mills Ltd', phone: '9800011122', party_type: 'supplier', opening_balance: 12000, address: 'Ring Road, Surat, GJ', gstin: '24SUPPLR1234H1Z1' },
    { id: 'pty-05', name: 'DreamRest Foam & Springs', phone: '9800022233', party_type: 'supplier', opening_balance: 0, address: 'Okhla Phase 2, New Delhi', gstin: '07DREAM1234I1Z2' }
  ],
  invoices: [
    {
      id: 'inv-1001',
      invoice_number: 'INV-00041',
      kind: 'sale',
      customer_id: 'pty-02',
      customer_name: 'Meera Interior Studio',
      items: [
        { product_id: 'prod-03', name: 'Velvet Sofa Upholstery Fabric', price: 799, quantity: 20, gst_rate: 5, discount: 0 }
      ],
      subtotal: 15980,
      tax: 799,
      total: 16779,
      amount_paid: 12000,
      balance_due: 4779,
      payment_method: 'UPI',
      notes: 'Living room luxury revamp project',
      created_at: new Date(Date.now() - 3600000 * 4).toISOString()
    },
    {
      id: 'inv-1002',
      invoice_number: 'INV-00042',
      kind: 'sale',
      customer_id: 'pty-01',
      customer_name: 'Rakesh Sharma',
      items: [
        { product_id: 'prod-01', name: 'Royal King Mattress 6x6', price: 14999, quantity: 1, gst_rate: 18, discount: 500 },
        { product_id: 'prod-08', name: 'Orthopedic Memory Foam Pillow', price: 799, quantity: 2, gst_rate: 12, discount: 0 }
      ],
      subtotal: 16097,
      tax: 2793.64,
      total: 18890.64,
      amount_paid: 18890.64,
      balance_due: 0,
      payment_method: 'Card',
      notes: 'Master bedroom setup',
      created_at: new Date(Date.now() - 3600000 * 22).toISOString()
    }
  ],
  expenses: [
    { id: 'exp-01', title: 'Showroom Electricity Bill', category: 'Utilities', amount: 4850, date: new Date().toISOString().slice(0, 10), payment_mode: 'Bank', notes: 'Monthly lighting & HVAC' },
    { id: 'exp-02', title: 'Local Goods Logistics & Temp Fuel', category: 'Logistics', amount: 1650, date: new Date().toISOString().slice(0, 10), payment_mode: 'Cash', notes: 'Van delivery refuel' },
    { id: 'exp-03', title: 'Packaging & Bubble Wrap Cartons', category: 'Supplies', amount: 1200, date: new Date(Date.now() - 86400000).toISOString().slice(0, 10), payment_mode: 'UPI', notes: 'Mattress protection sheets' }
  ],
  custom_orders: [
    {
      id: 'co-01',
      order_number: 'CO-00018',
      customer_id: 'pty-02',
      customer_name: 'Meera Interior Studio',
      items: [
        { product_name: 'Custom Pleated Velvet Drapes', order_type: 'curtain_stitching', measurements: { width: '8 ft', height: '10.5 ft', pleats: 'Double pinch' }, price: 12500, notes: 'Golden brass eyelets' }
      ],
      advance_paid: 5000,
      status: 'In Production',
      expected_delivery: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      notes: 'Urgent penthouse delivery',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString()
    },
    {
      id: 'co-02',
      order_number: 'CO-00019',
      customer_id: 'pty-03',
      customer_name: 'Sunrise Luxury Villas',
      items: [
        { product_name: 'Bespoke Cal-King Pocket Spring Mattress', order_type: 'mattress_custom', measurements: { length: '78 in', width: '84 in', thickness: '12 in' }, price: 32000, notes: 'Natural latex comfort layer' }
      ],
      advance_paid: 15000,
      status: 'Ready',
      expected_delivery: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      notes: 'Include 2 complimentary bolsters',
      created_at: new Date(Date.now() - 86400000 * 4).toISOString()
    }
  ],
  manufacturing: [
    {
      id: 'mfg-01',
      batch_number: 'BATCH-00024',
      product_id: 'prod-01',
      product_name: 'Royal King Mattress 6x6',
      quantity: 5,
      raw_materials: [
        { item: 'High Density Pocket Springs', quantity: 5, unit: 'sets', cost: 16500 },
        { item: '32-Density PU Foam Sheets', quantity: 15, unit: 'sheets', cost: 9200 },
        { item: 'Quilted Organic Damask Cover', quantity: 22, unit: 'mtr', cost: 4800 }
      ],
      raw_cost: 30500,
      labor_cost: 4500,
      wastage: 750,
      total_cost: 35750,
      per_unit_cost: 7150,
      status: 'Completed',
      notes: 'Batch passed compression and resilience tests',
      created_at: new Date(Date.now() - 86400000 * 3).toISOString()
    }
  ],
  rolls: [
    {
      id: 'roll-01',
      roll_number: 'ROLL-00084',
      name: 'Belgian Pure Linen Weave',
      color: 'Oatmeal',
      pattern: 'Textured Slub',
      supplier_name: 'FabricWorld Mills Ltd',
      total_length: 120.0,
      used_length: 34.5,
      cost_per_meter: 420,
      barcode: '8901234000841',
      usage_history: [
        { length: 18.0, notes: 'Bespoke roman blinds for Client #204', date: new Date(Date.now() - 86400000 * 2).toISOString() },
        { length: 16.5, notes: 'Sofa accent slipcovers', date: new Date(Date.now() - 86400000).toISOString() }
      ],
      created_at: new Date(Date.now() - 86400000 * 7).toISOString()
    },
    {
      id: 'roll-02',
      roll_number: 'ROLL-00085',
      name: 'Blackout Thermal Jacquard Drapery',
      color: 'Midnight Navy',
      pattern: 'Subtle Geo',
      supplier_name: 'FabricWorld Mills Ltd',
      total_length: 150.0,
      used_length: 22.0,
      cost_per_meter: 560,
      barcode: '8901234000858',
      usage_history: [
        { length: 22.0, notes: 'Audio-visual home theater curtains', date: new Date(Date.now() - 86400000).toISOString() }
      ],
      created_at: new Date(Date.now() - 86400000 * 5).toISOString()
    }
  ],
  deliveries: [
    {
      id: 'del-01',
      delivery_number: 'DEL-00031',
      invoice_number: 'INV-00041',
      customer_name: 'Meera Interior Studio',
      customer_phone: '9820098200',
      address: 'Floor 4, Penthouse 12, Bandra West, Mumbai',
      driver_name: 'Santosh Yadav',
      vehicle: 'Bolero Maxi Truck (MH12-QB-8492)',
      scheduled_date: new Date().toISOString().slice(0, 10),
      status: 'Out for Delivery',
      otp: '4829',
      photo_base64: null,
      delivered_at: null,
      notes: 'Call 30 mins before gate entry',
      created_at: new Date(Date.now() - 3600000 * 3).toISOString()
    },
    {
      id: 'del-02',
      delivery_number: 'DEL-00032',
      invoice_number: 'INV-00042',
      customer_name: 'Rakesh Sharma',
      customer_phone: '9876543210',
      address: 'B-702, Magnolia Enclave, Kothrud, Pune',
      driver_name: 'Vikram Shinde',
      vehicle: 'Tata Ace Gold (MH14-AZ-2034)',
      scheduled_date: new Date().toISOString().slice(0, 10),
      status: 'Assigned',
      otp: '7153',
      photo_base64: null,
      delivered_at: null,
      notes: 'Customer available after 5 PM',
      created_at: new Date().toISOString()
    }
  ]
};

window.RadhaBrijERP = window.LotusERP = {
  INITIAL_DATA: INITIAL_DATA,
  STORAGE_KEY: 'radhabrij_erp_state_v2',

  getState: function() {
    try {
      var saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Storage read fallback:', e);
    }
    var fresh = JSON.parse(JSON.stringify(this.INITIAL_DATA));
    this.saveState(fresh);
    return fresh;
  },

  saveState: function(state) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Storage write fallback:', e);
    }
    window.dispatchEvent(new CustomEvent('lotus:state-change', { detail: state }));
  },

  resetState: function() {
    var fresh = JSON.parse(JSON.stringify(this.INITIAL_DATA));
    this.saveState(fresh);
    return fresh;
  },

  checkPermission: function(role, action) {
    var permissions = {
      Owner: ['all'],
      Manager: ['products_write', 'parties_write', 'invoices_create', 'expenses_write', 'custom_orders_write', 'manufacturing_write', 'rolls_write', 'deliveries_write', 'dashboard_view'],
      Accountant: ['parties_write', 'invoices_create', 'expenses_write', 'reports_view', 'reports_export', 'dashboard_view'],
      Sales: ['invoices_create', 'custom_orders_write', 'parties_read', 'products_read'],
      Warehouse: ['manufacturing_write', 'rolls_write', 'deliveries_write', 'products_read']
    };

    if (role === 'Owner') return true;
    var userPerms = permissions[role] || [];
    return userPerms.indexOf(action) !== -1 || userPerms.indexOf('all') !== -1;
  },

  computeInvoiceTotals: function(items) {
    var subtotal = 0;
    var tax = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var line = (it.price * it.quantity) - (it.discount || 0);
      subtotal += line;
      tax += line * ((it.gst_rate || 0) / 100.0);
    }
    var total = subtotal + tax;
    return {
      subtotal: Math.round(subtotal * 100) / 100,
      tax: Math.round(tax * 100) / 100,
      total: Math.round(total * 100) / 100
    };
  },

  createInvoice: function(payload) {
    var state = this.getState();
    var kind = payload.kind;
    var customer_id = payload.customer_id;
    var customer_name = payload.customer_name;
    var items = payload.items;
    var amount_paid = payload.amount_paid;
    var payment_method = payload.payment_method;
    var notes = payload.notes;

    if (!items || items.length === 0) {
      throw new Error('Please select at least one item.');
    }

    if (kind === 'sale') {
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var prod = null;
        for (var pIdx = 0; pIdx < state.products.length; pIdx++) {
          if (state.products[pIdx].id === it.product_id) {
            prod = state.products[pIdx];
            break;
          }
        }
        if (!prod) {
          throw new Error('Product ' + it.name + ' not found in inventory.');
        }
        if (prod.stock < it.quantity) {
          throw new Error('Insufficient stock for ' + it.name + '. Available: ' + prod.stock + ', Requested: ' + it.quantity);
        }
      }
    }

    var totals = this.computeInvoiceTotals(items);
    var subtotal = totals.subtotal;
    var tax = totals.tax;
    var total = totals.total;

    var saleCount = 0;
    for (var j = 0; j < state.invoices.length; j++) {
      if (state.invoices[j].kind === kind) saleCount++;
    }
    var prefix = kind === 'sale' ? 'INV' : 'PUR';
    var invoice_number = prefix + '-' + String(saleCount + 1).padStart(5, '0');

    var paid = parseFloat(amount_paid) || 0;
    var balance_due = Math.max(0, Math.round((total - paid) * 100) / 100);

    var inv = {
      id: 'inv-' + Date.now(),
      invoice_number: invoice_number,
      kind: kind,
      customer_id: customer_id || null,
      customer_name: customer_name || 'Walk-in Customer',
      items: JSON.parse(JSON.stringify(items)),
      subtotal: subtotal,
      tax: tax,
      total: total,
      amount_paid: paid,
      balance_due: balance_due,
      payment_method: payment_method || 'Cash',
      notes: notes || '',
      created_at: new Date().toISOString()
    };

    state.invoices.unshift(inv);

    var delta = kind === 'sale' ? -1 : 1;
    for (var k = 0; k < items.length; k++) {
      var item = items[k];
      for (var p = 0; p < state.products.length; p++) {
        if (state.products[p].id === item.product_id) {
          state.products[p].stock = Math.max(0, state.products[p].stock + (item.quantity * delta));
          break;
        }
      }
    }

    if (kind === 'sale') {
      var delivNum = 'DEL-' + String(state.deliveries.length + 1).padStart(5, '0');
      var randomOtp = String(Math.floor(1000 + Math.random() * 9000));
      state.deliveries.unshift({
        id: 'del-' + Date.now(),
        delivery_number: delivNum,
        invoice_number: invoice_number,
        customer_name: inv.customer_name,
        customer_phone: '9876543210',
        address: 'Customer Address',
        driver_name: 'Santosh Yadav',
        vehicle: 'Express Delivery Van',
        scheduled_date: new Date().toISOString().slice(0, 10),
        status: 'Assigned',
        otp: randomOtp,
        photo_base64: null,
        delivered_at: null,
        notes: notes || 'Delivery for ' + invoice_number,
        created_at: new Date().toISOString()
      });
    }

    this.saveState(state);
    return inv;
  },

  confirmDelivery: function(deliveryId, otpInput, photo) {
    var state = this.getState();
    var deliv = null;
    for (var i = 0; i < state.deliveries.length; i++) {
      if (state.deliveries[i].id === deliveryId) {
        deliv = state.deliveries[i];
        break;
      }
    }
    if (!deliv) throw new Error('Delivery not found.');
    if (deliv.otp !== String(otpInput).trim()) {
      throw new Error('Invalid OTP. Verification code ' + otpInput + ' does not match.');
    }

    deliv.status = 'Delivered';
    deliv.delivered_at = new Date().toISOString();
    deliv.photo_base64 = photo || 'verified_delivery_proof';
    this.saveState(state);
    return deliv;
  },

  createManufacturing: function(payload) {
    var state = this.getState();
    var product_id = payload.product_id;
    var product_name = payload.product_name;
    var quantity = payload.quantity;
    var raw_materials = payload.raw_materials || [];
    var labor_cost = payload.labor_cost;
    var wastage = payload.wastage;
    var notes = payload.notes;

    var raw_cost = 0;
    for (var i = 0; i < raw_materials.length; i++) {
      raw_cost += parseFloat(raw_materials[i].cost) || 0;
    }
    var total_cost = raw_cost + (parseFloat(labor_cost) || 0) + (parseFloat(wastage) || 0);
    var qty = parseFloat(quantity) || 1;
    var per_unit_cost = Math.round((total_cost / qty) * 100) / 100;

    var count = state.manufacturing.length;
    var batch = {
      id: 'mfg-' + Date.now(),
      batch_number: 'BATCH-' + String(count + 1).padStart(5, '0'),
      product_id: product_id || null,
      product_name: product_name,
      quantity: qty,
      raw_materials: raw_materials,
      raw_cost: Math.round(raw_cost * 100) / 100,
      labor_cost: parseFloat(labor_cost) || 0,
      wastage: parseFloat(wastage) || 0,
      total_cost: Math.round(total_cost * 100) / 100,
      per_unit_cost: per_unit_cost,
      status: 'Completed',
      notes: notes || '',
      created_at: new Date().toISOString()
    };

    state.manufacturing.unshift(batch);

    if (product_id) {
      for (var p = 0; p < state.products.length; p++) {
        if (state.products[p].id === product_id) {
          state.products[p].stock += qty;
          break;
        }
      }
    }

    this.saveState(state);
    return batch;
  },

  consumeRoll: function(rollId, lengthToCut, notes) {
    var state = this.getState();
    var roll = null;
    for (var i = 0; i < state.rolls.length; i++) {
      if (state.rolls[i].id === rollId) {
        roll = state.rolls[i];
        break;
      }
    }
    if (!roll) throw new Error('Roll not found.');
    var remaining = roll.total_length - roll.used_length;
    var cut = parseFloat(lengthToCut) || 0;
    if (cut <= 0) throw new Error('Please enter a positive cut length.');
    if (cut > remaining) {
      throw new Error('Insufficient roll length. Remaining: ' + remaining.toFixed(1) + 'm, Requested: ' + cut + 'm');
    }

    roll.used_length = Math.round((roll.used_length + cut) * 100) / 100;
    roll.usage_history = roll.usage_history || [];
    roll.usage_history.unshift({
      length: cut,
      notes: notes || 'Production cut',
      date: new Date().toISOString()
    });

    this.saveState(state);
    return roll;
  },

  computeDashboard: function() {
    var state = this.getState();
    var today = new Date().toISOString().slice(0, 10);
    var month = today.slice(0, 7);

    var sales = [];
    for (var i = 0; i < state.invoices.length; i++) {
      if (state.invoices[i].kind === 'sale') sales.push(state.invoices[i]);
    }

    var today_sales = 0;
    var monthly_sales = 0;
    var pending_receivable = 0;
    for (var j = 0; j < sales.length; j++) {
      var s = sales[j];
      pending_receivable += (s.balance_due || 0);
      if (s.created_at.indexOf(today) === 0) today_sales += s.total;
      if (s.created_at.indexOf(month) === 0) monthly_sales += s.total;
    }

    var today_expense = 0;
    var monthly_expense = 0;
    for (var e = 0; e < state.expenses.length; e++) {
      var exp = state.expenses[e];
      if (exp.date === today) today_expense += exp.amount;
      if (exp.date && exp.date.indexOf(month) === 0) monthly_expense += exp.amount;
    }

    var inventory_value = 0;
    var low_stock_count = 0;
    for (var p = 0; p < state.products.length; p++) {
      var prod = state.products[p];
      inventory_value += (prod.purchase_price * prod.stock);
      if (prod.stock <= prod.low_stock_alert) low_stock_count++;
    }

    return {
      today_sales: Math.round(today_sales),
      today_profit: Math.round(today_sales - today_expense),
      monthly_sales: Math.round(monthly_sales),
      monthly_expense: Math.round(monthly_expense),
      monthly_profit: Math.round(monthly_sales - monthly_expense),
      inventory_value: Math.round(inventory_value),
      low_stock_count: low_stock_count,
      pending_receivable: Math.round(pending_receivable),
      total_products: state.products.length,
      recent_invoices: state.invoices.slice(0, 5)
    };
  },

  inr: function(val) {
    return '₹' + Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
};
