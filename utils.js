// Utility Functions for POS System

class Utils {
    // Format currency
    static formatCurrency(amount, currency = 'ZMW') {
        const symbols = {
            'ZMW': 'K',
            'USD': '$',
            'EUR': '€',
            'GBP': '£',
            'JPY': '¥'
        };
        return `${symbols[currency] || 'K'}${amount.toFixed(2)}`;
    }

    // Format date and time
    static formatDateTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Format date only
    static formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Generate receipt
    static generateReceipt(sale, settings) {
        const receipt = `
========================================
        ${settings.storeName || 'POS System'}
========================================
${settings.storeAddress ? settings.storeAddress + '\n' : ''}${settings.storePhone ? 'Tel: ' + settings.storePhone + '\n' : ''}
Date: ${this.formatDateTime(sale.timestamp)}
Receipt #: ${sale.id}
========================================

ITEMS:
${sale.items.map(item => `
${item.name}
  ${item.quantity} x ${this.formatCurrency(item.price, settings.currency)} = ${this.formatCurrency(item.quantity * item.price, settings.currency)}
`).join('')}
----------------------------------------
Subtotal:        ${this.formatCurrency(sale.subtotal, settings.currency)}
${sale.discount > 0 ? `Discount:        -${this.formatCurrency(sale.discount, settings.currency)}\n` : ''}Tax (${(settings.taxRate * 100).toFixed(1)}%):         ${this.formatCurrency(sale.tax, settings.currency)}
========================================
TOTAL:           ${this.formatCurrency(sale.total, settings.currency)}
========================================
Payment: ${sale.paymentMethod.toUpperCase()}
${sale.cashReceived ? `Cash:            ${this.formatCurrency(sale.cashReceived, settings.currency)}\n` : ''}${sale.change ? `Change:          ${this.formatCurrency(sale.change, settings.currency)}\n` : ''}
${settings.receiptFooter ? '\n' + settings.receiptFooter + '\n' : ''}
========================================
        Thank you for your business!
========================================
        `;
        return receipt;
    }

    // Print receipt
    static printReceipt(receipt) {
        const printWindow = window.open('', 'Receipt', 'width=400,height=600');
        printWindow.document.write(`
            <html>
            <head>
                <title>Receipt</title>
                <style>
                    body {
                        font-family: 'Courier New', monospace;
                        font-size: 13px;
                        margin: 20px;
                        line-height: 1.4;
                    }
                    pre {
                        white-space: pre-wrap;
                        word-wrap: break-word;
                    }
                    @media print {
                        body { margin: 10px; }
                    }
                </style>
            </head>
            <body>
                <pre>${receipt}</pre>
                <script>
                    window.onload = function() {
                        window.print();
                    }
                </script>
            </body>
            </html>
        `);
        printWindow.document.close();
    }

