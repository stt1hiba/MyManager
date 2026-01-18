

let allHouses = [];
let filteredHouses = [];
let paginator;
const itemsPerPage = 8;
const formatCurrencyMAD = (v) => new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(v || 0);
window.__imgFallback = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0nNTAwJyBoZWlnaHQ9JzI1MCcgeG1sbnM9J2h0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnJz48cmVjdCB3aWR0aD0nNTAwJyBoZWlnaHQ9JzI1MCcgZmlsbD0nI2VlZScvPjx0ZXh0IHg9JzEwJyB5PScyMCcgZmlsbD0nIzc3NycgZm9udC1zaXplPScxNSc+SW1hZ2UgaW5kaXNwb24gaWJsZTwvdGV4dD48L3N2Zz4=';

async function loadClientData() {

    if (!window.dataManager || !window.dataManager.isReady) {
        await new Promise(resolve => {
            const timeout = setTimeout(() => {
                console.warn('⚠️ Timeout DataManager, utilisation des données disponibles');
                resolve();
            }, 500); // Timeout réduit à 500ms
            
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

        const grid = document.getElementById('houses-grid');
        if (grid) {
            grid.innerHTML = '<div class="col-12 text-center py-5"><div class="spinner-border text-primary"></div><p class="mt-2">Chargement des logements...</p></div>';
        }

        dataManager.loadAllData().then(() => {

            if (window.dataManager.products && window.dataManager.products.length > 0) {
                loadClientData();
            }
        });

        const onDataUpdated = (e) => {
            if (e.detail && e.detail.type === 'products' && Array.isArray(e.detail.data) && e.detail.data.length > 0) {
                window.removeEventListener('dataUpdated', onDataUpdated);
                loadClientData();
            }
        };
        window.addEventListener('dataUpdated', onDataUpdated);
        return; // Sortir pour ne pas bloquer
    }

    const propertyImages = {
        'maison': [
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600596542815-27b88e31e9d8?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600566751989-725bcb5f1b1b?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=600&auto=format&fit=crop'
        ],
        'appartement': [
            'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1502672260266-37a1c303e185?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&auto=format&fit=crop'
        ],
        'villa': [
            'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600607687939-2d5bafd1b4a1?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600566751989-725bcb5f1b1b?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600607687939-2d5bafd1b4a1?w=600&auto=format&fit=crop'
        ],
        'default': [
            'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1494526585095-c41746248156?w=600&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1502672260266-37a1c303e185?w=600&auto=format&fit=crop'
        ]
    };

    window.getRandomImage = function(propertyType) {
        const type = propertyType ? propertyType.toLowerCase() : 'default';
        let images = propertyImages['default'];
        
        if (type.includes('maison') || type.includes('house')) {
            images = propertyImages['maison'];
        } else if (type.includes('appart') || type.includes('apartment')) {
            images = propertyImages['appartement'];
        } else if (type.includes('villa')) {
            images = propertyImages['villa'];
        }
        
        return images[Math.floor(Math.random() * images.length)];
    }
    
    window.handleImageError = function(img) {
        img.onerror = null;
        if (typeof window.choosePropertyImages === 'function' && img.dataset && img.dataset.propertyId) {
            const id = parseInt(img.dataset.propertyId, 10);
            const product = window.dataManager?.products?.find(p => p.id === id);
            if (product) {
                img.src = window.choosePropertyImages(product).main;
                img.alt = product.name || 'Logement';
                return;
            }
        }
        img.src = window.__imgFallback || '';
        img.alt = 'Image non disponible';
    };

    allHouses = window.dataManager.products.map((h, index) => {
        let propertyImage;
        if (h.images && h.images.length > 0) {
            propertyImage = h.images[0];
        } else if (typeof window.choosePropertyImages === 'function') {
            const sel = window.choosePropertyImages(h);
            propertyImage = sel.main;
        } else {
            propertyImage = (typeof window.getRandomImage === 'function') ? getRandomImage(h.type) : (window.__imgFallback || '');
        }
        
        return {
            ...h,
            image: propertyImage,
            rating: h.rating ? Number(h.rating).toFixed(2) : (4 + Math.random()).toFixed(2),
            popularity: typeof h.reviewsCount !== 'undefined' ? h.reviewsCount : Math.floor(Math.random() * 100)
        };
    });
    
    filteredHouses = [...allHouses];
    renderHouses();
}

function renderHouses(page = 1) {
    const grid = document.getElementById('houses-grid');
    grid.innerHTML = '';

    if (filteredHouses.length === 0) {
        grid.innerHTML = '<div class="col-12 text-center text-muted py-5"><h5>Aucun logement ne correspond à votre recherche.</h5></div>';
        document.getElementById('pagination').innerHTML = '';
        return;
    }

    paginator = new Paginator(filteredHouses, itemsPerPage);
    const pageData = paginator.getPage(page);

    pageData.forEach(house => {
        const card = `
            <div class="col">
                <div class="card h-100 border-0 shadow-hover house-card cursor-pointer" onclick="goToDetails(${house.id})" style="cursor: pointer; transition: transform 0.2s;">
                    <div class="position-relative">
                        <img src="${house.image}" class="card-img-top rounded-3" alt="${house.name}" style="height: 200px; object-fit: cover;" data-property-id="${house.id}" onerror="handleImageError(this)">
                        <span class="position-absolute top-0 end-0 m-2 badge bg-white text-dark shadow-sm rounded-pill">
                            <i class="fas fa-star text-danger"></i> ${house.rating}
                        </span>
                    </div>
                    <div class="card-body px-0">
                        <div class="d-flex justify-content-between align-items-start">
                            <h5 class="card-title h6 mb-1 text-truncate fw-bold" title="${house.name}" style="max-width: 80%;">${house.name}</h5>
                        </div>
                        <p class="card-text text-muted small mb-1">${house.city}</p>
                        <p class="card-text text-muted small mb-2">${house.type} • ${house.capacity} pers.</p>
                        <div class="mt-2">
                            <span class="fw-bold text-dark">${formatCurrencyMAD(house.pricePerNight)}</span>
                            <span class="text-muted small"> par nuit</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        grid.innerHTML += card;
    });

    renderPagination();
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
        <a class="page-link rounded-circle mx-1" href="#" onclick="goToPage(${currentPage - 1}); return false;"><i class="fas fa-chevron-left"></i></a>
    </li>`;

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `<li class="page-item ${i === currentPage ? 'active' : ''}">
                <a class="page-link rounded-circle mx-1 ${i === currentPage ? 'btn-primary border-0' : 'text-dark border-0'}" href="#" onclick="goToPage(${i}); return false;">${i}</a>
            </li>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
            html += `<li class="page-item disabled"><span class="page-link border-0">...</span></li>`;
        }
    }

    html += `<li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
        <a class="page-link rounded-circle mx-1" href="#" onclick="goToPage(${currentPage + 1}); return false;"><i class="fas fa-chevron-right"></i></a>
    </li>`;

    pagination.innerHTML = html;
}

function goToPage(page) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    renderHouses(page);
}

function filterHouses() {
    const dest = document.getElementById('searchDest').value.toLowerCase();
    const guests = parseInt(document.getElementById('searchGuests').value) || 1;
    const priceMin = parseInt(document.getElementById('filterPriceMin')?.value) || 0;
    const priceMax = parseInt(document.getElementById('filterPriceMax')?.value) || Number.MAX_SAFE_INTEGER;
    const ratingMin = parseFloat(document.getElementById('filterRatingMin')?.value) || 0;
    const capacityMin = parseInt(document.getElementById('filterCapacityMin')?.value) || 1;
    
    filteredHouses = allHouses.filter(h => {
        const matchDest = !dest || h.city.toLowerCase().includes(dest) || h.name.toLowerCase().includes(dest);
        const matchGuests = h.capacity >= guests;
        const matchCapacity = h.capacity >= capacityMin;
        const matchPrice = (h.pricePerNight >= priceMin) && (h.pricePerNight <= priceMax);
        const matchRating = (parseFloat(h.rating) >= ratingMin);
        return matchDest && matchGuests && matchCapacity && matchPrice && matchRating;
    });
    
    renderHouses();
}

function filterCategory(category) {

    document.querySelectorAll('#categories-filter button').forEach(btn => {
        btn.classList.remove('btn-dark');
        btn.classList.add('btn-outline-secondary');
    });
    event.target.closest('button').classList.remove('btn-outline-secondary');
    event.target.closest('button').classList.add('btn-dark');

    if (category === 'all') {
        filteredHouses = [...allHouses];
    } else {
        filteredHouses = allHouses.filter(h => h.type.includes(category) || (category === 'House' && h.type === 'Maison') || (category === 'Apartment' && h.type === 'Appartement'));
    }
    renderHouses();
}

function sortHouses(criteria) {
    if (criteria === 'price-asc') {
        filteredHouses.sort((a, b) => a.pricePerNight - b.pricePerNight);
    } else if (criteria === 'price-desc') {
        filteredHouses.sort((a, b) => b.pricePerNight - a.pricePerNight);
    } else if (criteria === 'rating-desc') {
        filteredHouses.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
    } else if (criteria === 'rating-asc') {
        filteredHouses.sort((a, b) => parseFloat(a.rating) - parseFloat(b.rating));
    } else if (criteria === 'popularity-desc') {
        filteredHouses.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    }
    renderHouses();
}

function goToDetails(id) {
    try {
        localStorage.setItem('lastViewedPropertyId', String(id));
    } catch {}
    window.location.href = `client-property-details.html?id=${id}`;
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

const style = document.createElement('style');
style.innerHTML = `
    .house-card:hover {
        transform: translateY(-5px);
    }
    .shadow-hover:hover {
        box-shadow: 0 .5rem 1rem rgba(0,0,0,.15)!important;
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', () => {
    loadClientData();
    if (typeof window.generateSampleBookingsForClient === 'function') {
        window.generateSampleBookingsForClient();
    }
});
