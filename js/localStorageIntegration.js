


class EnhancedDataManager extends DataManager {
    constructor() {
        super();
        this.lsAPI = localStorageAPI; // Utilise l'instance globale
        this.setupObservers();
    }

    
    setupObservers() {

        localStorageObserver.addListener('users', (key, newValue, oldValue) => {
            console.log(`🔄 Changement détecté dans ${key}`);
            this.updateInMemoryData('users', newValue);
        });

        localStorageObserver.addListener('products', (key, newValue, oldValue) => {
            console.log(`🔄 Changement détecté dans ${key}`);
            this.updateInMemoryData('products', newValue);
        });

        localStorageObserver.addListener('orders', (key, newValue, oldValue) => {
            console.log(`🔄 Changement détecté dans ${key}`);
            this.updateInMemoryData('orders', newValue);
        });

        localStorageObserver.addListener('clients', (key, newValue, oldValue) => {
            console.log(`🔄 Changement détecté dans ${key}`);
            this.updateInMemoryData('clients', newValue);
        });

        localStorageObserver.addListener('invoices', (key, newValue, oldValue) => {
            console.log(`🔄 Changement détecté dans ${key}`);
            this.updateInMemoryData('invoices', newValue);
        });

        localStorageObserver.addListener('houses', (key, newValue, oldValue) => {
            console.log(`🔄 Changement détecté dans ${key}`);
            this.updateInMemoryData('houses', newValue);
        });
    }

    
    updateInMemoryData(dataType, newData) {
        if (newData && Array.isArray(newData)) {
            this[dataType] = newData;

            window.dispatchEvent(new CustomEvent('dataUpdated', {
                detail: { type: dataType, data: newData }
            }));
        }
    }

    
    saveToLocalStorage() {
        try {
            const users = Array.isArray(this.users) ? this.users : [];
            const products = Array.isArray(this.products) ? this.products : [];
            const clients = Array.isArray(this.clients) ? this.clients : [];
            const orders = Array.isArray(this.orders) ? this.orders : [];
            const invoices = Array.isArray(this.invoices) ? this.invoices : [];
            const houses = Array.isArray(this.houses) ? this.houses : [];
            this.lsAPI.setItem('users', users);
            this.lsAPI.setItem('products', products);
            this.lsAPI.setItem('clients', clients);
            this.lsAPI.setItem('orders', orders);
            this.lsAPI.setItem('invoices', invoices);
            this.lsAPI.setItem('houses', houses);

            this.lsAPI.setItem('lastSync', new Date().toISOString());
            this.lsAPI.setItem('dataVersion', '2.0');
            
            console.log('✅ Données sauvegardées avec LocalStorage API');
        } catch (error) {
            console.error('❌ Erreur lors de la sauvegarde:', error);

            super.saveToLocalStorage();
        }
    }

    
    loadFromLocalStorage() {
        try {
            this.users = this.lsAPI.getItem('users', true, []);
            this.products = this.lsAPI.getItem('products', true, []);
            this.clients = this.lsAPI.getItem('clients', true, []);
            this.orders = this.lsAPI.getItem('orders', true, []);
            this.invoices = this.lsAPI.getItem('invoices', true, []);
            this.houses = this.lsAPI.getItem('houses', true, []);
            
            console.log('✅ Données chargées avec LocalStorage API');

            const dataVersion = this.lsAPI.getItem('dataVersion', true, '1.0');
            const lastSync = this.lsAPI.getItem('lastSync', true);
            
            console.log(`📊 Version des données: ${dataVersion}`);
            if (lastSync) {
                console.log(`🕐 Dernière synchronisation: ${new Date(lastSync).toLocaleString()}`);
            }
            
            return true;
        } catch (error) {
            console.error('❌ Erreur lors du chargement:', error);

            return super.loadFromLocalStorage();
        }
    }

    
    getDataStats() {
        const stats = {
            users: {
                total: this.users.length,
                active: this.users.filter(u => u.status === 'active').length,
                inactive: this.users.filter(u => u.status === 'inactive').length
            },
            products: {
                total: this.products.length,
                available: this.products.filter(p => p.status === 'available').length,
                booked: this.products.filter(p => p.status === 'booked').length,
                maintenance: this.products.filter(p => p.status === 'maintenance').length
            },
            orders: {
                total: this.orders.length,
                pending: this.orders.filter(o => o.status === 'pending').length,
                completed: this.orders.filter(o => o.status === 'delivered').length
            },
            clients: {
                total: this.clients.length
            },
            invoices: {
                total: this.invoices.length,
                paid: this.invoices.filter(i => i.status === 'paid').length,
                unpaid: this.invoices.filter(i => i.status === 'unpaid').length
            },
            houses: {
                total: this.houses.length,
                active: this.houses.filter(h => h.status === 'ACTIVE').length,
                pending: this.houses.filter(h => h.status === 'PENDING').length,
                underContract: this.houses.filter(h => h.status === 'UNDER_CONTRACT').length
            }
        };

        return stats;
    }

    
    createBackup(backupName = null) {
        const name = backupName || `backup_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}`;
        
        const backupData = {
            name: name,
            timestamp: new Date().toISOString(),
            data: {
                users: this.users,
                products: this.products,
                clients: this.clients,
                orders: this.orders,
                invoices: this.invoices,
                houses: this.houses
            },
            stats: this.getDataStats(),
            storageStats: this.lsAPI.getStorageStats()
        };

        const success = this.lsAPI.createBackup(name.replace('backup_', ''));
        
        if (success) {
            console.log(`💾 Sauvegarde créée: ${name}`);
            return { success: true, name: name };
        } else {
            console.error(`❌ Échec de la création de la sauvegarde: ${name}`);
            return { success: false, name: name };
        }
    }

    
    restoreBackup(backupName) {
        try {
            const success = this.lsAPI.restoreBackup(backupName);
            
            if (success) {

                this.loadFromLocalStorage();
                console.log(`🔄 Sauvegarde restaurée: ${backupName}`);

                window.dispatchEvent(new CustomEvent('backupRestored', {
                    detail: { backupName: backupName }
                }));
                
                return { success: true, name: backupName };
            } else {
                console.error(`❌ Échec de la restauration: ${backupName}`);
                return { success: false, name: backupName };
            }
        } catch (error) {
            console.error(`❌ Erreur lors de la restauration:`, error);
            return { success: false, name: backupName, error: error };
        }
    }

    
    getAvailableBackups() {
        return this.lsAPI.getBackupsList();
    }

    
    cleanupOldBackups(daysToKeep = 30) {
        const backups = this.getAvailableBackups();
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
        
        let cleanedCount = 0;
        
        backups.forEach(backupName => {
            const backup = this.lsAPI.getItem(`backup_${backupName}`);
            if (backup && backup.timestamp) {
                const backupDate = new Date(backup.timestamp);
                if (backupDate < cutoffDate) {
                    this.lsAPI.removeItem(`backup_${backupName}`);
                    cleanedCount++;
                }
            }
        });

        console.log(`🧹 Nettoyage terminé: ${cleanedCount} sauvegardes supprimées`);
        return cleanedCount;
    }

    
    exportDataForDownload(format = 'json') {
        const data = {
            exportInfo: {
                timestamp: new Date().toISOString(),
                version: '2.0',
                application: 'MyManager',
                dataVersion: this.lsAPI.getItem('dataVersion', true, '1.0')
            },
            data: {
                users: this.users,
                products: this.products,
                clients: this.clients,
                orders: this.orders,
                invoices: this.invoices,
                houses: this.houses
            },
            stats: this.getDataStats(),
            storageStats: this.lsAPI.getStorageStats()
        };

        if (format === 'json') {
            return JSON.stringify(data, null, 2);
        } else if (format === 'csv') {

            return this.convertToCSV(data);
        }

        return JSON.stringify(data, null, 2);
    }

    
    importDataFromFile(fileData) {
        try {
            const data = typeof fileData === 'string' ? JSON.parse(fileData) : fileData;
            
            if (data.data) {

                if (data.data.users) this.users = data.data.users;
                if (data.data.products) this.products = data.data.products;
                if (data.data.clients) this.clients = data.data.clients;
                if (data.data.orders) this.orders = data.data.orders;
                if (data.data.invoices) this.invoices = data.data.invoices;
                if (data.data.houses) this.houses = data.data.houses;

                this.saveToLocalStorage();
                
                console.log('📥 Importation réussie');

                window.dispatchEvent(new CustomEvent('dataImported', {
                    detail: { source: data.exportInfo || {} }
                }));
                
                return { success: true, importedCount: this.getDataStats() };
            } else {
                throw new Error('Format de données invalide');
            }
        } catch (error) {
            console.error('❌ Erreur lors de l\'importation:', error);
            return { success: false, error: error };
        }
    }

    
    searchAllData(searchTerm) {
        const results = {
            users: this.users.filter(user => 
                JSON.stringify(user).toLowerCase().includes(searchTerm.toLowerCase())
            ),
            products: this.products.filter(product => 
                JSON.stringify(product).toLowerCase().includes(searchTerm.toLowerCase())
            ),
            clients: this.clients.filter(client => 
                JSON.stringify(client).toLowerCase().includes(searchTerm.toLowerCase())
            ),
            orders: this.orders.filter(order => 
                JSON.stringify(order).toLowerCase().includes(searchTerm.toLowerCase())
            ),
            invoices: this.invoices.filter(invoice => 
                JSON.stringify(invoice).toLowerCase().includes(searchTerm.toLowerCase())
            )
        };

        return results;
    }

    
    getModificationHistory() {
        const history = this.lsAPI.getItem('modification_history', true, []);
        return history.slice(-50); // Derniers 50 éléments
    }

    
    addToHistory(action, entityType, entityId, details = {}) {
        const history = this.getModificationHistory();
        
        history.push({
            action: action,
            entityType: entityType,
            entityId: entityId,
            timestamp: new Date().toISOString(),
            details: details
        });

        if (history.length > 100) {
            history.splice(0, history.length - 100);
        }

        this.lsAPI.setItem('modification_history', history);
    }
}


