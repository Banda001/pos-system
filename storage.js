// Local Storage Manager for POS System
class StorageManager {
    constructor() {
        this.PRODUCTS_KEY = 'pos_products';
        this.SALES_KEY = 'pos_sales';
        this.SETTINGS_KEY = 'pos_settings';
        this.CUSTOMERS_KEY = 'pos_customers';
        this.HELD_SALES_KEY = 'pos_held_sales';
        this.CASHIERS_KEY = 'pos_cashiers';
        this.SHIFTS_KEY = 'pos_shifts';
        this.CURRENT_CASHIER_KEY = 'pos_current_cashier';
        this.initializeStorage();
    }

    initializeStorage() {
        if (!localStorage.getItem(this.PRODUCTS_KEY)) {
            this.saveProducts(this.getDefaultProducts());
        }
        if (!localStorage.getItem(this.SALES_KEY)) {
            this.saveSales([]);
        }
        if (!localStorage.getItem(this.SETTINGS_KEY)) {
            this.saveSettings({
                taxRate: 0.16,
                currency: 'ZMW',
                storeName: 'My Store',
                storeAddress: '',
                storePhone: '',
                printReceipt: true,
                whatsappReceipt: false,
                receiptFooter: 'Thank you for your business!'
            });
        }
        if (!localStorage.getItem(this.CUSTOMERS_KEY)) {
            this.saveCustomers([]);
        }
        if (!localStorage.getItem(this.HELD_SALES_KEY)) {
            this.saveHeldSales([]);
        }
        if (!localStorage.getItem(this.CASHIERS_KEY)) {
            this.saveCashiers(this.getDefaultCashiers());
        }
        if (!localStorage.getItem(this.SHIFTS_KEY)) {
            this.saveShifts([]);
        }
    }

    getDefaultCashiers() {
        return [
            { 
                id: 1, 
                name: 'Admin', 
                pin: '0000', 
                role: 'admin',
                isActive: true,
                createdAt: new Date().toISOString()
            }
        ];
    }

    getDefaultProducts() {
        return [
            { id: 1, name: 'Espresso', price: 15.00, cost: 5.00, category: 'Beverages', stock: 100, barcode: 'BEV001', description: 'Rich espresso shot' },
            { id: 2, name: 'Cappuccino', price: 20.00, cost: 7.00, category: 'Beverages', stock: 100, barcode: 'BEV002', description: 'Creamy cappuccino' },
            { id: 3, name: 'Latte', price: 22.00, cost: 8.00, category: 'Beverages', stock: 100, barcode: 'BEV003', description: 'Smooth latte' },
            { id: 4, name: 'Club Sandwich', price: 45.00, cost: 18.00, category: 'Food', stock: 50, barcode: 'FOOD001', description: 'Triple decker sandwich' },
            { id: 5, name: 'Caesar Salad', price: 40.00, cost: 15.00, category: 'Food', stock: 40, barcode: 'FOOD002', description: 'Fresh caesar salad' },
            { id: 6, name: 'Croissant', price: 20.00, cost: 6.00, category: 'Bakery', stock: 60, barcode: 'BAK001', description: 'Buttery croissant' },
            { id: 7, name: 'Muffin', price: 18.00, cost: 5.00, category: 'Bakery', stock: 70, barcode: 'BAK002', description: 'Blueberry muffin' },
            { id: 8, name: 'Bottled Water', price: 10.00, cost: 2.50, category: 'Beverages', stock: 200, barcode: 'BEV004', description: 'Purified water' },
            { id: 9, name: 'Orange Juice', price: 22.00, cost: 9.00, category: 'Beverages', stock: 75, barcode: 'BEV005', description: 'Fresh squeezed' },
            { id: 10, name: 'Chocolate Cake', price: 30.00, cost: 11.00, category: 'Desserts', stock: 30, barcode: 'DES001', description: 'Rich chocolate cake' }
        ];
    }

    // Renumber all products to sequential IDs
    renumberProducts() {
        const products = this.getProducts();
        products.forEach((product, index) => {
            product.id = index + 1;
        });
        this.saveProducts(products);
        return products;
    }

