// Cashier System Extension for POS
// This file contains all cashier-related functionality

// Wait for app to be initialized
document.addEventListener('DOMContentLoaded', function() {
    // Give app time to initialize
    setTimeout(initializeCashierSystem, 100);
});

function initializeCashierSystem() {
    if (typeof app === 'undefined') {
        console.error('App not initialized yet');
        return;
    }

    // Check if cashier is logged in
    const currentCashier = app.storage.getCurrentCashier();
    if (currentCashier) {
        updateCashierBadge(currentCashier);
    } else {
        // Show login modal on startup
        setTimeout(() => openCashierLogin(), 500);
    }

    // Cashier menu button
    document.getElementById('cashierMenuBtn').addEventListener('click', () => openCashierMenu());

    // Cashier login form
    document.getElementById('cashierLoginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        cashierLogin();
    });

    // Add cashier button
    const addCashierBtn = document.getElementById('addCashierBtn');
    if (addCashierBtn) {
        addCashierBtn.addEventListener('click', () => openCashierModal());
    }

    // Cashier form
    document.getElementById('cashierForm').addEventListener('submit', (e) => {
        e.preventDefault();
        saveCashier();
    });
}

function openCashierLogin() {
    const modal = document.getElementById('cashierLoginModal');
    const select = document.getElementById('loginCashierName');
    const cashiers = app.storage.getCashiers().filter(c => c.isActive);

    select.innerHTML = '<option value="">Select Cashier</option>' +
        cashiers.map(c => `<option value="${c.name}">${c.name} (${c.role})</option>`).join('');

    document.getElementById('loginCashierPin').value = '';
    modal.style.display = 'block';
}

function cashierLogin() {
    const name = document.getElementById('loginCashierName').value;
    const pin = document.getElementById('loginCashierPin').value;

    const cashier = app.storage.verifyCashierPin(name, pin);

    if (cashier) {
        // Set current cashier
        app.storage.setCurrentCashier(cashier);
        
        // Clock in
        app.storage.clockIn(cashier.id);
        
        // Update UI
        updateCashierBadge(cashier);
        
        // Close modal
        document.getElementById('cashierLoginModal').style.display = 'none';
        
        Utils.showNotification(`Welcome ${cashier.name}! Clocked in successfully.`, 'success');
    } else {
        Utils.showNotification('Invalid name or PIN!', 'error');
    }
}

function cashierLogout() {
    const currentCashier = app.storage.getCurrentCashier();
    
    if (currentCashier) {
        if (Utils.confirm(`Clock out ${currentCashier.name}?`)) {
            // Clock out
            const shift = app.storage.clockOut(currentCashier.id);
            
            // Show shift summary
            if (shift) {
                const hours = ((new Date(shift.clockOut) - new Date(shift.clockIn)) / (1000 * 60 * 60)).toFixed(2);
                const settings = app.storage.getSettings();
                alert(`Shift Summary:\n\nCashier: ${currentCashier.name}\nHours: ${hours}\nSales: ${shift.salesCount}\nRevenue: ${Utils.formatCurrency(shift.totalRevenue, settings.currency)}`);
            }
            
            // Clear current cashier
            app.storage.clearCurrentCashier();
            
            // Update UI
            updateCashierBadge(null);
            
            // Show login modal
            openCashierLogin();
        }
    }
}

function updateCashierBadge(cashier) {
    const badge = document.getElementById('cashierBadge');
    if (cashier) {
        badge.textContent = `👤 ${cashier.name}`;
        badge.style.background = '#27ae60';
        badge.style.color = 'white';
    } else {
        badge.textContent = '👤 Not Logged In';
        badge.style.background = '#e74c3c';
        badge.style.color = 'white';
    }
}

function openCashierMenu() {
    const modal = document.getElementById('cashierMenuModal');
    const content = document.getElementById('cashierMenuContent');
    const currentCashier = app.storage.getCurrentCashier();

    if (!currentCashier) {
        content.innerHTML = `
            <p style="text-align:center;color:#999;">Not logged in</p>
            <button class="btn-primary" onclick="openCashierLogin()" style="width:100%;margin-top:15px;">Login</button>
        `;
    } else {
        const stats = app.storage.getCashierStats(currentCashier.id);
        const activeShift = app.storage.getActiveShift(currentCashier.id);
        const settings = app.storage.getSettings();
        
        let shiftInfo = '';
        if (activeShift) {
            const hours = ((new Date() - new Date(activeShift.clockIn)) / (1000 * 60 * 60)).toFixed(2);
            shiftInfo = `<p><strong>Current Shift:</strong> ${hours} hours</p>`;
        }

        content.innerHTML = `
            <div style="background:#f8f9fa;padding:20px;border-radius:8px;margin-bottom:20px;">
                <h3 style="margin:0 0 15px 0;">${currentCashier.name}</h3>
                <p><strong>Role:</strong> ${currentCashier.role}</p>
                ${shiftInfo}
                <hr style="margin:15px 0;">
                <p><strong>Total Sales:</strong> ${stats.totalSales}</p>
                <p><strong>Total Revenue:</strong> ${Utils.formatCurrency(stats.totalRevenue, settings.currency)}</p>
                <p><strong>Hours Worked:</strong> ${stats.totalHours} hrs</p>
                <p><strong>Completed Shifts:</strong> ${stats.completedShifts}</p>
            </div>
            <button class="btn-danger" onclick="cashierLogout()" style="width:100%;">Clock Out & Logout</button>
        `;
    }

    modal.style.display = 'block';
}

