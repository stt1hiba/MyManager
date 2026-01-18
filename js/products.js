

let paginator;
let filteredData = [];
const itemsPerPage = 10;

async function initProducts() {

    if (!window.dataManager || !window.dataManager.isReady) {
        await new Promise(resolve => {
            const timeout = setTimeout(() => {
                console.warn('⚠️ Timeout DataManager');
                resolve();
            }, 300);
            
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

    if (!window.dataManager.products || window.dataManager.products.length === 0) {

        dataManager.loadAllData().then(() => {
            if (window.dataManager.products && window.dataManager.products.length > 0) {
                initProducts();
            }
        });
        return;
    }

    filteredData = [...dataManager.products];
    renderTable();
    setupFilters();
    setupEventListeners();
    populateFilters();
    setupSidebarToggle();
}

function setupSidebarToggle() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('collapsed'));
    }
}

function populateFilters() {
    const typeFilter = document.getElementById('typeFilter');
    const cityFilter = document.getElementById('cityFilter');
    
    const types = [...new Set(dataManager.products.map(p => p.type))].sort();
    types.forEach(type => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        typeFilter.appendChild(option);
    });
    
    const cities = [...new Set(dataManager.products.map(p => p.city))].sort();
    cities.forEach(city => {
        const option = document.createElement('option');
        option.value = city;
        option.textContent = city;
        cityFilter.appendChild(option);
    });
}

function setupEventListeners() {
    document.getElementById('addBtn').addEventListener('click', () => openModal());
    document.getElementById('exportBtn').addEventListener('click', () => exportToCSV(filteredData, 'properties.csv'));
    document.getElementById('saveBtn').addEventListener('click', () => saveProduct());
    document.getElementById('searchInput').addEventListener('input', applyFilters);
    document.getElementById('typeFilter').addEventListener('change', applyFilters);
    document.getElementById('cityFilter').addEventListener('change', applyFilters);
    document.getElementById('statusFilter').addEventListener('change', applyFilters);
    document.getElementById('sortSelect').addEventListener('change', applyFilters);
}