    // Products
    getProducts() {
        return JSON.parse(localStorage.getItem(this.PRODUCTS_KEY)) || [];
    }

    saveProducts(products) {
        localStorage.setItem(this.PRODUCTS_KEY, JSON.stringify(products));
    }

    addProduct(product) {
        const products = this.getProducts();
        // Get the highest ID and add 1
        const maxId = products.length > 0 ? Math.max(...products.map(p => p.id)) : 0;
        product.id = maxId + 1;
        product.createdAt = new Date().toISOString();
        products.push(product);
        this.saveProducts(products);
        return product;
    }

    updateProduct(id, updatedProduct) {
        const products = this.getProducts();
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
            products[index] = { ...products[index], ...updatedProduct, updatedAt: new Date().toISOString() };
            this.saveProducts(products);
            return products[index];
        }
        return null;
    }

    deleteProduct(id) {
        const products = this.getProducts().filter(p => p.id !== id);
        this.saveProducts(products);
    }

    updateStock(id, quantity) {
        const products = this.getProducts();
        const product = products.find(p => p.id === id);
        if (product) {
            product.stock -= quantity;
            this.saveProducts(products);
        }
    }

    searchProducts(query) {
        const products = this.getProducts();
        const lowerQuery = query.toLowerCase();
        return products.filter(p => 
            p.name.toLowerCase().includes(lowerQuery) ||
            p.category.toLowerCase().includes(lowerQuery) ||
            (p.barcode && p.barcode.toLowerCase().includes(lowerQuery))
        );
    }

    getProductByBarcode(barcode) {
        return this.getProducts().find(p => p.barcode === barcode);
    }

    getCategories() {
        const products = this.getProducts();
        return [...new Set(products.map(p => p.category))].filter(Boolean);
    }

    // Sales
    getSales() {
        return JSON.parse(localStorage.getItem(this.SALES_KEY)) || [];
    }

    saveSales(sales) {
        localStorage.setItem(this.SALES_KEY, JSON.stringify(sales));
    }

    addSale(sale) {
        const sales = this.getSales();
        sale.id = Date.now();
        sale.timestamp = new Date().toISOString();
        
        // Add current cashier info
        const currentCashier = this.getCurrentCashier();
        if (currentCashier) {
            sale.cashierId = currentCashier.id;
            sale.cashierName = currentCashier.name;
        }
        
        sales.unshift(sale);
        this.saveSales(sales);
        
        // Update stock
        sale.items.forEach(item => {
            this.updateStock(item.id, item.quantity);
        });
        
        // Update customer purchase history
        if (sale.customerId) {
            this.updateCustomerPurchases(sale.customerId, sale.total);
        }
        
        return sale;
    }

    getSalesByDateRange(startDate, endDate) {
        const sales = this.getSales();
        return sales.filter(sale => {
            const saleDate = new Date(sale.timestamp);
            return saleDate >= startDate && saleDate <= endDate;
        });
    }

    getTodaySales() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return this.getSalesByDateRange(today, tomorrow);
    }

    getWeekSales() {
        const today = new Date();
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return this.getSalesByDateRange(weekAgo, today);
    }

    getMonthSales() {
        const today = new Date();
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        return this.getSalesByDateRange(monthAgo, today);
    }

    getTopProducts(limit = 10) {
        const sales = this.getSales();
        const productSales = {};
        
        sales.forEach(sale => {
            sale.items.forEach(item => {
                if (!productSales[item.id]) {
                    productSales[item.id] = {
                        id: item.id,
                        name: item.name,
                        quantity: 0,
                        revenue: 0
                    };
                }
                productSales[item.id].quantity += item.quantity;
                productSales[item.id].revenue += item.price * item.quantity;
            });
        });
        
        return Object.values(productSales)
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, limit);
    }

    // Settings
    getSettings() {
        return JSON.parse(localStorage.getItem(this.SETTINGS_KEY)) || {};
    }

    saveSettings(settings) {
        localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
    }

    // Storage Info
    getStorageInfo() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                total += localStorage[key].length + key.length;
            }
        }
        return {
            used: (total / 1024).toFixed(2) + ' KB',
            items: localStorage.length
        };
    }

    // Export/Import for backup
    exportData() {
        return {
            products: this.getProducts(),
            sales: this.getSales(),
            settings: this.getSettings(),
            exportDate: new Date().toISOString()
        };
    }

    importData(data) {
        if (data.products) this.saveProducts(data.products);
        if (data.sales) this.saveSales(data.sales);
        if (data.settings) this.saveSettings(data.settings);
    }

    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            localStorage.removeItem(this.PRODUCTS_KEY);
            localStorage.removeItem(this.SALES_KEY);
            localStorage.removeItem(this.SETTINGS_KEY);
            this.initializeStorage();
            return true;
        }
        return false;
    }

    // Customers
    getCustomers() {
        return JSON.parse(localStorage.getItem(this.CUSTOMERS_KEY)) || [];
    }

    saveCustomers(customers) {
        localStorage.setItem(this.CUSTOMERS_KEY, JSON.stringify(customers));
    }

    addCustomer(customer) {
        const customers = this.getCustomers();
        customer.id = Date.now();
        customer.totalPurchases = 0;
        customer.createdAt = new Date().toISOString();
        customers.push(customer);
        this.saveCustomers(customers);
        return customer;
    }

    updateCustomer(id, updatedCustomer) {
        const customers = this.getCustomers();
        const index = customers.findIndex(c => c.id === id);
        if (index !== -1) {
            customers[index] = { ...customers[index], ...updatedCustomer };
            this.saveCustomers(customers);
            return customers[index];
        }
        return null;
    }

    deleteCustomer(id) {
        const customers = this.getCustomers().filter(c => c.id !== id);
        this.saveCustomers(customers);
    }

    updateCustomerPurchases(customerId, amount) {
        const customers = this.getCustomers();
        const customer = customers.find(c => c.id === customerId);
        if (customer) {
            customer.totalPurchases = (customer.totalPurchases || 0) + amount;
            this.saveCustomers(customers);
        }
    }

    // Held Sales
    getHeldSales() {
        return JSON.parse(localStorage.getItem(this.HELD_SALES_KEY)) || [];
    }

    saveHeldSales(heldSales) {
        localStorage.setItem(this.HELD_SALES_KEY, JSON.stringify(heldSales));
    }

    holdSale(cart, discount = 0) {
        const heldSales = this.getHeldSales();
        const heldSale = {
            id: Date.now(),
            cart: [...cart],
            discount: discount,
            timestamp: new Date().toISOString()
        };
        heldSales.push(heldSale);
        this.saveHeldSales(heldSales);
        return heldSale;
    }

    retrieveHeldSale(id) {
        const heldSales = this.getHeldSales();
        const sale = heldSales.find(s => s.id === id);
        if (sale) {
            this.deleteHeldSale(id);
        }
        return sale;
    }

    deleteHeldSale(id) {
        const heldSales = this.getHeldSales().filter(s => s.id !== id);
        this.saveHeldSales(heldSales);
    }

    // Delete and refund sale
    deleteSale(id) {
        const sales = this.getSales().filter(s => s.id !== id);
        this.saveSales(sales);
    }

    refundSale(id) {
        const sales = this.getSales();
        const sale = sales.find(s => s.id === id);
        
        if (sale) {
            // Restore stock for each item
            sale.items.forEach(item => {
                const products = this.getProducts();
                const product = products.find(p => p.id === item.id);
                if (product) {
                    product.stock += item.quantity;
                }
                this.saveProducts(products);
            });
            
            // Update customer purchases if applicable
            if (sale.customerId) {
                const customers = this.getCustomers();
                const customer = customers.find(c => c.id === sale.customerId);
                if (customer) {
                    customer.totalPurchases = Math.max(0, (customer.totalPurchases || 0) - sale.total);
                    this.saveCustomers(customers);
                }
            }
            
            // Delete the sale
            this.deleteSale(id);
            return sale;
        }
        return null;
    }

    // Cashiers Management
    getCashiers() {
        return JSON.parse(localStorage.getItem(this.CASHIERS_KEY)) || [];
    }

    saveCashiers(cashiers) {
        localStorage.setItem(this.CASHIERS_KEY, JSON.stringify(cashiers));
    }

    addCashier(cashier) {
        const cashiers = this.getCashiers();
        cashier.id = Date.now();
        cashier.isActive = true;
        cashier.createdAt = new Date().toISOString();
        cashiers.push(cashier);
        this.saveCashiers(cashiers);
        return cashier;
    }

    updateCashier(id, updatedCashier) {
        const cashiers = this.getCashiers();
        const index = cashiers.findIndex(c => c.id === id);
        if (index !== -1) {
            cashiers[index] = { ...cashiers[index], ...updatedCashier };
            this.saveCashiers(cashiers);
            return cashiers[index];
        }
        return null;
    }

    deleteCashier(id) {
        const cashiers = this.getCashiers().filter(c => c.id !== id);
        this.saveCashiers(cashiers);
    }

    verifyCashierPin(name, pin) {
        const cashiers = this.getCashiers();
        return cashiers.find(c => c.name === name && c.pin === pin && c.isActive);
    }

    // Current Cashier Session
    getCurrentCashier() {
        const cashierData = localStorage.getItem(this.CURRENT_CASHIER_KEY);
        return cashierData ? JSON.parse(cashierData) : null;
    }

    setCurrentCashier(cashier) {
        localStorage.setItem(this.CURRENT_CASHIER_KEY, JSON.stringify(cashier));
    }

    clearCurrentCashier() {
        localStorage.removeItem(this.CURRENT_CASHIER_KEY);
    }

    // Shifts Management
    getShifts() {
        return JSON.parse(localStorage.getItem(this.SHIFTS_KEY)) || [];
    }

    saveShifts(shifts) {
        localStorage.setItem(this.SHIFTS_KEY, JSON.stringify(shifts));
    }

    clockIn(cashierId) {
        const shifts = this.getShifts();
        const shift = {
            id: Date.now(),
            cashierId: cashierId,
            clockIn: new Date().toISOString(),
            clockOut: null,
            salesCount: 0,
            totalRevenue: 0
        };
        shifts.push(shift);
        this.saveShifts(shifts);
        return shift;
    }

    clockOut(cashierId) {
        const shifts = this.getShifts();
        const activeShift = shifts.find(s => s.cashierId === cashierId && !s.clockOut);
        
        if (activeShift) {
            activeShift.clockOut = new Date().toISOString();
            
            // Calculate shift stats
            const shiftSales = this.getSales().filter(sale => 
                sale.cashierId === cashierId && 
                new Date(sale.timestamp) >= new Date(activeShift.clockIn) &&
                new Date(sale.timestamp) <= new Date(activeShift.clockOut)
            );
            
            activeShift.salesCount = shiftSales.length;
            activeShift.totalRevenue = shiftSales.reduce((sum, sale) => sum + sale.total, 0);
            
            this.saveShifts(shifts);
            return activeShift;
        }
        return null;
    }

    getActiveShift(cashierId) {
        const shifts = this.getShifts();
        return shifts.find(s => s.cashierId === cashierId && !s.clockOut);
    }

    getCashierShifts(cashierId) {
        return this.getShifts().filter(s => s.cashierId === cashierId);
    }

    getCashierSales(cashierId) {
        return this.getSales().filter(s => s.cashierId === cashierId);
    }

    getCashierStats(cashierId) {
        const sales = this.getCashierSales(cashierId);
        const shifts = this.getCashierShifts(cashierId);
        
        const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
        const totalSales = sales.length;
        const completedShifts = shifts.filter(s => s.clockOut).length;
        
        // Calculate total hours worked
        const totalHours = shifts
            .filter(s => s.clockOut)
            .reduce((sum, shift) => {
                const start = new Date(shift.clockIn);
                const end = new Date(shift.clockOut);
                return sum + (end - start) / (1000 * 60 * 60);
            }, 0);
        
        return {
            totalRevenue,
            totalSales,
            completedShifts,
            totalHours: totalHours.toFixed(2),
            averageSaleValue: totalSales > 0 ? totalRevenue / totalSales : 0
        };
    }
}
