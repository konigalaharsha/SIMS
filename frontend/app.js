const API_URL = 'http://localhost:5000/api';

// State Management
let currentUser = JSON.parse(localStorage.getItem('user'));
let token = localStorage.getItem('token');

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const dashboardScreen = document.getElementById('dashboard-screen');
const loginForm = document.getElementById('login-form');
const pageContent = document.getElementById('page-content');
const pageTitle = document.getElementById('current-page-title');
const sidebarNavItems = document.querySelectorAll('.sidebar-nav li');
const profileDropdownBtn = document.getElementById('profile-dropdown-btn');
const profileDropdown = document.getElementById('profile-dropdown');
const notificationBtn = document.getElementById('notification-btn');
const notificationDropdown = document.getElementById('notification-dropdown');
const logoutBtn = document.getElementById('logout-btn');
const modalContainer = document.getElementById('modal-container');
const closeModalBtn = document.querySelector('.close-modal');
const addManagerLink = document.getElementById('add-manager-link');
const viewProfileLink = document.getElementById('view-profile');
const logo = document.querySelector('.sidebar-header .logo');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    if (token && currentUser) {
        showDashboard();
    } else {
        showLogin();
    }
});

// UI Transitions
function showLogin() {
    loginScreen.style.display = 'flex';
    dashboardScreen.style.display = 'none';
}

function showDashboard() {
    loginScreen.style.display = 'none';
    dashboardScreen.style.display = 'flex';
    
    // Patch old sessions with mock data if missing
    if (!currentUser.phone) {
        currentUser.phone = '+1 (555) 012-3456';
        currentUser.address = '123 Tech Avenue, Silicon Valley, CA';
        currentUser.joinedDate = 'January 15, 2024';
        currentUser.profilePhoto = currentUser.profilePhoto || 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200&h=200';
        localStorage.setItem('user', JSON.stringify(currentUser));
    }

    document.getElementById('nav-user-name').textContent = currentUser.fullName;
    
    if (currentUser.profilePhoto) {
        document.getElementById('nav-profile-img').src = currentUser.profilePhoto;
    }
    
    loadPage('overview');
}

// Authentication
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        if (res.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            token = data.token;
            currentUser = data.user;
            showToast('Login successful', 'success');
            showDashboard();
        } else {
            showToast(data.msg || 'Login failed', 'error');
        }
    } catch (err) {
        showToast('Network error', 'error');
    }
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    token = null;
    currentUser = null;
    showLogin();
});

// Navigation
sidebarNavItems.forEach(item => {
    item.addEventListener('click', () => {
        sidebarNavItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        const page = item.getAttribute('data-page');
        loadPage(page);
    });
});

function loadPage(page) {
    const titles = {
        overview: 'Dashboard Overview',
        products: 'Product Management',
        inventory: 'Inventory Status',
        sales: 'Sales Reports',
        tracker: 'Manager Tracker',
        reports: 'Business Analytics',
        settings: 'System Settings'
    };
    
    pageTitle.textContent = titles[page] || 'SIMS Admin';
    
    if (page === 'overview') {
        renderOverview();
    } else if (page === 'products') {
        renderProducts();
    } else if (page === 'inventory') {
        renderInventory();
    } else if (page === 'sales') {
        renderSales();
    } else if (page === 'tracker') {
        renderTracker();
    } else if (page === 'reports') {
        renderReports();
    } else if (page === 'settings') {
        renderSettings();
    } else {
        pageContent.innerHTML = `<div class="empty-state">
            <i class="fas fa-tools"></i>
            <p>${titles[page]} module is under development</p>
        </div>`;
    }
}

function renderProducts() {
    pageContent.innerHTML = `
        <div class="table-controls">
            <div class="search-bar">
                <i class="fas fa-search"></i>
                <input type="text" placeholder="Search products...">
            </div>
            <button class="btn-primary" id="add-product-btn" style="width: auto; padding: 0.6rem 1.2rem;">
                <i class="fas fa-plus"></i> Add New Product
            </button>
        </div>
        
        <div class="chart-card" style="margin-bottom: 0;">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Product ID</th>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="products-table-body">
                    <tr><td colspan="7" style="text-align: center;">Loading products...</td></tr>
                </tbody>
            </table>
        </div>
    `;

    fetchProducts();

    document.getElementById('add-product-btn').addEventListener('click', openAddProductModal);
}

