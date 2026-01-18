document.addEventListener('DOMContentLoaded', async function() {

    if (!window.dataManager || (typeof EnhancedDataManager !== 'undefined' && !(window.dataManager instanceof EnhancedDataManager))) {
        if (typeof initializeEnhancedDataManager === 'function') {
            await initializeEnhancedDataManager();
        }
    }

    await dataManager.loadAllData();

    
    const activeHousesContainer = document.getElementById('active-houses');
    const pendingHousesContainer = document.getElementById('pending-houses');
    const underContractHousesContainer = document.getElementById('under-contract-houses');

    function createHouseCard(house) {
        const fallbackImage = window.defaultHouseImageUrl || 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&auto=format&fit=crop';
        const imageUrl = house.imageUrl && house.imageUrl.trim() ? house.imageUrl : fallbackImage;
        const formatPrice = (price) => {
            return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);
        };

        return `
            <div class="house-card position-relative">
                <div class="position-absolute top-0 end-0 p-2">
                    <button class="btn btn-sm btn-light rounded-circle shadow-sm me-1" onclick="editHouse(${house.id})"><i class="fas fa-pencil-alt text-primary"></i></button>
                    <button class="btn btn-sm btn-light rounded-circle shadow-sm" onclick="deleteHouse(${house.id})"><i class="fas fa-trash-alt text-danger"></i></button>
                </div>
                <img src="${imageUrl}" alt="House Image" class="house-card-image" onerror="this.onerror=null; this.src='${fallbackImage}'">
                <div class="house-card-body">
                    <div class="house-card-title">${house.marketAnalysis}</div>
                    <div class="house-card-file">
                        <i class="far fa-file-alt"></i>
                        <span>${house.cmaDoc}</span>
                    </div>
                    <div class="house-card-details">
                        <div class="detail-item">
                            <span class="label">Listing start</span>
                            <span class="value">${house.listingStart}</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Listing expire</span>
                            <span class="value">${house.listingExpire}</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Days on market</span>
                            <span class="value">${house.daysOnMarket || 0}</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Start price</span>
                            <span class="value">${formatPrice(house.startPrice)}</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Price now</span>
                            <span class="value price-now">${formatPrice(house.priceNow)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    
    function renderHouses() {

        activeHousesContainer.innerHTML = '';
        pendingHousesContainer.innerHTML = '';
        underContractHousesContainer.innerHTML = '';

        let activeCount = 0;
        let pendingCount = 0;
        let underContractCount = 0;
        
        const housesData = dataManager.houses || [];

        housesData.forEach(house => {
            const cardHTML = createHouseCard(house);
            if (house.status === 'ACTIVE') {
                activeHousesContainer.innerHTML += cardHTML;
                activeCount++;
            } else if (house.status === 'PENDING') {
                pendingHousesContainer.innerHTML += cardHTML;
                pendingCount++;
            } else if (house.status === 'UNDER_CONTRACT') {
                underContractHousesContainer.innerHTML += cardHTML;
                underContractCount++;
            }
        });

        const activeBadge = document.querySelector('#active-houses').previousElementSibling.querySelector('.badge');
        const pendingBadge = document.querySelector('#pending-houses').previousElementSibling.querySelector('.badge');
        const underContractBadge = document.querySelector('#under-contract-houses').previousElementSibling.querySelector('.badge');
        
        if (activeBadge) activeBadge.textContent = activeCount;
        if (pendingBadge) pendingBadge.textContent = pendingCount;
        if (underContractBadge) underContractBadge.textContent = underContractCount;
    }

    renderHouses();

    window.addEventListener('dataUpdated', (e) => {
        if (e.detail.type === 'houses') {
            renderHouses();
        }
    });

    const menuToggle = document.getElementById("menu-toggle");
    if (menuToggle) {
        menuToggle.addEventListener("click", function(e) {
            e.preventDefault();
            const wrapper = document.getElementById("wrapper");
            wrapper.classList.toggle("toggled");
        });
    }

    const addHouseBtn = document.getElementById('addHouseBtn');
    if (addHouseBtn) {
        addHouseBtn.addEventListener('click', () => openModal());
    }

    const saveHouseBtn = document.getElementById('saveHouseBtn');
    if (saveHouseBtn) {
        saveHouseBtn.addEventListener('click', saveHouse);
    }
});

window.openModal = function(house = null) {
    const modal = new bootstrap.Modal(document.getElementById('houseModal'));
    const form = document.getElementById('houseForm');
    
    if (house) {
        document.getElementById('modalTitle').textContent = 'Edit House';
        document.getElementById('houseId').value = house.id;
        document.getElementById('houseStatus').value = house.status;
        document.getElementById('houseAnalysis').value = house.marketAnalysis;
        document.getElementById('houseDoc').value = house.cmaDoc;








        
        document.getElementById('listingStart').value = house.listingStart.split(',')[0]; // simple hack if format matches
        document.getElementById('listingExpire').value = house.listingExpire.split(',')[0];
        
        document.getElementById('startPrice').value = house.startPrice;
        document.getElementById('priceNow').value = house.priceNow;
        document.getElementById('imageUrl').value = house.imageUrl;
    } else {
        document.getElementById('modalTitle').textContent = 'Add House';
        form.reset();
        document.getElementById('houseId').value = '';
        document.getElementById('listingStart').value = new Date().toISOString().split('T')[0];
        document.getElementById('listingExpire').value = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    }
    modal.show();
};

window.saveHouse = function() {
    const form = document.getElementById('houseForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const houseId = document.getElementById('houseId').value;
    const houseData = {
        status: document.getElementById('houseStatus').value,
        marketAnalysis: document.getElementById('houseAnalysis').value,
        cmaDoc: document.getElementById('houseDoc').value,
        listingStart: document.getElementById('listingStart').value,
        listingExpire: document.getElementById('listingExpire').value,
        startPrice: parseFloat(document.getElementById('startPrice').value),
        priceNow: parseFloat(document.getElementById('priceNow').value),
        imageUrl: document.getElementById('imageUrl').value,
        daysOnMarket: 0 // Calculate if needed
    };

    if (houseId) {

        dataManager.updateItem('houses', parseInt(houseId), houseData);
    } else {

        dataManager.addItem('houses', houseData);
    }

    const modal = bootstrap.Modal.getInstance(document.getElementById('houseModal'));
    modal.hide();



};

window.editHouse = function(id) {
    const house = dataManager.getItemById('houses', id);
    if (house) {
        openModal(house);
    }
};

window.deleteHouse = function(id) {
    if (confirm('Are you sure you want to delete this house?')) {
        dataManager.deleteItem('houses', id);
    }
};
