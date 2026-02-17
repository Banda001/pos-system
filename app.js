// Advanced POS Application
class POSApp {
    constructor() {
        this.storage = new StorageManager();
        this.cart = [];
        this.currentPaymentMethod = null;
        this.currentDiscount = 0;
        this.currentView = 'sales';
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupDateTime();
        this.renderSalesView();
        this.updateStorageInfo();
        this.attachEventListeners();
    }

    setupNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const menuToggle = document.getElementById('menuToggle');
        const sidebar = document.getElementById('sidebar');

        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const view = e.target.dataset.view;
                this.switchView(view);
            });
        });

        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });

        // Close sidebar on mobile when clicking outside
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768) {
                if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                    sidebar.classList.remove('open');
                }
            }
        });
    }

    setupDateTime() {
        const updateDateTime = () => {
            document.getElementById('currentDateTime').textContent = Utils.getCurrentDateTime();
        };
        updateDateTime();
        setInterval(updateDateTime, 60000); // Update every minute
    }

    switchView(viewName) {
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.view === viewName) {
                link.classList.add('active');
            }
        });

        // Update content
        document.querySelectorAll('.view-content').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById(`${viewName}View`).classList.add('active');

        // Update title
        const titles = {
            sales: 'Sales Terminal',
            products: 'Product Management',
            reports: 'Sales Reports',
            customers: 'Customer Management',
            cashiers: 'Cashier Management',
            settings: 'Settings'
        };
        document.getElementById('viewTitle').textContent = titles[viewName];

        // Render view-specific content
        this.currentView = viewName;
        switch(viewName) {
            case 'sales':
                this.renderSalesView();
                break;
            case 'products':
                this.renderProductsView();
                break;
            case 'reports':
                this.renderReportsView();
                break;
            case 'customers':
                this.renderCustomersView();
                break;
            case 'cashiers':
                this.renderCashiersView();
                break;
            case 'settings':
                this.renderSettingsView();
                break;
        }

        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            document.getElementById('sidebar').classList.remove('open');
        }
    }

    attachEventListeners() {
        // Product search
        const productSearch = document.getElementById('productSearch');
        productSearch.addEventListener('input', Utils.debounce((e) => {
            this.searchProducts(e.target.value);
        }, 300));

        // Category filter
        document.getElementById('categoryFilter').addEventListener('change', (e) => {
            this.filterByCategory(e.target.value);
        });

        // Cart actions
        document.getElementById('clearCartBtn').addEventListener('click', () => this.clearCart());
        document.getElementById('checkoutBtn').addEventListener('click', () => this.openCheckoutModal());
        document.getElementById('applyDiscountBtn').addEventListener('click', () => this.openDiscountModal());
        document.getElementById('holdSaleBtn').addEventListener('click', () => this.holdCurrentSale());
        document.getElementById('viewHeldSalesBtn').addEventListener('click', () => this.openHeldSalesModal());

        // Product management
        document.getElementById('addProductBtn').addEventListener('click', () => this.openProductModal());
        document.getElementById('productForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProduct();
        });

        // Customer management
        document.getElementById('addCustomerBtn').addEventListener('click', () => this.openCustomerModal());
        document.getElementById('customerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCustomer();
        });

        // Settings
        document.getElementById('storeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveStoreSettings();
        });
        document.getElementById('taxForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTaxSettings();
        });
        document.getElementById('receiptForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveReceiptSettings();
        });

        // Payment methods
        document.querySelectorAll('.payment-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const method = e.currentTarget.dataset.method;
                this.selectPaymentMethod(method);
            });
        });

        // Cash payment
        document.getElementById('cashAmount').addEventListener('input', (e) => {
            const amount = parseFloat(e.target.value) || 0;
            this.calculateChange(amount);
        });

        // Quick amounts
        document.querySelectorAll('.quick-amount').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const amount = parseFloat(e.target.dataset.amount);
                document.getElementById('cashAmount').value = amount.toFixed(2);
                this.calculateChange(amount);
            });
        });

        // Confirm payment
        document.getElementById('confirmPaymentBtn').addEventListener('click', () => this.completePayment());

        // Discount form
        document.getElementById('discountForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.applyDiscount();
        });

        // Data management
        document.getElementById('syncBtn').addEventListener('click', () => this.exportData());
        document.getElementById('importBtn').addEventListener('click', () => this.importData());
        document.getElementById('clearDataBtn').addEventListener('click', () => this.clearAllData());
        document.getElementById('renumberProductsBtn')?.addEventListener('click', () => this.renumberProducts());

        // Import/Export products
        document.getElementById('exportProductsBtn')?.addEventListener('click', () => this.exportProducts());
        document.getElementById('importProductsBtn')?.addEventListener('click', () => this.importProducts());

        // Download report
        document.getElementById('downloadReportBtn')?.addEventListener('click', () => this.downloadReport());

        // Modal close buttons
        document.querySelectorAll('.close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        // Close modal on outside click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    // ===== SALES VIEW =====
    renderSalesView() {
        this.renderProducts();
        this.renderCategoryFilter();
        this.updateCart();
    }

    renderProducts(products = null) {
        const productGrid = document.getElementById('productGrid');
        const productsToRender = products || this.storage.getProducts();
        const settings = this.storage.getSettings();
        
        if (productsToRender.length === 0) {
            productGrid.innerHTML = '<p style="text-align:center;color:#999;grid-column:1/-1;">No products found</p>';
            return;
        }

        productGrid.innerHTML = productsToRender.map(product => {
            const stockClass = product.stock < 10 ? 'low' : '';
            return `
                <div class="product-card" onclick="app.addToCart(${product.id})">
                    <h3>${product.name}</h3>
                    <p class="price">${Utils.formatCurrency(product.price, settings.currency)}</p>
                    <p class="stock ${stockClass}">Stock: ${product.stock}</p>
                    <small>${product.category || 'Uncategorized'}</small>
                </div>
            `;
        }).join('');
    }

    renderCategoryFilter() {
        const categoryFilter = document.getElementById('categoryFilter');
        const categories = this.storage.getCategories();
        
        categoryFilter.innerHTML = '<option value="">All Categories</option>' +
            categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
    }

    searchProducts(query) {
        if (!query.trim()) {
            this.renderProducts();
            return;
        }

        // Check if it's a barcode search
        const product = this.storage.getProductByBarcode(query);
        if (product) {
            this.addToCart(product.id);
            document.getElementById('productSearch').value = '';
            return;
        }

        const filtered = this.storage.searchProducts(query);
        this.renderProducts(filtered);
    }

    filterByCategory(category) {
        if (!category) {
            this.renderProducts();
            return;
        }

        const products = this.storage.getProducts().filter(p => p.category === category);
        this.renderProducts(products);
    }

    addToCart(productId) {
        const product = this.storage.getProducts().find(p => p.id === productId);
        if (!product || product.stock <= 0) {
            Utils.showNotification('Product out of stock!', 'error');
            return;
        }

        const cartItem = this.cart.find(item => item.id === productId);
        if (cartItem) {
            if (cartItem.quantity < product.stock) {
                cartItem.quantity++;
            } else {
                Utils.showNotification('Not enough stock!', 'error');
                return;
            }
        } else {
            this.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1
            });
        }
        this.updateCart();
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.updateCart();
    }

    updateQuantity(productId, delta) {
        const cartItem = this.cart.find(item => item.id === productId);
        const product = this.storage.getProducts().find(p => p.id === productId);
        
        if (cartItem) {
            const newQty = cartItem.quantity + delta;
            if (newQty <= 0) {
                this.removeFromCart(productId);
            } else if (newQty <= product.stock) {
                cartItem.quantity = newQty;
                this.updateCart();
            } else {
                Utils.showNotification('Not enough stock!', 'error');
            }
        }
    }

    updateCart() {
        const cartItems = document.getElementById('cartItems');
        const settings = this.storage.getSettings();
        
        if (this.cart.length === 0) {
            cartItems.innerHTML = '<p style="text-align:center;color:#999;padding:20px;">Cart is empty</p>';
        } else {
            cartItems.innerHTML = this.cart.map(item => `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <strong>${item.name}</strong><br>
                        <small>${Utils.formatCurrency(item.price, settings.currency)} × ${item.quantity}</small>
                    </div>
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="app.updateQuantity(${item.id}, -1)">-</button>
                        <span style="min-width:30px;text-align:center;">${item.quantity}</span>
                        <button class="qty-btn" onclick="app.updateQuantity(${item.id}, 1)">+</button>
                        <button class="remove-btn" onclick="app.removeFromCart(${item.id})">×</button>
                    </div>
                </div>
            `).join('');
        }

        const totals = this.calculateCartTotal();
        
        document.getElementById('itemCount').textContent = totals.itemCount;
        document.getElementById('subtotal').textContent = Utils.formatCurrency(totals.subtotal, settings.currency);
        document.getElementById('discount').textContent = Utils.formatCurrency(this.currentDiscount, settings.currency);
        document.getElementById('taxLabel').textContent = `Tax (${(settings.taxRate * 100).toFixed(1)}%):`;
        document.getElementById('tax').textContent = Utils.formatCurrency(totals.tax, settings.currency);
        document.getElementById('total').textContent = Utils.formatCurrency(totals.total, settings.currency);
    }

    calculateCartTotal() {
        const settings = this.storage.getSettings();
        const itemCount = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discountedSubtotal = Math.max(0, subtotal - this.currentDiscount);
        const tax = discountedSubtotal * settings.taxRate;
        const total = discountedSubtotal + tax;

        return { itemCount, subtotal, tax, total, discountedSubtotal };
    }

    clearCart() {
        if (this.cart.length > 0 && Utils.confirm('Clear cart?')) {
            this.cart = [];
            this.currentDiscount = 0;
            this.updateCart();
        }
    }

    holdCurrentSale() {
        if (this.cart.length === 0) {
            Utils.showNotification('Cart is empty!', 'error');
            return;
        }

        this.storage.holdSale(this.cart, this.currentDiscount);
        Utils.showNotification('Sale held successfully!', 'success');
        this.cart = [];
        this.currentDiscount = 0;
        this.updateCart();
    }

    openHeldSalesModal() {
        const modal = document.getElementById('heldSalesModal');
        const heldSales = this.storage.getHeldSales();
        const heldSalesList = document.getElementById('heldSalesList');
        const settings = this.storage.getSettings();

        if (heldSales.length === 0) {
            heldSalesList.innerHTML = '<p style="text-align:center;color:#999;padding:20px;">No held sales</p>';
        } else {
            heldSalesList.innerHTML = heldSales.map(sale => {
                const subtotal = sale.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                const total = (subtotal - sale.discount) * (1 + settings.taxRate);
                
                return `
                    <div style="border: 1px solid #ddd; padding: 15px; margin-bottom: 10px; border-radius: 8px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                            <strong>${Utils.formatDateTime(sale.timestamp)}</strong>
                            <strong>${Utils.formatCurrency(total, settings.currency)}</strong>
                        </div>
                        <div style="font-size: 14px; color: #666; margin-bottom: 10px;">
                            ${sale.cart.map(item => `${item.name} (${item.quantity})`).join(', ')}
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button class="btn-primary" onclick="app.retrieveHeldSale(${sale.id})" style="flex: 1;">
                                ▶️ Resume
                            </button>
                            <button class="btn-danger" onclick="app.deleteHeldSale(${sale.id})" style="padding: 10px 15px;">
                                🗑️
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        modal.style.display = 'block';
    }

    retrieveHeldSale(id) {
        const heldSale = this.storage.retrieveHeldSale(id);
        
        if (heldSale) {
            // Check if current cart has items
            if (this.cart.length > 0) {
                if (!Utils.confirm('Current cart has items. Replace with held sale?')) {
                    return;
                }
            }
            
            // Restore the held sale to cart
            this.cart = [...heldSale.cart];
            this.currentDiscount = heldSale.discount || 0;
            this.updateCart();
            
            // Close modal
            document.getElementById('heldSalesModal').style.display = 'none';
            
            Utils.showNotification('Sale retrieved successfully!', 'success');
        } else {
            Utils.showNotification('Failed to retrieve sale!', 'error');
        }
    }

    deleteHeldSale(id) {
        if (Utils.confirm('Delete this held sale?')) {
            this.storage.deleteHeldSale(id);
            this.openHeldSalesModal(); // Refresh the list
            Utils.showNotification('Held sale deleted!', 'success');
        }
    }

    // ===== CASHIERS VIEW =====
    renderCashiersView() {
        const tbody = document.getElementById('cashiersTableBody');
        const cashiers = this.storage.getCashiers();
        const settings = this.storage.getSettings();

        if (cashiers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999;">No cashiers found</td></tr>';
            return;
        }

        tbody.innerHTML = cashiers.map(cashier => {
            const stats = this.storage.getCashierStats(cashier.id);
            const statusBadge = cashier.isActive 
                ? '<span style="color:#27ae60;">● Active</span>' 
                : '<span style="color:#e74c3c;">● Inactive</span>';

            return `
                <tr>
                    <td>${cashier.name}</td>
                    <td>${cashier.role}</td>
                    <td>${statusBadge}</td>
                    <td>${stats.totalSales}</td>
                    <td>${Utils.formatCurrency(stats.totalRevenue, settings.currency)}</td>
                    <td>${stats.totalHours} hrs</td>
                    <td class="table-actions">
                        <button class="btn-small btn-edit" onclick="app.editCashier(${cashier.id})">Edit</button>
                        <button class="btn-small" onclick="app.viewCashierDetails(${cashier.id})">Details</button>
                        ${cashier.id !== 1 ? `<button class="btn-small btn-delete" onclick="app.deleteCashier(${cashier.id})">Delete</button>` : ''}
                    </td>
                </tr>
            `;
        }).join('');
    }

    // ===== DISCOUNT =====
    openDiscountModal() {
        if (this.cart.length === 0) {
            Utils.showNotification('Cart is empty!', 'error');
            return;
        }
        document.getElementById('discountModal').style.display = 'block';
        document.getElementById('discountForm').reset();
    }

    applyDiscount() {
        const type = document.getElementById('discountType').value;
        const value = parseFloat(document.getElementById('discountValue').value) || 0;
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        if (type === 'percentage') {
            this.currentDiscount = (subtotal * value) / 100;
        } else {
            this.currentDiscount = Math.min(value, subtotal);
        }

        this.updateCart();
        document.getElementById('discountModal').style.display = 'none';
        Utils.showNotification('Discount applied!', 'success');
    }

    // ===== CHECKOUT =====
    openCheckoutModal() {
        if (this.cart.length === 0) {
            Utils.showNotification('Cart is empty!', 'error');
            return;
        }

        const settings = this.storage.getSettings();
        const totals = this.calculateCartTotal();
        document.getElementById('checkoutSubtotal').textContent = Utils.formatCurrency(totals.subtotal, settings.currency);
        document.getElementById('checkoutDiscount').textContent = Utils.formatCurrency(this.currentDiscount, settings.currency);
        document.getElementById('checkoutTax').textContent = Utils.formatCurrency(totals.tax, settings.currency);
        document.getElementById('paymentTotal').textContent = Utils.formatCurrency(totals.total, settings.currency);

        // Populate customer select
        const customerSelect = document.getElementById('customerSelect');
        const customers = this.storage.getCustomers();
        customerSelect.innerHTML = '<option value="">Walk-in Customer</option>' +
            customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('');

        document.getElementById('checkoutModal').style.display = 'block';
        this.currentPaymentMethod = null;
        document.querySelectorAll('.payment-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById('cashPayment').classList.remove('active');
        document.getElementById('confirmPaymentBtn').disabled = true;
    }

    selectPaymentMethod(method) {
        this.currentPaymentMethod = method;
        document.querySelectorAll('.payment-btn').forEach(btn => btn.classList.remove('active'));
        event.target.closest('.payment-btn').classList.add('active');

        const cashPayment = document.getElementById('cashPayment');
        if (method === 'cash') {
            cashPayment.classList.add('active');
            document.getElementById('cashAmount').value = '';
            document.getElementById('changeAmount').textContent = '$0.00';
            document.getElementById('confirmPaymentBtn').disabled = true;
        } else {
            cashPayment.classList.remove('active');
            document.getElementById('confirmPaymentBtn').disabled = false;
        }
    }

    calculateChange(amountReceived) {
        const settings = this.storage.getSettings();
        const totals = this.calculateCartTotal();
        const change = amountReceived - totals.total;
        
        document.getElementById('changeAmount').textContent = Utils.formatCurrency(Math.max(0, change), settings.currency);
        document.getElementById('confirmPaymentBtn').disabled = change < 0;
    }

    completePayment() {
        if (!this.currentPaymentMethod) {
            Utils.showNotification('Please select a payment method!', 'error');
            return;
        }

        const settings = this.storage.getSettings();
        const totals = this.calculateCartTotal();

        let cashReceived = null;
        let change = null;

        if (this.currentPaymentMethod === 'cash') {
            cashReceived = parseFloat(document.getElementById('cashAmount').value) || 0;
            if (cashReceived < totals.total) {
                Utils.showNotification('Insufficient payment amount!', 'error');
                return;
            }
            change = cashReceived - totals.total;
        }

        const customerId = document.getElementById('customerSelect').value;
        const notes = document.getElementById('saleNotes').value;

        const sale = {
            items: [...this.cart],
            subtotal: totals.subtotal,
            discount: this.currentDiscount,
            tax: totals.tax,
            total: totals.total,
            paymentMethod: this.currentPaymentMethod,
            cashReceived: cashReceived,
            change: change,
            customerId: customerId ? parseInt(customerId) : null,
            notes: notes
        };

        this.storage.addSale(sale);

        // Print receipt if enabled
        if (settings.printReceipt) {
            const receipt = Utils.generateReceipt(sale, settings);
            Utils.printReceipt(receipt);
        }

        // Show WhatsApp share option if enabled
        if (settings.whatsappReceipt) {
            this.showWhatsAppShare(sale, settings);
        }

        Utils.showNotification('Payment successful!', 'success');
        
        this.cart = [];
        this.currentDiscount = 0;
        this.updateCart();
        this.renderProducts();
        this.updateStorageInfo();
        document.getElementById('checkoutModal').style.display = 'none';
        document.getElementById('saleNotes').value = '';
    }

    // ===== PRODUCTS VIEW =====
    renderProductsView() {
        const tbody = document.getElementById('productsTableBody');
        const products = this.storage.getProducts();
        const settings = this.storage.getSettings();

        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999;">No products found</td></tr>';
            return;
        }

        tbody.innerHTML = products.map(product => `
            <tr>
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td>${product.category || '-'}</td>
                <td>${Utils.formatCurrency(product.price, settings.currency)}</td>
                <td>${product.stock}</td>
                <td>${product.barcode || '-'}</td>
                <td class="table-actions">
                    <button class="btn-small btn-edit" onclick="app.editProduct(${product.id})">Edit</button>
                    <button class="btn-small btn-delete" onclick="app.deleteProduct(${product.id})">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    openProductModal(product = null) {
        const modal = document.getElementById('productModal');
        const form = document.getElementById('productForm');
        
        // Populate categories datalist
        const categories = this.storage.getCategories();
        document.getElementById('categories').innerHTML = categories.map(cat => 
            `<option value="${cat}">`
        ).join('');

        if (product) {
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productCost').value = product.cost || '';
            document.getElementById('productCategory').value = product.category || '';
            document.getElementById('productStock').value = product.stock;
            document.getElementById('productBarcode').value = product.barcode || '';
            document.getElementById('productDescription').value = product.description || '';
        } else {
            form.reset();
            document.getElementById('productId').value = '';
        }
        
        modal.style.display = 'block';
    }

    editProduct(id) {
        const product = this.storage.getProducts().find(p => p.id === id);
        if (product) {
            this.openProductModal(product);
        }
    }

    saveProduct() {
        const id = document.getElementById('productId').value;
        const product = {
            name: document.getElementById('productName').value,
            price: parseFloat(document.getElementById('productPrice').value),
            cost: parseFloat(document.getElementById('productCost').value) || 0,
            category: document.getElementById('productCategory').value,
            stock: parseInt(document.getElementById('productStock').value),
            barcode: document.getElementById('productBarcode').value,
            description: document.getElementById('productDescription').value
        };

        if (id) {
            this.storage.updateProduct(parseInt(id), product);
            Utils.showNotification('Product updated!', 'success');
        } else {
            this.storage.addProduct(product);
            Utils.showNotification('Product added!', 'success');
        }

        document.getElementById('productModal').style.display = 'none';
        if (this.currentView === 'products') {
            this.renderProductsView();
        } else {
            this.renderProducts();
            this.renderCategoryFilter();
        }
        this.updateStorageInfo();
    }

    deleteProduct(id) {
        if (Utils.confirm('Delete this product?')) {
            this.storage.deleteProduct(id);
            this.renderProductsView();
            this.updateStorageInfo();
            Utils.showNotification('Product deleted!', 'success');
        }
    }

    exportProducts() {
        const products = this.storage.getProducts();
        Utils.exportToCSV(products, `products-${Date.now()}.csv`);
        Utils.showNotification('Products exported!', 'success');
    }

    importProducts() {
        const input = document.getElementById('importFileInput');
        input.accept = '.csv';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const products = Utils.parseCSV(event.target.result);
                        products.forEach(p => {
                            this.storage.addProduct({
                                name: p.name,
                                price: parseFloat(p.price) || 0,
                                cost: parseFloat(p.cost) || 0,
                                category: p.category || '',
                                stock: parseInt(p.stock) || 0,
                                barcode: p.barcode || '',
                                description: p.description || ''
                            });
                        });
                        this.renderProductsView();
                        Utils.showNotification('Products imported!', 'success');
                    } catch (error) {
                        Utils.showNotification('Import failed!', 'error');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    // ===== REPORTS VIEW =====
    renderReportsView() {
        const todaySales = this.storage.getTodaySales();
        const weekSales = this.storage.getWeekSales();
        const monthSales = this.storage.getMonthSales();
        const allSales = this.storage.getSales();
        const settings = this.storage.getSettings();

        const todayStats = Utils.calculateStats(todaySales);
        const weekStats = Utils.calculateStats(weekSales);
        const monthStats = Utils.calculateStats(monthSales);
        const totalStats = Utils.calculateStats(allSales);

        document.getElementById('todaySales').textContent = Utils.formatCurrency(todayStats.totalRevenue, settings.currency);
        document.getElementById('todayTransactions').textContent = `${todayStats.totalTransactions} transactions`;

        document.getElementById('weekSales').textContent = Utils.formatCurrency(weekStats.totalRevenue, settings.currency);
        document.getElementById('weekTransactions').textContent = `${weekStats.totalTransactions} transactions`;

        document.getElementById('monthSales').textContent = Utils.formatCurrency(monthStats.totalRevenue, settings.currency);
        document.getElementById('monthTransactions').textContent = `${monthStats.totalTransactions} transactions`;

        document.getElementById('totalRevenue').textContent = Utils.formatCurrency(totalStats.totalRevenue, settings.currency);
        document.getElementById('totalTransactions').textContent = `${totalStats.totalTransactions} transactions`;

        this.renderSalesHistory();
        this.renderTopProducts();
    }

    renderSalesHistory() {
        const salesHistory = document.getElementById('salesHistory');
        const sales = this.storage.getSales().slice(0, 20);
        const settings = this.storage.getSettings();

        if (sales.length === 0) {
            salesHistory.innerHTML = '<p style="text-align:center;color:#999;">No transactions yet</p>';
            return;
        }

        salesHistory.innerHTML = sales.map(sale => `
            <div class="sale-record">
                <div class="sale-header">
                    <span>${Utils.formatDateTime(sale.timestamp)}</span>
                    <span>${Utils.formatCurrency(sale.total, settings.currency)}</span>
                </div>
                <div class="sale-items">
                    ${sale.items.map(item => `${item.name} (${item.quantity})`).join(', ')}
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
                    <small>
                        ${sale.cashierName ? `👤 ${sale.cashierName} | ` : ''}
                        Payment: ${sale.paymentMethod.toUpperCase()} | ID: ${sale.id}
                    </small>
                    <button class="btn-small btn-delete" onclick="app.refundSale(${sale.id})" style="padding: 4px 8px; font-size: 12px;">
                        🔄 Refund
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderTopProducts() {
        const topProducts = this.storage.getTopProducts(10);
        const container = document.getElementById('topProducts');
        const settings = this.storage.getSettings();

        if (topProducts.length === 0) {
            container.innerHTML = '<p style="text-align:center;color:#999;">No sales data yet</p>';
            return;
        }

        container.innerHTML = topProducts.map((product, index) => `
            <div class="top-product-item">
                <span><strong>#${index + 1}</strong> ${product.name}</span>
                <span>${product.quantity} sold | ${Utils.formatCurrency(product.revenue, settings.currency)}</span>
            </div>
        `).join('');
    }

    downloadReport() {
        const todaySales = this.storage.getTodaySales();
        const weekSales = this.storage.getWeekSales();
        const monthSales = this.storage.getMonthSales();
        const allSales = this.storage.getSales();
        const settings = this.storage.getSettings();

        const reportData = {
            todayStats: Utils.calculateStats(todaySales),
            weekStats: Utils.calculateStats(weekSales),
            monthStats: Utils.calculateStats(monthSales),
            totalStats: Utils.calculateStats(allSales),
            topProducts: this.storage.getTopProducts(10),
            recentSales: allSales.slice(0, 20)
        };

        Utils.generatePDFReport(reportData, settings);
        Utils.showNotification('Report opened for printing/PDF save', 'success');
    }

    // ===== CUSTOMERS VIEW =====
    renderCustomersView() {
        const tbody = document.getElementById('customersTableBody');
        const customers = this.storage.getCustomers();
        const settings = this.storage.getSettings();

        if (customers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#999;">No customers found</td></tr>';
            return;
        }

        tbody.innerHTML = customers.map(customer => `
            <tr>
                <td>${customer.name}</td>
                <td>${customer.email || '-'}</td>
                <td>${customer.phone || '-'}</td>
                <td>${Utils.formatCurrency(customer.totalPurchases || 0, settings.currency)}</td>
                <td class="table-actions">
                    <button class="btn-small btn-edit" onclick="app.editCustomer(${customer.id})">Edit</button>
                    <button class="btn-small btn-delete" onclick="app.deleteCustomer(${customer.id})">Delete</button>
                </td>
            </tr>
        `).join('');
    }

    openCustomerModal(customer = null) {
        const modal = document.getElementById('customerModal');
        const form = document.getElementById('customerForm');

        if (customer) {
            document.getElementById('customerId').value = customer.id;
            document.getElementById('customerName').value = customer.name;
            document.getElementById('customerEmail').value = customer.email || '';
            document.getElementById('customerPhone').value = customer.phone || '';
        } else {
            form.reset();
            document.getElementById('customerId').value = '';
        }

        modal.style.display = 'block';
    }

    editCustomer(id) {
        const customer = this.storage.getCustomers().find(c => c.id === id);
        if (customer) {
            this.openCustomerModal(customer);
        }
    }

    saveCustomer() {
        const id = document.getElementById('customerId').value;
        const customer = {
            name: document.getElementById('customerName').value,
            email: document.getElementById('customerEmail').value,
            phone: document.getElementById('customerPhone').value
        };

        if (id) {
            this.storage.updateCustomer(parseInt(id), customer);
            Utils.showNotification('Customer updated!', 'success');
        } else {
            this.storage.addCustomer(customer);
            Utils.showNotification('Customer added!', 'success');
        }

        document.getElementById('customerModal').style.display = 'none';
        this.renderCustomersView();
        this.updateStorageInfo();
    }

    deleteCustomer(id) {
        if (Utils.confirm('Delete this customer?')) {
            this.storage.deleteCustomer(id);
            this.renderCustomersView();
            this.updateStorageInfo();
            Utils.showNotification('Customer deleted!', 'success');
        }
    }

    // ===== SETTINGS VIEW =====
    renderSettingsView() {
        const settings = this.storage.getSettings();

        document.getElementById('storeName').value = settings.storeName || '';
        document.getElementById('storeAddress').value = settings.storeAddress || '';
        document.getElementById('storePhone').value = settings.storePhone || '';
        document.getElementById('taxRate').value = (settings.taxRate * 100).toFixed(2);
        document.getElementById('currency').value = settings.currency || 'ZMW';
        document.getElementById('printReceipt').checked = settings.printReceipt !== false;
        document.getElementById('whatsappReceipt').checked = settings.whatsappReceipt === true;
        document.getElementById('receiptFooter').value = settings.receiptFooter || '';
    }

    saveStoreSettings() {
        const settings = this.storage.getSettings();
        settings.storeName = document.getElementById('storeName').value;
        settings.storeAddress = document.getElementById('storeAddress').value;
        settings.storePhone = document.getElementById('storePhone').value;
        this.storage.saveSettings(settings);
        Utils.showNotification('Store settings saved!', 'success');
    }

    saveTaxSettings() {
        const settings = this.storage.getSettings();
        settings.taxRate = parseFloat(document.getElementById('taxRate').value) / 100;
        settings.currency = document.getElementById('currency').value;
        this.storage.saveSettings(settings);
        this.updateCart();
        Utils.showNotification('Tax settings saved!', 'success');
    }

    saveReceiptSettings() {
        const settings = this.storage.getSettings();
        settings.printReceipt = document.getElementById('printReceipt').checked;
        settings.whatsappReceipt = document.getElementById('whatsappReceipt').checked;
        settings.receiptFooter = document.getElementById('receiptFooter').value;
        this.storage.saveSettings(settings);
        Utils.showNotification('Receipt settings saved!', 'success');
    }

    // ===== DATA MANAGEMENT =====
    updateStorageInfo() {
        const info = this.storage.getStorageInfo();
        document.getElementById('storageInfo').textContent = `Storage: ${info.used}`;
    }

    exportData() {
        const data = this.storage.exportData();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pos-backup-${Date.now()}.json`;
        a.click();
        Utils.showNotification('Data exported successfully!', 'success');
    }

    importData() {
        const input = document.getElementById('importFileInput');
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const data = JSON.parse(event.target.result);
                        if (Utils.confirm('This will replace all current data. Continue?')) {
                            this.storage.importData(data);
                            location.reload();
                        }
                    } catch (error) {
                        Utils.showNotification('Import failed! Invalid file.', 'error');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    }

    clearAllData() {
        if (this.storage.clearAllData()) {
            location.reload();
        }
    }

    renumberProducts() {
        if (Utils.confirm('Renumber all product IDs to sequential numbers (1, 2, 3...)? This will not affect your sales history.')) {
            this.storage.renumberProducts();
            Utils.showNotification('Products renumbered successfully!', 'success');
            if (this.currentView === 'products') {
                this.renderProductsView();
            } else {
                this.renderProducts();
            }
        }
    }

    showWhatsAppShare(sale, settings) {
        // Generate receipt text
        const receiptText = Utils.generateReceiptText(sale, settings);
        
        // Get customer phone if available
        let whatsappUrl;
        let customerInfo = '';
        
        if (sale.customerId) {
            const customer = this.storage.getCustomers().find(c => c.id === sale.customerId);
            if (customer && customer.phone) {
                // Clean phone number (remove spaces, dashes, +, parentheses, etc.)
                const cleanPhone = customer.phone.replace(/[\s\-\(\)\+]/g, '');
                // Add country code if not present (Zambia 260)
                const phoneWithCode = cleanPhone.startsWith('260') ? cleanPhone : 
                                     cleanPhone.startsWith('0') ? '260' + cleanPhone.substring(1) :
                                     '260' + cleanPhone;
                
                whatsappUrl = `https://wa.me/${phoneWithCode}?text=${encodeURIComponent(receiptText)}`;
                customerInfo = `<p style="margin: 0 0 15px 0; font-size: 13px; background: rgba(255,255,255,0.2); padding: 10px; border-radius: 6px;">
                    📱 Will open chat with: <strong>${customer.name}</strong><br>
                    ${customer.phone}
                </p>`;
            } else {
                whatsappUrl = `https://wa.me/?text=${encodeURIComponent(receiptText)}`;
            }
        } else {
            whatsappUrl = `https://wa.me/?text=${encodeURIComponent(receiptText)}`;
        }
        
        // Create backdrop
        const backdrop = document.createElement('div');
        backdrop.className = 'whatsapp-backdrop';
        backdrop.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.5);
            z-index: 10000;
            pointer-events: auto;
        `;
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = 'whatsapp-notification';
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            z-index: 10001;
            pointer-events: auto;
        `;
        
        // Create content container
        const content = document.createElement('div');
        content.style.cssText = `
            background: #25D366;
            color: white;
            padding: 20px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            max-width: 450px;
            pointer-events: auto;
        `;
        
        // Create title
        const title = document.createElement('h3');
        title.style.cssText = 'margin: 0 0 15px 0; font-size: 18px;';
        title.textContent = '📱 Share Receipt';
        content.appendChild(title);
        
        // Add customer info if available
        if (customerInfo) {
            const infoDiv = document.createElement('div');
            infoDiv.innerHTML = customerInfo;
            content.appendChild(infoDiv);
        }
        
        // Add description
        const description = document.createElement('p');
        description.style.cssText = 'margin: 0 0 15px 0; font-size: 14px;';
        description.textContent = 'Choose how to share this receipt:';
        content.appendChild(description);
        
        // Create buttons container
        const buttonsContainer = document.createElement('div');
        buttonsContainer.style.cssText = 'display: flex; flex-direction: column; gap: 10px; pointer-events: auto;';
        
        // WhatsApp link button
        const whatsappLink = document.createElement('a');
        whatsappLink.href = whatsappUrl;
        whatsappLink.target = '_blank';
        whatsappLink.rel = 'noopener noreferrer';
        whatsappLink.style.cssText = `
            background: white;
            color: #25D366;
            padding: 12px;
            border-radius: 8px;
            text-decoration: none;
            text-align: center;
            font-weight: bold;
            display: block;
            cursor: pointer;
            pointer-events: auto;
        `;
        whatsappLink.textContent = sale.customerId ? '💬 Send to Customer (Instant)' : '💬 Share Text Receipt (Instant)';
        buttonsContainer.appendChild(whatsappLink);
        
        // PDF download button
        const pdfButton = document.createElement('button');
        pdfButton.type = 'button';
        pdfButton.style.cssText = `
            background: rgba(255,255,255,0.9);
            color: #25D366;
            border: none;
            padding: 12px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: bold;
            pointer-events: auto;
        `;
        pdfButton.textContent = '📄 Download PDF Receipt';
        pdfButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.downloadReceiptPDF(sale.id);
        });
        buttonsContainer.appendChild(pdfButton);
        
        // Close button
        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.style.cssText = `
            background: rgba(255,255,255,0.2);
            color: white;
            border: none;
            padding: 12px;
            border-radius: 8px;
            cursor: pointer;
            font-weight: bold;
            pointer-events: auto;
        `;
        closeButton.textContent = 'Close';
        closeButton.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            notification.remove();
            backdrop.remove();
        });
        buttonsContainer.appendChild(closeButton);
        
        content.appendChild(buttonsContainer);
        
        // Add tip
        const tip = document.createElement('p');
        tip.style.cssText = 'margin: 15px 0 0 0; font-size: 12px; opacity: 0.9;';
        tip.textContent = sale.customerId ? 
            '💡 Tip: Receipt will be sent directly to customer' : 
            '💡 Tip: After downloading PDF, manually attach it in WhatsApp';
        content.appendChild(tip);
        
        notification.appendChild(content);
        
        // Backdrop click handler - only close if clicking backdrop, not notification
        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) {
                notification.remove();
                backdrop.remove();
            }
        });
        
        // Prevent clicks on notification from closing
        notification.addEventListener('click', (e) => {
            e.stopPropagation();
        });
        
        // Add to DOM
        document.body.appendChild(backdrop);
        document.body.appendChild(notification);
        
        // Auto-remove after 60 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
            if (backdrop.parentNode) {
                backdrop.remove();
            }
        }, 60000);
    }

    downloadReceiptPDF(saleId) {
        const sale = this.storage.getSales().find(s => s.id === saleId);
        if (!sale) {
            Utils.showNotification('Sale not found!', 'error');
            return;
        }

        const settings = this.storage.getSettings();
        
        // Generate PDF-style HTML
        const pdfHTML = Utils.generatePDFReceipt(sale, settings);
        
        // Open in new window for printing/saving as PDF
        const printWindow = window.open('', 'Receipt PDF', 'width=800,height=600');
        printWindow.document.write(pdfHTML);
        printWindow.document.close();
        
        // Show instructions
        setTimeout(() => {
            Utils.showNotification('PDF opened! Use Ctrl+P or Cmd+P, then "Save as PDF"', 'success');
            
            // Show detailed instructions
            const instructions = document.createElement('div');
            instructions.className = 'pdf-instructions';
            instructions.innerHTML = `
                <div style="position: fixed; bottom: 20px; right: 20px; background: #2c3e50; color: white; padding: 20px; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.3); max-width: 350px; z-index: 10001;">
                    <h4 style="margin: 0 0 10px 0;">📄 How to Share PDF on WhatsApp:</h4>
                    <ol style="margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.6;">
                        <li>Press <strong>Ctrl+P</strong> (or Cmd+P on Mac)</li>
                        <li>Select <strong>"Save as PDF"</strong></li>
                        <li>Save to <strong>Downloads</strong> folder</li>
                        <li>Open <strong>WhatsApp</strong></li>
                        <li>Click <strong>📎 Attach</strong> → <strong>Document</strong></li>
                        <li>Select the PDF from Downloads</li>
                        <li>Send to customer!</li>
                    </ol>
                    <button onclick="this.closest('.pdf-instructions').remove()" style="margin-top: 15px; width: 100%; background: #27ae60; color: white; border: none; padding: 10px; border-radius: 6px; cursor: pointer; font-weight: bold;">
                        Got it!
                    </button>
                </div>
            `;
            document.body.appendChild(instructions);
            
            // Auto-remove after 30 seconds
            setTimeout(() => {
                if (instructions.parentNode) {
                    instructions.remove();
                }
            }, 30000);
        }, 500);
    }

    refundSale(saleId) {
        const sale = this.storage.getSales().find(s => s.id === saleId);
        
        if (!sale) {
            Utils.showNotification('Sale not found!', 'error');
            return;
        }

        const settings = this.storage.getSettings();
        const itemsList = sale.items.map(item => `${item.name} (${item.quantity})`).join(', ');
        
        const confirmMessage = `Refund this sale?\n\nReceipt #${sale.id}\nAmount: ${Utils.formatCurrency(sale.total, settings.currency)}\nItems: ${itemsList}\n\nThis will:\n- Delete the sale from records\n- Restore stock quantities\n- Update customer purchases (if applicable)`;
        
        if (Utils.confirm(confirmMessage)) {
            const refundedSale = this.storage.refundSale(saleId);
            
            if (refundedSale) {
                Utils.showNotification('Sale refunded successfully! Stock restored.', 'success');
                
                // Refresh the current view
                if (this.currentView === 'reports') {
                    this.renderReportsView();
                }
                
                // Update products view if open
                if (this.currentView === 'products') {
                    this.renderProductsView();
                }
                
                // Update sales view products
                this.renderProducts();
            } else {
                Utils.showNotification('Refund failed!', 'error');
            }
        }
    }
}

// Initialize app
const app = new POSApp();
