

let paginator;
let filteredData = [];
const itemsPerPage = 10;

async function initOrders() {
    console.log('Initialisation du module des commandes...');

    await window.waitForDataManager?.(300) || new Promise(resolve => {
        if (window.dataManager && window.dataManager.isReady) resolve();
        else {
            const timeout = setTimeout(resolve, 300);
            document.addEventListener('enhancedDataManagerInitialized', () => {
                clearTimeout(timeout);
                resolve();
            }, { once: true });
        }
    });

    if (!window.dataManager.orders || window.dataManager.orders.length === 0) {
        console.log('Chargement des données en cours...');

        dataManager.loadAllData().then(() => {
            if (window.dataManager.orders && window.dataManager.orders.length > 0) {
                initOrders();
            } else {

                const tbody = document.getElementById('ordersTableBody');
                if (tbody) {
                    tbody.innerHTML = `
                        <tr>
                            <td colspan="8" class="text-center text-muted">
                                Aucune commande trouvée. Les données seront générées au prochain chargement.
                            </td>
                        </tr>
                    `;
                }
            }
        });
        return;
    }

    console.log('Données disponibles:', {
        orders: window.dataManager.orders?.length,
        users: window.dataManager.users?.length,
        products: window.dataManager.products?.length
    });

    filteredData = prepareOrdersData([...window.dataManager.orders]);
    console.log('Données préparées:', filteredData.length, 'commandes');
    
    if (filteredData.length === 0) {
        const tbody = document.getElementById('ordersTableBody');
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-muted">
                        Aucune commande trouvée.
                    </td>
                </tr>
            `;
        }
        return;
    }

    renderTable();
    setupFilters();
    setupEventListeners();
    setupSidebarToggle();
    console.log('Initialisation des commandes terminée');
}


function prepareOrdersData(orders) {
    if (!Array.isArray(orders)) {
        console.error('Les commandes ne sont pas un tableau:', orders);
        return [];
    }
    
    return orders.map(order => {
        const client = window.dataManager.clients?.find(c => c.id === order.clientId) || 
                      window.dataManager.users?.find(u => u.id === order.clientId) || {};
        const product = window.dataManager.products?.find(p => p.id === order.productId) || {};

        return {
            id: order.id || 'N/A',
            clientId: order.clientId || 'N/A',
            clientName: order.clientName || client.name || 'Client inconnu',
            productId: order.productId || 'N/A',
            productName: order.productName || product.name || 'Produit inconnu',
            quantity: order.nights || order.quantity || 1,
            total: order.total || 0,
            date: order.date || order.checkIn || new Date().toISOString().split('T')[0],
            status: order.status || 'pending'
        };
    });
}

function setupSidebarToggle() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('collapsed'));
    }
}

function setupEventListeners() {
    document.getElementById('addBtn')?.addEventListener('click', () => openModal());
    document.getElementById('exportBtn')?.addEventListener('click', () => exportToCSV(filteredData, 'orders.csv'));
    document.getElementById('saveBtn')?.addEventListener('click', saveOrder);
    document.getElementById('searchInput')?.addEventListener('input', applyFilters);
    document.getElementById('statusFilter')?.addEventListener('change', applyFilters);
    document.getElementById('dateFilter')?.addEventListener('change', applyFilters);
    document.getElementById('sortSelect')?.addEventListener('change', applyFilters);
}

function setupFilters() {

}

function applyFilters() {
    const search = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('statusFilter')?.value || 'all';
    const dateFilter = document.getElementById('dateFilter')?.value || '';
    const sortSelect = document.getElementById('sortSelect')?.value || 'date-desc';

    filteredData = window.dataManager.orders.filter(order => {
        const orderData = prepareOrdersData([order])[0];
        
        const matchSearch = !search || 
            orderData.clientName.toLowerCase().includes(search) ||
            orderData.productName.toLowerCase().includes(search) ||
            order.id.toString().includes(search);
        
        const matchStatus = statusFilter === 'all' || order.status === statusFilter;
        
        const matchDate = !dateFilter || orderData.date === dateFilter;

        return matchSearch && matchStatus && matchDate;
    }).map(order => prepareOrdersData([order])[0]);

    const [field, order] = sortSelect.split('-');
    filteredData.sort((a, b) => {
        let aVal, bVal;
        
        if (field === 'date') {
            aVal = new Date(a.date);
            bVal = new Date(b.date);
        } else if (field === 'total') {
            aVal = parseFloat(a.total) || 0;
            bVal = parseFloat(b.total) || 0;
        } else {
            aVal = a[field] || '';
            bVal = b[field] || '';
        }
        
        return order === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    renderTable();
}

function renderTable() {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;
    
    paginator = new Paginator(filteredData, itemsPerPage);
    const pageData = paginator.getPage(1);
    
    tbody.innerHTML = pageData.map(order => {
        const statusBadge = getStatusBadge(order.status);
        return `
        <tr>
            <td>${order.id}</td>
            <td>${order.clientName}</td>
            <td>${order.productName}</td>
            <td>${order.quantity}</td>
            <td>${formatCurrency(order.total)}</td>
            <td>${formatDate(order.date)}</td>
            <td>${statusBadge}</td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="viewOrder(${order.id})" title="Voir détails">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary me-1" onclick="editOrder(${order.id})" title="Modifier">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteOrder(${order.id})" title="Supprimer">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>`;
    }).join('');
    
    renderPagination();
    updateShowingInfo();
}

function renderPagination() {
    const pagination = document.getElementById('pagination');
    if (!pagination || !paginator) return;
    
    const totalPages = paginator.getTotalPages();
    const currentPage = paginator.getCurrentPage();
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="goToPage(${currentPage - 1}); return false;">Précédent</a>
    </li>`;
    
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="goToPage(${i}); return false;">${i}</a>
            </li>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }
    
    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="goToPage(${currentPage + 1}); return false;">Suivant</a>
    </li>`;
    
    pagination.innerHTML = html;
}

function goToPage(page) {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody || !paginator) return;
    
    const pageData = paginator.getPage(page);
    
    tbody.innerHTML = pageData.map(order => {
        const statusBadge = getStatusBadge(order.status);
        return `
        <tr>
            <td>${order.id}</td>
            <td>${order.clientName}</td>
            <td>${order.productName}</td>
            <td>${order.quantity}</td>
            <td>${formatCurrency(order.total)}</td>
            <td>${formatDate(order.date)}</td>
            <td>${statusBadge}</td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="viewOrder(${order.id})" title="Voir détails">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary me-1" onclick="editOrder(${order.id})" title="Modifier">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteOrder(${order.id})" title="Supprimer">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>`;
    }).join('');
    
    renderPagination();
    updateShowingInfo();
}

function updateShowingInfo() {
    const showingInfo = document.getElementById('showingInfo');
    if (!showingInfo || !paginator) return;
    
    const currentPage = paginator.getCurrentPage();
    const start = (currentPage - 1) * itemsPerPage + 1;
    const end = Math.min(currentPage * itemsPerPage, filteredData.length);
    showingInfo.textContent = `${start}-${end} sur ${filteredData.length}`;
}

function getStatusBadge(status) {
    const badges = {
        'pending': '<span class="badge bg-warning">En attente</span>',
        'processing': '<span class="badge bg-info">En cours</span>',
        'shipped': '<span class="badge bg-primary">Expédiée</span>',
        'delivered': '<span class="badge bg-success">Livrée</span>',
        'cancelled': '<span class="badge bg-danger">Annulée</span>'
    };
    return badges[status] || '<span class="badge bg-secondary">' + status + '</span>';
}

function formatCurrency(amount) {
    if (typeof amount !== 'number') {
        amount = parseFloat(amount) || 0;
    }
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
}

function openModal(order = null) {
    const modal = new bootstrap.Modal(document.getElementById('orderModal'));
    const form = document.getElementById('orderForm');
    
    if (order) {

        document.getElementById('modalTitle').textContent = 'Modifier la commande';
        document.getElementById('orderId').value = order.id;
        document.getElementById('orderClient').value = order.clientId;
        document.getElementById('orderProduct').value = order.productId;
        document.getElementById('orderQuantity').value = order.quantity || 1;
        document.getElementById('orderDate').value = order.date || new Date().toISOString().split('T')[0];
        document.getElementById('orderStatus').value = order.status || 'pending';
    } else {

        document.getElementById('modalTitle').textContent = 'Ajouter une commande';
        form.reset();
        document.getElementById('orderId').value = '';
        document.getElementById('orderDate').value = new Date().toISOString().split('T')[0];
    }

    populateSelects();
    modal.show();
}

function populateSelects() {
    const clientSelect = document.getElementById('orderClient');
    const productSelect = document.getElementById('orderProduct');
    
    if (clientSelect) {
        clientSelect.innerHTML = '<option value="">Sélectionner un client</option>';

        const clients = window.dataManager.clients || window.dataManager.users || [];
        clients.forEach(client => {
            const option = document.createElement('option');
            option.value = client.id;
            option.textContent = `${client.name || client.username} (${client.email || ''})`;
            clientSelect.appendChild(option);
        });
    }
    
    if (productSelect) {
        productSelect.innerHTML = '<option value="">Sélectionner un produit</option>';
        window.dataManager.products?.forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            option.textContent = `${product.name} - ${formatCurrency(product.price || product.pricePerNight || 0)}`;
            option.dataset.price = product.price || product.pricePerNight || 0;
            productSelect.appendChild(option);
        });
    }
}

async function saveOrder() {
    const form = document.getElementById('orderForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const orderId = document.getElementById('orderId').value;
    const clientId = parseInt(document.getElementById('orderClient').value);
    const productId = parseInt(document.getElementById('orderProduct').value);
    const quantity = parseInt(document.getElementById('orderQuantity').value) || 1;
    const date = document.getElementById('orderDate').value;
    const status = document.getElementById('orderStatus').value;

    const client = window.dataManager.clients?.find(c => c.id === clientId) || 
                  window.dataManager.users?.find(u => u.id === clientId);
    const product = window.dataManager.products?.find(p => p.id === productId);
    
    if (!client || !product) {
        alert('Client ou produit non trouvé');
        return;
    }
    
    const pricePerNight = product.price || product.pricePerNight || 0;
    const total = pricePerNight * quantity;
    
    const orderData = {
        id: orderId ? parseInt(orderId) : Date.now(),
        clientId: clientId,
        clientName: client.name || client.username,
        productId: productId,
        productName: product.name,
        quantity: quantity,
        nights: quantity,
        total: total,
        unitPrice: pricePerNight,
        date: date,
        checkIn: date,
        status: status
    };
    
    try {
        if (orderId) {

            const index = window.dataManager.orders.findIndex(o => o.id === parseInt(orderId));
            if (index !== -1) {
                window.dataManager.orders[index] = orderData;
            }
        } else {

            window.dataManager.orders.push(orderData);
        }

        if (typeof window.dataManager.saveToLocalStorage === 'function') {
            window.dataManager.saveToLocalStorage();
        }

        const modal = bootstrap.Modal.getInstance(document.getElementById('orderModal'));
        modal.hide();

        await initOrders();
        
    } catch (error) {
        console.error('Erreur lors de la sauvegarde de la commande:', error);
        alert('Une erreur est survenue lors de la sauvegarde de la commande');
    }
}

function viewOrder(id) {
    window.location.href = `order-details.html?id=${id}`;
}

function editOrder(id) {
    const order = window.dataManager.orders.find(o => o.id === id);
    if (order) {
        const orderData = prepareOrdersData([order])[0];
        openModal(orderData);
    }
}

function deleteOrder(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette commande ?')) {
        return;
    }
    
    const index = window.dataManager.orders.findIndex(o => o.id === id);
    if (index !== -1) {
        window.dataManager.orders.splice(index, 1);

        if (typeof window.dataManager.saveToLocalStorage === 'function') {
            window.dataManager.saveToLocalStorage();
        }

        initOrders();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initOrders);
} else {
    initOrders();
}
