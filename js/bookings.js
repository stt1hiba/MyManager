

let bookingsData = [];
let filteredBookings = [];
let currentPage = 1;
const itemsPerPage = 10;
let sortConfig = { field: 'date', order: 'desc' };

document.addEventListener('DOMContentLoaded', async function() {
    await loadBookings();
    setupEventListeners();
    renderBookings();

    const menuToggle = document.getElementById("menu-toggle");
    if (menuToggle) {
        menuToggle.addEventListener("click", function(e) {
            e.preventDefault();
            const wrapper = document.getElementById("wrapper");
            wrapper.classList.toggle("toggled");
        });
    }
});


async function loadBookings() {
    try {

        if (typeof LocalStorageAPI !== 'undefined') {
            bookingsData = LocalStorageAPI.get('bookings', []);
        } else {
            const stored = localStorage.getItem('myManager_bookings');
            bookingsData = stored ? JSON.parse(stored) : [];
        }

        if (bookingsData.length === 0) {
            try {
                const response = await fetch('data/bookings.json');
                if (response.ok) {
                    bookingsData = await response.json();
                } else {

                    bookingsData = generateSampleBookings();
                }
            } catch (e) {
                bookingsData = generateSampleBookings();
            }

            saveBookings();
        }

        syncWithPropertiesAndClients();
        
        filteredBookings = [...bookingsData];
        console.log(`✅ ${bookingsData.length} réservations chargées`);
    } catch (error) {
        console.error('Erreur lors du chargement des réservations:', error);
        bookingsData = [];
        filteredBookings = [];
    }
}


function generateSampleBookings() {
    const bookings = [];
    const statuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    const properties = window.dataManager?.products || [];
    const clients = window.dataManager?.clients || [];
    
    if (properties.length === 0 || clients.length === 0) {
        return [];
    }
    
    for (let i = 1; i <= 30; i++) {
        const property = properties[Math.floor(Math.random() * properties.length)];
        const client = clients[Math.floor(Math.random() * clients.length)];
        const checkIn = new Date();
        checkIn.setDate(checkIn.getDate() + Math.floor(Math.random() * 60) - 30);
        const nights = Math.floor(Math.random() * 14) + 1;
        const checkOut = new Date(checkIn);
        checkOut.setDate(checkOut.getDate() + nights);
        
        bookings.push({
            id: i,
            propertyId: property.id,
            propertyName: property.name || property.title,
            clientId: client.id,
            clientName: client.name || client.username,
            checkIn: checkIn.toISOString().split('T')[0],
            checkOut: checkOut.toISOString().split('T')[0],
            nights: nights,
            pricePerNight: property.pricePerNight || property.price || 100,
            totalPrice: (property.pricePerNight || property.price || 100) * nights,
            guests: Math.floor(Math.random() * 6) + 1,
            status: statuses[Math.floor(Math.random() * statuses.length)],
            createdAt: new Date(checkIn.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        });
    }
    
    return bookings;
}


function syncWithPropertiesAndClients() {
    const properties = window.dataManager?.products || [];
    const clients = window.dataManager?.clients || [];
    
    bookingsData.forEach(booking => {

        if (booking.propertyId && !booking.propertyName) {
            const property = properties.find(p => p.id === booking.propertyId);
            if (property) {
                booking.propertyName = property.name || property.title;
                booking.pricePerNight = property.pricePerNight || property.price;
            }
        }

        if (booking.clientId && !booking.clientName) {
            const client = clients.find(c => c.id === booking.clientId);
            if (client) {
                booking.clientName = client.name || client.username;
            }
        }

        if (booking.pricePerNight && booking.nights && !booking.totalPrice) {
            booking.totalPrice = booking.pricePerNight * booking.nights;
        }
    });
    
    saveBookings();
}


function saveBookings() {
    if (typeof LocalStorageAPI !== 'undefined') {
        LocalStorageAPI.set('bookings', bookingsData);
    } else {
        localStorage.setItem('myManager_bookings', JSON.stringify(bookingsData));
    }
}


function setupEventListeners() {

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleFilter);
    }

    const statusFilter = document.getElementById('statusFilter');
    const dateFromFilter = document.getElementById('dateFromFilter');
    const dateToFilter = document.getElementById('dateToFilter');
    const sortSelect = document.getElementById('sortSelect');
    
    if (statusFilter) statusFilter.addEventListener('change', handleFilter);
    if (dateFromFilter) dateFromFilter.addEventListener('change', handleFilter);
    if (dateToFilter) dateToFilter.addEventListener('change', handleFilter);
    if (sortSelect) sortSelect.addEventListener('change', handleSort);

    const addBookingBtn = document.getElementById('addBookingBtn');
    const exportCSVBtn = document.getElementById('exportCSVBtn');
    const exportPDFBtn = document.getElementById('exportPDFBtn');
    const saveBookingBtn = document.getElementById('saveBookingBtn');
    
    if (addBookingBtn) addBookingBtn.addEventListener('click', showAddBookingModal);
    if (exportCSVBtn) exportCSVBtn.addEventListener('click', exportToCSV);
    if (exportPDFBtn) exportPDFBtn.addEventListener('click', exportToPDF);
    if (saveBookingBtn) saveBookingBtn.addEventListener('click', saveBooking);

    const bookingCheckIn = document.getElementById('bookingCheckIn');
    const bookingCheckOut = document.getElementById('bookingCheckOut');
    const bookingPropertyId = document.getElementById('bookingPropertyId');
    const bookingPricePerNight = document.getElementById('bookingPricePerNight');
    
    if (bookingCheckIn) bookingCheckIn.addEventListener('change', calculateBookingTotal);
    if (bookingCheckOut) bookingCheckOut.addEventListener('change', calculateBookingTotal);
    if (bookingPropertyId) bookingPropertyId.addEventListener('change', updatePricePerNight);

    loadModalOptions();
}


