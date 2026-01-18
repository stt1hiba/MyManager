

let currentProperty = null;

document.addEventListener('DOMContentLoaded', async () => {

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

    if (!window.dataManager.products || window.dataManager.products.length === 0) {

        dataManager.loadAllData().then(() => {
            if (window.dataManager.products && window.dataManager.products.length > 0) {
                renderPropertyDetails();
            }
        });

        if (window.dataManager.products && window.dataManager.products.length > 0) {

        } else {
            return; // Attendre le chargement
        }
    }

    const urlParams = new URLSearchParams(window.location.search);
    let id = parseInt(urlParams.get('id'));
    if (!id || Number.isNaN(id)) {
        const lastIdRaw = localStorage.getItem('lastViewedPropertyId');
        const lastId = lastIdRaw ? parseInt(lastIdRaw) : null;
        if (lastId && !Number.isNaN(lastId)) {
            id = lastId;
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.set('id', String(id));
            history.replaceState(null, '', newUrl.toString());
        }
    }

    if (!id) {
        const loadingEl = document.getElementById('loading');
        const contentEl = document.getElementById('property-content');
        if (loadingEl) loadingEl.classList.add('d-none');
        if (contentEl) {
            contentEl.classList.remove('d-none');
            contentEl.innerHTML = `
                <div class="alert alert-warning mt-3">
                    <i class="fas fa-info-circle me-2"></i>
                    Aucun logement spécifié. Merci de choisir un logement depuis le <a href="client-dashboard.html">Tableau de bord</a>.
                </div>
            `;
        }
        return;
    }

    currentProperty = window.dataManager.products.find(p => p.id === id);
    
    if (!currentProperty) {
        alert("Logement introuvable");
        window.location.href = 'client-dashboard.html';
        return;
    }

    if (typeof window.generateSampleBookingsForClient === 'function') {
        await window.generateSampleBookingsForClient();
    }
    renderPropertyDetails();
    renderPropertyBookings(currentProperty.id);
});

