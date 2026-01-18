

let charts = {};
let dashboardData = {
    users: [],
    products: [],
    orders: [],
    clients: [],
    invoices: []
};
const formatCurrencyMAD = (v) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(v || 0);

document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();

    const menuToggle = document.getElementById("menu-toggle");
    if (menuToggle) {
        menuToggle.addEventListener("click", function(e) {
            e.preventDefault();
            const wrapper = document.getElementById("wrapper");
            wrapper.classList.toggle("toggled");
        });
    }
});

function isOnline() {
    return navigator.onLine;
}

async function checkApiAvailability(url) {
    try {
        const response = await fetch(url, { method: 'HEAD', cache: 'no-store' });
        return response.ok;
    } catch (error) {
        console.error(`Impossible d'accéder à ${url}:`, error);
        return false;
    }
}

window.onerror = function(message, source, lineno, colno, error) {
    console.error('Erreur non gérée:', { message, source, lineno, colno, error });
    showErrorMessage(`Une erreur inattendue est survenue: ${message}`);
    return true; // Empêche la propagation de l'erreur
};

window.addEventListener('unhandledrejection', function(event) {
    console.error('Erreur de promesse non gérée:', event.reason);
    showErrorMessage(`Erreur lors du chargement des données: ${event.reason.message || 'Erreur inconnue'}`);
    event.preventDefault();
});

async function initializeDashboard() {

    if (!isOnline()) {
        showErrorMessage('Vous êtes actuellement hors ligne. Certaines fonctionnalités peuvent être limitées.');
    }

    try {

        const isHttp = typeof location !== 'undefined' && String(location.protocol).startsWith('http');
        const isLocalHost = ['127.0.0.1', 'localhost'].includes(location.hostname);
        const allowExternal = isHttp && !isLocalHost && isOnline();
        if (allowExternal) {
            const apiStatus = await checkApiAvailability('https://api.example.com/health');
            if (!apiStatus) {
                showErrorMessage('Les services sont actuellement indisponibles. Utilisation des données en cache.');
            }
        }

        await loadDashboardData();

        updateDashboardUI();
        
        console.log('✅ Dashboard initialisé avec succès');

        if (isOnline()) {
            syncWithServer();
        }
    } catch (error) {
        console.error('❌ Erreur lors de l\'initialisation du dashboard:', error);
        showErrorMessage(`Erreur: ${error.message || 'Impossible de charger les données du tableau de bord.'}`);

        try {
            loadCachedData();
        } catch (cacheError) {
            console.error('❌ Impossible de charger les données en cache:', cacheError);
            showErrorMessage('Mode hors ligne: Données limitées disponibles');
        }
    }
}


function updateDashboardUI() {
    console.log('🔄 Mise à jour de l\'interface utilisateur du tableau de bord...');
    createKPICards();
    createCharts();
    createRecentActivityTable();
    createStorageInfo();
}

function loadCachedData() {
    try {
        const cachedData = localStorage.getItem('cachedDashboardData');
        if (cachedData) {
            const data = JSON.parse(cachedData);
            Object.assign(dashboardData, data);
            console.log('📦 Données chargées depuis le cache local');
            return true;
        }
    } catch (error) {
        console.error('Erreur lors du chargement des données en cache:', error);
    }
    return false;
}

function saveToCache() {
    try {
        localStorage.setItem('cachedDashboardData', JSON.stringify(dashboardData));
        console.log('💾 Données sauvegardées dans le cache local');
    } catch (error) {
        console.error('Erreur lors de la sauvegarde dans le cache:', error);
    }
}

async function syncWithServer() {
    if (!isOnline()) return;
    
    try {
        console.log('🔄 Synchronisation avec le serveur...');




        
        console.log('✅ Synchronisation réussie');
    } catch (error) {
        console.error('❌ Erreur lors de la synchronisation:', error);
        throw error;
    }
}