function loadModalOptions() {
    const properties = window.dataManager?.products || [];
    const clients = window.dataManager?.clients || [];

    const propertySelect = document.getElementById('bookingPropertyId');
    if (propertySelect) {
        propertySelect.innerHTML = '<option value="">Sélectionner un logement</option>';
        properties.forEach(property => {
            const option = document.createElement('option');
            option.value = property.id;
            option.textContent = `${property.name || property.title} - ${property.city || ''}`;
            option.dataset.price = property.pricePerNight || property.price || 0;
            propertySelect.appendChild(option);
        });
    }

    const clientSelect = document.getElementById('bookingClientId');
    if (clientSelect) {
        clientSelect.innerHTML = '<option value="">Sélectionner un client</option>';
        clients.forEach(client => {
            const option = document.createElement('option');
            option.value = client.id;
            option.textContent = client.name || client.username || client.email;
            clientSelect.appendChild(option);
        });
    }
}


function updatePricePerNight() {
    const propertySelect = document.getElementById('bookingPropertyId');
    const priceInput = document.getElementById('bookingPricePerNight');
    
    if (propertySelect && priceInput) {
        const selectedOption = propertySelect.options[propertySelect.selectedIndex];
        const price = selectedOption.dataset.price || 0;
        priceInput.value = price;
        calculateBookingTotal();
    }
}


function calculateBookingTotal() {
    const checkIn = document.getElementById('bookingCheckIn')?.value;
    const checkOut = document.getElementById('bookingCheckOut')?.value;
    const pricePerNight = parseFloat(document.getElementById('bookingPricePerNight')?.value || 0);
    const totalElement = document.getElementById('bookingTotal');
    
    if (checkIn && checkOut && pricePerNight > 0) {
        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
        
        if (nights > 0 && totalElement) {
            const total = nights * pricePerNight;
            totalElement.textContent = `${total.toFixed(2)} € (${nights} nuit${nights > 1 ? 's' : ''})`;
        }
    }
}


function handleFilter() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('statusFilter')?.value || 'all';
    const dateFrom = document.getElementById('dateFromFilter')?.value || '';
    const dateTo = document.getElementById('dateToFilter')?.value || '';
    
    filteredBookings = bookingsData.filter(booking => {

        const matchesSearch = !searchTerm || 
            String(booking.id).includes(searchTerm) ||
            (booking.propertyName || '').toLowerCase().includes(searchTerm) ||
            (booking.clientName || '').toLowerCase().includes(searchTerm);

        const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;

        let matchesDate = true;
        if (dateFrom && booking.checkIn < dateFrom) matchesDate = false;
        if (dateTo && booking.checkOut > dateTo) matchesDate = false;
        
        return matchesSearch && matchesStatus && matchesDate;
    });

    applySort();
    currentPage = 1;
    renderBookings();
}


function handleSort() {
    const sortSelect = document.getElementById('sortSelect');
    if (!sortSelect) return;
    
    const value = sortSelect.value;
    const [field, order] = value.split('-');
    sortConfig = { field, order };
    applySort();
    renderBookings();
}


function applySort() {
    filteredBookings.sort((a, b) => {
        let aValue = a[sortConfig.field];
        let bValue = b[sortConfig.field];

        if (sortConfig.field === 'date') {
            aValue = new Date(a.checkIn || a.createdAt);
            bValue = new Date(b.checkIn || b.createdAt);
        }

        if (sortConfig.field === 'total') {
            aValue = a.totalPrice || 0;
            bValue = b.totalPrice || 0;
        }
        
        if (aValue < bValue) return sortConfig.order === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.order === 'asc' ? 1 : -1;
        return 0;
    });
}


