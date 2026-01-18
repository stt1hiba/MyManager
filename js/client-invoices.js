

document.addEventListener('DOMContentLoaded', async function() {
    await loadClientInvoices();
    renderInvoices();

    const menuToggle = document.getElementById("menu-toggle");
    if (menuToggle) {
        menuToggle.addEventListener("click", function(e) {
            e.preventDefault();
            const wrapper = document.getElementById("wrapper");
            wrapper.classList.toggle("toggled");
        });
    }
});


async function loadClientInvoices() {
    const username = localStorage.getItem('username') || 'client';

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

    const invoices = window.dataManager?.invoices || [];
    const orders = window.dataManager?.orders || [];

    window.clientInvoices = [
        ...invoices.filter(inv => inv.clientName === username),
        ...orders.filter(ord => ord.customer === username).map(ord => ({
            id: ord.id,
            orderId: ord.id,
            clientName: ord.customer,
            amount: ord.amount,
            date: ord.date,
            status: ord.status === 'pending' ? 'unpaid' : 'paid'
        }))
    ];
}


function renderInvoices() {
    const container = document.getElementById('invoicesList');
    if (!container) return;
    
    const invoices = window.clientInvoices || [];
    
    if (invoices.length === 0) {
        container.innerHTML = `
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                <strong>Aucune facture trouvée.</strong>
                <p class="mb-0 mt-2">Vos factures apparaîtront ici après vos réservations.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = invoices.map(invoice => {
        const statusBadge = getInvoiceStatusBadge(invoice.status);
        const date = formatDate(invoice.date);
        
        return (`
            <div class="card mb-3 shadow-sm">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <div>
                            <h5 class="card-title mb-1">Facture #${invoice.id}</h5>
                            <p class="text-muted mb-0"><small>${date}</small></p>
                        </div>
                        ${statusBadge}
                    </div>
                    
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <small class="text-muted d-block">Référence</small>
                            <strong>CMD-${invoice.orderId || invoice.id}</strong>
                        </div>
                        <div class="text-end">
                            <small class="text-muted d-block">Montant</small>
                            <strong class="fs-4 text-primary">${formatCurrency(invoice.amount || 0)}</strong>
                        </div>
                    </div>
                    
                    <div class="mt-3">
                        <button class="btn btn-sm btn-outline-primary" onclick="viewInvoice(${invoice.id})">
                            <i class="fas fa-eye me-1"></i> Voir la facture
                        </button>
                        <button class="btn btn-sm btn-outline-secondary ms-2" onclick="downloadInvoice(${invoice.id})">
                            <i class="fas fa-download me-1"></i> Télécharger PDF
                        </button>
                    </div>
                </div>
            </div>
        `);
    }).join('');
}


function getInvoiceStatusBadge(status) {
    const badges = {
        'paid': '<span class="badge bg-success">Payée</span>',
        'unpaid': '<span class="badge bg-warning text-dark">Impayée</span>',
        'overdue': '<span class="badge bg-danger">En retard</span>'
    };
    return badges[status] || '<span class="badge bg-secondary">' + status + '</span>';
}


function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}


function formatCurrency(amount) {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(amount);
}


function viewInvoice(id) {
    alert(`Facture #${id}\n\nCette fonctionnalité sera implémentée pour afficher les détails de la facture.`);
}


function downloadInvoice(id) {
    alert(`Téléchargement de la facture #${id}\n\nCette fonctionnalité sera implémentée pour télécharger le PDF.`);
}

window.viewInvoice = viewInvoice;
window.downloadInvoice = downloadInvoice;

