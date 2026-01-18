

const translations = {
    fr: {
        app: {
            title: "MyManager"
        },
        login: {
            title: "MyManager",
            subtitle: "Backoffice de Gestion",
            username: "Nom d'utilisateur",
            password: "Mot de passe",
            role: "Je suis",
            button: "Se connecter",
            hint: "Utilisateur par défaut: admin / admin",
            error: "Nom d'utilisateur ou mot de passe incorrect"
        },
        nav: {
            logout: "Déconnexion"
        },
        sidebar: {
            dashboard: "Tableau de bord",
            users: "Utilisateurs",
            properties: "Propriétés",
            bookings: "Réservations",
            reviews: "Avis",
            owners: "Propriétaires",
            products: "Produits",
            orders: "Commandes",
            clients: "Clients",
            invoices: "Factures"
        },
        dashboard: {
            title: "Tableau de bord",
            totalUsers: "Total Utilisateurs",
            totalProducts: "Total Produits",
            totalOrders: "Total Commandes",
            totalRevenue: "Revenu Total",
            ordersByMonth: "Commandes par mois",
            revenueByMonth: "Revenus par mois",
            productsByCategory: "Produits par catégorie",
            ordersByStatus: "Commandes par statut",
            revenueDistribution: "Distribution des revenus",
            usersGrowth: "Croissance des utilisateurs"
        },
        users: {
            title: "Gestion des Utilisateurs",
            add: "Ajouter un utilisateur",
            search: "Rechercher...",
            export: "Exporter CSV",
            name: "Nom",
            email: "Email",
            phone: "Téléphone",
            username: "Nom d'utilisateur",
            city: "Ville",
            status: "Statut",
            actions: "Actions",
            edit: "Modifier",
            delete: "Supprimer",
            details: "Détails",
            confirmDelete: "Êtes-vous sûr de vouloir supprimer cet utilisateur ?",
            active: "Actif",
            inactive: "Inactif",
            all: "Tous"
        },
        properties: {
            title: "Gestion des Propriétés",
            add: "Ajouter une propriété",
            search: "Rechercher...",
            export: "Exporter CSV",
            name: "Nom",
            city: "Ville",
            type: "Type",
            price: "Prix/Nuit",
            status: "Statut",
            actions: "Actions",
            edit: "Modifier",
            delete: "Supprimer",
            details: "Détails",
            confirmDelete: "Êtes-vous sûr de vouloir supprimer cette propriété ?",
            available: "Disponible",
            booked: "Réservée",
            maintenance: "Maintenance",
            all: "Tous"
        },
        products: {
            title: "Gestion des Produits",
            add: "Ajouter un produit",
            search: "Rechercher...",
            export: "Exporter CSV",
            name: "Nom",
            category: "Catégorie",
            price: "Prix",
            stock: "Stock",
            status: "Statut",
            actions: "Actions",
            edit: "Modifier",
            delete: "Supprimer",
            details: "Détails",
            confirmDelete: "Êtes-vous sûr de vouloir supprimer ce produit ?",
            inStock: "En stock",
            outOfStock: "Rupture",
            all: "Tous"
        },
        orders: {
            title: "Gestion des Commandes",
            add: "Ajouter une commande",
            search: "Rechercher...",
            export: "Exporter CSV",
            id: "ID",
            client: "Client",
            product: "Produit",
            quantity: "Quantité",
            total: "Total",
            date: "Date",
            status: "Statut",
            actions: "Actions",
            edit: "Modifier",
            delete: "Supprimer",
            details: "Détails",
            confirmDelete: "Êtes-vous sûr de vouloir supprimer cette commande ?",
            pending: "En attente",
            processing: "En cours",
            shipped: "Expédiée",
            delivered: "Livrée",
            cancelled: "Annulée",
            all: "Tous"
        },
        bookings: {
            title: "Gestion des Réservations",
            add: "Ajouter une réservation",
            search: "Rechercher...",
            export: "Exporter CSV",
            id: "ID",
            client: "Client",
            property: "Logement",
            total: "Total",
            date: "Date",
            status: "Statut",
            actions: "Actions",
            edit: "Modifier",
            delete: "Supprimer",
            details: "Détails",
            confirmDelete: "Êtes-vous sûr de vouloir supprimer cette réservation ?",
            pending: "En attente",
            confirmed: "Confirmée",
            completed: "Terminée",
            cancelled: "Annulée",
            all: "Tous",
            checkIn: "Arrivée",
            checkOut: "Départ",
            nights: "Nuits",
            guests: "Voyageurs"
        },
        clients: {
            title: "Gestion des Clients",
            add: "Ajouter un client",
            search: "Rechercher...",
            export: "Exporter CSV",
            name: "Nom",
            email: "Email",
            phone: "Téléphone",
            company: "Entreprise",
            city: "Ville",
            orders: "Commandes",
            actions: "Actions",
            edit: "Modifier",
            delete: "Supprimer",
            details: "Détails",
            confirmDelete: "Êtes-vous sûr de vouloir supprimer ce client ?"
        },
        invoices: {
            title: "Gestion des Factures",
            add: "Ajouter une facture",
            search: "Rechercher...",
            export: "Exporter CSV",
            id: "ID",
            client: "Client",
            order: "Commande",
            amount: "Montant",
            date: "Date",
            status: "Statut",
            actions: "Actions",
            edit: "Modifier",
            delete: "Supprimer",
            details: "Détails",
            confirmDelete: "Êtes-vous sûr de vouloir supprimer cette facture ?",
            paid: "Payée",
            unpaid: "Impayée",
            overdue: "En retard",
            all: "Tous"
        },
        client: {
            available_stays: "Logements disponibles",
            my_orders: "Mes Commandes",
            my_invoices: "Mes Factures",
            my_profile: "Mon Profil",
            destination: "Destination",
            date: "Date",
            guests: "Voyageurs",
            search: "Rechercher",
            filter_house: "Maison",
            filter_apartment: "Appartement",
            filter_villa: "Villa",
            sort_by: "Trier par",
            price_asc: "Prix croissant",
            price_desc: "Prix décroissant"
        },
        common: {
            save: "Enregistrer",
            cancel: "Annuler",
            close: "Fermer",
            delete: "Supprimer",
            edit: "Modifier",
            view: "Voir",
            yes: "Oui",
            no: "Non",
            prev: "Précédent",
            next: "Suivant",
            showing: "Affichage",
            of: "sur",
            entries: "entrées",
            exportPDF: "Exporter PDF",
            seeDetails: "Voir détails",
            sortBy: "Trier par",
            filter: "Filtrer"
        }
    },
    en: {
        app: {
            title: "MyManager"
        },
        login: {
            title: "MyManager",
            subtitle: "Management Backoffice",
            username: "Username",
            password: "Password",
            role: "I am",
            button: "Login",
            hint: "Default user: admin / admin",
            error: "Incorrect username or password"
        },
        nav: {
            logout: "Logout"
        },
        sidebar: {
            dashboard: "Dashboard",
            users: "Users",
            properties: "Properties",
            bookings: "Bookings",
            reviews: "Reviews",
            owners: "Owners",
            products: "Products",
            orders: "Orders",
            clients: "Clients",
            invoices: "Invoices"
        },
        dashboard: {
            title: "Dashboard",
            totalUsers: "Total Users",
            totalProducts: "Total Products",
            totalOrders: "Total Orders",
            totalRevenue: "Total Revenue",
            ordersByMonth: "Orders by Month",
            revenueByMonth: "Revenue by Month",
            productsByCategory: "Products by Category",
            ordersByStatus: "Orders by Status",
            revenueDistribution: "Revenue Distribution",
            usersGrowth: "Users Growth"
        },
        users: {
            title: "Users Management",
            add: "Add User",
            search: "Search...",
            export: "Export CSV",
            name: "Name",
            email: "Email",
            phone: "Phone",
            username: "Username",
            city: "City",
            status: "Status",
            actions: "Actions",
            edit: "Edit",
            delete: "Delete",
            details: "Details",
            confirmDelete: "Are you sure you want to delete this user?",
            active: "Active",
            inactive: "Inactive",
            all: "All"
        },
        properties: {
            title: "Properties Management",
            add: "Add Property",
            search: "Search...",
            export: "Export CSV",
            name: "Name",
            city: "City",
            type: "Type",
            price: "Price/Night",
            status: "Status",
            actions: "Actions",
            edit: "Edit",
            delete: "Delete",
            details: "Details",
            confirmDelete: "Are you sure you want to delete this property?",
            available: "Available",
            booked: "Booked",
            maintenance: "Maintenance",
            all: "All"
        },
        products: {
            title: "Products Management",
            add: "Add Product",
            search: "Search...",
            export: "Export CSV",
            name: "Name",
            category: "Category",
            price: "Price",
            stock: "Stock",
            status: "Status",
            actions: "Actions",
            edit: "Edit",
            delete: "Delete",
            details: "Details",
            confirmDelete: "Are you sure you want to delete this product?",
            inStock: "In Stock",
            outOfStock: "Out of Stock",
            all: "All"
        },
        orders: {
            title: "Orders Management",
            add: "Add Order",
            search: "Search...",
            export: "Export CSV",
            id: "ID",
            client: "Client",
            product: "Product",
            quantity: "Quantity",
            total: "Total",
            date: "Date",
            status: "Status",
            actions: "Actions",
            edit: "Edit",
            delete: "Delete",
            details: "Details",
            confirmDelete: "Are you sure you want to delete this order?",
            pending: "Pending",
            processing: "Processing",
            shipped: "Shipped",
            delivered: "Delivered",
            cancelled: "Cancelled",
            all: "All"
        },
        bookings: {
            title: "Bookings Management",
            add: "Add Booking",
            search: "Search...",
            export: "Export CSV",
            id: "ID",
            client: "Client",
            property: "Property",
            total: "Total",
            date: "Date",
            status: "Status",
            actions: "Actions",
            edit: "Edit",
            delete: "Delete",
            details: "Details",
            confirmDelete: "Are you sure you want to delete this booking?",
            pending: "Pending",
            confirmed: "Confirmed",
            completed: "Completed",
            cancelled: "Cancelled",
            all: "All",
            checkIn: "Check-in",
            checkOut: "Check-out",
            nights: "Nights",
            guests: "Guests"
        },
        clients: {
            title: "Clients Management",
            add: "Add Client",
            search: "Search...",
            export: "Export CSV",
            name: "Name",
            email: "Email",
            phone: "Phone",
            company: "Company",
            city: "City",
            orders: "Orders",
            actions: "Actions",
            edit: "Edit",
            delete: "Delete",
            details: "Details",
            confirmDelete: "Are you sure you want to delete this client?"
        },
        invoices: {
            title: "Invoices Management",
            add: "Add Invoice",
            search: "Search...",
            export: "Export CSV",
            id: "ID",
            client: "Client",
            order: "Order",
            amount: "Amount",
            date: "Date",
            status: "Status",
            actions: "Actions",
            edit: "Edit",
            delete: "Delete",
            details: "Details",
            confirmDelete: "Are you sure you want to delete this invoice?",
            paid: "Paid",
            unpaid: "Unpaid",
            overdue: "Overdue",
            all: "All"
        },
        client: {
            available_stays: "Available Stays",
            my_orders: "My Orders",
            my_invoices: "My Invoices",
            my_profile: "My Profile",
            destination: "Destination",
            date: "Date",
            guests: "Guests",
            search: "Search",
            filter_house: "House",
            filter_apartment: "Apartment",
            filter_villa: "Villa",
            sort_by: "Sort by",
            price_asc: "Price (Low to High)",
            price_desc: "Price (High to Low)"
        },
        common: {
            save: "Save",
            cancel: "Cancel",
            close: "Close",
            delete: "Delete",
            edit: "Edit",
            view: "View",
            yes: "Yes",
            no: "No",
            prev: "Previous",
            next: "Next",
            showing: "Showing",
            of: "of",
            entries: "entries",
            exportPDF: "Export PDF",
            seeDetails: "See Details",
            sortBy: "Sort by",
            filter: "Filter"
        }
    },
    ar: {
        app: {
            title: "MyManager"
        },
        login: {
            title: "MyManager",
            subtitle: "لوحة تحكم الإدارة",
            username: "اسم المستخدم",
            password: "كلمة المرور",
            role: "أنا",
            button: "تسجيل الدخول",
            hint: "المستخدم الافتراضي: admin / admin",
            error: "اسم المستخدم أو كلمة المرور غير صحيحة"
        },
        nav: {
            logout: "تسجيل الخروج"
        },
        sidebar: {
            dashboard: "لوحة القيادة",
            users: "المستخدمون",
            properties: "الممتلكات",
            bookings: "الحجوزات",
            reviews: "التقييمات",
            owners: "الملاك",
            products: "المنتجات",
            orders: "الطلبات",
            clients: "العملاء",
            invoices: "الفواتير"
        },
        dashboard: {
            title: "لوحة القيادة",
            totalUsers: "إجمالي المستخدمين",
            totalProducts: "إجمالي المنتجات",
            totalOrders: "إجمالي الطلبات",
            totalRevenue: "إجمالي الإيرادات",
            ordersByMonth: "الطلبات حسب الشهر",
            revenueByMonth: "الإيرادات حسب الشهر",
            productsByCategory: "المنتجات حسب الفئة",
            ordersByStatus: "الطلبات حسب الحالة",
            revenueDistribution: "توزيع الإيرادات",
            usersGrowth: "نمو المستخدمين"
        },
        users: {
            title: "إدارة المستخدمين",
            add: "إضافة مستخدم",
            search: "بحث...",
            export: "تصدير CSV",
            name: "الاسم",
            email: "البريد الإلكتروني",
            phone: "الهاتف",
            username: "اسم المستخدم",
            city: "المدينة",
            status: "الحالة",
            actions: "الإجراءات",
            edit: "تعديل",
            delete: "حذف",
            details: "التفاصيل",
            confirmDelete: "هل أنت متأكد من حذف هذا المستخدم؟",
            active: "نشط",
            inactive: "غير نشط",
            all: "الكل"
        },
        properties: {
            title: "إدارة الممتلكات",
            add: "إضافة ملكية",
            search: "بحث...",
            export: "تصدير CSV",
            name: "الاسم",
            city: "المدينة",
            type: "النوع",
            price: "السعر/ليلة",
            status: "الحالة",
            actions: "الإجراءات",
            edit: "تعديل",
            delete: "حذف",
            details: "التفاصيل",
            confirmDelete: "هل أنت متأكد من حذف هذه الملكية؟",
            available: "متاح",
            booked: "محجوز",
            maintenance: "صيانة",
            all: "الكل"
        },
        products: {
            title: "إدارة المنتجات",
            add: "إضافة منتج",
            search: "بحث...",
            export: "تصدير CSV",
            name: "الاسم",
            category: "الفئة",
            price: "السعر",
            stock: "المخزون",
            status: "الحالة",
            actions: "الإجراءات",
            edit: "تعديل",
            delete: "حذف",
            details: "التفاصيل",
            confirmDelete: "هل أنت متأكد من حذف هذا المنتج؟",
            inStock: "متوفر",
            outOfStock: "نفد",
            all: "الكل"
        },
        orders: {
            title: "إدارة الطلبات",
            add: "إضافة طلب",
            search: "بحث...",
            export: "تصدير CSV",
            id: "المعرف",
            client: "العميل",
            product: "المنتج",
            quantity: "الكمية",
            total: "المجموع",
            date: "التاريخ",
            status: "الحالة",
            actions: "الإجراءات",
            edit: "تعديل",
            delete: "حذف",
            details: "التفاصيل",
            confirmDelete: "هل أنت متأكد من حذف هذا الطلب؟",
            pending: "قيد الانتظار",
            processing: "قيد المعالجة",
            shipped: "شُحن",
            delivered: "تم التسليم",
            cancelled: "ملغى",
            all: "الكل"
        },
        bookings: {
            title: "إدارة الحجوزات",
            add: "إضافة حجز",
            search: "بحث...",
            export: "تصدير CSV",
            id: "المعرف",
            client: "العميل",
            property: "الملكية",
            total: "المجموع",
            date: "التاريخ",
            status: "الحالة",
            actions: "الإجراءات",
            edit: "تعديل",
            delete: "حذف",
            details: "التفاصيل",
            confirmDelete: "هل أنت متأكد من حذف هذا الحجز؟",
            pending: "قيد الانتظار",
            confirmed: "مؤكد",
            completed: "مكتمل",
            cancelled: "ملغى",
            all: "الكل",
            checkIn: "تاريخ الوصول",
            checkOut: "تاريخ المغادرة",
            nights: "الليالي",
            guests: "الضيوف"
        },
        clients: {
            title: "إدارة العملاء",
            add: "إضافة عميل",
            search: "بحث...",
            export: "تصدير CSV",
            name: "الاسم",
            email: "البريد الإلكتروني",
            phone: "الهاتف",
            company: "الشركة",
            city: "المدينة",
            orders: "الطلبات",
            actions: "الإجراءات",
            edit: "تعديل",
            delete: "حذف",
            details: "التفاصيل",
            confirmDelete: "هل أنت متأكد من حذف هذا العميل؟"
        },
        invoices: {
            title: "إدارة الفواتير",
            add: "إضافة فاتورة",
            search: "بحث...",
            export: "تصدير CSV",
            id: "المعرف",
            client: "العميل",
            order: "الطلب",
            amount: "المبلغ",
            date: "التاريخ",
            status: "الحالة",
            actions: "الإجراءات",
            edit: "تعديل",
            delete: "حذف",
            details: "التفاصيل",
            confirmDelete: "هل أنت متأكد من حذف هذه الفاتورة؟",
            paid: "مدفوعة",
            unpaid: "غير مدفوعة",
            overdue: "متأخرة",
            all: "الكل"
        },
        client: {
            available_stays: "الإقامات المتاحة",
            my_orders: "طلباتي",
            my_invoices: "فواتيري",
            my_profile: "ملفي الشخصي",
            destination: "الوجهة",
            date: "التاريخ",
            guests: "الضيوف",
            search: "بحث",
            filter_house: "منزل",
            filter_apartment: "شقة",
            filter_villa: "فيلا",
            sort_by: "ترتيب حسب",
            price_asc: "السعر (من الأقل للأعلى)",
            price_desc: "السعر (من الأعلى للأقل)"
        },
        common: {
            save: "حفظ",
            cancel: "إلغاء",
            close: "إغلاق",
            delete: "حذف",
            edit: "تعديل",
            view: "عرض",
            yes: "نعم",
            no: "لا",
            prev: "السابق",
            next: "التالي",
            showing: "عرض",
            of: "من",
            entries: "إدخالات",
            exportPDF: "تصدير PDF",
            seeDetails: "عرض التفاصيل",
            sortBy: "ترتيب حسب",
            filter: "تصفية"
        }
    }
};