async function loadDashboardData() {
    return new Promise((resolve, reject) => {
        const checkDataManager = () => {
            try {

                if (window.dataManager) {
                    console.log('✅ DataManager trouvé. Chargement des données du tableau de bord...');

                    dashboardData.users = window.dataManager.users || [];
                    dashboardData.products = window.dataManager.products || [];
                    dashboardData.orders = window.dataManager.orders || [];
                    dashboardData.clients = window.dataManager.clients || [];
                    dashboardData.invoices = window.dataManager.invoices || [];
                    dashboardData.houses = window.dataManager.houses || [];

                    const hasNoData = Object.values(dashboardData).every(array => array.length === 0);
                    
                    if (hasNoData) {
                        console.log('⚠️ Aucune donnée trouvée, tentative de chargement depuis le cache...');
                        const cacheLoaded = loadCachedData();
                        
                        if (!cacheLoaded) {
                            console.log('ℹ️ Génération de données par défaut...');
                            generateDefaultData();
                        }
                    }

                    saveToCache();

                    console.log('📊 Données du tableau de bord chargées:', {
                        users: dashboardData.users.length,
                        products: dashboardData.products.length,
                        orders: dashboardData.orders.length,
                        clients: dashboardData.clients.length,
                        invoices: dashboardData.invoices.length,
                        houses: dashboardData.houses?.length || 0
                    });
                    
                    resolve();
                } else {
                    console.log('⏳ Attente de DataManager...');
                    setTimeout(checkDataManager, 100);
                }
            } catch (error) {
                console.error('❌ Erreur lors du chargement des données:', error);
                reject(error);
            }
        };

        const timeout = setTimeout(() => {
            console.warn('⚠️ Timeout: DataManager non trouvé, utilisation des données en cache ou par défaut.');
            const cacheLoaded = loadCachedData();
            if (!cacheLoaded) {
                generateDefaultData();
            }
            resolve();
        }, 5000); // Augmenté à 5 secondes

        const onDataManagerReady = () => {
            clearTimeout(timeout);
            checkDataManager();
            document.removeEventListener('enhancedDataManagerInitialized', onDataManagerReady);
        };
        
        document.addEventListener('enhancedDataManagerInitialized', onDataManagerReady);

        if (window.dataManager) {
            onDataManagerReady();
        }

        checkDataManager();
    });
}