    // Export to CSV
    static exportToCSV(data, filename) {
        if (!data || !data.length) {
            alert('No data to export');
            return;
        }

        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => 
                headers.map(header => {
                    const value = row[header];
                    // Escape commas and quotes
                    if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                        return `"${value.replace(/"/g, '""')}"`;
                    }
                    return value;
                }).join(',')
            )
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
    }

    // Parse CSV
    static parseCSV(csvText) {
        const lines = csvText.split('\n').filter(line => line.trim());
        if (lines.length < 2) return [];

        const headers = lines[0].split(',').map(h => h.trim());
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            const obj = {};
            headers.forEach((header, index) => {
                obj[header] = values[index];
            });
            data.push(obj);
        }

        return data;
    }

    // Calculate statistics
    static calculateStats(sales) {
        if (!sales || !sales.length) {
            return {
                totalRevenue: 0,
                totalTransactions: 0,
                averageTransaction: 0,
                totalItems: 0
            };
        }

        const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
        const totalTransactions = sales.length;
        const averageTransaction = totalRevenue / totalTransactions;
        const totalItems = sales.reduce((sum, sale) => 
            sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
        );

        return {
            totalRevenue,
            totalTransactions,
            averageTransaction,
            totalItems
        };
    }

    // Validate barcode
    static validateBarcode(barcode) {
        return barcode && barcode.length >= 3;
    }

    // Generate random barcode
    static generateBarcode(prefix = 'PRD') {
        const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
        return `${prefix}${random}`;
    }

    // Debounce function
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Show notification
    static showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Confirm dialog
    static confirm(message) {
        return window.confirm(message);
    }

    // Get current date/time
    static getCurrentDateTime() {
        return new Date().toLocaleString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Generate receipt text for WhatsApp
    static generateReceiptText(sale, settings) {
        let text = `*${settings.storeName || 'POS System'}*\n`;
        if (settings.storeAddress) text += `${settings.storeAddress}\n`;
        if (settings.storePhone) text += `Tel: ${settings.storePhone}\n`;
        text += `\n📅 ${this.formatDateTime(sale.timestamp)}\n`;
        text += `🧾 Receipt #${sale.id}\n`;
        text += `${'─'.repeat(35)}\n\n`;
        
        text += `*ITEMS:*\n`;
        sale.items.forEach(item => {
            text += `${item.name}\n`;
            text += `  ${item.quantity} x ${this.formatCurrency(item.price, settings.currency)} = ${this.formatCurrency(item.quantity * item.price, settings.currency)}\n`;
        });
        
        text += `\n${'─'.repeat(35)}\n`;
        text += `Subtotal: ${this.formatCurrency(sale.subtotal, settings.currency)}\n`;
        if (sale.discount > 0) {
            text += `Discount: -${this.formatCurrency(sale.discount, settings.currency)}\n`;
        }
        text += `Tax (${(settings.taxRate * 100).toFixed(1)}%): ${this.formatCurrency(sale.tax, settings.currency)}\n`;
        text += `${'─'.repeat(35)}\n`;
        text += `*TOTAL: ${this.formatCurrency(sale.total, settings.currency)}*\n`;
        text += `${'─'.repeat(35)}\n`;
        text += `Payment: ${sale.paymentMethod.toUpperCase()}\n`;
        if (sale.cashReceived) {
            text += `Cash: ${this.formatCurrency(sale.cashReceived, settings.currency)}\n`;
            text += `Change: ${this.formatCurrency(sale.change, settings.currency)}\n`;
        }
        
        if (settings.receiptFooter) {
            text += `\n${settings.receiptFooter}\n`;
        }
        text += `\n✨ Thank you for your business!`;
        
        return text;
    }

    // Generate PDF-style Receipt HTML
    static generatePDFReceipt(sale, settings) {
        return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Receipt #${sale.id}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: Arial, sans-serif;
            padding: 40px;
            max-width: 800px;
            margin: 0 auto;
        }
        .receipt-container {
            border: 2px solid #2c3e50;
            padding: 30px;
            border-radius: 10px;
        }
        .header {
            text-align: center;
            border-bottom: 3px solid #27ae60;
            padding-bottom: 20px;
            margin-bottom: 20px;
        }
        .header h1 {
            color: #2c3e50;
            font-size: 32px;
            margin-bottom: 10px;
        }
        .header p {
            color: #7f8c8d;
            margin: 5px 0;
        }
        .receipt-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
        }
        .receipt-info div {
            flex: 1;
        }
        .receipt-info strong {
            color: #2c3e50;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        th {
            background: #2c3e50;
            color: white;
            padding: 12px;
            text-align: left;
            font-weight: bold;
        }
        td {
            padding: 12px;
            border-bottom: 1px solid #ecf0f1;
        }
        tr:hover {
            background: #f8f9fa;
        }
        .totals {
            margin-top: 30px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
        }
        .totals-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            font-size: 16px;
        }
        .totals-row.total {
            border-top: 2px solid #2c3e50;
            margin-top: 10px;
            padding-top: 15px;
            font-size: 24px;
            font-weight: bold;
            color: #27ae60;
        }
        .payment-info {
            margin-top: 20px;
            padding: 15px;
            background: #e8f5e9;
            border-radius: 8px;
            border-left: 4px solid #27ae60;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #ecf0f1;
            color: #7f8c8d;
        }
        .footer p {
            margin: 5px 0;
        }
        @media print {
            body { padding: 20px; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="receipt-container">
        <div class="header">
            <h1>${settings.storeName || 'POS System'}</h1>
            ${settings.storeAddress ? `<p>${settings.storeAddress}</p>` : ''}
            ${settings.storePhone ? `<p>Tel: ${settings.storePhone}</p>` : ''}
        </div>

        <div class="receipt-info">
            <div>
                <strong>Receipt #:</strong> ${sale.id}<br>
                <strong>Date:</strong> ${this.formatDateTime(sale.timestamp)}
            </div>
            <div style="text-align: right;">
                ${sale.cashierName ? `<strong>Cashier:</strong> ${sale.cashierName}<br>` : ''}
                <strong>Payment:</strong> ${sale.paymentMethod.toUpperCase()}
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th>Item</th>
                    <th style="text-align: center;">Qty</th>
                    <th style="text-align: right;">Price</th>
                    <th style="text-align: right;">Total</th>
                </tr>
            </thead>
            <tbody>
                ${sale.items.map(item => `
                    <tr>
                        <td>${item.name}</td>
                        <td style="text-align: center;">${item.quantity}</td>
                        <td style="text-align: right;">${this.formatCurrency(item.price, settings.currency)}</td>
                        <td style="text-align: right;">${this.formatCurrency(item.price * item.quantity, settings.currency)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="totals">
            <div class="totals-row">
                <span>Subtotal:</span>
                <span>${this.formatCurrency(sale.subtotal, settings.currency)}</span>
            </div>
            ${sale.discount > 0 ? `
                <div class="totals-row">
                    <span>Discount:</span>
                    <span>-${this.formatCurrency(sale.discount, settings.currency)}</span>
                </div>
            ` : ''}
            <div class="totals-row">
                <span>Tax (${(settings.taxRate * 100).toFixed(1)}%):</span>
                <span>${this.formatCurrency(sale.tax, settings.currency)}</span>
            </div>
            <div class="totals-row total">
                <span>TOTAL:</span>
                <span>${this.formatCurrency(sale.total, settings.currency)}</span>
            </div>
        </div>

        ${sale.cashReceived ? `
            <div class="payment-info">
                <div class="totals-row">
                    <span><strong>Cash Received:</strong></span>
                    <span>${this.formatCurrency(sale.cashReceived, settings.currency)}</span>
                </div>
                <div class="totals-row">
                    <span><strong>Change:</strong></span>
                    <span>${this.formatCurrency(sale.change, settings.currency)}</span>
                </div>
            </div>
        ` : ''}

        <div class="footer">
            ${settings.receiptFooter ? `<p><strong>${settings.receiptFooter}</strong></p>` : ''}
            <p>Thank you for your business!</p>
            <p style="font-size: 12px; margin-top: 10px;">Generated: ${this.formatDateTime(new Date().toISOString())}</p>
        </div>
    </div>

    <div class="no-print" style="text-align: center; margin-top: 30px;">
        <button onclick="window.print()" style="background: #27ae60; color: white; border: none; padding: 15px 30px; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: bold;">
            🖨️ Print / Save as PDF
        </button>
        <button onclick="window.close()" style="background: #95a5a6; color: white; border: none; padding: 15px 30px; border-radius: 8px; font-size: 16px; cursor: pointer; font-weight: bold; margin-left: 10px;">
            Close
        </button>
    </div>
</body>
</html>
        `;
    }

    // Generate PDF Report
    static generatePDFReport(reportData, settings) {
        const { todayStats, weekStats, monthStats, totalStats, topProducts, recentSales } = reportData;
        
        // Create printable HTML
        const reportHTML = `
<!DOCTYPE html>
<html>
<head>
    <title>Sales Report - ${settings.storeName}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #2c3e50; border-bottom: 3px solid #27ae60; padding-bottom: 10px; }
        h2 { color: #34495e; margin-top: 30px; }
        .header { text-align: center; margin-bottom: 30px; }
        .stats-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }
        .stat-card { border: 2px solid #ecf0f1; padding: 20px; border-radius: 8px; }
        .stat-card h3 { margin: 0 0 10px 0; color: #7f8c8d; font-size: 14px; }
        .stat-value { font-size: 32px; font-weight: bold; color: #27ae60; }
        .stat-label { font-size: 14px; color: #95a5a6; margin-top: 5px; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background: #2c3e50; color: white; padding: 12px; text-align: left; }
        td { padding: 10px; border-bottom: 1px solid #ecf0f1; }
        tr:hover { background: #f8f9fa; }
        .footer { margin-top: 40px; text-align: center; color: #95a5a6; font-size: 12px; }
        @media print {
            body { margin: 20px; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>${settings.storeName || 'POS System'}</h1>
        <p>${settings.storeAddress || ''}</p>
        <p>${settings.storePhone || ''}</p>
        <p><strong>Sales Report</strong> - Generated: ${this.formatDateTime(new Date().toISOString())}</p>
    </div>

    <h2>Sales Overview</h2>
    <div class="stats-grid">
        <div class="stat-card">
            <h3>TODAY'S SALES</h3>
            <div class="stat-value">${this.formatCurrency(todayStats.totalRevenue, settings.currency)}</div>
            <div class="stat-label">${todayStats.totalTransactions} transactions</div>
        </div>
        <div class="stat-card">
            <h3>THIS WEEK</h3>
            <div class="stat-value">${this.formatCurrency(weekStats.totalRevenue, settings.currency)}</div>
            <div class="stat-label">${weekStats.totalTransactions} transactions</div>
        </div>
        <div class="stat-card">
            <h3>THIS MONTH</h3>
            <div class="stat-value">${this.formatCurrency(monthStats.totalRevenue, settings.currency)}</div>
            <div class="stat-label">${monthStats.totalTransactions} transactions</div>
        </div>
        <div class="stat-card">
            <h3>ALL TIME</h3>
            <div class="stat-value">${this.formatCurrency(totalStats.totalRevenue, settings.currency)}</div>
            <div class="stat-label">${totalStats.totalTransactions} transactions</div>
        </div>
    </div>

    <h2>Top Selling Products</h2>
    <table>
        <thead>
            <tr>
                <th>Rank</th>
                <th>Product</th>
                <th>Quantity Sold</th>
                <th>Revenue</th>
            </tr>
        </thead>
        <tbody>
            ${topProducts.map((product, index) => `
                <tr>
                    <td><strong>#${index + 1}</strong></td>
                    <td>${product.name}</td>
                    <td>${product.quantity}</td>
                    <td>${this.formatCurrency(product.revenue, settings.currency)}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>

    <h2>Recent Transactions (Last 20)</h2>
    <table>
        <thead>
            <tr>
                <th>Date & Time</th>
                <th>Items</th>
                <th>Payment Method</th>
                <th>Amount</th>
            </tr>
        </thead>
        <tbody>
            ${recentSales.map(sale => `
                <tr>
                    <td>${this.formatDateTime(sale.timestamp)}</td>
                    <td>${sale.items.map(item => `${item.name} (${item.quantity})`).join(', ')}</td>
                    <td>${sale.paymentMethod.toUpperCase()}</td>
                    <td>${this.formatCurrency(sale.total, settings.currency)}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>

    <div class="footer">
        <p>Report generated by ${settings.storeName || 'POS System'}</p>
        <p>${this.formatDateTime(new Date().toISOString())}</p>
    </div>

    <script>
        window.onload = function() {
            window.print();
        }
    </script>
</body>
</html>
        `;

        // Open in new window and print
        const printWindow = window.open('', '', 'width=800,height=600');
        printWindow.document.write(reportHTML);
        printWindow.document.close();
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
