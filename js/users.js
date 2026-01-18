

let paginator;
let filteredData = [];
const itemsPerPage = 10;


async function initUsers() {

    if (!window.dataManager || !window.dataManager.isReady) {
        await new Promise(resolve => {
            const timeout = setTimeout(() => {
                console.warn('⚠️ Timeout DataManager, utilisation des données disponibles');
                resolve();
            }, 300); // Timeout réduit à 300ms
            
            document.addEventListener('enhancedDataManagerInitialized', () => {
                clearTimeout(timeout);
                resolve();
            }, { once: true });

            if (window.dataManager && window.dataManager.isReady) {
                clearTimeout(timeout);
                resolve();
            }
        });
    }

    if (!window.dataManager.users || window.dataManager.users.length === 0) {

        const tbody = document.getElementById('usersTableBody');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="100%" class="text-center py-4"><div class="spinner-border"></div><p class="mt-2">Chargement...</p></td></tr>';
        }

        dataManager.loadAllData().then(() => {
            if (window.dataManager.users && window.dataManager.users.length > 0) {
                initUsers(); // Recharger après
            }
        });
        return;
    }
    
    filteredData = [...dataManager.users];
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
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }
}


function populateCityFilter() {
    const cityFilter = document.getElementById('cityFilter');
    const cities = [...new Set(dataManager.users.map(u => u.city))].sort();
    
    cities.forEach(city => {
        const option = document.createElement('option');
        option.value = city;
        option.textContent = city;
        cityFilter.appendChild(option);
    });
}


function setupEventListeners() {

    document.getElementById('addBtn').addEventListener('click', () => {
        openModal();
    });

    document.getElementById('exportBtn').addEventListener('click', () => {
        exportToCSV(filteredData, 'users.csv');
    });

    document.getElementById('saveBtn').addEventListener('click', () => {
        saveUser();
    });

    document.getElementById('searchInput').addEventListener('input', applyFilters);
    document.getElementById('statusFilter').addEventListener('change', applyFilters);
    document.getElementById('cityFilter').addEventListener('change', applyFilters);
    document.getElementById('sortSelect').addEventListener('change', applyFilters);
}


function applyFilters() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const cityFilter = document.getElementById('cityFilter').value;
    const sortSelect = document.getElementById('sortSelect').value;

    filteredData = dataManager.users.filter(user => {
        const matchSearch = !search || 
            user.name.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search) ||
            user.username.toLowerCase().includes(search);
        
        const matchStatus = statusFilter === 'all' || user.status === statusFilter;
        const matchCity = cityFilter === 'all' || user.city === cityFilter;

        return matchSearch && matchStatus && matchCity;
    });

    const [field, order] = sortSelect.split('-');
    filteredData.sort((a, b) => {
        const aVal = a[field];
        const bVal = b[field];
        if (order === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });

    renderTable();
}


function renderTable() {
    const tbody = document.getElementById('usersTableBody');
    paginator = new Paginator(filteredData, itemsPerPage);
    const pageData = paginator.getPage(1);

    tbody.innerHTML = pageData.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td>${user.city}</td>
            <td><span class="badge bg-${user.status === 'active' ? 'success' : 'secondary'}">${user.status === 'active' ? 'Actif' : 'Inactif'}</span></td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="viewUser(${user.id})" title="Voir détails">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary me-1" onclick="editUser(${user.id})" title="Modifier">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteUser(${user.id})" title="Supprimer">
                    <i class="fas fa-trash"></i>
                </button>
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

    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }

    let html = '';

    html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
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
    const tbody = document.getElementById('usersTableBody');
    const pageData = paginator.getPage(page);

    tbody.innerHTML = pageData.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td>${user.city}</td>
            <td><span class="badge bg-${user.status === 'active' ? 'success' : 'secondary'}">${user.status === 'active' ? 'Actif' : 'Inactif'}</span></td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="viewUser(${user.id})" title="Voir détails">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-primary me-1" onclick="editUser(${user.id})" title="Modifier">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteUser(${user.id})" title="Supprimer">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');

    renderPagination();
    updateShowingInfo();
}


function updateShowingInfo() {
    const showingInfo = document.getElementById('showingInfo');
    const currentPage = paginator.getCurrentPage();
    const itemsPerPage = paginator.itemsPerPage;
    const start = (currentPage - 1) * itemsPerPage + 1;
    const end = Math.min(currentPage * itemsPerPage, filteredData.length);
    showingInfo.textContent = `${start}-${end} sur ${filteredData.length}`;
}


function openModal(user = null) {
    const modal = new bootstrap.Modal(document.getElementById('userModal'));
    const form = document.getElementById('userForm');
    
    if (user) {
        document.getElementById('modalTitle').textContent = 'Modifier l\'utilisateur';
        document.getElementById('userId').value = user.id;
        document.getElementById('userName').value = user.name;
        document.getElementById('userUsername').value = user.username;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userPhone').value = user.phone;
        document.getElementById('userCity').value = user.city;
        document.getElementById('userStatus').value = user.status;
    } else {
        document.getElementById('modalTitle').textContent = 'Ajouter un utilisateur';
        form.reset();
        document.getElementById('userId').value = '';
    }
    
    modal.show();
}


function saveUser() {
    const form = document.getElementById('userForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const userData = {
        name: document.getElementById('userName').value,
        username: document.getElementById('userUsername').value,
        email: document.getElementById('userEmail').value,
        phone: document.getElementById('userPhone').value,
        city: document.getElementById('userCity').value,
        status: document.getElementById('userStatus').value
    };

    const userId = document.getElementById('userId').value;
    
    if (userId) {
        dataManager.updateItem('users', parseInt(userId), userData);
    } else {
        dataManager.addItem('users', userData);
    }

    const modal = bootstrap.Modal.getInstance(document.getElementById('userModal'));
    modal.hide();
    
    applyFilters();
}


function editUser(id) {
    const user = dataManager.getItemById('users', id);
    if (user) {
        openModal(user);
    }
}


function deleteUser(id) {
    const user = dataManager.getItemById('users', id);
    if (user && confirm(i18n.t('users.confirmDelete'))) {
        dataManager.deleteItem('users', id);
        applyFilters();
    }
}


function viewUser(id) {
    window.location.href = `user-details.html?id=${id}`;
}


function setupFilters() {
    applyFilters();
}

document.addEventListener('DOMContentLoaded', initUsers);
