

class LocalStorageAPI {
    constructor() {
        this.prefix = 'myManager_';
        this.version = '1.0.0';
        this.maxStorageSize = 5 * 1024 * 1024; // 5MB limite par défaut
        this.enableEncryption = false;
        this.encryptionKey = null;

        this.checkAvailability();

        this.initializeMetadata();
    }

    
    checkAvailability() {
        try {
            const test = '__localStorage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            this.available = true;
        } catch (e) {
            this.available = false;
            console.warn('localStorage non disponible:', e.message);
        }
    }

    
    initializeMetadata() {

        const metadataKey = 'metadata';
        const storedData = localStorage.getItem(metadataKey);
        
        if (!storedData) {
            const metadata = {
                version: this.version,
                createdAt: new Date().toISOString(),
                lastAccessed: new Date().toISOString(),
                totalKeys: 0
            };

            const dataToStore = {
                value: metadata,
                type: typeof metadata,
                timestamp: new Date().toISOString(),
                version: this.version
            };
            localStorage.setItem(metadataKey, JSON.stringify(dataToStore));
        }
    }

    
    updateMetadata(skipUpdate = false) {

        try {
            const metadataKey = 'metadata';
            const storedData = localStorage.getItem(metadataKey);
            let metadata = {};
            
            if (storedData) {
                try {
                    const parsedData = JSON.parse(storedData);

                    if (parsedData.value !== undefined) {
                        metadata = parsedData.value;
                    } else {
                        metadata = parsedData;
                    }
                } catch (e) {

                    metadata = storedData ? JSON.parse(storedData) : {};
                }
            }
            
            metadata.lastAccessed = new Date().toISOString();
            metadata.totalKeys = this.getAllKeys().length;

            const dataToStore = {
                value: metadata,
                type: typeof metadata,
                timestamp: new Date().toISOString(),
                version: this.version
            };
            localStorage.setItem(metadataKey, JSON.stringify(dataToStore));
        } catch (error) {
            console.warn('Erreur lors de la mise à jour des métadonnées:', error);
        }
    }

    
    generateKey(key) {
        return this.prefix + key;
    }

    
    cleanKey(key) {
        return key.replace(this.prefix, '');
    }

    
    validateData(data) {
        try {

            const dataSize = new Blob([JSON.stringify(data)]).size;
            if (dataSize > this.maxStorageSize) {
                throw new Error('Les données dépassent la limite de taille maximale');
            }

            if (data === null || data === undefined) {
                throw new Error('Les données ne peuvent pas être null ou undefined');
            }

            JSON.stringify(data);

            return true;
        } catch (error) {
            throw new Error(`Validation des données échouée: ${error.message}`);
        }
    }

    
    encrypt(data) {
        if (!this.enableEncryption || !this.encryptionKey) {
            return data;
        }


        try {
            const jsonString = JSON.stringify(data);
            return btoa(jsonString + this.encryptionKey);
        } catch (error) {
            console.warn('Chiffrement échoué:', error);
            return data;
        }
    }

    
    decrypt(encryptedData) {
        if (!this.enableEncryption || !this.encryptionKey) {
            return encryptedData;
        }
        
        try {
            const decrypted = atob(encryptedData);
            const jsonString = decrypted.replace(this.encryptionKey, '');
            return JSON.parse(jsonString);
        } catch (error) {
            console.warn('Déchiffrement échoué:', error);
            return encryptedData;
        }
    }

    
    setItem(key, value, usePrefix = true, skipMetadataUpdate = false) {
        if (!this.available) {
            console.error('localStorage non disponible');
            return false;
        }

        try {

            this.validateData(value);

            const storageKey = usePrefix ? this.generateKey(key) : key;

            const dataToStore = {
                value: this.encrypt(value),
                type: typeof value,
                timestamp: new Date().toISOString(),
                version: this.version
            };

            localStorage.setItem(storageKey, JSON.stringify(dataToStore));


            if (!skipMetadataUpdate && key !== 'metadata') {
                this.updateMetadata();
            }
            
            return true;
        } catch (error) {
            console.error(`Erreur lors du stockage de '${key}':`, error);
            return false;
        }
    }

    
    getItem(key, usePrefix = true, defaultValue = null, skipMetadataUpdate = false) {
        if (!this.available) {
            return defaultValue;
        }

        try {
            const storageKey = usePrefix ? this.generateKey(key) : key;
            const storedData = localStorage.getItem(storageKey);
            
            if (!storedData) {
                return defaultValue;
            }

            const parsedData = JSON.parse(storedData);

            const decryptedValue = this.decrypt(parsedData.value);


            if (!skipMetadataUpdate && key !== 'metadata') {
                this.updateMetadata();
            }
            
            return decryptedValue;
        } catch (error) {
            console.error(`Erreur lors de la récupération de '${key}':`, error);
            return defaultValue;
        }
    }

    
    removeItem(key, usePrefix = true) {
        if (!this.available) {
            return false;
        }

        try {
            const storageKey = usePrefix ? this.generateKey(key) : key;
            localStorage.removeItem(storageKey);

            if (key !== 'metadata') {
                this.updateMetadata();
            }
            
            return true;
        } catch (error) {
            console.error(`Erreur lors de la suppression de '${key}':`, error);
            return false;
        }
    }

    
    hasItem(key, usePrefix = true) {
        if (!this.available) {
            return false;
        }

        const storageKey = usePrefix ? this.generateKey(key) : key;
        return localStorage.getItem(storageKey) !== null;
    }

    
    getAllKeys() {
        if (!this.available) {
            return [];
        }

        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(this.prefix)) {
                keys.push(this.cleanKey(key));
            }
        }
        return keys;
    }

    
    getAllItems() {
        if (!this.available) {
            return {};
        }

        const allItems = {};
        const keys = this.getAllKeys();
        
        keys.forEach(key => {
            allItems[key] = this.getItem(key);
        });
        
        return allItems;
    }

    
    clear() {
        if (!this.available) {
            return false;
        }

        try {
            const keys = this.getAllKeys();
            keys.forEach(key => {
                this.removeItem(key);
            });
            return true;
        } catch (error) {
            console.error('Erreur lors du nettoyage:', error);
            return false;
        }
    }

    
    clearAll() {
        if (!this.available) {
            return false;
        }

        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Erreur lors du nettoyage complet:', error);
            return false;
        }
    }

    
    getStorageStats() {
        if (!this.available) {
            return { available: false };
        }

        const keys = this.getAllKeys();
        let totalSize = 0;
        
        keys.forEach(key => {
            const storageKey = this.generateKey(key);
            const value = localStorage.getItem(storageKey);
            if (value) {
                totalSize += new Blob([value]).size;
            }
        });

        return {
            available: true,
            totalKeys: keys.length,
            totalSize: totalSize,
            totalSizeFormatted: this.formatBytes(totalSize),
            remainingSpace: this.maxStorageSize - totalSize,
            remainingSpaceFormatted: this.formatBytes(this.maxStorageSize - totalSize),
            usagePercentage: ((totalSize / this.maxStorageSize) * 100).toFixed(2)
        };
    }

    
    formatBytes(bytes, decimals = 2) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }

    
    setItemWithExpiration(key, value, expirationMinutes) {
        const item = {
            value: value,
            expiration: new Date().getTime() + (expirationMinutes * 60 * 1000)
        };
        
        return this.setItem(key, item);
    }

    
    getItemWithExpiration(key, defaultValue = null) {
        const item = this.getItem(key);
        
        if (!item || !item.expiration) {
            return defaultValue;
        }
        
        if (new Date().getTime() > item.expiration) {
            this.removeItem(key);
            return defaultValue;
        }
        
        return item.value;
    }

    
    enableEncryption(key) {
        this.enableEncryption = true;
        this.encryptionKey = key;
    }

    
    disableEncryption() {
        this.enableEncryption = false;
        this.encryptionKey = null;
    }

    
    exportData() {
        return {
            metadata: this.getItem('metadata', false),
            data: this.getAllItems(),
            stats: this.getStorageStats(),
            exportDate: new Date().toISOString()
        };
    }

    
    importData(data) {
        try {
            if (data.data) {
                Object.keys(data.data).forEach(key => {
                    this.setItem(key, data.data[key]);
                });
            }
            return true;
        } catch (error) {
            console.error('Erreur lors de l\'importation:', error);
            return false;
        }
    }

    
    createBackup(backupName) {
        const backup = this.exportData();
        return this.setItem(`backup_${backupName}`, backup);
    }

    
    restoreBackup(backupName) {
        const backup = this.getItem(`backup_${backupName}`);
        if (backup) {
            this.clear();
            return this.importData(backup);
        }
        return false;
    }

    
    getBackupsList() {
        const allKeys = this.getAllKeys();
        return allKeys.filter(key => key.startsWith('backup_')).map(key => key.replace('backup_', ''));
    }

    
    search(searchTerm) {
        const results = {};
        const allData = this.getAllItems();
        
        Object.keys(allData).forEach(key => {
            const value = allData[key];
            const valueString = JSON.stringify(value).toLowerCase();
            
            if (valueString.includes(searchTerm.toLowerCase())) {
                results[key] = value;
            }
        });
        
        return results;
    }
}