function generateMockData() {
    if (!window.dataManager) return;
    
    console.log('🔄 Génération de données simulées...');

    const mockUsers = [
        {
            id: 1,
            name: 'Admin User',
            username: 'admin',
            email: 'admin@mymanager.com',
            phone: '+1-555-000-0001',
            website: 'mymanager.com',
            company: 'MyManager Inc.',
            address: '123 Admin St, Management City',
            status: 'active',
            createdAt: new Date().toISOString(),
            role: 'admin'
        },
        {
            id: 2,
            name: 'John Manager',
            username: 'john',
            email: 'john@mymanager.com',
            phone: '+1-555-000-0002',
            website: 'johnmanager.com',
            company: 'Manager Corp',
            address: '456 Manager Ave, Business Town',
            status: 'active',
            createdAt: new Date().toISOString(),
            role: 'manager'
        },
        {
            id: 3,
            name: 'Sarah Assistant',
            username: 'sarah',
            email: 'sarah@mymanager.com',
            phone: '+1-555-000-0003',
            website: 'sarahassistant.com',
            company: 'Assistant LLC',
            address: '789 Assistant Blvd, Help City',
            status: 'active',
            createdAt: new Date().toISOString(),
            role: 'assistant'
        },
        {
            id: 4,
            name: 'Client Test',
            username: 'client',
            email: 'client@example.com',
            phone: '+1-555-111-2222',
            website: 'client.com',
            company: 'Client Services',
            address: '101 Client Road, User Town',
            status: 'active',
            createdAt: new Date().toISOString(),
            role: 'client'
        }
    ];

    const mockProducts = Array.from({ length: 16 }).map((_, i) => {
        const types = ['Appartement', 'Maison', 'Villa', 'Studio', 'Loft', 'Chalet', 'Riad'];
        const cities = ['Casablanca', 'Rabat', 'Marrakech', 'Tanger', 'Agadir', 'Fès', 'Oujda', 'Tetouan'];
        const names = [
            'Appartement cosy centre-ville', 'Maison moderne avec jardin', 'Villa vue mer',
            'Studio design proche métro', 'Loft industriel rénové', 'Chalet montagne',
            'Riad authentique médina', 'Appartement terrasse', 'Maison avec piscine',
            'Studio lumineux', 'Appartement haussmannien', 'Villa de charme', 'Maison familiale',
            'Appartement loft', 'Studio moderne', 'Maison avec parking'
        ];
        const type = types[Math.floor(Math.random() * types.length)];
        const city = cities[Math.floor(Math.random() * cities.length)];
        const bedrooms = type === 'Studio' ? 0 : Math.floor(Math.random() * 5) + 1;
        const beds = bedrooms === 0 ? 1 : bedrooms + Math.floor(Math.random() * 2);
        const capacity = beds * 2;
        const pricePerNight = Math.floor(Math.random() * 300) + 50;
        const statuses = ['available', 'booked', 'maintenance'];
        const status = statuses[Math.floor(Math.random() * statuses.length)];
        return {
            id: i + 1,
            name: names[i % names.length] + ` ${i + 1}`,
            type: type,
            address: `${Math.floor(Math.random() * 200) + 1} Rue Exemple`,
            city: city,
            pricePerNight: pricePerNight,
            bedrooms: bedrooms,
            beds: beds,
            capacity: capacity,
            bathrooms: Math.max(1, Math.floor(bedrooms / 2) + 1),
            status: status,
            description: `${type} spacieux situé à ${city}. Idéal pour ${capacity} personnes.`,
            rating: (Math.random() * 2 + 3).toFixed(1),
            reviewsCount: Math.floor(Math.random() * 50),
            images: [
                'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&auto=format&fit=crop'
            ]
        };
    });

    const mockOrders = [
        {
            id: 1,
            postId: 1,
            name: 'Commande Bureau',
            email: 'client1@example.com',
            body: 'Commande d\'un bureau exécutif',
            status: 'delivered',
            total: 899.99,
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 2,
            postId: 2,
            name: 'Commande Chaise',
            email: 'client2@example.com',
            body: 'Commande d\'une chaise ergonomique',
            status: 'pending',
            total: 299.99,
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];

    const mockClients = [
        {
            id: 1,
            name: 'Jean Dupont',
            email: 'jean.dupont@email.com',
            phone: '06 12 34 56 78',
            company: 'Dupont SA',
            city: 'Paris',
            ordersCount: 5
        },
        {
            id: 2,
            name: 'Marie Martin',
            email: 'marie.martin@email.com',
            phone: '06 98 76 54 32',
            company: 'Martin Corp',
            city: 'Lyon',
            ordersCount: 2
        }
    ];

    const mockHouses = [
        {
            id: 1,
            status: 'ACTIVE',
            marketAnalysis: 'Market Analysis 1',
            cmaDoc: 'cma_report_1.pdf',
            listingStart: '2023-01-01',
            listingExpire: '2023-06-01',
            daysOnMarket: 45,
            startPrice: 250000,
            priceNow: 245000,
            imageUrl: 'https://via.placeholder.com/350x150/A9A9A9/FFFFFF?text=Maison+1'
        },
        {
            id: 2,
            status: 'PENDING',
            marketAnalysis: 'Market Analysis 2',
            cmaDoc: 'cma_report_2.pdf',
            listingStart: '2023-02-15',
            listingExpire: '2023-07-15',
            daysOnMarket: 30,
            startPrice: 320000,
            priceNow: 320000,
            imageUrl: 'https://via.placeholder.com/350x150/A9A9A9/FFFFFF?text=Maison+2'
        },
        {
            id: 3,
            status: 'UNDER_CONTRACT',
            marketAnalysis: 'Market Analysis 3',
            cmaDoc: 'cma_report_3.pdf',
            listingStart: '2023-03-10',
            listingExpire: '2023-08-10',
            daysOnMarket: 15,
            startPrice: 180000,
            priceNow: 175000,
            imageUrl: 'https://via.placeholder.com/350x150/A9A9A9/FFFFFF?text=Maison+3'
        }
    ];

    if (!window.dataManager.users || window.dataManager.users.length === 0) {
        window.dataManager.users = mockUsers;
    }
    if (!window.dataManager.products || window.dataManager.products.length === 0) {
        window.dataManager.products = mockProducts;
    }
    if (!window.dataManager.orders || window.dataManager.orders.length === 0) {
        window.dataManager.orders = mockOrders;
    }
    if (!window.dataManager.clients || window.dataManager.clients.length === 0) {
        window.dataManager.clients = mockClients;
    }
    if (!window.dataManager.houses || window.dataManager.houses.length === 0) {
        window.dataManager.houses = mockHouses;
    }

    console.log('✅ Données simulées générées');
}

window.initializeEnhancedDataManager = async function() {
    if (window.dataManager instanceof EnhancedDataManager) {

        if (!window.dataManager.isReady) {
            window.dataManager.isReady = true;
            window.dispatchEvent(new CustomEvent('enhancedDataManagerInitialized'));
        }
        return window.dataManager;
    }

    console.log('🚀 Initialisation du EnhancedDataManager...');
    const startTime = performance.now();
    
    const enhancedManager = new EnhancedDataManager();
    window.dataManager = enhancedManager;

    enhancedManager.loadFromLocalStorage();

    window.dataManager.isReady = true;
    window.dispatchEvent(new CustomEvent('enhancedDataManagerInitialized'));
    
    const loadTime = performance.now() - startTime;
    console.log(`✅ EnhancedDataManager prêt en ${loadTime.toFixed(2)}ms (données locales)`);

    window.dataManager.loadAllData().then(() => {
        const totalTime = performance.now() - startTime;
        console.log(`🔄 Synchronisation complète en ${totalTime.toFixed(2)}ms`);
    }).catch(err => {
        console.warn('⚠️ Erreur synchronisation API (non bloquant):', err);
    });

    if ((!(window.dataManager.users && window.dataManager.users.length) || !(window.dataManager.products && window.dataManager.products.length)) && typeof generateMockData === 'function') {
        setTimeout(() => {
            generateMockData();
            window.dataManager.saveToLocalStorage();
        }, 100); // Délai pour ne pas bloquer
    }

    if (!window.dataManager.products || window.dataManager.products.length === 0) {
        fetch('data/properties.json').then(res => {
            if (!res.ok) throw new Error('properties.json non trouvé');
            return res.json();
        }).then(props => {
            if (Array.isArray(props) && props.length > 0) {
                const mapped = props.map(p => ({
                    id: p.id,
                    name: p.name,
                    type: p.type,
                    address: p.address,
                    city: p.city,
                    pricePerNight: p.price,
                    bedrooms: p.bedrooms,
                    beds: p.beds || Math.max(1, p.bedrooms),
                    capacity: p.capacity,
                    bathrooms: p.bathrooms,
                    status: p.status,
                    description: p.description,
                    rating: p.rating,
                    reviewsCount: p.reviewCount,
                    images: p.images
                }));
                window.dataManager.products = mapped;
                window.dataManager.saveToLocalStorage();
                window.dispatchEvent(new CustomEvent('dataUpdated', { detail: { type: 'products', data: mapped } }));
            }
        }).catch(() => {});
    }

    return window.dataManager;
};


if (typeof window !== 'undefined') {

    initializeEnhancedDataManager();
}