function renderBookings() {
    const tbody = document.getElementById('bookingsTableBody');
    if (!tbody) return;

    const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageData = filteredBookings.slice(start, end);

    tbody.innerHTML = pageData.map(booking => {
        const statusBadge = getStatusBadge(booking.status);
        return `
            <tr>
                <td>#${booking.id}</td>
                <td>${booking.propertyName || 'N/A'}</td>
                <td>${booking.clientName || 'N/A'}</td>
                <td>${formatDate(booking.checkIn)}</td>
                <td>${formatDate(booking.checkOut)}</td>
                <td>${booking.nights || 0}</td>
                <td>${booking.guests || 0}</td>
                <td>${formatCurrency(booking.totalPrice || 0)}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn btn-sm btn-info me-1" onclick="viewBooking(${booking.id})" title="Voir détails">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-warning me-1" onclick="editBooking(${booking.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteBooking(${booking.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    renderPagination(totalPages);

    const showingInfo = document.getElementById('showingInfo');
    if (showingInfo) {
        showingInfo.textContent = `${start + 1}-${Math.min(end, filteredBookings.length)} sur ${filteredBookings.length}`;
    }
}


function renderPagination(totalPages) {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '';

    html += `<li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="changePage(${currentPage - 1}); return false;">
            <i class="fas fa-chevron-left"></i>
        </a>
    </li>`;

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link" href="#" onclick="changePage(${i}); return false;">${i}</a>
            </li>`;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
        }
    }

    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
        <a class="page-link" href="#" onclick="changePage(${currentPage + 1}); return false;">
            <i class="fas fa-chevron-right"></i>
        </a>
    </li>`;
    
    pagination.innerHTML = html;
}


function changePage(page) {
    const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        renderBookings();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}


function showAddBookingModal() {
    const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
    document.getElementById('bookingModalTitle').textContent = 'Ajouter une réservation';
    document.getElementById('bookingForm').reset();
    document.getElementById('bookingId').value = '';
    document.getElementById('bookingTotal').textContent = '0 €';
    modal.show();
}


function editBooking(id) {
    const booking = bookingsData.find(b => b.id === id);
    if (!booking) return;
    
    const modal = new bootstrap.Modal(document.getElementById('bookingModal'));
    document.getElementById('bookingModalTitle').textContent = 'Modifier la réservation';
    document.getElementById('bookingId').value = booking.id;
    document.getElementById('bookingPropertyId').value = booking.propertyId;
    document.getElementById('bookingClientId').value = booking.clientId;
    document.getElementById('bookingCheckIn').value = booking.checkIn;
    document.getElementById('bookingCheckOut').value = booking.checkOut;
    document.getElementById('bookingGuests').value = booking.guests || 1;
    document.getElementById('bookingStatus').value = booking.status;
    
    updatePricePerNight();
    calculateBookingTotal();
    
    modal.show();
}


function deleteBooking(id) {
    const booking = bookingsData.find(b => b.id === id);
    if (!booking) return;
    
    if (confirm(`Êtes-vous sûr de vouloir supprimer la réservation #${id} ?`)) {
        bookingsData = bookingsData.filter(b => b.id !== id);
        saveBookings();
        loadBookings().then(() => {
            handleFilter();
            alert('Réservation supprimée avec succès');
        });
    }
}


