

let paginator;
let filteredData = [];
const itemsPerPage = 10;

async function initClients() {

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

    if (!window.dataManager.clients || window.dataManager.clients.length === 0) {

        dataManager.loadAllData().then(() => {
            if (window.dataManager.clients && window.dataManager.clients.length > 0) {
                initClients();
            }
        });
        return;
    }

    filteredData = [...dataManager.clients];
    renderTable();
    setupFilters();
    setupEventListeners();
    populateCityFilter();
    setupSidebarToggle();
}

function setupSidebarToggle() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('collapsed'));
    }
}

function populateCityFilter() {
    const cityFilter = document.getElementById('cityFilter');
    const cities = [...new Set(dataManager.clients.map(c => c.city))].sort();
    cities.forEach(city => {
        const option = document.createElement('option');
        option.value = city;
        option.textContent = city;
        cityFilter.appendChild(option);
    });
}

function setupEventListeners() {
    document.getElementById('addBtn').addEventListener('click', () => openModal());
    document.getElementById('exportBtn').addEventListener('click', () => exportToCSV(filteredData, 'clients.csv'));
    document.getElementById('saveBtn').addEventListener('click', () => saveClient());
    document.getElementById('searchInput').addEventListener('input', applyFilters);
    document.getElementById('cityFilter').addEventListener('change', applyFilters);
    document.getElementById('companyFilter').addEventListener('input', applyFilters);
    document.getElementById('sortSelect').addEventListener('change', applyFilters);
}

function applyFilters() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const cityFilter = document.getElementById('cityFilter').value;
    const companyFilter = document.getElementById('companyFilter').value.toLowerCase();
    const sortSelect = document.getElementById('sortSelect').value;

    filteredData = dataManager.clients.filter(client => {
        const matchSearch = !search || 
            client.name.toLowerCase().includes(search) ||
            client.email.toLowerCase().includes(search) ||
            (client.company && client.company.toLowerCase().includes(search));
        
        const matchCity = cityFilter === 'all' || client.city === cityFilter;
        const matchCompany = !companyFilter || (client.company && client.company.toLowerCase().includes(companyFilter));

        return matchSearch && matchCity && matchCompany;
    });

    const [field, order] = sortSelect.split('-');
    filteredData.sort((a, b) => {
        const aVal = a[field] || '';
        const bVal = b[field] || '';
        return order === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    renderTable();
}

function renderTable() {
    const tbody = document.getElementById('clientsTableBody');
    paginator = new Paginator(filteredData, itemsPerPage);
    const pageData = paginator.getPage(1);
    tbody.innerHTML = pageData.map(client => `
        <tr>
            <td>${client.id}</td>
            <td>${client.name}</td>
            <td>${client.email}</td>
            <td>${client.phone}</td>
            <td>${client.company || '-'}</td>
            <td>${client.city}</td>
            <td><span class="badge bg-info">${client.ordersCount || 0}</span></td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="viewClient(${client.id})"><i class="fas fa-eye"></i></button>
                <button class="btn btn-sm btn-primary me-1" onclick="editClient(${client.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-danger" onclick="deleteClient(${client.id})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
    renderPagination();
    updateShowingInfo();
}

function renderPagination() {
    const pagination = document.getElementById('pagination');
    const totalPages = paginator.getTotalPages();
    const currentPage = paginator.getCurrentPage();
    if (totalPages <= 1) { pagination.innerHTML = ''; return; }
    let html = `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}"><a class="page-link" href="#" onclick="goToPage(${currentPage - 1}); return false;">Précédent</a></li>`;
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `<li class="page-item ${i === currentPage ? 'active' : ''}"><a class="page-link" href="#" onclick="goToPage(${i}); return false;">${i}</a></li>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }
    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}"><a class="page-link" href="#" onclick="goToPage(${currentPage + 1}); return false;">Suivant</a></li>`;
    pagination.innerHTML = html;
}

function goToPage(page) {
    const tbody = document.getElementById('clientsTableBody');
    const pageData = paginator.getPage(page);
    tbody.innerHTML = pageData.map(client => `
        <tr>
            <td>${client.id}</td>
            <td>${client.name}</td>
            <td>${client.email}</td>
            <td>${client.phone}</td>
            <td>${client.company || '-'}</td>
            <td>${client.city}</td>
            <td><span class="badge bg-info">${client.ordersCount || 0}</span></td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="viewClient(${client.id})"><i class="fas fa-eye"></i></button>
                <button class="btn btn-sm btn-primary me-1" onclick="editClient(${client.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-danger" onclick="deleteClient(${client.id})"><i class="fas fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
    renderPagination();
    updateShowingInfo();
}

function updateShowingInfo() {
    const showingInfo = document.getElementById('showingInfo');
    const currentPage = paginator.getCurrentPage();
    const start = (currentPage - 1) * itemsPerPage + 1;
    const end = Math.min(currentPage * itemsPerPage, filteredData.length);
    showingInfo.textContent = `${start}-${end} sur ${filteredData.length}`;
}

function openModal(client = null) {
    const modal = new bootstrap.Modal(document.getElementById('clientModal'));
    const form = document.getElementById('clientForm');
    if (client) {
        document.getElementById('modalTitle').textContent = 'Modifier le client';
        document.getElementById('clientId').value = client.id;
        document.getElementById('clientName').value = client.name;
        document.getElementById('clientEmail').value = client.email;
        document.getElementById('clientPhone').value = client.phone;
        document.getElementById('clientCompany').value = client.company || '';
        document.getElementById('clientCity').value = client.city;
    } else {
        document.getElementById('modalTitle').textContent = 'Ajouter un client';
        form.reset();
        document.getElementById('clientId').value = '';
    }
    modal.show();
}

function saveClient() {
    const form = document.getElementById('clientForm');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const clientData = {
        name: document.getElementById('clientName').value,
        email: document.getElementById('clientEmail').value,
        phone: document.getElementById('clientPhone').value,
        company: document.getElementById('clientCompany').value || null,
        city: document.getElementById('clientCity').value,
        ordersCount: 0
    };
    const clientId = document.getElementById('clientId').value;
    if (clientId) {
        const existingClient = dataManager.getItemById('clients', parseInt(clientId));
        if (existingClient) {
            clientData.ordersCount = existingClient.ordersCount || 0;
        }
        dataManager.updateItem('clients', parseInt(clientId), clientData);
    } else {
        dataManager.addItem('clients', clientData);
    }
    const modal = bootstrap.Modal.getInstance(document.getElementById('clientModal'));
    modal.hide();
    applyFilters();
}

function editClient(id) {
    const client = dataManager.getItemById('clients', id);
    if (client) openModal(client);
}

function deleteClient(id) {
    const client = dataManager.getItemById('clients', id);
    if (client && confirm(i18n.t('clients.confirmDelete'))) {
        dataManager.deleteItem('clients', id);
        applyFilters();
    }
}

function viewClient(id) {
    window.location.href = `client-details.html?id=${id}`;
}

function setupFilters() {
    applyFilters();
}

document.addEventListener('DOMContentLoaded', initClients);
