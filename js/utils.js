


class DataManager {
    constructor() {
        this.users = [];
        this.products = [];
        this.orders = [];
        this.clients = [];
        this.invoices = [];
    }

    
    async loadAllData() {

        const hasLocalData = this.loadFromLocalStorage();
        const isLocal = ['127.0.0.1', 'localhost'].includes(location.hostname);
        const isHttp = typeof location !== 'undefined' && String(location.protocol).startsWith('http');
        const allowExternal = isHttp && !isLocal && navigator.onLine;

        if (hasLocalData && (this.users.length > 0 || this.products.length > 0)) {
            console.log('✅ Données chargées depuis localStorage (rapide)');

            if (allowExternal) {
                this.syncWithAPI().catch(err => {
                    console.warn('⚠️ Synchronisation API échouée (non bloquant):', err);
                });
            }
            
            return true;
        }

        try {
            if (!allowExternal) {
                this.generateMinimalData();
                this.saveToLocalStorage();
                return true;
            }

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 secondes max

            const usersResponse = await fetch('https://jsonplaceholder.typicode.com/users', {
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            
            const usersData = await usersResponse.json();

            this.users = usersData.map((user, index) => ({
                id: user.id,
                name: user.name,
                username: user.username,
                email: user.email,
                phone: user.phone,
                city: user.address.city,
                status: index % 3 === 0 ? 'active' : 'inactive'
            }));

            this.products = this.generateProducts();

            this.clients = this.generateClients();

            this.orders = this.generateOrders();

            this.invoices = this.generateInvoices();

            this.saveToLocalStorage();

            return true;
        } catch (error) {
            console.warn('⚠️ Erreur lors du chargement API:', error);

            if (!hasLocalData || (this.users.length === 0 && this.products.length === 0)) {
                this.generateMinimalData();
                this.saveToLocalStorage();
            }
            return false;
        }
    }
    
    
    async syncWithAPI() {
        try {
            const isLocal = ['127.0.0.1', 'localhost'].includes(location.hostname);
            const isHttp = typeof location !== 'undefined' && String(location.protocol).startsWith('http');
            const allowExternal = isHttp && !isLocal && navigator.onLine;
            if (!allowExternal) {
                return;
            }
            const usersResponse = await fetch('https://jsonplaceholder.typicode.com/users');
            const usersData = await usersResponse.json();

            const newUsers = usersData.map((user, index) => ({
                id: user.id,
                name: user.name,
                username: user.username,
                email: user.email,
                phone: user.phone,
                city: user.address.city,
                status: index % 3 === 0 ? 'active' : 'inactive'
            }));

            this.users = this.mergeArrays(this.users, newUsers, 'id');
            this.saveToLocalStorage();
            console.log('🔄 Synchronisation API terminée');
        } catch (error) {
            console.warn('⚠️ Synchronisation API échouée:', error);
        }
    }
    
    
    mergeArrays(local, remote, key) {
        const merged = [...local];
        remote.forEach(remoteItem => {
            const existing = merged.find(item => item[key] === remoteItem[key]);
            if (!existing) {
                merged.push(remoteItem);
            }
        });
        return merged;
    }
    
    
    generateMinimalData() {
        console.log('🔄 Génération de données minimales...');

        this.users = [
            { id: 1, name: 'Admin', username: 'admin', email: 'admin@example.com', phone: '', city: 'Paris', status: 'active' },
            { id: 2, name: 'Client', username: 'client', email: 'client@example.com', phone: '', city: 'Lyon', status: 'active' }
        ];

        this.products = this.generateProducts(10);
        this.clients = this.generateClients();
        this.orders = [];
        this.invoices = [];
    }

    
    generateProducts(count = 20) {
        const propertyTypes = ['Appartement', 'Maison', 'Villa', 'Studio', 'Loft', 'Chalet', 'Riad'];
        const cities = ['Paris', 'Lyon', 'Marseille', 'Nice', 'Bordeaux', 'Toulouse', 'Montpellier', 'Nantes', 'Strasbourg', 'Lille'];
        const streets = ['Rue de la République', 'Avenue des Champs', 'Boulevard Saint-Michel', 'Place de la Bastille', 'Rue du Faubourg', 'Avenue Victor Hugo', 'Rue de Rivoli', 'Boulevard Haussmann'];
        const properties = [];
        
        const propertyNames = [
            'Appartement cosy centre-ville', 'Maison moderne avec jardin', 'Villa vue mer', 
            'Studio design proche métro', 'Loft industriel rénové', 'Chalet montagne', 
            'Riad authentique médina', 'Appartement haussmannien', 'Maison avec piscine',
            'Studio lumineux', 'Appartement terrasse', 'Villa de charme', 'Maison familiale',
            'Appartement loft', 'Studio moderne', 'Maison avec parking', 'Appartement vue panoramique'
        ];
        
        for (let i = 1; i <= count; i++) {
            const type = propertyTypes[Math.floor(Math.random() * propertyTypes.length)];
            const city = cities[Math.floor(Math.random() * cities.length)];
            const street = streets[Math.floor(Math.random() * streets.length)];
            const streetNumber = Math.floor(Math.random() * 200) + 1;
            const bedrooms = type === 'Studio' ? 0 : Math.floor(Math.random() * 5) + 1;
            const beds = bedrooms === 0 ? 1 : bedrooms + Math.floor(Math.random() * 2);
            const capacity = beds * 2;
            const pricePerNight = Math.floor(Math.random() * 300) + 50;
            const statuses = ['available', 'booked', 'maintenance'];
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            
            properties.push({
                id: i,
                name: propertyNames[Math.floor(Math.random() * propertyNames.length)] + ` ${i}`,
                type: type,
                address: `${streetNumber} ${street}`,
                city: city,
                pricePerNight: pricePerNight,
                bedrooms: bedrooms,
                beds: beds,
                capacity: capacity,
                bathrooms: Math.max(1, Math.floor(bedrooms / 2) + 1),
                status: status,
                description: `${type} spacieux${bedrooms > 0 ? ` avec ${bedrooms} chambre${bedrooms > 1 ? 's' : ''}` : ''} situé dans le centre de ${city}. Idéal pour ${capacity} personne${capacity > 1 ? 's' : ''}.`,
                rating: (Math.random() * 2 + 3).toFixed(1), // Rating entre 3 et 5
                reviewsCount: Math.floor(Math.random() * 50),
                amenities: ['WiFi', 'Cuisine équipée', 'Lave-linge', 'Chauffage'].slice(0, Math.floor(Math.random() * 4) + 1)
            });
        }
        return properties;
    }

    
    generateClients() {
        const clients = [];
        const companies = ['TechCorp', 'Global Industries', 'Solutions Plus', 'Enterprise Inc', 'Business Solutions', null];
        
        this.users.slice(0, 30).forEach((user, index) => {
            clients.push({
                id: user.id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                company: companies[Math.floor(Math.random() * companies.length)],
                city: user.city,
                ordersCount: Math.floor(Math.random() * 20)
            });
        });
        return clients;
    }

    
    generateOrders() {
        const orders = [];
        const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
        
        for (let i = 1; i <= 100; i++) {
            const clientId = Math.floor(Math.random() * this.clients.length) + 1;
            const propertyId = Math.floor(Math.random() * this.products.length) + 1;
            const property = this.products.find(p => p.id === propertyId);
            const nights = Math.floor(Math.random() * 14) + 1; // 1 à 14 nuits
            const month = months[Math.floor(Math.random() * months.length)];
            const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
            
            orders.push({
                id: i,
                clientId: clientId,
                clientName: this.clients.find(c => c.id === clientId)?.name || 'Client inconnu',
                productId: propertyId,
                productName: property?.name || 'Propriété inconnue',
                nights: nights,
                unitPrice: property?.pricePerNight || 0,
                total: (property?.pricePerNight || 0) * nights,
                checkIn: `2024-${month}-${day}`,
                checkOut: this.addDays(`2024-${month}-${day}`, nights),
                date: `2024-${month}-${day}`,
                status: statuses[Math.floor(Math.random() * statuses.length)]
            });
        }
        return orders;
    }

    
    generateInvoices() {
        const invoices = [];
        const statuses = ['paid', 'unpaid', 'overdue'];
        
        this.orders.slice(0, 80).forEach((order, index) => {
            invoices.push({
                id: index + 1,
                orderId: order.id,
                clientId: order.clientId,
                clientName: order.clientName,
                amount: order.total,
                date: order.date,
                status: statuses[Math.floor(Math.random() * statuses.length)],
                dueDate: this.addDays(order.date, 30)
            });
        });
        return invoices;
    }

    
    addDays(dateString, days) {
        const date = new Date(dateString);
        date.setDate(date.getDate() + days);
        return date.toISOString().split('T')[0];
    }

    
    saveToLocalStorage() {
        localStorage.setItem('myManager_users', JSON.stringify(this.users));
        localStorage.setItem('myManager_products', JSON.stringify(this.products));
        localStorage.setItem('myManager_clients', JSON.stringify(this.clients));
        localStorage.setItem('myManager_orders', JSON.stringify(this.orders));
        localStorage.setItem('myManager_invoices', JSON.stringify(this.invoices));
    }

    
    loadFromLocalStorage() {
        this.users = JSON.parse(localStorage.getItem('myManager_users') || '[]');
        this.products = JSON.parse(localStorage.getItem('myManager_products') || '[]');
        this.clients = JSON.parse(localStorage.getItem('myManager_clients') || '[]');
        this.orders = JSON.parse(localStorage.getItem('myManager_orders') || '[]');
        this.invoices = JSON.parse(localStorage.getItem('myManager_invoices') || '[]');
    }

    
    addItem(type, item) {
        const collection = this[type];
        if (collection) {
            const maxId = collection.length > 0 ? Math.max(...collection.map(i => i.id)) : 0;
            item.id = maxId + 1;
            collection.push(item);
            this.saveToLocalStorage();
            return item;
        }
        return null;
    }

    
    updateItem(type, id, updatedItem) {
        const collection = this[type];
        if (collection) {
            const index = collection.findIndex(item => item.id === id);
            if (index !== -1) {
                collection[index] = { ...collection[index], ...updatedItem };
                this.saveToLocalStorage();
                return collection[index];
            }
        }
        return null;
    }

    
    deleteItem(type, id) {
        const collection = this[type];
        if (collection) {
            const index = collection.findIndex(item => item.id === id);
            if (index !== -1) {
                collection.splice(index, 1);
                this.saveToLocalStorage();
                return true;
            }
        }
        return false;
    }

    
    getItemById(type, id) {
        const collection = this[type];
        if (collection) {
            return collection.find(item => item.id === parseInt(id));
        }
        return null;
    }
}

if (typeof window !== 'undefined') {
    window.dataManager = window.dataManager || new DataManager();
}


function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
}


function formatCurrency(amount) {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);
}