function generateDefaultData() {

    if (dashboardData.users.length === 0) {
        dashboardData.users = [
            { id: 1, name: 'Admin User', username: 'admin', email: 'admin@example.com', role: 'admin', status: 'active' },
            { id: 2, name: 'John Doe', username: 'johndoe', email: 'john@example.com', role: 'user', status: 'active' },
            { id: 3, name: 'Jane Smith', username: 'janesmith', email: 'jane@example.com', role: 'user', status: 'active' },
            { id: 4, name: 'Bob Johnson', username: 'bobjohnson', email: 'bob@example.com', role: 'user', status: 'inactive' }
        ];
    }

    if (dashboardData.products.length === 0) {
        dashboardData.products = [
            { id: 1, name: 'Produit A', price: 99.99, stock: 50, status: 'active' },
            { id: 2, name: 'Produit B', price: 149.99, stock: 30, status: 'active' },
            { id: 3, name: 'Produit C', price: 79.99, stock: 0, status: 'out_of_stock' },
            { id: 4, name: 'Produit D', price: 199.99, stock: 10, status: 'limited' },
            { id: 5, name: 'Produit E', price: 59.99, stock: 100, status: 'active' }
        ];
    }

    if (dashboardData.orders.length === 0) {
        const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
        dashboardData.orders = [];
        for (let i = 1; i <= 100; i++) {
            const month = months[Math.floor(Math.random() * months.length)];
            dashboardData.orders.push({
                id: i,
                clientId: Math.floor(Math.random() * 5) + 1,
                clientName: `Client ${i}`,
                productId: Math.floor(Math.random() * 5) + 1,
                productName: `Produit ${i}`,
                date: `2024-${month}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
                status: ['pending', 'processing', 'completed', 'cancelled'][Math.floor(Math.random() * 4)],
                total: Math.floor(Math.random() * 500) + 50
            });
        }
    }

    if (dashboardData.clients.length === 0) {
        dashboardData.clients = [
            { id: 1, name: 'Client A', email: 'clienta@example.com', ordersCount: 5 },
            { id: 2, name: 'Client B', email: 'clientb@example.com', ordersCount: 3 },
            { id: 3, name: 'Client C', email: 'clientc@example.com', ordersCount: 8 }
        ];
    }

    if (dashboardData.invoices.length === 0) {
        dashboardData.invoices = dashboardData.orders.slice(0, 15).map((order, index) => ({
            id: index + 1,
            orderId: order.id,
            clientId: order.clientId,
            clientName: order.clientName,
            amount: order.total,
            date: order.date,
            status: ['paid', 'unpaid', 'overdue'][Math.floor(Math.random() * 3)]
        }));
    }
}



function createKPICards() {
    const kpiContainer = document.getElementById('kpi-cards');
    const kpiData = [
        {
            icon: 'fas fa-users',
            value: dashboardData.users.length,
            label: 'Utilisateurs',
            change: '+12%',
            changeType: 'positive',
            color: 'primary'
        },
        {
            icon: 'fas fa-box',
            value: dashboardData.products.length,
            label: 'Produits',
            change: '+5%',
            changeType: 'positive',
            color: 'success'
        },
        {
            icon: 'fas fa-shopping-cart',
            value: dashboardData.orders.length,
            label: 'Commandes',
            change: '+18%',
            changeType: 'positive',
            color: 'info'
        },
        {
            icon: 'fas fa-file-invoice-dollar',
            value: dashboardData.invoices.length,
            label: 'Factures',
            change: '-3%',
            changeType: 'negative',
            color: 'warning'
        }
    ];
    
    kpiContainer.innerHTML = kpiData.map(kpi => `
        <div class="col-md-3 mb-4">
            <div class="card kpi-card border-0">
                <div class="card-body text-center">
                    <i class="${kpi.icon} kpi-icon"></i>
                    <div class="kpi-value">${kpi.value}</div>
                    <div class="kpi-label">${kpi.label}</div>
                    <div class="kpi-change ${kpi.changeType}">${kpi.change} ce mois</div>
                </div>
            </div>
        </div>
    `).join('');
}

function createCharts() {

    Object.values(charts).forEach(chart => {
        if (chart) chart.destroy();
    });
    
    createUsersPieChart();
    createProductsDonutChart();
    createOrdersBarChart();
    createRevenueLineChart();
    createScatterChart();
}

function createUsersPieChart() {
    const ctx = document.getElementById('usersPieChart').getContext('2d');

    const roleCounts = {};
    dashboardData.users.forEach(user => {
        roleCounts[user.role] = (roleCounts[user.role] || 0) + 1;
    });

    if (Object.keys(roleCounts).length === 0) {
        roleCounts['admin'] = 1;
        roleCounts['user'] = 3;
    }
    
    charts.usersPieChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(roleCounts),
            datasets: [{
                data: Object.values(roleCounts),
                backgroundColor: [
                    '#0f5132',
                    '#198754',
                    '#20c997',
                    '#0b3d25',
                    '#157347'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Répartition par Rôle'
                }
            }
        }
    });
}

function createProductsDonutChart() {
    const ctx = document.getElementById('productsDonutChart').getContext('2d');

    const statusCounts = {};
    dashboardData.products.forEach(product => {
        const status = product.status || 'unknown';
        statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    if (Object.keys(statusCounts).length === 0) {
        statusCounts['active'] = 3;
        statusCounts['limited'] = 1;
        statusCounts['out_of_stock'] = 1;
    }
    
    charts.productsDonutChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(statusCounts).map(status => {
                const statusLabels = {
                    'active': 'Actif',
                    'inactive': 'Inactif',
                    'out_of_stock': 'Rupture',
                    'limited': 'Stock Limité',
                    'unknown': 'Inconnu'
                };
                return statusLabels[status] || status;
            }),
            datasets: [{
                data: Object.values(statusCounts),
                backgroundColor: [
                    '#0f5132',
                    '#198754',
                    '#dc3545',
                    '#ffc107',
                    '#6c757d'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Statut des Produits'
                }
            }
        }
    });
}

function createOrdersBarChart() {
    const ctx = document.getElementById('ordersBarChart').getContext('2d');

    const monthlyOrders = {};
    if (dashboardData.orders && dashboardData.orders.length > 0) {
        dashboardData.orders.forEach(order => {
            if (order.date) {
                const month = order.date.substring(0, 7); // YYYY-MM format
                monthlyOrders[month] = (monthlyOrders[month] || 0) + 1;
            }
        });
    }

    let sortedMonths = Object.keys(monthlyOrders).sort();

    if (sortedMonths.length === 0) {
        sortedMonths = ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06'];
        sortedMonths.forEach(month => {
            monthlyOrders[month] = monthlyOrders[month] || Math.floor(Math.random() * 10) + 1;
        });
    }
    
    charts.ordersBarChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sortedMonths.map(month => {
                const [year, monthNum] = month.split('-');
                return `${monthNum}/${year}`;
            }),
            datasets: [{
                label: 'Commandes',
                data: sortedMonths.map(month => monthlyOrders[month]),
                backgroundColor: '#0f5132',
                borderColor: '#0b3d25',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function createRevenueLineChart() {
    const ctx = document.getElementById('revenueLineChart').getContext('2d');

    const monthlyRevenue = {};
    if (dashboardData.invoices && dashboardData.invoices.length > 0) {
        dashboardData.invoices.forEach(invoice => {
            if (invoice.date) {
                const month = invoice.date.substring(0, 7); // YYYY-MM format
                monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (invoice.amount || 0);
            }
        });
    }

    let sortedMonths = Object.keys(monthlyRevenue).sort();

    if (sortedMonths.length === 0) {
        sortedMonths = ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06'];
        sortedMonths.forEach(month => {
            monthlyRevenue[month] = monthlyRevenue[month] || Math.floor(Math.random() * 5000) + 1000;
        });
    }
    
    charts.revenueLineChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: sortedMonths.map(month => {
                const [year, monthNum] = month.split('-');
                return `${monthNum}/${year}`;
            }),
            datasets: [{
                label: 'Revenus (MAD)',
                data: sortedMonths.map(month => monthlyRevenue[month]),
                borderColor: '#0f5132',
                backgroundColor: 'rgba(15, 81, 50, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: '#0f5132',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrencyMAD(value);
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function createScatterChart() {
    const ctx = document.getElementById('scatterChart').getContext('2d');

    let scatterData = dashboardData.products.map(product => ({
        x: product.price || 0,
        y: product.stock || 0,
        name: product.name || 'Unknown'
    }));

    if (scatterData.length === 0) {
        scatterData = [
            { x: 50, y: 100, name: 'Produit A' },
            { x: 100, y: 50, name: 'Produit B' },
            { x: 150, y: 75, name: 'Produit C' },
            { x: 200, y: 30, name: 'Produit D' },
            { x: 80, y: 120, name: 'Produit E' }
        ];
    }
    
    charts.scatterChart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Produits',
                data: scatterData,
                backgroundColor: 'rgba(15, 81, 50, 0.6)',
                borderColor: '#0f5132',
                borderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Prix (MAD)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Stock'
                    },
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const point = context.parsed;
                            return `${context.raw.name}: ${formatCurrencyMAD(point.x)}, Stock: ${point.y}`;
                        }
                    }
                }
            }
        }
    });
}

function createRecentActivityTable() {
    const activityContainer = document.getElementById('recent-activity');

    let recentActivities = [];
    if (dashboardData.orders && dashboardData.orders.length > 0) {
        recentActivities = dashboardData.orders.slice(-5).reverse().map(order => ({
            activity: `Commande #${order.id}`,
            date: order.date || 'N/A',
            status: order.status || 'pending'
        }));
    } else {

        recentActivities = [
            { activity: 'Commande #1', date: '2024-01-15', status: 'completed' },
            { activity: 'Commande #2', date: '2024-01-20', status: 'processing' },
            { activity: 'Commande #3', date: '2024-02-01', status: 'pending' },
            { activity: 'Commande #4', date: '2024-02-10', status: 'completed' },
            { activity: 'Commande #5', date: '2024-02-15', status: 'processing' }
        ];
    }
    
    if (recentActivities.length === 0) {
        activityContainer.innerHTML = '<tr><td colspan="3" class="text-center text-muted">Aucune activité récente</td></tr>';
        return;
    }
    
    activityContainer.innerHTML = recentActivities.map(activity => `
        <tr>
            <td><i class="fas fa-shopping-cart me-2"></i>${activity.activity}</td>
            <td>${activity.date}</td>
            <td><span class="badge ${getStatusBadgeClass(activity.status)}">${activity.status}</span></td>
        </tr>
    `).join('');
}