const localStorageAPI = new LocalStorageAPI();




class LocalStorageObserver {
    constructor() {
        this.listeners = new Map();
        this.setupListener();
    }

    setupListener() {
        window.addEventListener('storage', (event) => {
            if (event.key && event.key.startsWith(localStorageAPI.prefix)) {
                const cleanKey = localStorageAPI.cleanKey(event.key);
                this.notifyListeners(cleanKey, event.newValue, event.oldValue);
            }
        });
    }

    addListener(key, callback) {
        if (!this.listeners.has(key)) {
            this.listeners.set(key, new Set());
        }
        this.listeners.get(key).add(callback);
    }

    removeListener(key, callback) {
        if (this.listeners.has(key)) {
            this.listeners.get(key).delete(callback);
        }
    }

    notifyListeners(key, newValue, oldValue) {
        if (this.listeners.has(key)) {
            this.listeners.get(key).forEach(callback => {
                try {
                    callback(key, newValue, oldValue);
                } catch (error) {
                    console.error('Erreur dans le callback du listener:', error);
                }
            });
        }
    }
}

const localStorageObserver = new LocalStorageObserver();


window.LocalStorageAPI = {
    api: localStorageAPI,
    observer: localStorageObserver,

    set: (key, value, expirationMinutes = null) => {
        if (expirationMinutes) {
            return localStorageAPI.setItemWithExpiration(key, value, expirationMinutes);
        }
        return localStorageAPI.setItem(key, value);
    },
    
    get: (key, defaultValue = null) => {
        return localStorageAPI.getItem(key, true, defaultValue);
    },
    
    remove: (key) => {
        return localStorageAPI.removeItem(key);
    },
    
    has: (key) => {
        return localStorageAPI.hasItem(key);
    },
    
    clear: () => {
        return localStorageAPI.clear();
    },
    
    stats: () => {
        return localStorageAPI.getStorageStats();
    },
    
    export: () => {
        return localStorageAPI.exportData();
    },
    
    import: (data) => {
        return localStorageAPI.importData(data);
    },
    
    search: (term) => {
        return localStorageAPI.search(term);
    }
};