function renderPropertyDetails() {

    document.getElementById('loading').classList.add('d-none');
    document.getElementById('property-content').classList.remove('d-none');

    document.getElementById('propTitle').textContent = currentProperty.name;
    document.getElementById('propLocation').innerHTML = `<i class="fas fa-map-marker-alt me-1"></i> ${currentProperty.address}, ${currentProperty.city}`;
    document.getElementById('propType').textContent = currentProperty.type;
    document.getElementById('propSpecs').textContent = `${currentProperty.capacity} voyageurs · ${currentProperty.bedrooms || 2} chambres · ${currentProperty.beds || 3} lits · ${currentProperty.bathrooms || 1} sdb`;
    document.getElementById('propPrice').textContent = new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(currentProperty.pricePerNight);

    const imgEl = document.getElementById('propImgMain');
    let mainImgUrl = '';
    let gallery = [];
    if (currentProperty.images && currentProperty.images.length > 0) {
        mainImgUrl = currentProperty.images[0];
        gallery = currentProperty.images.slice(0, 4);
    } else if (typeof window.choosePropertyImages === 'function') {
        const sel = window.choosePropertyImages(currentProperty);
        mainImgUrl = sel.main;
        gallery = sel.gallery;
    } else {
        mainImgUrl = 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200&q=80';
        gallery = [
            'https://images.unsplash.com/photo-1616594039964-40891a904d0f?w=500&q=80',
            'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&q=80',
            'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=500&q=80',
            'https://images.unsplash.com/photo-1584622050111-993a426fbf0a?w=500&q=80'
        ];
    }
    imgEl.onerror = function() {
        imgEl.onerror = null;
        const fallback = (typeof window.choosePropertyImages === 'function')
            ? window.choosePropertyImages(currentProperty).main
            : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0nMTAyNCcgaGVpZ2h0PSc1NzYnIHhtbG5zPSdodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Zyc+PHJlY3Qgd2lkdGg9JzEwMjQnIGhlaWdodD0nNTc2JyBmaWxsPScjZWVlJy8+PGxpbmUgeDE9JzAnIHkxPScwJyB4Mj0nMTAyNCcgeTI9JzU3Nicgc3Ryb2tlPScjY2NjJyBzdHJva2Utd2lkdGg9JzInLz48dGV4dCB4PScyMCcgeT0nMjAnIGZpbGw9JyM3Nzc3NzcnIGZvbnQtc2l6ZT0nMzAnPkltYWdlIG5vbiBkaXNwb25pYmxlPC90ZXh0Pjwvc3ZnPg==';
        imgEl.src = fallback;
    };
    imgEl.src = mainImgUrl;
    const imagesGridRow = imgEl.closest('.row');
    const rightCol = imagesGridRow && imagesGridRow.children && imagesGridRow.children[1];
    if (rightCol) {
        const g = gallery.length >= 4 ? gallery : [...gallery, mainImgUrl, mainImgUrl, mainImgUrl].slice(0,4);
        rightCol.innerHTML = `
            <div class="row g-2 h-50 mb-2">
                <div class="col-6 h-100"><img src="${g[0]}" class="w-100 h-100 object-fit-cover" alt="1" style="object-fit: cover;" onerror="this.onerror=null; this.src='${mainImgUrl}'"></div>
                <div class="col-6 h-100"><img src="${g[1]}" class="w-100 h-100 object-fit-cover" alt="2" style="object-fit: cover;" onerror="this.onerror=null; this.src='${mainImgUrl}'"></div>
            </div>
            <div class="row g-2 h-50">
                <div class="col-6 h-100"><img src="${g[2]}" class="w-100 h-100 object-fit-cover" alt="3" style="object-fit: cover;" onerror="this.onerror=null; this.src='${mainImgUrl}'"></div>
                <div class="col-6 h-100"><img src="${g[3]}" class="w-100 h-100 object-fit-cover" alt="4" style="object-fit: cover;" onerror="this.onerror=null; this.src='${mainImgUrl}'"></div>
            </div>
        `;
    }

    const extraContainer = document.getElementById('propGalleryExtra');
    if (extraContainer) {
        let allImages = [];
        if (currentProperty.images && currentProperty.images.length > 0) {
            allImages = currentProperty.images;
        } else if (typeof window.choosePropertyImages === 'function') {
            const sel = window.choosePropertyImages(currentProperty);
            allImages = [sel.main, ...sel.gallery];
        } else {
            allImages = [mainImgUrl];
        }
        extraContainer.innerHTML = allImages.map((url, idx) => `
            <div class="col-6 col-md-3">
                <img src="${url}" class="w-100 h-100 object-fit-cover" alt="Photo ${idx + 1}" style="object-fit: cover;" onerror="this.onerror=null; this.src='${mainImgUrl}'">
            </div>
        `).join('');
    }

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 3);

    document.getElementById('checkin').valueAsDate = tomorrow;
    document.getElementById('checkout').valueAsDate = dayAfter;

    document.getElementById('checkin').min = new Date().toISOString().split('T')[0];
    
    updateTotal();
}

function updateTotal() {
    const checkin = new Date(document.getElementById('checkin').value);
    const checkout = new Date(document.getElementById('checkout').value);
    
    if (checkin && checkout && checkout > checkin) {
        const diffTime = Math.abs(checkout - checkin);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        const price = currentProperty.pricePerNight;
        const subTotal = price * diffDays;
        const fee = Math.round(subTotal * 0.12); // 12% frais
        const total = subTotal + fee;
        const fmt = (v) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(v || 0);
        document.getElementById('priceCalculation').textContent = `${fmt(price)} x ${diffDays} nuits`;
        document.getElementById('subTotal').textContent = fmt(subTotal);
        document.getElementById('serviceFee').textContent = fmt(fee);
        document.getElementById('totalPrice').textContent = fmt(total);
        
        return total;
    } else {
        document.getElementById('totalPrice').textContent = "...";
        return 0;
    }
}

function getAllBookings() {
    let bookings = [];
    if (typeof window.LocalStorageAPI !== 'undefined') {
        bookings = window.LocalStorageAPI.get('bookings', []);
    } else {
        const stored = localStorage.getItem('myManager_bookings');
        bookings = stored ? JSON.parse(stored) : [];
    }
    return bookings;
}