function exportToCSV(data, filename) {
    if (!data || data.length === 0) {
        alert('Aucune donnée à exporter');
        return;
    }

    if (!filename) {
        filename = `export_${new Date().toISOString().split('T')[0]}.csv`;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(','),
        ...data.map(row => headers.map(header => {
            const value = row[header] || '';

            return `"${String(value).replace(/"/g, '""')}"`;
        }).join(','))
    ].join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 100);
}

window.exportToCSV = exportToCSV;


function exportToPDF(data, filename, title = 'Export PDF') {

    if (typeof data === 'string') {
        const element = document.getElementById(data);
        if (!element) return;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>${title}</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        table { width: 100%; border-collapse: collapse; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                    </style>
                </head>
                <body>
                    ${element.innerHTML}
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
        return;
    }

    if (typeof window.jspdf !== 'undefined' && Array.isArray(data)) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.text(title, 14, 20);

        doc.setFontSize(10);
        doc.text(`Exporté le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

        let y = 40;
        doc.setFontSize(8);
        
        if (data.length > 0) {
            const headers = Object.keys(data[0]);

            doc.setFont(undefined, 'bold');
            let x = 14;
            headers.forEach((header, index) => {
                doc.text(header, x, y);
                x += 40;
            });
            
            y += 5;
            doc.setDrawColor(200, 200, 200);
            doc.line(14, y, 200, y);
            y += 5;

            doc.setFont(undefined, 'normal');
            data.slice(0, 25).forEach(row => {
                if (y > 270) {
                    doc.addPage();
                    y = 20;
                }
                
                let x = 14;
                headers.forEach(header => {
                    const value = String(row[header] || '').substring(0, 20);
                    doc.text(value, x, y);
                    x += 40;
                });
                y += 5;
            });
        }
        
        const finalFilename = filename || `${title.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(finalFilename);
    } else {

        window.print();
    }
}

window.exportToPDF = exportToPDF;


class Paginator {
    constructor(data, itemsPerPage = 10) {
        this.data = data;
        this.itemsPerPage = itemsPerPage;
        this.currentPage = 1;
    }

    getPage(page) {
        this.currentPage = page;
        const start = (page - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        return this.data.slice(start, end);
    }

    getTotalPages() {
        return Math.ceil(this.data.length / this.itemsPerPage);
    }

    getCurrentPage() {
        return this.currentPage;
    }
}


window.waitForDataManager = function(timeout = 300) {
    return new Promise(resolve => {

        if (window.dataManager && window.dataManager.isReady) {
            resolve(window.dataManager);
            return;
        }
        
        const timeoutId = setTimeout(() => {
            console.warn('⚠️ Timeout DataManager, utilisation des données disponibles');
            resolve(window.dataManager || new DataManager());
        }, timeout);
        
        document.addEventListener('enhancedDataManagerInitialized', () => {
            clearTimeout(timeoutId);
            resolve(window.dataManager);
        }, { once: true });
    });
};

window.generateSampleBookingsForClient = async function() {
    try {
        if (typeof window === 'undefined') return;
        const username = localStorage.getItem('username') || (typeof window.LocalStorageAPI !== 'undefined' ? window.LocalStorageAPI.get('username', null) : null);
        const markerBase = username || 'client';
        const markerKey = 'clientBookingsGenerated_' + markerBase;
        let already = null;
        if (typeof window.LocalStorageAPI !== 'undefined') {
            already = window.LocalStorageAPI.get(markerKey, null);
        } else {
            already = localStorage.getItem(markerKey);
        }
        if (already) return;

        const dm = await window.waitForDataManager(500);
        if (!dm) return;
        if (!dm.users || dm.users.length === 0 || !dm.products || dm.products.length === 0) {
            await dm.loadAllData().catch(() => {});
        }
        const products = dm.products || [];
        const users = dm.users || [];
        if (!products.length || !users.length) return;

        const user = users.find(u => u.username === username || u.email === username) || users[0];
        const clientId = user && user.id ? user.id : 2;
        const clientName = username || user.name || user.username || 'client';

        let bookings = [];
        if (typeof window.LocalStorageAPI !== 'undefined') {
            bookings = window.LocalStorageAPI.get('bookings', []);
        } else {
            const stored = localStorage.getItem('myManager_bookings');
            bookings = stored ? JSON.parse(stored) : [];
        }

        const statuses = ['pending', 'confirmed', 'completed', 'cancelled'];
        const today = new Date();
        const formatDate = d => d.toISOString().split('T')[0];

        products.forEach(product => {
            const existing = bookings.filter(b => b.propertyId === product.id && (b.clientId === clientId || b.clientName === clientName));
            const targetCount = 3;
            for (let i = existing.length; i < targetCount; i++) {
                const nights = 1 + Math.floor(Math.random() * 5);
                const startOffset = -Math.floor(Math.random() * 60);
                const checkIn = new Date(today);
                checkIn.setDate(checkIn.getDate() + startOffset);
                const checkOut = new Date(checkIn);
                checkOut.setDate(checkOut.getDate() + nights);
                const guests = Math.min(product.capacity || 2, 1 + Math.floor(Math.random() * 4));
                const total = (product.pricePerNight || 0) * nights;
                const booking = {
                    id: Number(String(Date.now()) + String(product.id) + String(i)),
                    propertyId: product.id,
                    propertyName: product.name,
                    clientId: clientId,
                    clientName: clientName,
                    checkIn: formatDate(checkIn),
                    checkOut: formatDate(checkOut),
                    nights: nights,
                    pricePerNight: product.pricePerNight,
                    totalPrice: total,
                    guests: guests,
                    status: statuses[Math.floor(Math.random() * statuses.length)],
                    createdAt: formatDate(checkIn)
                };
                bookings.push(booking);
            }
        });

        if (typeof window.LocalStorageAPI !== 'undefined') {
            window.LocalStorageAPI.set('bookings', bookings);
            window.LocalStorageAPI.set(markerKey, true);
        } else {
            localStorage.setItem('myManager_bookings', JSON.stringify(bookings));
            localStorage.setItem(markerKey, 'true');
        }
    } catch (e) {
        console.error('Erreur génération automatique des réservations client', e);
    }
};

if (typeof window !== 'undefined') {

    if (!window.dataManager) {
        window.dataManager = new DataManager();
        window.dataManager.loadFromLocalStorage();
    }

    setTimeout(() => {
        if (window.dataManager) {
            window.dataManager.loadAllData().catch(err => {
                console.warn('⚠️ Erreur chargement API (non bloquant):', err);
            });
        }
    }, 100);
}

(function(){
    const lib = {
        casablanca: [
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600596542815-27b88e31e9d8?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1560448075-bb4c010a93d7?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&auto=format&fit=crop'
        ],
        rabat: [
            'https://images.unsplash.com/photo-1505692794403-34d4982f88aa?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1502672260266-37a1c303e185?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&auto=format&fit=crop'
        ],
        marrakech: [
            'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600607687939-2d5bafd1b4a1?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600566751989-725bcb5f1b1b?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=1200&auto=format&fit=crop'
        ],
        agadir: [
            'https://images.unsplash.com/photo-1504805572947-34fad45aed91?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&auto=format&fit=crop'
        ],
        essaouira: [
            'https://images.unsplash.com/photo-1493558103817-58b2924bce98?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1500375592092-40ebeb4ab3c2?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&auto=format&fit=crop'
        ],
        tanger: [
            'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1473625247510-8ceb1760943f?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1560448075-bb4c010a93d7?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&auto=format&fit=crop'
        ],
        villa: [
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600607687939-2d5bafd1b4a1?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1600566751989-725bcb5f1b1b?w=1200&auto=format&fit=crop'
        ],
        appartement: [
            'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1502672260266-37a1c303e185?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&auto=format&fit=crop'
        ],
        maison: [
            'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&auto=format&fit=crop'
        ],
        default: [
            'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&auto=format&fit=crop',
            'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1200&auto=format&fit=crop'
        ]
    };
    function pickCategory(p) {
        const name = (p.name || '').toLowerCase();
        const city = (p.city || '').toLowerCase();
        if (lib[city]) return city;
        if (name.includes('marrakech')) return 'marrakech';
        if (name.includes('casablanca')) return 'casablanca';
        if (name.includes('rabat')) return 'rabat';
        if (name.includes('agadir')) return 'agadir';
        if (name.includes('essaouira')) return 'essaouira';
        if (name.includes('tanger')) return 'tanger';
        const type = (p.type || '').toLowerCase();
        if (type.includes('villa')) return 'villa';
        if (type.includes('appart') || type.includes('apartment') || type.includes('appartement')) return 'appartement';
        if (type.includes('maison') || type.includes('house')) return 'maison';
        return 'default';
    }
    function hashIndex(str, len) {
        let h = 0;
        for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
        return h % len;
    }
    window.choosePropertyImages = function(product) {
        const cat = pickCategory(product);
        const arr = lib[cat] || lib.default;
        const idx = hashIndex((product.name || product.city || cat), arr.length);
        const main = arr[idx];
        const gallery = [
            arr[idx],
            arr[(idx+1)%arr.length],
            arr[(idx+2)%arr.length],
            arr[(idx+3)%arr.length]
        ];
        return { main, gallery };
    };
})();
