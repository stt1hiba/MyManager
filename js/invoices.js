

let paginator;
let filteredData = [];
const itemsPerPage = 10;

async function initInvoices() {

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

    if (!window.dataManager.invoices || window.dataManager.invoices.length === 0) {

        dataManager.loadAllData().then(() => {
            if (window.dataManager.invoices && window.dataManager.invoices.length > 0) {
                initInvoices();
            }
        });
        return;
    }

    filteredData = [...dataManager.invoices];
    renderTable();
    setupFilters();
    setupEventListeners();
    populateOrderSelect();
    setupSidebarToggle();
}

function setupSidebarToggle() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('collapsed'));
    }
}

function populateOrderSelect() {
    const orderSelect = document.getElementById('invoiceOrder');
    dataManager.orders.forEach(order => {
        const option = document.createElement('option');
        option.value = order.id;
        option.textContent = `Commande #${order.id} - ${order.clientName} - ${formatCurrency(order.total)}`;
        option.dataset.clientId = order.clientId;
        option.dataset.clientName = order.clientName;
        option.dataset.total = order.total;
        orderSelect.appendChild(option);
    });
}

function setupEventListeners() {
    document.getElementById('addBtn').addEventListener('click', () => openModal());
    document.getElementById('exportBtn').addEventListener('click', () => exportToCSV(filteredData, 'invoices.csv'));
    document.getElementById('saveBtn').addEventListener('click', () => saveInvoice());
    document.getElementById('searchInput').addEventListener('input', applyFilters);
    document.getElementById('statusFilter').addEventListener('change', applyFilters);
    document.getElementById('dateFilter').addEventListener('change', applyFilters);
    document.getElementById('sortSelect').addEventListener('change', applyFilters);
    document.getElementById('invoiceOrder').addEventListener('change', updateInvoiceFromOrder);
}

function updateInvoiceFromOrder() {
    const orderSelect = document.getElementById('invoiceOrder');
    const selectedOption = orderSelect.options[orderSelect.selectedIndex];
    if (selectedOption) {

    }
}

function applyFilters() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const statusFilter = document.getElementById('statusFilter').value;
    const dateFilter = document.getElementById('dateFilter').value;
    const sortSelect = document.getElementById('sortSelect').value;

    filteredData = dataManager.invoices.filter(invoice => {
        const matchSearch = !search || 
            invoice.clientName.toLowerCase().includes(search) ||
            invoice.id.toString().includes(search) ||
            invoice.orderId.toString().includes(search);
        
        const matchStatus = statusFilter === 'all' || invoice.status === statusFilter;
        const matchDate = !dateFilter || invoice.date === dateFilter;

        return matchSearch && matchStatus && matchDate;
    });

    const [field, order] = sortSelect.split('-');
    filteredData.sort((a, b) => {
        let aVal = a[field];
        let bVal = b[field];
        
        if (field === 'date') {
            aVal = new Date(aVal);
            bVal = new Date(bVal);
        }
        
        return order === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });

    renderTable();
}

function getStatusBadge(status) {
    const statusMap = {
        'paid': { text: 'Payée', class: 'success' },
        'unpaid': { text: 'Impayée', class: 'warning' },
        'overdue': { text: 'En retard', class: 'danger' }
    };
    const statusInfo = statusMap[status] || { text: status, class: 'secondary' };
    return `<span class="badge bg-${statusInfo.class}">${statusInfo.text}</span>`;
}

function renderTable() {
    const tbody = document.getElementById('invoicesTableBody');
    paginator = new Paginator(filteredData, itemsPerPage);
    const pageData = paginator.getPage(1);
    tbody.innerHTML = pageData.map(invoice => `
        <tr>
            <td>${invoice.id}</td>
            <td>${invoice.clientName}</td>
            <td>#${invoice.orderId}</td>
            <td>${formatCurrency(invoice.amount)}</td>
            <td>${formatDate(invoice.date)}</td>
            <td>${getStatusBadge(invoice.status)}</td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="viewInvoice(${invoice.id})"><i class="fas fa-eye"></i></button>
                <button class="btn btn-sm btn-primary me-1" onclick="editInvoice(${invoice.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-danger" onclick="deleteInvoice(${invoice.id})"><i class="fas fa-trash"></i></button>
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
    const tbody = document.getElementById('invoicesTableBody');
    const pageData = paginator.getPage(page);
    tbody.innerHTML = pageData.map(invoice => `
        <tr>
            <td>${invoice.id}</td>
            <td>${invoice.clientName}</td>
            <td>#${invoice.orderId}</td>
            <td>${formatCurrency(invoice.amount)}</td>
            <td>${formatDate(invoice.date)}</td>
            <td>${getStatusBadge(invoice.status)}</td>
            <td>
                <button class="btn btn-sm btn-info me-1" onclick="viewInvoice(${invoice.id})"><i class="fas fa-eye"></i></button>
                <button class="btn btn-sm btn-primary me-1" onclick="editInvoice(${invoice.id})"><i class="fas fa-edit"></i></button>
                <button class="btn btn-sm btn-danger" onclick="deleteInvoice(${invoice.id})"><i class="fas fa-trash"></i></button>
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

function openModal(invoice = null) {
    const modal = new bootstrap.Modal(document.getElementById('invoiceModal'));
    const form = document.getElementById('invoiceForm');
    
    if (invoice) {
        document.getElementById('modalTitle').textContent = 'Modifier la facture';
        document.getElementById('invoiceId').value = invoice.id;
        document.getElementById('invoiceOrder').value = invoice.orderId;
        document.getElementById('invoiceDate').value = invoice.date;
        document.getElementById('invoiceStatus').value = invoice.status;
    } else {
        document.getElementById('modalTitle').textContent = 'Ajouter une facture';
        form.reset();
        document.getElementById('invoiceId').value = '';
        document.getElementById('invoiceDate').value = new Date().toISOString().split('T')[0];
    }
    modal.show();
}

function saveInvoice() {
    const form = document.getElementById('invoiceForm');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    
    const orderId = parseInt(document.getElementById('invoiceOrder').value);
    const date = document.getElementById('invoiceDate').value;
    const status = document.getElementById('invoiceStatus').value;
    
    const order = dataManager.getItemById('orders', orderId);
    if (!order) {
        alert('Commande invalide');
        return;
    }
    
    const orderSelect = document.getElementById('invoiceOrder');
    const selectedOption = orderSelect.options[orderSelect.selectedIndex];
    
    const invoiceData = {
        orderId: orderId,
        clientId: parseInt(selectedOption.dataset.clientId),
        clientName: selectedOption.dataset.clientName,
        amount: parseFloat(selectedOption.dataset.total),
        date: date,
        status: status,
        dueDate: dataManager.addDays(date, 30)
    };
    
    const invoiceId = document.getElementById('invoiceId').value;
    if (invoiceId) {
        dataManager.updateItem('invoices', parseInt(invoiceId), invoiceData);
    } else {
        dataManager.addItem('invoices', invoiceData);
    }
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('invoiceModal'));
    modal.hide();
    applyFilters();
}

function editInvoice(id) {
    const invoice = dataManager.getItemById('invoices', id);
    if (invoice) openModal(invoice);
}

function deleteInvoice(id) {
    const invoice = dataManager.getItemById('invoices', id);
    if (invoice && confirm(i18n.t('invoices.confirmDelete'))) {
        dataManager.deleteItem('invoices', id);
        applyFilters();
    }
}

function viewInvoice(id) {
    window.location.href = `invoice-details.html?id=${id}`;
}

function setupFilters() {
    applyFilters();
}

document.addEventListener('DOMContentLoaded', initInvoices);