function applyFilters() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const typeFilter = document.getElementById('typeFilter').value;
    const cityFilter = document.getElementById('cityFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const sortSelect = document.getElementById('sortSelect').value;

    filteredData = dataManager.products.filter(product => {
        const matchSearch = !search || 
            product.name.toLowerCase().includes(search) || 
            product.city.toLowerCase().includes(search) ||
            product.address.toLowerCase().includes(search);
        const matchType = typeFilter === 'all' || product.type === typeFilter;
        const matchCity = cityFilter === 'all' || product.city === cityFilter;
        const matchStatus = statusFilter === 'all' || product.status === statusFilter;
        return matchSearch && matchType && matchCity && matchStatus;
    });

    const [field, order] = sortSelect.split('-');
    filteredData.sort((a, b) => {
        let aVal = a[field];
        let bVal = b[field];
        if (field === 'pricePerNight') {
            aVal = a.pricePerNight || 0;
            bVal = b.pricePerNight || 0;
        }
        return order === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    renderTable();
}

function getStatusBadge(status) {
    const statusMap = {
        'available': { text: 'Disponible', class: 'success' },
        'booked': { text: 'Réservé', class: 'warning' },
        'maintenance': { text: 'Maintenance', class: 'danger' }
    };
    const statusInfo = statusMap[status] || { text: status, class: 'secondary' };
    return `<span class="badge bg-${statusInfo.class}">${statusInfo.text}</span>`;
}

function renderTable() {
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;

    if (!Array.isArray(filteredData)) {
        console.error('filteredData is not an array:', filteredData);
        filteredData = [];
    }
    
    paginator = new Paginator(filteredData, itemsPerPage);
    const pageData = paginator.getPage(1);
    
    tbody.innerHTML = pageData.map(product => {

        const productData = {
            id: product.id || 'N/A',
            name: product.name || 'Sans nom',
            type: product.type || 'Non spécifié',
            city: product.city || 'Ville inconnue',
            price: product.price || product.pricePerNight || 0,  // Utiliser price ou pricePerNight
            bedrooms: product.bedrooms || 0,
            capacity: product.capacity || 0,
            status: product.status || 'inactive',

            image: product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/150?text=No+Image'
        };
        
        return `
        <tr>
            <td>${productData.id}</td>
            <td>
                <div class="d-flex align-items-center">
                    <img src="${productData.image}" alt="${productData.name}" class="me-2" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">
                    ${productData.name}
                </div>
            </td>
            <td>${productData.type}</td>
            <td>${productData.city}</td>
            <td>${formatCurrency(productData.price)}</td>
            <td>${productData.bedrooms}</td>
            <td>${productData.capacity}</td>
            <td>${getStatusBadge(productData.status)}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-info" onclick="viewProduct(${productData.id})" title="Voir">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-primary" onclick="editProduct(${productData.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger" onclick="deleteProduct(${productData.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>`;
    }).join('');
    
    renderPagination();
    updateShowingInfo();
}

function formatCurrency(amount) {

    if (isNaN(amount) || amount === null || amount === undefined) {
        return '0,00 DH';
    }
    return new Intl.NumberFormat('fr-MA', { 
        style: 'currency', 
        currency: 'MAD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount).replace('MAD', 'DH').trim();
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
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;
    
    const pageData = paginator.getPage(page);
    tbody.innerHTML = pageData.map(product => {

        const productData = {
            id: product.id || 'N/A',
            name: product.name || 'Sans nom',
            type: product.type || 'Non spécifié',
            city: product.city || 'Ville inconnue',
            price: product.price || product.pricePerNight || 0,  // Utiliser price ou pricePerNight
            bedrooms: product.bedrooms || 0,
            capacity: product.capacity || 0,
            status: product.status || 'inactive',

            image: product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/150?text=No+Image'
        };
        
        return `
        <tr>
            <td>${productData.id}</td>
            <td>
                <div class="d-flex align-items-center">
                    <img src="${productData.image}" alt="${productData.name}" class="me-2" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">
                    ${productData.name}
                </div>
            </td>
            <td>${productData.type}</td>
            <td>${productData.city}</td>
            <td>${formatCurrency(productData.price)}</td>
            <td>${productData.bedrooms}</td>
            <td>${productData.capacity}</td>
            <td>${getStatusBadge(productData.status)}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-info" onclick="viewProduct(${productData.id})" title="Voir">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-primary" onclick="editProduct(${productData.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger" onclick="deleteProduct(${productData.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>`;
    }).join('');
    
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

function openModal(product = null) {
    const modal = new bootstrap.Modal(document.getElementById('productModal'));
    const form = document.getElementById('productForm');
    if (product) {
        document.getElementById('modalTitle').textContent = 'Modifier la propriété';
        document.getElementById('productId').value = product.id;
        document.getElementById('productName').value = product.name;
        document.getElementById('productType').value = product.type;
        document.getElementById('productAddress').value = product.address;
        document.getElementById('productCity').value = product.city;
        document.getElementById('productPrice').value = product.pricePerNight;
        document.getElementById('productBedrooms').value = product.bedrooms || 0;
        document.getElementById('productBeds').value = product.beds || 1;
        document.getElementById('productCapacity').value = product.capacity || 1;
        document.getElementById('productStatus').value = product.status;
    } else {
        document.getElementById('modalTitle').textContent = 'Ajouter une propriété';
        form.reset();
        document.getElementById('productId').value = '';
    }
    modal.show();
}

function saveProduct() {
    const form = document.getElementById('productForm');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const productData = {
        name: document.getElementById('productName').value,
        type: document.getElementById('productType').value,
        address: document.getElementById('productAddress').value,
        city: document.getElementById('productCity').value,
        pricePerNight: parseFloat(document.getElementById('productPrice').value),
        bedrooms: parseInt(document.getElementById('productBedrooms').value),
        beds: parseInt(document.getElementById('productBeds').value),
        capacity: parseInt(document.getElementById('productCapacity').value),
        bathrooms: Math.max(1, Math.floor(parseInt(document.getElementById('productBedrooms').value) / 2) + 1),
        status: document.getElementById('productStatus').value
    };
    const productId = document.getElementById('productId').value;
    if (productId) {
        dataManager.updateItem('products', parseInt(productId), productData);
    } else {
        dataManager.addItem('products', productData);
    }
    const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
    modal.hide();
    applyFilters();
    populateFilters();
}

function editProduct(id) {
    const product = dataManager.getItemById('products', id);
    if (product) openModal(product);
}

function deleteProduct(id) {
    const product = dataManager.getItemById('products', id);
    if (product && confirm('Êtes-vous sûr de vouloir supprimer cette propriété ?')) {
        dataManager.deleteItem('products', id);
        applyFilters();
    }
}

function viewProduct(id) {
    window.location.href = `product-details.html?id=${id}`;
}

function setupFilters() {
    applyFilters();
}

document.addEventListener('DOMContentLoaded', initProducts);