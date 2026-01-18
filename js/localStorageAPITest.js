
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 LocalStorage API - Tests et Démonstration');

    if (!window.LocalStorageAPI) {
        console.error('❌ LocalStorage API non chargée');
        return;
    }
    
    console.log('✅ LocalStorage API chargée avec succès');

    runBasicTests();
    runAdvancedTests();
    runIntegrationTests();

    displayStorageStats();
});


function runBasicTests() {
    console.log('\n📋 === TESTS DE BASE ===');

    console.log('\n🔹 Test 1: Stockage simple');
    const testResult = LocalStorageAPI.set('test_key', 'Hello World');
    console.log(`   Stockage: ${testResult ? '✅ Réussi' : '❌ Échoué'}`);
    
    const retrievedValue = LocalStorageAPI.get('test_key');
    console.log(`   Récupération: ${retrievedValue === 'Hello World' ? '✅ Réussi' : '❌ Échoué'}`);
    console.log(`   Valeur: "${retrievedValue}"`);

    console.log('\n🔹 Test 2: Stockage d\'objets');
    const userObject = {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        preferences: {
            theme: 'dark',
            language: 'fr'
        }
    };
    
    LocalStorageAPI.set('user_profile', userObject);
    const retrievedUser = LocalStorageAPI.get('user_profile');
    console.log(`   Objet stocké et récupéré: ${retrievedUser.name === 'John Doe' ? '✅ Réussi' : '❌ Échoué'}`);
    console.log(`   Nom: ${retrievedUser.name}, Email: ${retrievedUser.email}`);

    console.log('\n🔹 Test 3: Stockage de tableaux');
    const products = [
        { id: 1, name: 'Produit A', price: 29.99 },
        { id: 2, name: 'Produit B', price: 49.99 },
        { id: 3, name: 'Produit C', price: 19.99 }
    ];
    
    LocalStorageAPI.set('products_list', products);
    const retrievedProducts = LocalStorageAPI.get('products_list');
    console.log(`   Tableau stocké: ${retrievedProducts.length === 3 ? '✅ Réussi' : '❌ Échoué'}`);
    console.log(`   Nombre de produits: ${retrievedProducts.length}`);

    console.log('\n🔹 Test 4: Vérification d\'existence');
    const exists = LocalStorageAPI.has('test_key');
    console.log(`   Clé existe: ${exists ? '✅ Oui' : '❌ Non'}`);

    console.log('\n🔹 Test 5: Suppression');
    LocalStorageAPI.set('temp_key', 'Temp Value');
    const beforeDelete = LocalStorageAPI.has('temp_key');
    LocalStorageAPI.remove('temp_key');
    const afterDelete = LocalStorageAPI.has('temp_key');
    console.log(`   Suppression: ${beforeDelete && !afterDelete ? '✅ Réussi' : '❌ Échoué'}`);
}


function runAdvancedTests() {
    console.log('\n🚀 === TESTS AVANCÉS ===');

    console.log('\n🔹 Test 1: Stockage avec expiration');
    LocalStorageAPI.api.setItemWithExpiration('session_data', 'Session Value', 1); // 1 minute
    const immediateValue = LocalStorageAPI.get('session_data');
    console.log(`   Valeur immédiate: ${immediateValue === 'Session Value' ? '✅ Disponible' : '❌ Non disponible'}`);

    console.log('\n🔹 Test 2: Recherche');
    LocalStorageAPI.set('user_john', { name: 'John', type: 'user' });
    LocalStorageAPI.set('user_jane', { name: 'Jane', type: 'user' });
    LocalStorageAPI.set('product_laptop', { name: 'Laptop', type: 'product' });
    
    const searchResults = LocalStorageAPI.search('user');
    console.log(`   Résultats de recherche 'user': ${Object.keys(searchResults).length} éléments trouvés`);
    Object.keys(searchResults).forEach(key => {
        console.log(`   - ${key}: ${JSON.stringify(searchResults[key])}`);
    });

    console.log('\n🔹 Test 3: Export/Import');
    const exportedData = LocalStorageAPI.export();
    console.log(`   Export: ${exportedData ? '✅ Réussi' : '❌ Échoué'}`);
    console.log(`   Nombre de clés exportées: ${Object.keys(exportedData.data || {}).length}`);

    console.log('\n🔹 Test 4: Sauvegarde et restauration');
    const backupResult = LocalStorageAPI.api.createBackup('test_backup');
    console.log(`   Sauvegarde créée: ${backupResult ? '✅ Réussi' : '❌ Échoué'}`);
    
    const backupsList = LocalStorageAPI.api.getBackupsList();
    console.log(`   Liste des sauvegardes: ${backupsList.includes('test_backup') ? '✅ Trouvée' : '❌ Non trouvée'}`);

    console.log('\n🔹 Test 5: Statistiques détaillées');
    const stats = LocalStorageAPI.stats();
    console.log(`   Clés totales: ${stats.totalKeys}`);
    console.log(`   Taille utilisée: ${stats.totalSizeFormatted}`);
    console.log(`   Espace restant: ${stats.remainingSpaceFormatted}`);
    console.log(`   Pourcentage utilisé: ${stats.usagePercentage}%`);
}


