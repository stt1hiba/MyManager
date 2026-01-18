

let allBookings = [];
let filteredBookings = []; 
let currentClientId = null;

document.addEventListener('DOMContentLoaded', async function() {

    const username = localStorage.getItem('username') || (typeof window.LocalStorageAPI !== 'undefined' ? window.LocalStorageAPI.get('username') : null);

    if (!window.dataManager || !window.dataManager.isReady) {
        await window.waitForDataManager?.(300) || new Promise(resolve => {
            const timeout = setTimeout(resolve, 300);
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
        await window.dataManager.loadAllData();
    }
    
    const client = window.dataManager.users.find(u => u.username === username || u.email === username);
    if (client) {
        currentClientId = client.id;
    } else {

        const userData = localStorage.getItem('userData');
        if (userData) {
            try {
                const parsed = JSON.parse(userData);
                currentClientId = parsed.id || 2; // Default client ID
            } catch (e) {
                currentClientId = 2; // Default
            }
        } else {
            currentClientId = 2;
        }
    }
    
    if (typeof window.generateSampleBookingsForClient === 'function') {
        await window.generateSampleBookingsForClient();
    }
    
    await loadClientBookings();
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
    const exportBtn = document.getElementById('exportCsvBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            try {
                exportToCSV(filteredBookings, 'mes_reservations.csv');
            } catch (e) {
                alert('Export CSV indisponible');
            }
        });
    }
    const exportPdfBtn = document.getElementById('exportPdfDetailBtn');
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', () => {
            try {
                exportToPDF('bookingDetailContent', null, 'Réservation');
            } catch (e) {
                window.print();
            }
        });
    }
});


async function loadClientBookings() {
    try {

        let bookings = [];
        
    if (typeof window.LocalStorageAPI !== 'undefined') {
        bookings = window.LocalStorageAPI.get('bookings', []);
        } else {
            const stored = localStorage.getItem('myManager_bookings');
            bookings = stored ? JSON.parse(stored) : [];
        }

        if (bookings.length === 0) {
            try {
                const response = await fetch('data/bookings.json');
                if (response.ok) {
                    bookings = await response.json();
                }
            } catch (e) {
                console.warn('Impossible de charger bookings.json:', e);
            }
        }

        allBookings = bookings.filter(b => 
            b.clientId === currentClientId || 
            b.userId === currentClientId ||
            b.customer === (localStorage.getItem('username') || 'client')
        );

        const properties = window.dataManager?.products || [];
        allBookings = allBookings.map(booking => {
            const property = properties.find(p => p.id === booking.propertyId);
            let chosenImage = property?.image || null;
            if (!chosenImage && typeof window.choosePropertyImages === 'function') {
                const sel = window.choosePropertyImages(property || {
                    name: booking.propertyName,
                    city: booking.city || '',
                    type: booking.type || ''
                });
                chosenImage = sel.main;
            }
            return {
                ...booking,
                propertyName: property?.name || property?.title || booking.propertyName || 'Logement inconnu',
                propertyImage: chosenImage || 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=500&q=80'
            };
        });
        
        filteredBookings = [...allBookings];
        console.log(`✅ ${allBookings.length} réservations chargées pour le client`);
    } catch (error) {
        console.error('Erreur lors du chargement des réservations:', error);
        allBookings = [];
        filteredBookings = [];
    }
}


function setupEventListeners() {
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const sortSelect = document.getElementById('sortSelect');
    
    if (searchInput) searchInput.addEventListener('input', handleFilter);
    if (statusFilter) statusFilter.addEventListener('change', handleFilter);
    if (sortSelect) sortSelect.addEventListener('change', handleSort);
}


function handleFilter() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('statusFilter')?.value || 'all';
    
    filteredBookings = allBookings.filter(booking => {
        const matchesSearch = !searchTerm || 
            String(booking.id).includes(searchTerm) ||
            (booking.propertyName || '').toLowerCase().includes(searchTerm);
        
        const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
        
        return matchesSearch && matchesStatus;
    });
    
    applySort();
    renderBookings();
}


function handleSort() {
    applySort();
    renderBookings();
}


function applySort() {
    const sortSelect = document.getElementById('sortSelect');
    if (!sortSelect) return;
    
    const value = sortSelect.value;
    const [field, order] = value.split('-');
    
    filteredBookings.sort((a, b) => {
        let aValue = a[field === 'date' ? 'checkIn' : 'totalPrice'];
        let bValue = b[field === 'date' ? 'checkIn' : 'totalPrice'];
        
        if (field === 'date') {
            aValue = new Date(a.checkIn || a.createdAt);
            bValue = new Date(b.checkIn || b.createdAt);
        }
        
        if (aValue < bValue) return order === 'asc' ? -1 : 1;
        if (aValue > bValue) return order === 'asc' ? 1 : -1;
        return 0;
    });
}