function saveBooking() {
    const form = document.getElementById('bookingForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const id = document.getElementById('bookingId').value;
    const propertyId = parseInt(document.getElementById('bookingPropertyId').value);
    const clientId = parseInt(document.getElementById('bookingClientId').value);
    const checkIn = document.getElementById('bookingCheckIn').value;
    const checkOut = document.getElementById('bookingCheckOut').value;
    const guests = parseInt(document.getElementById('bookingGuests').value);
    const status = document.getElementById('bookingStatus').value;
    const pricePerNight = parseFloat(document.getElementById('bookingPricePerNight').value);
    
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * pricePerNight;

    const properties = window.dataManager?.products || [];
    const clients = window.dataManager?.clients || [];
    const property = properties.find(p => p.id === propertyId);
    const client = clients.find(c => c.id === clientId);
    
    const bookingData = {
        propertyId,
        propertyName: property?.name || property?.title || '',
        clientId,
        clientName: client?.name || client?.username || '',
        checkIn,
        checkOut,
        nights,
        pricePerNight,
        totalPrice,
        guests,
        status,
        createdAt: id ? bookingsData.find(b => b.id === parseInt(id))?.createdAt : new Date().toISOString().split('T')[0]
    };
    
    if (id) {

        const index = bookingsData.findIndex(b => b.id === parseInt(id));
        if (index !== -1) {
            bookingData.id = parseInt(id);
            bookingsData[index] = bookingData;
        }
    } else {

        const maxId = bookingsData.length > 0 ? Math.max(...bookingsData.map(b => b.id)) : 0;
        bookingData.id = maxId + 1;
        bookingsData.push(bookingData);
    }
    
    saveBookings();
    bootstrap.Modal.getInstance(document.getElementById('bookingModal')).hide();
    
    loadBookings().then(() => {
        handleFilter();
        alert(id ? 'Réservation modifiée avec succès' : 'Réservation ajoutée avec succès');
    });
}


function viewBooking(id) {
    const booking = bookingsData.find(b => b.id === id);
    if (!booking) return;
    
    alert(`Détails de la réservation #${id}\n\n` +
          `Logement: ${booking.propertyName}\n` +
          `Client: ${booking.clientName}\n` +
          `Arrivée: ${formatDate(booking.checkIn)}\n` +
          `Départ: ${formatDate(booking.checkOut)}\n` +
          `Nuits: ${booking.nights}\n` +
          `Voyageurs: ${booking.guests}\n` +
          `Prix/nuit: ${formatCurrency(booking.pricePerNight)}\n` +
          `Total: ${formatCurrency(booking.totalPrice)}\n` +
          `Statut: ${booking.status}`);
}


function exportToCSV() {
    if (filteredBookings.length === 0) {
        alert('Aucune donnée à exporter');
        return;
    }
    
    const csvData = filteredBookings.map(booking => ({
        ID: booking.id,
        Logement: booking.propertyName,
        Client: booking.clientName,
        'Date arrivée': booking.checkIn,
        'Date départ': booking.checkOut,
        Nuits: booking.nights,
        Voyageurs: booking.guests,
        'Prix/nuit': booking.pricePerNight,
        Total: booking.totalPrice,
        Statut: booking.status
    }));
    
    if (typeof exportToCSV === 'function') {
        window.exportToCSV(csvData, `reservations_${new Date().toISOString().split('T')[0]}.csv`);
    } else {

        const headers = Object.keys(csvData[0]);
        const csvContent = [
            headers.join(','),
            ...csvData.map(row => headers.map(header => `"${String(row[header] || '').replace(/"/g, '""')}"`).join(','))
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `reservations_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    }
}


function exportToPDF() {
    if (filteredBookings.length === 0) {
        alert('Aucune donnée à exporter');
        return;
    }
    
    if (typeof window.jspdf !== 'undefined') {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text('Liste des Réservations', 14, 20);

        doc.setFontSize(10);
        doc.text(`Exporté le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

        let y = 40;
        doc.setFontSize(8);

        doc.setFont(undefined, 'bold');
        doc.text('ID', 14, y);
        doc.text('Logement', 30, y);
        doc.text('Client', 80, y);
        doc.text('Arrivée', 120, y);
        doc.text('Départ', 140, y);
        doc.text('Total', 160, y);
        doc.text('Statut', 180, y);
        
        y += 5;
        doc.setDrawColor(200, 200, 200);
        doc.line(14, y, 200, y);
        y += 5;

        doc.setFont(undefined, 'normal');
        filteredBookings.slice(0, 20).forEach(booking => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            
            doc.text(String(booking.id), 14, y);
            doc.text((booking.propertyName || '').substring(0, 20), 30, y);
            doc.text((booking.clientName || '').substring(0, 15), 80, y);
            doc.text(formatDate(booking.checkIn), 120, y);
            doc.text(formatDate(booking.checkOut), 140, y);
            doc.text(formatCurrency(booking.totalPrice), 160, y);
            doc.text(booking.status, 180, y);
            y += 5;
        });
        
        doc.save(`reservations_${new Date().toISOString().split('T')[0]}.pdf`);
    } else {

        window.print();
    }
}


function getStatusBadge(status) {
    const badges = {
        'pending': '<span class="badge bg-warning text-dark">En attente</span>',
        'confirmed': '<span class="badge bg-success">Confirmée</span>',
        'completed': '<span class="badge bg-info">Terminée</span>',
        'cancelled': '<span class="badge bg-danger">Annulée</span>'
    };
    return badges[status] || `<span class="badge bg-secondary">${status}</span>`;
}


function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
}


function formatCurrency(amount) {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);
}

window.viewBooking = viewBooking;
window.editBooking = editBooking;
window.deleteBooking = deleteBooking;
window.changePage = changePage;

