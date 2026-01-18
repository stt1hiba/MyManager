

document.addEventListener('DOMContentLoaded', async function() {
    loadProfile();
    setupEventListeners();
    if (typeof window.generateSampleBookingsForClient === 'function') {
        await window.generateSampleBookingsForClient();
    }
    loadStatistics();
    loadRecentBookings();

    const menuToggle = document.getElementById("menu-toggle");
    if (menuToggle) {
        menuToggle.addEventListener("click", function(e) {
            e.preventDefault();
            const wrapper = document.getElementById("wrapper");
            wrapper.classList.toggle("toggled");
        });
    }
});


async function loadProfile() {
    const username = localStorage.getItem('username') || 'client';

    let profileData = {};

    const userData = localStorage.getItem('userData');
    if (userData) {
        try {
            profileData = JSON.parse(userData);
        } catch (e) {
            console.warn('Erreur parsing userData:', e);
        }
    }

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
    
    if (window.dataManager?.users) {
        const user = window.dataManager.users.find(u => u.username === username || u.email === username);
        if (user) {
            profileData = {
                name: user.name || user.username || 'Client',
                email: user.email || username + '@example.com',
                phone: user.phone || '',
                city: user.city || ''
            };
        }
    }

    if (!profileData.name) {
        profileData.name = username === 'client' ? 'Client' : username;
    }
    if (!profileData.email) {
        profileData.email = username + '@example.com';
    }

    const language = localStorage.getItem('language') || (typeof window.LocalStorageAPI !== 'undefined' ? window.LocalStorageAPI.get('language') : null) || 'fr';

    document.getElementById('profileName').textContent = profileData.name;
    document.getElementById('profileEmail').textContent = profileData.email;
    document.getElementById('profileFullName').value = profileData.name;
    document.getElementById('profileEmailInput').value = profileData.email;
    document.getElementById('profilePhone').value = profileData.phone || '';
    document.getElementById('profileCity').value = profileData.city || '';
    document.getElementById('profileLanguage').value = language;
}


function setupEventListeners() {
    const form = document.getElementById('profileForm');
    if (form) {
        form.addEventListener('submit', saveProfile);
    }
}


function saveProfile(e) {
    e.preventDefault();
    
    const profileData = {
        name: document.getElementById('profileFullName').value,
        email: document.getElementById('profileEmailInput').value,
        phone: document.getElementById('profilePhone').value,
        city: document.getElementById('profileCity').value
    };

    if (typeof window.LocalStorageAPI !== 'undefined') {
        window.LocalStorageAPI.set('userProfile', profileData);
    } else {
        localStorage.setItem('userProfile', JSON.stringify(profileData));
    }

    const language = document.getElementById('profileLanguage').value;
    localStorage.setItem('language', language);
    if (typeof window.LocalStorageAPI !== 'undefined') {
        window.LocalStorageAPI.set('language', language);
    }

    if (typeof i18n !== 'undefined') {
        i18n.setLanguage(language);
    }

    document.getElementById('profileName').textContent = profileData.name;
    document.getElementById('profileEmail').textContent = profileData.email;
    
    alert('Profil enregistré avec succès !');
}


function cancelEdit() {
    loadProfile();
}


async function loadStatistics() {
    const username = localStorage.getItem('username') || 'client';

    let bookings = [];
    
    if (typeof window.LocalStorageAPI !== 'undefined') {
        bookings = window.LocalStorageAPI.get('bookings', []);
    } else {
        const stored = localStorage.getItem('myManager_bookings');
        bookings = stored ? JSON.parse(stored) : [];
    }

    const clientBookings = bookings.filter(b => 
        b.clientName === username || 
        b.customer === username ||
        b.clientId === 2 // Default client ID
    );

    const totalBookings = clientBookings.length;
    const totalSpent = clientBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

    let memberSince = 'Aujourd\'hui';
    if (clientBookings.length > 0) {
        const firstBooking = clientBookings.sort((a, b) => 
            new Date(a.createdAt || a.checkIn) - new Date(b.createdAt || b.checkIn)
        )[0];
        const firstDate = new Date(firstBooking.createdAt || firstBooking.checkIn);
        memberSince = firstDate.toLocaleDateString('fr-FR', { 
            year: 'numeric', 
            month: 'long' 
        });
    }

    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('totalSpent').textContent = new Intl.NumberFormat('fr-MA', { 
        style: 'currency', 
        currency: 'MAD' 
    }).format(totalSpent);
    document.getElementById('memberSince').textContent = memberSince;
}

async function loadRecentBookings() {
    const username = localStorage.getItem('username') || 'client';
    let clientId = null;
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
    if (window.dataManager?.users && username) {
        const u = window.dataManager.users.find(x => x.username === username || x.email === username);
        if (u) clientId = u.id;
    } else {
        const userData = localStorage.getItem('userData');
        if (userData) {
            try {
                const u = JSON.parse(userData);
                clientId = u.id || null;
            } catch {}
        }
    }
    let bookings = [];
    if (typeof window.LocalStorageAPI !== 'undefined') {
        bookings = window.LocalStorageAPI.get('bookings', []);
    } else {
        const stored = localStorage.getItem('myManager_bookings');
        bookings = stored ? JSON.parse(stored) : [];
    }
    const clientBookings = bookings.filter(b =>
        (clientId != null && b.clientId === clientId) ||
        b.clientName === username ||
        b.customer === username
    ).sort((a, b) => {
        const da = new Date(a.createdAt || a.checkIn || 0).getTime();
        const db = new Date(b.createdAt || b.checkIn || 0).getTime();
        return db - da;
    }).slice(0, 5);
    const container = document.getElementById('recentBookingsList');
    if (!container) return;
    if (clientBookings.length === 0) {
        container.innerHTML = `
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                Aucune réservation récente.
            </div>
        `;
        return;
    }
    container.innerHTML = clientBookings.map(b => {
        const checkIn = new Date(b.checkIn).toLocaleDateString('fr-FR');
        const checkOut = new Date(b.checkOut).toLocaleDateString('fr-FR');
        const total = new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(b.totalPrice || 0);
        const statusClass = b.status === 'confirmed' ? 'success' : (b.status === 'cancelled' ? 'secondary' : 'warning');
        const statusText = b.status || 'pending';
        return `
            <div class="card mb-3">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="mb-1">${b.propertyName || 'Logement'}</h6>
                            <small class="text-muted">#${b.id}</small>
                        </div>
                        <span class="badge bg-${statusClass} text-uppercase">${statusText}</span>
                    </div>
                    <div class="row mt-2">
                        <div class="col-md-4"><small class="text-muted d-block">Arrivée</small><strong>${checkIn}</strong></div>
                        <div class="col-md-4"><small class="text-muted d-block">Départ</small><strong>${checkOut}</strong></div>
                        <div class="col-md-4 text-end"><small class="text-muted d-block">Total</small><strong>${total}</strong></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