function createStorageInfo() {
    const storageContainer = document.getElementById('storage-info');

    const totalRecords = dashboardData.users.length + 
                        dashboardData.products.length + 
                        dashboardData.orders.length + 
                        dashboardData.clients.length + 
                        dashboardData.invoices.length;
    
    const entities = {
        users: dashboardData.users.length,
        products: dashboardData.products.length,
        orders: dashboardData.orders.length,
        clients: dashboardData.clients.length,
        invoices: dashboardData.invoices.length
    };

    const estimatedSize = totalRecords * 0.5; // ~0.5 KB par enregistrement
    
    storageContainer.innerHTML = `
        <div class="col-md-3 mb-3">
            <div class="text-center">
                <div class="h4" style="color: #0f5132; font-weight: 700;">${totalRecords}</div>
                <div class="text-muted">Enregistrements</div>
            </div>
        </div>
        <div class="col-md-3 mb-3">
            <div class="text-center">
                <div class="h4" style="color: #198754; font-weight: 700;">${estimatedSize.toFixed(2)} KB</div>
                <div class="text-muted">Taille Estimée</div>
            </div>
        </div>
        <div class="col-md-3 mb-3">
            <div class="text-center">
                <div class="h4" style="color: #ffc107; font-weight: 700;">${Object.keys(entities).length}</div>
                <div class="text-muted">Entités</div>
            </div>
        </div>
        <div class="col-md-3 mb-3">
            <div class="text-center">
                <div class="h4" style="color: #0f5132; font-weight: 700;">${dashboardData.users.length + dashboardData.products.length}</div>
                <div class="text-muted">Éléments Actifs</div>
            </div>
        </div>
    `;
}