async function fetchProducts() {
    try {
        const res = await fetch(`${API_URL}/products`, {
            headers: { 'x-auth-token': token }
        });
        const products = await res.json();
        const tableBody = document.getElementById('products-table-body');
        
        if (products.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No products found</td></tr>';
            return;
        }

        tableBody.innerHTML = products.map(product => `
            <tr>
                <td><span class="id-badge">${product._id.substring(18)}</span></td>
                <td class="font-600">${product.name}</td>
                <td>${product.category}</td>
                <td class="font-600">$${product.price}</td>
                <td>${product.stock}</td>
                <td><span class="badge ${getStatusClass(product.status)}">${product.status}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="icon-btn edit" onclick="editProduct('${product._id}')"><i class="fas fa-edit"></i></button>
                        <button class="icon-btn delete" onclick="deleteProduct('${product._id}')"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        showToast('Error fetching products', 'error');
    }
}

function openAddProductModal() {
    const formHTML = `
        <form id="add-product-form">
            <div class="form-grid">
                <div class="input-group form-full">
                    <label>Product Name</label>
                    <input type="text" id="p-name" required placeholder="e.g. iPhone 15 Pro">
                </div>
                <div class="input-group">
                    <label>Category</label>
                    <select id="p-category" required>
                        <option value="Electronics">Electronics</option>
                        <option value="Furniture">Furniture</option>
                        <option value="Accessories">Accessories</option>
                        <option value="Apparel">Apparel</option>
                    </select>
                </div>
                <div class="input-group">
                    <label>Price ($)</label>
                    <input type="number" id="p-price" required placeholder="999">
                </div>
                <div class="input-group form-full">
                    <label>Stock Quantity</label>
                    <input type="number" id="p-stock" required placeholder="50">
                </div>
            </div>
            <button type="submit" class="btn-primary" style="margin-top: 1rem;">Create Product</button>
        </form>
    `;
    openModal('Add New Product', formHTML);

    document.getElementById('add-product-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const productData = {
            name: document.getElementById('p-name').value,
            category: document.getElementById('p-category').value,
            price: document.getElementById('p-price').value,
            stock: document.getElementById('p-stock').value
        };

        try {
            const res = await fetch(`${API_URL}/products`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'x-auth-token': token 
                },
                body: JSON.stringify(productData)
            });

            if (res.ok) {
                showToast('Product added successfully', 'success');
                modalContainer.style.display = 'none';
                fetchProducts(); // Refresh table
            } else {
                const data = await res.json();
                showToast(data.msg || 'Error adding product', 'error');
            }
        } catch (err) {
            showToast('Server error', 'error');
        }
    });
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const res = await fetch(`${API_URL}/products/${id}`, {
            method: 'DELETE',
            headers: { 'x-auth-token': token }
        });

        if (res.ok) {
            showToast('Product deleted', 'success');
            fetchProducts(); // Refresh table
        } else {
            showToast('Error deleting product', 'error');
        }
    } catch (err) {
        showToast('Server error', 'error');
    }
}

// Make functions global for onclick events
window.deleteProduct = deleteProduct;
window.editProduct = (id) => showToast('Edit functionality coming soon!', 'info');

function getStatusClass(status) {
    if (status === 'Active' || status === 'Completed' || status === 'In Stock') return 'success';
    if (status === 'Low Stock' || status === 'Pending') return 'warning';
    if (status === 'Out of Stock' || status === 'Cancelled') return 'error';
    return 'info';
}

function renderInventory() {
    pageContent.innerHTML = `
        <div class="table-controls">
            <div class="search-bar"><i class="fas fa-search"></i><input type="text" placeholder="Search inventory..."></div>
            <button class="btn-primary" id="stock-entry-btn" style="width: auto; padding: 0.6rem 1.2rem;"><i class="fas fa-truck-loading"></i> Stock Entry</button>
        </div>
        <div class="chart-card">
            <table class="data-table" id="inventory-table">
                <thead>
                    <tr><th>Product ID</th><th>Product Name</th><th>Category</th><th>Stock Status</th><th>Quantity</th><th>Last Updated</th></tr>
                </thead>
                <tbody id="inventory-table-body">
                    <tr><td colspan="6" style="text-align: center;">Loading inventory...</td></tr>
                </tbody>
            </table>
        </div>
        <button class="btn-primary" onclick="exportTableToCSV('inventory-table', 'inventory_report.csv')" style="width: auto; margin-top: 1rem; background: var(--secondary);">
            <i class="fas fa-file-csv"></i> Export Inventory to CSV
        </button>
    `;

    fetchInventory();
    document.getElementById('stock-entry-btn').addEventListener('click', openStockEntryModal);
}

async function fetchInventory() {
    try {
        const res = await fetch(`${API_URL}/products`, {
            headers: { 'x-auth-token': token }
        });
        const products = await res.json();
        const tableBody = document.getElementById('inventory-table-body');
        
        if (products.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No inventory found</td></tr>';
            return;
        }

        tableBody.innerHTML = products.map(product => `
            <tr>
                <td><span class="id-badge">${product._id.substring(18)}</span></td>
                <td class="font-600">${product.name}</td>
                <td>${product.category}</td>
                <td><span class="badge ${getStatusClass(product.status)}">${product.status}</span></td>
                <td class="font-600">${product.stock}</td>
                <td>${new Date(product.createdAt).toLocaleDateString()}</td>
            </tr>
        `).join('');
    } catch (err) {
        showToast('Error fetching inventory', 'error');
    }
}

// Sales Rendering
const MOCK_SALES = [
    { id: 'ORD-5501', customer: 'Alice Johnson', date: '2026-04-29', amount: 1250, status: 'Completed' },
    { id: 'ORD-5502', customer: 'Bob Smith', date: '2026-04-28', amount: 890, status: 'Pending' },
    { id: 'ORD-5503', customer: 'Charlie Brown', date: '2026-04-28', amount: 2100, status: 'Completed' }
];

let MOCK_STORES = [
    { id: 'STR-001', name: 'Downtown Branch', manager: 'Sarah Jenkins', location: 'New York, NY', email: 'sarah.j@sims.com', phone: '+1 (555) 123-4567', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150', sales: 45200, growth: '+12%', orders: 320 },
    { id: 'STR-002', name: 'Westside Mall', manager: 'Michael Chen', location: 'Los Angeles, CA', email: 'm.chen@sims.com', phone: '+1 (555) 234-5678', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150&h=150', sales: 38400, growth: '+8%', orders: 285 },
    { id: 'STR-003', name: 'East Plaza', manager: 'Elena Rodriguez', location: 'Miami, FL', email: 'elena.r@sims.com', phone: '+1 (555) 345-6789', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150', sales: 51200, growth: '+15%', orders: 410 },
    { id: 'STR-004', name: 'North Station', manager: 'James Wilson', location: 'Chicago, IL', email: 'j.wilson@sims.com', phone: '+1 (555) 456-7890', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150', sales: 32100, growth: '-2%', orders: 215 }
];

function renderSales() {
    pageContent.innerHTML = `
        <div class="table-controls">
            <div class="search-bar"><i class="fas fa-search"></i><input type="text" placeholder="Search orders..."></div>
            <button class="btn-primary" onclick="exportTableToCSV('sales-table', 'sales_report.csv')" style="width: auto; padding: 0.6rem 1.2rem; background: var(--secondary);">
                <i class="fas fa-file-csv"></i> Export CSV
            </button>
        </div>
        <div class="chart-card">
            <table class="data-table" id="sales-table">
                <thead>
                    <tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Amount</th><th>Status</th><th>Invoice</th></tr>
                </thead>
                <tbody>
                    ${MOCK_SALES.map(sale => `
                        <tr>
                            <td><span class="id-badge">${sale.id}</span></td>
                            <td class="font-600">${sale.customer}</td>
                            <td>${sale.date}</td>
                            <td class="font-600">$${sale.amount}</td>
                            <td><span class="badge ${getStatusClass(sale.status)}">${sale.status}</span></td>
                            <td><button class="icon-btn"><i class="fas fa-download"></i></button></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Stock Entry Modal
async function openStockEntryModal() {
    try {
        const res = await fetch(`${API_URL}/products`, {
            headers: { 'x-auth-token': token }
        });
        const products = await res.json();
        
        if (products.length === 0) {
            showToast('No products found to update stock', 'warning');
            return;
        }

        const formHTML = `
            <form id="stock-entry-form">
                <div class="form-grid">
                    <div class="input-group form-full">
                        <label>Select Product</label>
                        <select id="s-product-id" required>
                            ${products.map(p => `<option value="${p._id}">${p.name} (Current Stock: ${p.stock})</option>`).join('')}
                        </select>
                    </div>
                    <div class="input-group form-full">
                        <label>New Stock Quantity</label>
                        <input type="number" id="s-stock" required placeholder="Enter new total quantity">
                    </div>
                </div>
                <button type="submit" class="btn-primary" style="margin-top: 1rem;">Update Stock</button>
            </form>
        `;
        openModal('Inventory Stock Entry', formHTML);

        document.getElementById('stock-entry-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('s-product-id').value;
            const newStock = document.getElementById('s-stock').value;

            try {
                const res = await fetch(`${API_URL}/products/${id}`, {
                    method: 'PUT',
                    headers: { 
                        'Content-Type': 'application/json',
                        'x-auth-token': token 
                    },
                    body: JSON.stringify({ stock: parseInt(newStock) })
                });

                if (res.ok) {
                    showToast('Stock updated successfully', 'success');
                    modalContainer.style.display = 'none';
                    fetchInventory(); // Refresh table
                } else {
                    showToast('Error updating stock', 'error');
                }
            } catch (err) {
                showToast('Server error', 'error');
            }
        });
    } catch (err) {
        showToast('Error loading products', 'error');
    }
}

// CSV Export Utility
function exportTableToCSV(tableId, filename) {
    const table = document.getElementById(tableId);
    let csv = [];
    const rows = table.querySelectorAll('tr');
    
    for (let i = 0; i < rows.length; i++) {
        const row = [], cols = rows[i].querySelectorAll('td, th');
        for (let j = 0; j < cols.length; j++) {
            // Clean text and handle commas
            let data = cols[j].innerText.replace(/(\r\n|\n|\r)/gm, '').replace(/(\s\s)/gm, ' ');
            data = data.replace(/"/g, '""');
            row.push('"' + data + '"');
        }
        csv.push(row.join(','));
    }

    const csvFile = new Blob([csv.join('\n')], { type: 'text/csv' });
    const downloadLink = document.createElement('a');
    downloadLink.download = filename;
    downloadLink.href = window.URL.createObjectURL(csvFile);
    downloadLink.style.display = 'none';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    showToast('Report exported successfully', 'success');
}

window.exportTableToCSV = exportTableToCSV;

// Reports Rendering
function renderReports() {
    pageContent.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <span class="stat-label">Monthly Growth</span>
                <span class="stat-value">+24.5%</span>
                <div class="progress-bar"><div class="progress" style="width: 75%"></div></div>
            </div>
            <div class="stat-card">
                <span class="stat-label">Net Profit</span>
                <span class="stat-value">$182,400</span>
                <span class="stat-trend trend-up"><i class="fas fa-arrow-up"></i> 8% improvement</span>
            </div>
            <div class="stat-card">
                <span class="stat-label">Active Users</span>
                <span class="stat-value">1,240</span>
                <span class="stat-trend">85% retention rate</span>
            </div>
        </div>
        <div class="charts-grid">
            <div class="chart-card">
                <h3>Regional Performance</h3>
                <canvas id="regionalChart"></canvas>
            </div>
            <div class="chart-card">
                <h3>Category Trends</h3>
                <canvas id="categoryTrendChart"></canvas>
            </div>
        </div>
    `;
    
    setTimeout(() => {
        const regCtx = document.getElementById('regionalChart').getContext('2d');
        new Chart(regCtx, {
            type: 'bar',
            data: {
                labels: ['North', 'South', 'East', 'West'],
                datasets: [{ label: 'Revenue ($)', data: [12000, 19000, 3000, 5000], backgroundColor: '#4f46e5' }]
            }
        });

        const catCtx = document.getElementById('categoryTrendChart').getContext('2d');
        new Chart(catCtx, {
            type: 'radar',
            data: {
                labels: ['Electronics', 'Furniture', 'Apparel', 'Grocery', 'Health'],
                datasets: [{ label: 'Sales Volume', data: [80, 50, 30, 90, 70], borderColor: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.2)' }]
            }
        });
    }, 100);
}

// Settings Rendering
function renderSettings() {
    pageContent.innerHTML = `
        <div class="chart-card" style="max-width: 800px;">
            <h3 style="margin-bottom: 2rem;"><i class="fas fa-user-cog"></i> Account Settings</h3>
            <div class="form-grid">
                <div class="input-group"><label>Full Name</label><input type="text" id="set-name" value="${currentUser.fullName}"></div>
                <div class="input-group"><label>Email Address</label><input type="email" id="set-email" value="${currentUser.email}"></div>
                <div class="input-group"><label>Phone Number</label><input type="text" id="set-phone" value="${currentUser.phone || ''}"></div>
                <div class="input-group"><label>Address</label><input type="text" id="set-address" value="${currentUser.address || ''}"></div>
                <div class="input-group"><label>System Theme</label><select id="set-theme"><option>Light Theme</option><option>Dark Theme</option></select></div>
                <div class="input-group"><label>Notifications</label><select id="set-notify"><option>Enabled</option><option>Disabled</option></select></div>
                <div class="input-group form-full">
                    <label>Profile Photo</label>
                    <div class="file-upload" onclick="document.getElementById('set-photo').click()">
                        <i class="fas fa-cloud-upload-alt"></i>
                        <p>Click to select a photo</p>
                        <input type="file" id="set-photo" accept="image/*" style="display: none;">
                    </div>
                    <p id="set-file-name" style="font-size: 0.75rem; margin-top: 5px; color: var(--primary)"></p>
                </div>
            </div>
            <button class="btn-primary" id="save-settings-btn" style="margin-top: 2rem;">Save All Changes</button>
        </div>
    `;

    const photoInput = document.getElementById('set-photo');
    const fileNameDisplay = document.getElementById('set-file-name');

    photoInput.addEventListener('change', () => {
        if (photoInput.files.length > 0) {
            fileNameDisplay.textContent = `Selected: ${photoInput.files[0].name}`;
        }
    });

    document.getElementById('save-settings-btn').addEventListener('click', () => {
        // Update currentUser object
        currentUser.fullName = document.getElementById('set-name').value;
        currentUser.email = document.getElementById('set-email').value;
        currentUser.phone = document.getElementById('set-phone').value;
        currentUser.address = document.getElementById('set-address').value;
        
        // Handle photo if selected (mocking by using data URL or keeping current)
        if (photoInput.files.length > 0) {
            const reader = new FileReader();
            reader.onload = (e) => {
                currentUser.profilePhoto = e.target.result;
                saveAndRefresh();
            };
            reader.readAsDataURL(photoInput.files[0]);
        } else {
            saveAndRefresh();
        }
    });

    function saveAndRefresh() {
        localStorage.setItem('user', JSON.stringify(currentUser));
        document.getElementById('nav-user-name').textContent = currentUser.fullName;
        if (currentUser.profilePhoto) {
            document.getElementById('nav-profile-img').src = currentUser.profilePhoto;
        }
        showToast('Settings updated successfully', 'success');
    }
}

// Manager Tracker Rendering
function renderTracker() {
    pageContent.innerHTML = `
        <div class="table-controls">
            <div class="search-bar">
                <i class="fas fa-search"></i>
                <input type="text" placeholder="Search stores or managers...">
            </div>
            <button class="btn-primary" style="width: auto; padding: 0.6rem 1.2rem;">
                <i class="fas fa-plus"></i> Add New Store
            </button>
        </div>
        
        <div class="store-grid">
            ${MOCK_STORES.map(store => `
                <div class="store-card" onclick="renderStoreDetail('${store.id}')">
                    <h3><i class="fas fa-store"></i> ${store.name}</h3>
                    <div class="store-info">
                        <div class="info-row">
                            <i class="fas fa-user-tie"></i>
                            <span class="label">Manager:</span>
                            <span class="value">${store.manager}</span>
                        </div>
                        <div class="info-row">
                            <i class="fas fa-fingerprint"></i>
                            <span class="label">Store ID:</span>
                            <span class="value">${store.id}</span>
                        </div>
                        <div class="info-row">
                            <i class="fas fa-map-marker-alt"></i>
                            <span class="label">Location:</span>
                            <span class="value">${store.location}</span>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderStoreDetail(storeId) {
    const store = MOCK_STORES.find(s => s.id === storeId);
    if (!store) return;

    pageTitle.textContent = `Store Management: ${store.name}`;
    
    pageContent.innerHTML = `
        <div class="back-nav" style="margin-bottom: 1rem;">
            <button onclick="renderTracker()" class="btn-outline" style="width: auto; padding: 0.4rem 0.8rem; font-size: 0.85rem;">
                <i class="fas fa-arrow-left"></i> Back to Tracker
            </button>
        </div>

        <div class="store-detail-container">
            <!-- Left Side: Manager Profile -->
            <div class="manager-profile-card">
                <img src="${store.avatar}" alt="${store.manager}" class="profile-avatar-large" style="width: 100px; height: 100px; margin-bottom: 1rem;">
                <h2 style="font-size: 1.25rem;">${store.manager}</h2>
                <p class="manager-id" style="margin-bottom: 1.5rem;">Store Manager | ${store.id}</p>
                
                <div class="profile-meta" style="gap: 1rem; margin-bottom: 1.5rem;">
                    <div class="meta-item">
                        <i class="fas fa-envelope"></i>
                        <div class="meta-content">
                            <label>Email Address</label>
                            <p>${store.email}</p>
                        </div>
                    </div>
                    <div class="meta-item">
                        <i class="fas fa-phone"></i>
                        <div class="meta-content">
                            <label>Phone Number</label>
                            <p>${store.phone}</p>
                        </div>
                    </div>
                    <div class="meta-item">
                        <i class="fas fa-map-pin"></i>
                        <div class="meta-content">
                            <label>Assigned Location</label>
                            <p>${store.location}</p>
                        </div>
                    </div>
                </div>

                <div class="profile-actions">
                    <button class="btn-outline" onclick="editStoreManager('${store.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-danger-outline" onclick="deleteStoreManager('${store.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>

            <!-- Right Side: Sales Report -->
            <div class="sales-report-section">
                <div class="report-stats">
                    <div class="small-stat-card">
                        <label>Total Sales</label>
                        <span>$${store.sales.toLocaleString()}</span>
                    </div>
                    <div class="small-stat-card">
                        <label>Growth</label>
                        <span style="color: ${store.growth.startsWith('+') ? '#10b981' : '#ef4444'}">${store.growth}</span>
                    </div>
                    <div class="small-stat-card">
                        <label>Orders</label>
                        <span>${store.orders}</span>
                    </div>
                </div>

                <div class="chart-card">
                    <h3>Performance Overview</h3>
                    <div style="height: 200px; position: relative;">
                        <canvas id="storePerformanceChart"></canvas>
                    </div>
                </div>

                <div class="chart-card">
                    <h3>Recent Store Activity</h3>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Transaction</th>
                                <th>Amount</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>2026-04-29</td>
                                <td>Restock Inventory</td>
                                <td>-$4,200</td>
                                <td><span class="badge success">Completed</span></td>
                            </tr>
                            <tr>
                                <td>2026-04-28</td>
                                <td>Daily Sales</td>
                                <td>+$1,850</td>
                                <td><span class="badge success">Completed</span></td>
                            </tr>
                            <tr>
                                <td>2026-04-27</td>
                                <td>Utility Payment</td>
                                <td>-$850</td>
                                <td><span class="badge warning">Pending</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    // Initialize Chart
    setTimeout(() => {
        const ctx = document.getElementById('storePerformanceChart').getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Revenue ($)',
                    data: [12000, 19000, 15000, 22000],
                    borderColor: '#4f46e5',
                    tension: 0.4,
                    fill: true,
                    backgroundColor: 'rgba(79, 70, 229, 0.1)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } }
            }
        });
    }, 100);
}

function deleteStoreManager(id) {
    if (confirm('Are you sure you want to delete this store manager?')) {
        MOCK_STORES = MOCK_STORES.filter(s => s.id !== id);
        renderTracker();
        showToast('Manager deleted successfully', 'success');
    }
}

function editStoreManager(id) {
    const store = MOCK_STORES.find(s => s.id === id);
    if (!store) return;

    const formHTML = `
        <form id="edit-manager-form">
            <div class="form-grid">
                <div class="input-group form-full">
                    <label>Manager Name</label>
                    <input type="text" id="m-name" value="${store.manager}" required>
                </div>
                <div class="input-group">
                    <label>Email</label>
                    <input type="email" id="m-email" value="${store.email}" required>
                </div>
                <div class="input-group">
                    <label>Phone</label>
                    <input type="text" id="m-phone" value="${store.phone}" required>
                </div>
                <div class="input-group form-full">
                    <label>Location</label>
                    <input type="text" id="m-location" value="${store.location}" required>
                </div>
            </div>
            <button type="submit" class="btn-primary" style="margin-top: 1rem;">Save Changes</button>
        </form>
    `;
    
    openModal('Edit Manager Details', formHTML);

    document.getElementById('edit-manager-form').addEventListener('submit', (e) => {
        e.preventDefault();
        store.manager = document.getElementById('m-name').value;
        store.email = document.getElementById('m-email').value;
        store.phone = document.getElementById('m-phone').value;
        store.location = document.getElementById('m-location').value;
        
        modalContainer.style.display = 'none';
        renderStoreDetail(id);
        showToast('Manager details updated', 'success');
    });
}

// Make functions global
window.renderTracker = renderTracker;
window.renderStoreDetail = renderStoreDetail;
window.deleteStoreManager = deleteStoreManager;
window.editStoreManager = editStoreManager;



// Dashboard Rendering
async function renderOverview() {
    pageContent.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Total Products</span>
                    <div class="stat-icon" style="background: #eef2ff; color: #4f46e5;"><i class="fas fa-box"></i></div>
                </div>
                <span class="stat-value" id="stat-total-products">...</span>
                <span class="stat-trend trend-up"><i class="fas fa-arrow-up"></i> Real-time</span>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Available Stock</span>
                    <div class="stat-icon" style="background: #f0fdf4; color: #10b981;"><i class="fas fa-check-circle"></i></div>
                </div>
                <span class="stat-value" id="stat-available-stock">...</span>
                <span class="stat-trend">Current inventory</span>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Low Stock</span>
                    <div class="stat-icon" style="background: #fffbeb; color: #f59e0b;"><i class="fas fa-exclamation-triangle"></i></div>
                </div>
                <span class="stat-value" id="stat-low-stock">...</span>
                <span class="stat-trend trend-down">Needs attention</span>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <span class="stat-label">Out of Stock</span>
                    <div class="stat-icon" style="background: #fef2f2; color: #ef4444;"><i class="fas fa-times-circle"></i></div>
                </div>
                <span class="stat-value" id="stat-out-stock">...</span>
                <span class="stat-trend trend-down">Urgent restock</span>
            </div>
        </div>

        <div class="charts-grid">
            <div class="chart-card">
                <h3>Sales Performance (Last 7 Days)</h3>
                <canvas id="salesChart"></canvas>
            </div>
            <div class="chart-card">
                <h3>Inventory Distribution</h3>
                <canvas id="inventoryChart"></canvas>
            </div>
        </div>

        <div class="chart-card">
            <h3>Recent Activities</h3>
            <table class="recent-table">
                <thead>
                    <tr>
                        <th>Activity</th>
                        <th>User</th>
                        <th>Status</th>
                        <th>Time</th>
                    </tr>
                </thead>
                <tbody id="recent-activities-body">
                    <tr><td colspan="4" style="text-align: center;">Loading activities...</td></tr>
                </tbody>
            </table>
        </div>
    `;
    
    initCharts();
    fetchDashboardStats();
}

let inventoryChart;
let salesChart;

function initCharts() {
    const salesCtx = document.getElementById('salesChart').getContext('2d');
    salesChart = new Chart(salesCtx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Sales ($)',
                data: [4000, 3000, 5000, 4500, 6000, 8000, 7500],
                borderColor: '#4f46e5',
                tension: 0.4,
                fill: true,
                backgroundColor: 'rgba(79, 70, 229, 0.1)'
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
        }
    });

    const invCtx = document.getElementById('inventoryChart').getContext('2d');
    inventoryChart = new Chart(invCtx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#64748b', '#ec4899', '#8b5cf6']
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'bottom' } }
        }
    });
}

