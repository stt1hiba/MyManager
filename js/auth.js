

class Auth {
    constructor() {
        this.init();
    }

    
    init() {
        this.sanitizeAuthStorage();
        this.setupGlobalLogout();

        if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
            this.setupLoginForm();
        } else {

            this.checkAuth();

            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => {
                    this.setupLogout();
                });
            } else {
                this.setupLogout();
            }
        }
    }
    
    sanitizeAuthStorage() {
        try {
            ['isAuthenticated','username','loginTime','userRole','authToken','userData'].forEach(k => {
                const sk = 'myManager_' + k;
                const v = localStorage.getItem(sk);
                if (v && v.trim().charAt(0) !== '{') {
                    localStorage.removeItem(sk);
                }
            });
        } catch(e) {}
    }
    
    
    setupGlobalLogout() {


        if (typeof window.logout !== 'function') {
            const self = this;
            window.logout = function() {
                if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
                    self.logout();
                }
            };
        }
    }

    
    setupLoginForm() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    }

    
    async handleLogin() {
        const usernameInput = document.getElementById('username').value;
        const passwordInput = document.getElementById('password').value;
        let roleInput = document.querySelector('input[name="role"]:checked').value;
        const errorMessage = document.getElementById('errorMessage');
        const username = (usernameInput || '').trim();
        const password = (passwordInput || '').trim();

        const submitBtn = document.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.textContent;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connexion...';
        submitBtn.disabled = true;

        try {
            let isAuthenticated = false;
            let token = null;
            let userData = null;
            const isLocal = ['127.0.0.1', 'localhost'].includes(location.hostname);
            const allowExternal = (location.protocol.startsWith('http')) && navigator.onLine && !isLocal;
            const uname = (username || '').toLowerCase().trim();
            const pwd = (password || '').toLowerCase().trim();

            try {
                const raw = localStorage.getItem('myManager_registeredUsers');
                const registered = raw ? JSON.parse(raw) : [];
                const foundLocal = registered.find(u => (u.email === username || u.username === username) && u.password === password);
                if (foundLocal) {
                    isAuthenticated = true;
                    token = 'local-token-' + Date.now();
                    userData = {
                        id: foundLocal.id,
                        email: foundLocal.email,
                        name: foundLocal.name || foundLocal.email.split('@')[0],
                        username: foundLocal.username || foundLocal.email,
                        role: 'client'
                    };
                }
            } catch(e) {

            }

            if (!isAuthenticated) {
                if ((uname === 'admin' || uname === 'admin@example.com') && pwd === 'admin') {
                    isAuthenticated = true;
                    token = 'mock-admin-token-' + Date.now();
                    userData = {
                        id: 1,
                        email: 'admin@mymanager.com',
                        name: 'Administrateur',
                        username: 'admin',
                        role: 'admin'
                    };
                    roleInput = 'admin';
                } else if ((uname === 'client' || uname === 'client@example.com') && pwd === 'client') {
                    isAuthenticated = true;
                    token = 'mock-client-token-' + Date.now();
                    userData = {
                        id: 2,
                        email: 'client@mymanager.com',
                        name: 'Client',
                        username: 'client',
                        role: 'client'
                    };
                    roleInput = 'client';
                }
            }



            if (!isAuthenticated && allowExternal) {
                try {
                    const response = await fetch('https://reqres.in/api/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            email: username,
                            password: password
                        })
                    });
    
                    if (response.ok) {
                        const data = await response.json();
                        token = data.token;
                        isAuthenticated = true;

                        try {
                            const userResponse = await fetch('https://reqres.in/api/users?per_page=12');
                            const userList = await userResponse.json();
                            const foundUser = userList.data.find(u => u.email === username);
                            if (foundUser) {
                                userData = {
                                    id: foundUser.id,
                                    email: foundUser.email,
                                    firstName: foundUser.first_name,
                                    lastName: foundUser.last_name,
                                    avatar: foundUser.avatar
                                };
                            }
                        } catch (e) {
                            console.warn('Impossible de récupérer les infos utilisateur:', e);
                        }
                    }
                } catch (apiError) {
                    console.warn('API Reqres non joignable ou erreur:', apiError);
                }
            }

            if (!isAuthenticated && allowExternal) {
                try {

                    const response = await fetch('https://jsonplaceholder.typicode.com/users');
                    const users = await response.json();
                    const foundUser = users.find(u => 
                        (u.email === username || u.username === username) && 
                        password === 'password' // JSONPlaceholder n'a pas de vrais mots de passe
                    );
                    
                    if (foundUser) {
                        isAuthenticated = true;
                        token = 'jsonplaceholder-token-' + Date.now();
                        userData = {
                            id: foundUser.id,
                            email: foundUser.email,
                            name: foundUser.name,
                            username: foundUser.username,
                            phone: foundUser.phone,
                            city: foundUser.address.city
                        };
                    }
                } catch (e) {
                    console.warn('API JSONPlaceholder non joignable:', e);
                }
            }

            if (!isAuthenticated) {
                if ((uname === 'admin' || uname === 'admin@example.com') && pwd === 'admin') {
                    isAuthenticated = true;
                    token = 'mock-admin-token-' + Date.now();
                    userData = {
                        id: 1,
                        email: 'admin@mymanager.com',
                        name: 'Administrateur',
                        username: 'admin',
                        role: 'admin'
                    };

                    roleInput = 'admin';
                } else if ((uname === 'client' || uname === 'client@example.com') && pwd === 'client') {
                    isAuthenticated = true;
                    token = 'mock-client-token-' + Date.now();
                    userData = {
                        id: 2,
                        email: 'client@mymanager.com',
                        name: 'Client',
                        username: 'client',
                        role: 'client'
                    };

                    roleInput = 'client';
                }
            }

            if (isAuthenticated) {

                if (typeof LocalStorageAPI !== 'undefined') {
                    try {
                        LocalStorageAPI.remove('isAuthenticated');
                        LocalStorageAPI.remove('username');
                        LocalStorageAPI.remove('loginTime');
                        LocalStorageAPI.remove('userRole');
                        LocalStorageAPI.remove('authToken');
                        LocalStorageAPI.remove('userData');
                    } catch(e) {}
                    LocalStorageAPI.set('isAuthenticated', 'true');
                    LocalStorageAPI.set('username', username);
                    LocalStorageAPI.set('loginTime', new Date().toISOString());
                    LocalStorageAPI.set('userRole', roleInput);
                    LocalStorageAPI.set('authToken', token);
                    if (userData) {
                        LocalStorageAPI.set('userData', userData);
                    }
                }

                try {
                    localStorage.setItem('isAuthenticated', 'true');
                    localStorage.setItem('username', username);
                    localStorage.setItem('loginTime', new Date().toISOString());
                    localStorage.setItem('userRole', roleInput);
                    localStorage.setItem('authToken', token);
                    if (userData) {
                        localStorage.setItem('userData', JSON.stringify(userData));
                    }
                } catch(e) {}

                if (roleInput === 'admin') {
                    window.location.href = 'dashboard.html';
                } else {
                    window.location.href = 'client-dashboard.html';
                }
            } else {
                throw new Error('Identifiants incorrects');
            }

        } catch (error) {

            if (typeof i18n !== 'undefined') {
                errorMessage.textContent = i18n.t('login.error') || 'Erreur de connexion';
            } else {
                errorMessage.textContent = 'Email ou mot de passe incorrect';
            }
            errorMessage.classList.remove('d-none');
            
            setTimeout(() => {
                errorMessage.classList.add('d-none');
            }, 3000);
        } finally {
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
        }
    }

    
    checkAuth() {
        let isAuthenticated = false;
        let userRole = null;
        const rawAuth = localStorage.getItem('isAuthenticated');
        const rawRole = localStorage.getItem('userRole');
        if (rawAuth !== null || rawRole !== null) {
            isAuthenticated = rawAuth === 'true';
            userRole = rawRole;
        } else {
            try {
                if (typeof LocalStorageAPI !== 'undefined' && typeof LocalStorageAPI.get === 'function') {
                    const a = LocalStorageAPI.get('isAuthenticated');
                    const r = LocalStorageAPI.get('userRole');
                    isAuthenticated = a === 'true' || a === true;
                    userRole = r;
                } else if (typeof localStorageAPI !== 'undefined' && typeof localStorageAPI.getItem === 'function') {
                    isAuthenticated = localStorageAPI.getItem('isAuthenticated', true) === 'true';
                    userRole = localStorageAPI.getItem('userRole', true);
                } else {
                    isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
                    userRole = localStorage.getItem('userRole');
                }
            } catch(e) {
                isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
                userRole = localStorage.getItem('userRole');
            }
        }
        
        if (!isAuthenticated) {

            window.location.href = 'index.html';
            return false;
        }

        const currentPath = window.location.pathname;
        const currentFileRaw = currentPath.split('/').pop() || currentPath;

        const currentFile = currentFileRaw.split('?')[0].split('#')[0];

        const adminPages = [
            'dashboard.html',
            'users.html',
            'products.html',
            'clients.html',
            'orders.html',
            'invoices.html',
            'houses.html',
            'houses-management.html',
            'bookings.html',
            'properties.html',
            'user-details.html',
            'product-details.html',
            'client-details.html',
            'order-details.html',
            'invoice-details.html'
        ];

        const clientPages = [
            'client-dashboard.html',
            'client-orders.html',
            'client-invoices.html',
            'client-profile.html',
            'client-property-details.html'
        ];

        const isAdminPage = adminPages.includes(currentFile);
        const isClientPage = clientPages.includes(currentFile);

        if (isAdminPage && userRole !== 'admin') {

            alert('Accès refusé. Cette page est réservée aux administrateurs.');
            window.location.href = 'client-dashboard.html';
            return false;
        }
        
        if (isClientPage && userRole !== 'client') {

            alert('Accès refusé. Cette page est réservée aux clients.');
            window.location.href = 'dashboard.html';
            return false;
        }

        if (currentFile === 'index.html' || currentFile === '' || currentFile === '/') {

            if (userRole === 'admin') {
                window.location.href = 'dashboard.html';
                return false;
            } else if (userRole === 'client') {
                window.location.href = 'client-dashboard.html';
                return false;
            }
        }
        
        return true;
    }

    
    setupLogout() {

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.attachLogoutHandlers();
            });
        } else {
            this.attachLogoutHandlers();
        }
    }
    
    
    attachLogoutHandlers() {
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            const newBtn = logoutBtn.cloneNode(true);
            logoutBtn.parentNode.replaceChild(newBtn, logoutBtn);
            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (typeof window.logout === 'function') {
                    window.logout();
                } else {
                    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
                        if (typeof LocalStorageAPI !== 'undefined') {
                            LocalStorageAPI.remove('isAuthenticated');
                            LocalStorageAPI.remove('username');
                            LocalStorageAPI.remove('loginTime');
                            LocalStorageAPI.remove('userRole');
                            LocalStorageAPI.remove('authToken');
                            LocalStorageAPI.remove('userData');
                        } else {
                            localStorage.removeItem('isAuthenticated');
                            localStorage.removeItem('username');
                            localStorage.removeItem('loginTime');
                            localStorage.removeItem('userRole');
                            localStorage.removeItem('authToken');
                            localStorage.removeItem('userData');
                        }
                        window.location.href = 'index.html';
                    }
                }
            });
        }
        document.addEventListener('click', (e) => {
            const targetBtn = e.target.closest('#logoutBtn,[data-action="logout"]');
            if (!targetBtn) return;
            e.preventDefault();
            e.stopPropagation();
            if (typeof window.logout === 'function') {
                window.logout();
            } else {
                if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
                    if (typeof LocalStorageAPI !== 'undefined') {
                        LocalStorageAPI.remove('isAuthenticated');
                        LocalStorageAPI.remove('username');
                        LocalStorageAPI.remove('loginTime');
                        LocalStorageAPI.remove('userRole');
                        LocalStorageAPI.remove('authToken');
                        LocalStorageAPI.remove('userData');
                    } else {
                        localStorage.removeItem('isAuthenticated');
                        localStorage.removeItem('username');
                        localStorage.removeItem('loginTime');
                        localStorage.removeItem('userRole');
                        localStorage.removeItem('authToken');
                        localStorage.removeItem('userData');
                    }
                    window.location.href = 'index.html';
                }
            }
        });
        
    }

    
    logout() {

        if (typeof LocalStorageAPI !== 'undefined') {
            LocalStorageAPI.remove('isAuthenticated');
            LocalStorageAPI.remove('username');
            LocalStorageAPI.remove('loginTime');
            LocalStorageAPI.remove('userRole');
            LocalStorageAPI.remove('authToken');
            LocalStorageAPI.remove('userData');
        } else {

            localStorage.removeItem('isAuthenticated');
            localStorage.removeItem('username');
            localStorage.removeItem('loginTime');
            localStorage.removeItem('userRole');
            localStorage.removeItem('authToken');
            localStorage.removeItem('userData');
        }
        window.location.href = 'index.html';
    }

    
    getUsername() {
        return localStorage.getItem('username') || 'Admin';
    }
}