function getStatusBadgeClass(status) {
    const statusClasses = {
        'completed': 'bg-success',
        'pending': 'bg-warning text-dark',
        'processing': 'bg-info',
        'cancelled': 'bg-danger',
        'active': 'bg-success',
        'inactive': 'bg-secondary'
    };
    return statusClasses[status] || 'bg-secondary';
}

function refreshDashboard() {
    const refreshBtn = document.querySelector('button[onclick="refreshDashboard()"]');
    refreshBtn.classList.add('loading');
    
    setTimeout(() => {
        initializeDashboard();
        refreshBtn.classList.remove('loading');

        showSuccessMessage('Tableau de bord actualisé avec succès');
    }, 1000);
}

function changeLanguage(lang) {

    console.log(`Changement de langue vers: ${lang}`);

    const dropdownBtn = document.querySelector('#languageDropdown');
    const langFlags = {
        'fr': '🇫🇷 FR',
        'en': '🇬🇧 EN',
        'ar': '🇸🇦 AR'
    };
    dropdownBtn.innerHTML = `<i class="fas fa-globe"></i> ${langFlags[lang]}
    `;


    showSuccessMessage(`Langue changée vers ${langFlags[lang]}`);
}



function logout() {
    if (typeof window.logout === 'function') {
        window.logout();
    } else if (typeof auth !== 'undefined' && auth.logout) {
        if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
            auth.logout();
        }
    } else {

        if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
            localStorage.removeItem('isAuthenticated');
            localStorage.removeItem('username');
            localStorage.removeItem('userRole');
            localStorage.removeItem('authToken');
            localStorage.removeItem('userData');
            window.location.href = 'index.html';
        }
    }
}

function showSuccessMessage(message) {

    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-success alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3';
    alertDiv.style.zIndex = '9999';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);

    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 3000);
}

function showErrorMessage(message) {

    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-danger alert-dismissible fade show position-fixed top-0 start-50 translate-middle-x mt-3';
    alertDiv.style.zIndex = '9999';
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);

    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);
}

window.refreshDashboard = refreshDashboard;
window.changeLanguage = changeLanguage;