function runIntegrationTests() {
    console.log('\n🔗 === TESTS D\'INTÉGRATION ===');

    console.log('\n🔹 Test 1: Migration des données');

    const existingData = {
        users: [
            { id: 1, name: 'Admin User', email: 'admin@example.com' },
            { id: 2, name: 'Regular User', email: 'user@example.com' }
        ],
        products: [
            { id: 1, name: 'Product A', price: 100 },
            { id: 2, name: 'Product B', price: 200 }
        ]
    };

    Object.keys(existingData).forEach(entityType => {
        LocalStorageAPI.set(entityType, existingData[entityType]);
        console.log(`   Migration ${entityType}: ✅ ${existingData[entityType].length} éléments`);
    });

    console.log('\n🔹 Test 2: Intégration avec DataManager');

    const users = LocalStorageAPI.get('users') || [];
    const newUser = {
        id: users.length + 1,
        name: 'New User',
        email: 'newuser@example.com',
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    LocalStorageAPI.set('users', users);
    console.log(`   Ajout d'utilisateur: ✅ ID ${newUser.id}`);

    console.log('\n🔹 Test 3: Validation des données');
    
    try {

        const validData = { name: 'Valid', value: 123 };
        LocalStorageAPI.set('valid_data', validData);
        console.log(`   Données valides: ✅ Acceptées`);

        const largeData = Array(1000).fill('x'.repeat(100));
        LocalStorageAPI.set('large_data', largeData);
        console.log(`   Données volumineuses: ✅ Gérées`);
        
    } catch (error) {
        console.log(`   Erreur de validation: ${error.message}`);
    }
}


function displayStorageStats() {
    console.log('\n📊 === STATISTIQUES DE STOCKAGE ===');
    
    const stats = LocalStorageAPI.stats();
    
    console.log(`\n📈 Résumé du stockage:`);
    console.log(`   💾 Espace total utilisé: ${stats.totalSizeFormatted}`);
    console.log(`   🔑 Nombre de clés: ${stats.totalKeys}`);
    console.log(`   📊 Pourcentage utilisé: ${stats.usagePercentage}%`);
    console.log(`   💨 Espace restant: ${stats.remainingSpaceFormatted}`);

    console.log(`\n📋 Clés stockées:`);
    const keys = LocalStorageAPI.api.getAllKeys();
    keys.forEach(key => {
        const value = LocalStorageAPI.get(key);
        const type = Array.isArray(value) ? 'array' : typeof value;
        console.log(`   - ${key} (${type})`);
    });
}




function clearTestData() {
    const confirmClear = confirm('Voulez-vous effacer toutes les données de test ?');
    if (confirmClear) {
        LocalStorageAPI.clear();
        console.log('🗑️ Données de test effacées');
        location.reload();
    }
}


function exportDataForDownload() {
    const data = LocalStorageAPI.export();
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `localStorage_backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
}


function showHelp() {
    console.log(`
    📖 AIDE - LocalStorage API
    
    Commandes disponibles:
    - LocalStorageAPI.set(key, value) : Stocker une valeur
    - LocalStorageAPI.get(key) : Récupérer une valeur
    - LocalStorageAPI.remove(key) : Supprimer une valeur
    - LocalStorageAPI.has(key) : Vérifier l'existence
    - LocalStorageAPI.clear() : Effacer tout
    - LocalStorageAPI.stats() : Voir les statistiques
    - LocalStorageAPI.search(term) : Rechercher
    - LocalStorageAPI.export() : Exporter les données
    - LocalStorageAPI.import(data) : Importer des données
    
    Exemples:
    LocalStorageAPI.set('monProfil', { nom: 'Jean', age: 30 });
    const profil = LocalStorageAPI.get('monProfil');
    console.log(profil.nom); // Jean
    `);
}

window.clearTestData = clearTestData;
window.exportDataForDownload = exportDataForDownload;
window.showHelp = showHelp;

console.log(`
🎉 Tests terminés!

💡 Astuces:
- Utilisez showHelp() pour voir l'aide
- Utilisez LocalStorageAPI.set()/get() pour stocker des données
- Utilisez clearTestData() pour effacer les tests
- Utilisez exportDataForDownload() pour sauvegarder
`);