async function fetchDashboardStats() {
    try {
        const res = await fetch(`${API_URL}/products/stats`, {
            headers: { 'x-auth-token': token }
        });
        const stats = await res.json();
        
        document.getElementById('stat-total-products').textContent = stats.totalProducts;
        document.getElementById('stat-available-stock').textContent = stats.availableStock;
        document.getElementById('stat-low-stock').textContent = stats.lowStock;
        document.getElementById('stat-out-stock').textContent = stats.outOfStock;
        
        // Update Inventory Chart
        if (inventoryChart) {
            const labels = Object.keys(stats.categoryDistribution);
            const data = Object.values(stats.categoryDistribution);
            inventoryChart.data.labels = labels;
            inventoryChart.data.datasets[0].data = data;
            inventoryChart.update();
        }

        const activityBody = document.getElementById('recent-activities-body');
        if (stats.recentActivities.length === 0) {
            activityBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No recent activities</td></tr>';
        } else {
            activityBody.innerHTML = stats.recentActivities.map(act => `
                <tr>
                    <td>${act.activity}</td>
                    <td>${act.user}</td>
                    <td><span class="badge ${getStatusClass(act.status)}">${act.status}</span></td>
                    <td>${act.time}</td>
                </tr>
            `).join('');
        }
    } catch (err) {
        console.error('Error fetching dashboard stats:', err);
    }
}