function renderBookings() {
    const container = document.getElementById('bookingsList');
    if (!container) return;
    
    if (filteredBookings.length === 0) {
        container.innerHTML = `
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                <strong>Aucune réservation trouvée.</strong>
                <p class="mb-0 mt-2">Vous n'avez pas encore de réservations. <a href="client-dashboard.html">Découvrir les logements</a></p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredBookings.map(booking => {
        const statusBadge = getStatusBadge(booking.status);
        const checkIn = formatDate(booking.checkIn);
        const checkOut = formatDate(booking.checkOut);
        
        return (`
            <div class="card mb-3 shadow-sm">
                <div class="row g-0">
                    <div class="col-md-3">
                        <img src="${booking.propertyImage}" class="img-fluid rounded-start" alt="${booking.propertyName}" style="height: 100%; object-fit: cover;">
                    </div>
                    <div class="col-md-9">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h5 class="card-title mb-1">${booking.propertyName}</h5>
                                    <p class="text-muted mb-0"><small>Réservation #${booking.id}</small></p>
                                </div>
                                ${statusBadge}
                            </div>
                            
                            <div class="row mb-3">
                                <div class="col-md-4">
                                    <small class="text-muted d-block">Date d'arrivée</small>
                                    <strong>${checkIn}</strong>
                                </div>
                                <div class="col-md-4">
                                    <small class="text-muted d-block">Date de départ</small>
                                    <strong>${checkOut}</strong>
                                </div>
                                <div class="col-md-4">
                                    <small class="text-muted d-block">Nuits</small>
                                    <strong>${booking.nights || 0}</strong>
                                </div>
                            </div>
                            
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <small class="text-muted d-block">Voyageurs</small>
                                    <strong>${booking.guests || 1} personne(s)</strong>
                                </div>
                                <div class="text-end">
                                    <small class="text-muted d-block">Total</small>
                                    <strong class="fs-4 text-primary">${formatCurrency(booking.totalPrice || 0)}</strong>
                                </div>
                            </div>
                            
                            <div class="mt-3 d-flex gap-2">
                                <button class="btn btn-sm btn-outline-secondary" onclick="viewBookingDetail(${booking.id})">
                                    <i class="fas fa-eye me-1"></i> Voir détails
                                </button>
                                ${booking.status === 'pending' || booking.status === 'confirmed' ? `
                                    <button class="btn btn-sm btn-outline-danger" onclick="cancelBooking(${booking.id})">
                                        <i class="fas fa-times me-1"></i> Annuler la réservation
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `);
    }).join('');
}


function cancelBooking(id) {
    if (!confirm('Êtes-vous sûr de vouloir annuler cette réservation ?')) {
        return;
    }

    const booking = allBookings.find(b => b.id === id);
    if (booking) {
        booking.status = 'cancelled';

        const allBookingsGlobal = typeof LocalStorageAPI !== 'undefined' 
            ? LocalStorageAPI.get('bookings', [])
            : JSON.parse(localStorage.getItem('myManager_bookings') || '[]');
        
        const index = allBookingsGlobal.findIndex(b => b.id === id);
        if (index !== -1) {
            allBookingsGlobal[index] = booking;
            
            if (typeof LocalStorageAPI !== 'undefined') {
                LocalStorageAPI.set('bookings', allBookingsGlobal);
            } else {
                localStorage.setItem('myManager_bookings', JSON.stringify(allBookingsGlobal));
            }
        }

        loadClientBookings().then(() => {
            handleFilter();
            alert('Réservation annulée avec succès');
        });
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
    return date.toLocaleDateString('fr-FR', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}


function formatCurrency(amount) {
    return new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(amount || 0);
}

window.cancelBooking = cancelBooking;
window.viewBookingDetail = function(id) {
    const booking = allBookings.find(b => b.id === id);
    if (!booking) return;
    const content = document.getElementById('bookingDetailContent');
    const detailHtml = `
        <div class="row">
            <div class="col-md-5">
                <img src="${booking.propertyImage}" alt="${booking.propertyName}" class="img-fluid rounded-3 mb-3" style="object-fit: cover;">
                <div class="d-flex gap-2">
                    <span class="badge bg-secondary">${booking.status}</span>
                    <span class="badge bg-light text-dark">#${booking.id}</span>
                </div>
            </div>
            <div class="col-md-7">
                <h5 class="mb-1">${booking.propertyName}</h5>
                <p class="text-muted mb-3">Client: ${booking.clientName || localStorage.getItem('username') || 'Client'}</p>
                <div class="row mb-3">
                    <div class="col-6">
                        <small class="text-muted d-block">Arrivée</small>
                        <strong>${formatDate(booking.checkIn)}</strong>
                    </div>
                    <div class="col-6">
                        <small class="text-muted d-block">Départ</small>
                        <strong>${formatDate(booking.checkOut)}</strong>
                    </div>
                </div>
                <div class="row mb-3">
                    <div class="col-6">
                        <small class="text-muted d-block">Voyageurs</small>
                        <strong>${booking.guests || 1}</strong>
                    </div>
                    <div class="col-6">
                        <small class="text-muted d-block">Nuits</small>
                        <strong>${booking.nights || 0}</strong>
                    </div>
                </div>
                <div class="border-top pt-3">
                    <div class="d-flex justify-content-between mb-2">
                        <span>Sous-total</span>
                        <span>${formatCurrency((booking.totalPrice || 0) * 0.88)}</span>
                    </div>
                    <div class="d-flex justify-content-between mb-2">
                        <span>Frais de service (12%)</span>
                        <span>${formatCurrency((booking.totalPrice || 0) * 0.12)}</span>
                    </div>
                    <div class="d-flex justify-content-between fw-bold">
                        <span>Total</span>
                        <span>${formatCurrency(booking.totalPrice || 0)}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    content.innerHTML = detailHtml;
    const modalEl = document.getElementById('bookingDetailModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
};