function renderPropertyBookings(propertyId) {
    const container = document.getElementById('propertyBookings');
    if (!container) return;
    const bookings = getAllBookings().filter(b => b.propertyId === propertyId);
    if (bookings.length === 0) {
        container.innerHTML = '<div class="alert alert-info">Aucune commande associée à ce logement.</div>';
        return;
    }
    const fmt = (v) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(v || 0);
    container.innerHTML = bookings.map(b => {
        const badgeClass = b.status === 'confirmed' ? 'success' : (b.status === 'pending' ? 'warning' : (b.status === 'cancelled' ? 'secondary' : 'primary'));
        return `
            <div class="card mb-2">
                <div class="card-body p-3">
                    <div class="d-flex justify-content-between">
                        <div>
                            <small class="text-muted">Réservation #${b.id}</small>
                            <p class="mb-0"><strong>${b.clientName || b.customer || 'Client'}</strong></p>
                        </div>
                        <span class="badge bg-${badgeClass}">${b.status || 'pending'}</span>
                    </div>
                    <div class="row mt-2">
                        <div class="col-6">
                            <small class="text-muted">Arrivée</small>
                            <p class="mb-0">${b.checkIn}</p>
                        </div>
                        <div class="col-6">
                            <small class="text-muted">Départ</small>
                            <p class="mb-0">${b.checkOut}</p>
                        </div>
                    </div>
                    <p class="mt-2 mb-0"><strong>${fmt(b.totalPrice)}</strong></p>
                </div>
            </div>
        `;
    }).join('');
}

async function handleBooking(event) {
    event.preventDefault();
    
    if (!localStorage.getItem('isAuthenticated')) {
        alert("Veuillez vous connecter pour réserver.");
        window.location.href = 'index.html';
        return;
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
    if (!window.dataManager.users || window.dataManager.users.length === 0) {
        await window.dataManager.loadAllData().catch(()=>{});
    }

    const total = updateTotal();
    if (total <= 0) {
        alert("Veuillez sélectionner des dates valides.");
        return;
    }

    const checkIn = document.getElementById('checkin').value;
    const checkOut = document.getElementById('checkout').value;
    const guests = parseInt(document.getElementById('guests').value) || 1;

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));

    const username = localStorage.getItem('username');

    let userId = 2; // Default client ID
    const user = window.dataManager?.users?.find(u => u.username === username || u.email === username);
    if (user) userId = user.id;

    const newBooking = {
        id: Date.now(), // ID unique
        propertyId: currentProperty.id,
        propertyName: currentProperty.name,
        clientId: userId,
        clientName: username,
        checkIn: checkIn,
        checkOut: checkOut,
        nights: nights,
        pricePerNight: currentProperty.pricePerNight,
        totalPrice: total,
        guests: guests,
        status: 'pending',
        createdAt: new Date().toISOString().split('T')[0]
    };

    let bookings = [];
    if (typeof window.LocalStorageAPI !== 'undefined') {
        bookings = window.LocalStorageAPI.get('bookings', []);
    } else {
        const stored = localStorage.getItem('myManager_bookings');
        bookings = stored ? JSON.parse(stored) : [];
    }

    bookings.push(newBooking);

    if (typeof window.LocalStorageAPI !== 'undefined') {
        window.LocalStorageAPI.set('bookings', bookings);
    } else {
        localStorage.setItem('myManager_bookings', JSON.stringify(bookings));
    }

    const newOrder = {
        id: Date.now(),
        clientId: userId,
        customer: username,
        date: new Date().toISOString(),
        amount: total,
        status: 'pending',
        items: [{
            id: currentProperty.id,
            name: currentProperty.name,
            price: currentProperty.pricePerNight,
            quantity: 1
        }]
    };

    if (window.dataManager) {
        if (!window.dataManager.orders) {
            window.dataManager.orders = [];
        }
        window.dataManager.orders.push(newOrder);
        
        if (!window.dataManager.invoices) {
            window.dataManager.invoices = [];
        }
        const newInvoice = {
            id: Date.now(),
            orderId: newOrder.id,
            clientId: userId,
            clientName: username,
            amount: total,
            date: new Date().toISOString().split('T')[0],
            status: 'unpaid',
            dueDate: window.dataManager.addDays(new Date().toISOString().split('T')[0], 30)
        };
        window.dataManager.invoices.push(newInvoice);
        
        if (typeof window.dataManager.saveToLocalStorage === 'function') {
            window.dataManager.saveToLocalStorage();
        }
    }

    const toastEl = document.getElementById('bookingToast');
    const toast = new bootstrap.Toast(toastEl);
    toast.show();

    setTimeout(() => {
        window.location.href = 'client-orders.html';
    }, 2000);
}