// Dropdown Toggle
profileDropdownBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    notificationDropdown.style.display = 'none'; // Close other dropdown
    profileDropdown.style.display = profileDropdown.style.display === 'block' ? 'none' : 'block';
});

notificationBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    profileDropdown.style.display = 'none'; // Close other dropdown
    notificationDropdown.style.display = notificationDropdown.style.display === 'block' ? 'none' : 'block';
});

document.addEventListener('click', () => {
    profileDropdown.style.display = 'none';
    notificationDropdown.style.display = 'none';
});

// Profile View
viewProfileLink.addEventListener('click', (e) => {
    e.preventDefault();
    openAdminProfileModal();
});

document.getElementById('nav-profile-img').addEventListener('click', (e) => {
    e.stopPropagation();
    openAdminProfileModal();
});

logo.addEventListener('click', () => {
    openAdminProfileModal();
});

function openAdminProfileModal() {
    // Refresh currentUser from localStorage to ensure we have the latest saved data
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser) currentUser = storedUser;

    const profileHTML = `
        <div class="profile-modal-content">
            <div class="profile-header-main">
                <div class="profile-img-container">
                    <img src="${currentUser.profilePhoto || 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200&h=200'}" alt="Profile">
                </div>
                <h3>${currentUser.fullName}</h3>
                <span class="profile-badge">${(currentUser.role || 'Admin').toUpperCase()}</span>
            </div>
            
            <div class="profile-details-grid">
                <div class="detail-item">
                    <i class="fas fa-envelope"></i>
                    <div>
                        <label>Email Address</label>
                        <p>${currentUser.email}</p>
                    </div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-phone"></i>
                    <div>
                        <label>Phone Number</label>
                        <p>${currentUser.phone || '+1 (555) 012-3456'}</p>
                    </div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <div>
                        <label>Address</label>
                        <p>${currentUser.address || '123 Tech Avenue, Silicon Valley, CA'}</p>
                    </div>
                </div>
                <div class="detail-item">
                    <i class="fas fa-calendar-alt"></i>
                    <div>
                        <label>Joined Date</label>
                        <p>${currentUser.joinedDate || 'January 15, 2024'}</p>
                    </div>
                </div>
            </div>
            
            <div class="profile-actions">
                <button class="btn-primary" onclick="loadPage('settings'); modalContainer.style.display = 'none';">
                    <i class="fas fa-user-edit"></i> Edit Profile
                </button>
            </div>
        </div>
    `;
    openModal('Admin Profile Details', profileHTML);
}