function openCashierModal(cashier = null) {
    const modal = document.getElementById('cashierModal');
    const form = document.getElementById('cashierForm');

    if (cashier) {
        document.getElementById('cashierId').value = cashier.id;
        document.getElementById('cashierName').value = cashier.name;
        document.getElementById('cashierPin').value = cashier.pin;
        document.getElementById('cashierRole').value = cashier.role;
        document.getElementById('cashierActive').checked = cashier.isActive;
    } else {
        form.reset();
        document.getElementById('cashierId').value = '';
        document.getElementById('cashierActive').checked = true;
    }

    modal.style.display = 'block';
}

function saveCashier() {
    const id = document.getElementById('cashierId').value;
    const cashier = {
        name: document.getElementById('cashierName').value,
        pin: document.getElementById('cashierPin').value,
        role: document.getElementById('cashierRole').value,
        isActive: document.getElementById('cashierActive').checked
    };

    if (id) {
        app.storage.updateCashier(parseInt(id), cashier);
        Utils.showNotification('Cashier updated!', 'success');
    } else {
        app.storage.addCashier(cashier);
        Utils.showNotification('Cashier added!', 'success');
    }

    document.getElementById('cashierModal').style.display = 'none';
    if (app.currentView === 'cashiers') {
        app.renderCashiersView();
    }
}

// Make functions globally accessible
window.openCashierLogin = openCashierLogin;
window.cashierLogin = cashierLogin;
window.cashierLogout = cashierLogout;
window.updateCashierBadge = updateCashierBadge;
window.openCashierMenu = openCashierMenu;
window.openCashierModal = openCashierModal;
window.saveCashier = saveCashier;

// Add these functions to app object for easier access
window.editCashier = function(id) {
    const cashier = app.storage.getCashiers().find(c => c.id === id);
    if (cashier) {
        openCashierModal(cashier);
    }
};

window.deleteCashier = function(id) {
    if (Utils.confirm('Delete this cashier? Their sales history will remain.')) {
        app.storage.deleteCashier(id);
        app.renderCashiersView();
        Utils.showNotification('Cashier deleted!', 'success');
    }
};

window.viewCashierDetails = function(cashierId) {
    const cashier = app.storage.getCashiers().find(c => c.id === cashierId);
    const stats = app.storage.getCashierStats(cashierId);
    const shifts = app.storage.getCashierShifts(cashierId).filter(s => s.clockOut).slice(0, 10);
    const settings = app.storage.getSettings();

    const shiftsHTML = shifts.map(shift => {
        const hours = ((new Date(shift.clockOut) - new Date(shift.clockIn)) / (1000 * 60 * 60)).toFixed(2);
        return `
            <tr>
                <td>${Utils.formatDate(shift.clockIn)}</td>
                <td>${hours} hrs</td>
                <td>${shift.salesCount}</td>
                <td>${Utils.formatCurrency(shift.totalRevenue, settings.currency)}</td>
            </tr>
        `;
    }).join('');

    const detailsHTML = `
        <div style="padding:25px;">
            <h2>${cashier.name} - Performance Report</h2>
            <div style="background:#f8f9fa;padding:20px;border-radius:8px;margin:20px 0;">
                <h3>Overall Statistics</h3>
                <p><strong>Total Sales:</strong> ${stats.totalSales}</p>
                <p><strong>Total Revenue:</strong> ${Utils.formatCurrency(stats.totalRevenue, settings.currency)}</p>
                <p><strong>Average Sale:</strong> ${Utils.formatCurrency(stats.averageSaleValue, settings.currency)}</p>
                <p><strong>Hours Worked:</strong> ${stats.totalHours} hrs</p>
                <p><strong>Completed Shifts:</strong> ${stats.completedShifts}</p>
            </div>
            <h3>Recent Shifts</h3>
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Hours</th>
                        <th>Sales</th>
                        <th>Revenue</th>
                    </tr>
                </thead>
                <tbody>${shiftsHTML || '<tr><td colspan="4" style="text-align:center;">No completed shifts</td></tr>'}</tbody>
            </table>
            <button class="btn-secondary" onclick="this.closest('.modal').style.display='none'" style="margin-top:20px;">Close</button>
        </div>
    `;

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'block';
    modal.innerHTML = `<div class="modal-content">${detailsHTML}</div>`;
    document.body.appendChild(modal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
};