class I18n {
    constructor() {
        this.currentLang = localStorage.getItem('language') || 'fr';
        this.init();
    }

    
    init() {
        this.updatePageContent();
        this.attachEventListeners();
        this.updateHTMLDir();
        this.updateLanguageLabel();
    }

    
    setLanguage(lang) {
        if (translations[lang]) {
            this.currentLang = lang;
            localStorage.setItem('language', lang);
            this.updatePageContent();
            this.updateHTMLDir();
            this.updateLanguageLabel();
        }
    }

    
    t(key) {
        const keys = key.split('.');
        let value = translations[this.currentLang];
        
        for (const k of keys) {
            if (value && value[k]) {
                value = value[k];
            } else {
                return key; // Retourne la clé si traduction non trouvée
            }
        }
        
        return value;
    }

    
    updatePageContent() {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.t(key);

            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                element.placeholder = translation;
            } else {
                element.textContent = translation;
            }
        });
    }

    
    updateHTMLDir() {
        const html = document.documentElement;
        if (this.currentLang === 'ar') {
            html.setAttribute('dir', 'rtl');
            html.setAttribute('lang', 'ar');
        } else {
            html.setAttribute('dir', 'ltr');
            html.setAttribute('lang', this.currentLang);
        }
    }

    
    updateLanguageLabel() {
        const currentLanguageElement = document.getElementById('currentLanguage');
        if (currentLanguageElement) {
            const labels = {
                'fr': 'Français',
                'en': 'English',
                'ar': 'العربية'
            };
            currentLanguageElement.textContent = labels[this.currentLang];
        }
    }

    
    attachEventListeners() {

        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('lang-btn') || 
                e.target.classList.contains('lang-switch') ||
                e.target.closest('.lang-btn') || 
                e.target.closest('.lang-switch')) {
                
                const button = e.target.classList.contains('lang-btn') || 
                               e.target.classList.contains('lang-switch') ? 
                               e.target : 
                               e.target.closest('.lang-btn, .lang-switch');
                
                const lang = button.getAttribute('data-lang');
                if (lang) {
                    this.setLanguage(lang);
                }
            }
        });
    }
}

const i18n = new I18n();