// Modals
function openModal(title, contentHTML) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = contentHTML;
    modalContainer.style.display = 'flex';
}

closeModalBtn.addEventListener('click', () => {
    modalContainer.style.display = 'none';
});

// Add Store Manager Modal
addManagerLink.addEventListener('click', (e) => {
    e.preventDefault();
    const formHTML = `
        <form id="add-manager-form">
            <div class="form-grid">
                <div class="input-group">
                    <label>Full Name</label>
                    <input type="text" id="m-name" required placeholder="John Doe">
                </div>
                <div class="input-group">
                    <label>Age</label>
                    <input type="number" id="m-age" required placeholder="25">
                </div>
                <div class="input-group">
                    <label>Qualification</label>
                    <input type="text" id="m-qual" required placeholder="MBA/BTech">
                </div>
                <div class="input-group">
                    <label>Email</label>
                    <input type="email" id="m-email" required placeholder="john@sims.com">
                </div>
                <div class="input-group">
                    <label>Password</label>
                    <input type="password" id="m-pass" required placeholder="••••••••">
                </div>
                <div class="input-group">
                    <label>Confirm Password</label>
                    <input type="password" id="m-cpass" required placeholder="••••••••">
                </div>
                <div class="input-group form-full">
                    <label>Profile Photo</label>
                    <div class="file-upload" onclick="document.getElementById('m-photo').click()">
                        <i class="fas fa-cloud-upload-alt"></i>
                        <p>Click to select a photo</p>
                        <input type="file" id="m-photo" accept="image/*" style="display: none;">
                    </div>
                    <p id="file-name" style="font-size: 0.75rem; margin-top: 5px; color: var(--primary)"></p>
                </div>
            </div>
            <button type="submit" class="btn-primary" style="margin-top: 1rem;">Register Store Manager</button>
        </form>
    `;
    openModal('Add New Store Manager', formHTML);

    const form = document.getElementById('add-manager-form');
    const photoInput = document.getElementById('m-photo');
    const fileNameDisplay = document.getElementById('file-name');

    photoInput.addEventListener('change', () => {
        if (photoInput.files.length > 0) {
            fileNameDisplay.textContent = `Selected: ${photoInput.files[0].name}`;
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const pass = document.getElementById('m-pass').value;
        const cpass = document.getElementById('m-cpass').value;

        if (pass !== cpass) {
            showToast('Passwords do not match', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('fullName', document.getElementById('m-name').value);
        formData.append('age', document.getElementById('m-age').value);
        formData.append('qualification', document.getElementById('m-qual').value);
        formData.append('email', document.getElementById('m-email').value);
        formData.append('password', pass);
        if (photoInput.files[0]) {
            formData.append('profilePhoto', photoInput.files[0]);
        }

        try {
            const res = await fetch(`${API_URL}/auth/register-manager`, {
                method: 'POST',
                headers: { 'x-auth-token': token },
                body: formData
            });

            const data = await res.json();
            if (res.ok) {
                showToast('Store Manager registered successfully', 'success');
                modalContainer.style.display = 'none';
            } else {
                showToast(data.msg || 'Registration failed', 'error');
            }
        } catch (err) {
            showToast('Server error', 'error');
        }
    });
});

// Toast Notifications
function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    toast.innerHTML = `<i class="fas ${icon}"></i> <span>${message}</span>`;
    
    document.getElementById('toast-container').appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