(function() {
    'use strict';

    function clearAuthData() {
        try {

            if (typeof LocalStorageAPI !== 'undefined' && LocalStorageAPI.remove) {
                LocalStorageAPI.remove('isAuthenticated');
                LocalStorageAPI.remove('username');
                LocalStorageAPI.remove('loginTime');
                LocalStorageAPI.remove('userRole');
                LocalStorageAPI.remove('authToken');
                LocalStorageAPI.remove('userData');
            } else {

                localStorage.removeItem('isAuthenticated');
                localStorage.removeItem('username');
                localStorage.removeItem('loginTime');
                localStorage.removeItem('userRole');
                localStorage.removeItem('authToken');
                localStorage.removeItem('userData');
            }
        } catch(e) {
            console.error('Erreur lors du nettoyage:', e);

            localStorage.clear();
        }
    }

    function performLogout() {
        try {
            if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
                clearAuthData();

                window.location.href = 'index.html';
            }
        } catch(e) {
            console.error('Erreur lors du logout:', e);

            clearAuthData();
            window.location.href = 'index.html';
        }
    }

    window.logout = performLogout;


    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            setTimeout(function() {
                if (typeof window.logout !== 'function' || window.logout.toString().indexOf('performLogout') === -1) {
                    console.warn('⚠️ La fonction logout a été écrasée, restauration...');
                    window.logout = performLogout;
                }
            }, 1000);
        });
    } else {
        setTimeout(function() {
            if (typeof window.logout !== 'function' || window.logout.toString().indexOf('performLogout') === -1) {
                console.warn('⚠️ La fonction logout a été écrasée, restauration...');
                window.logout = performLogout;
            }
        }, 1000);
    }
})();

const auth = new Auth();
