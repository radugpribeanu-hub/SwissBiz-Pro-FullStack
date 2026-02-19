('de-CH')}</div>
                    <span class="receipt-status status-${receipt.status}">${receipt.status}</span>
                </div>
            </div>
        `).join('');
    }

    submitReceipt() {
        const merchant = document.getElementById('merchantInput').value;
        const amount = parseFloat(document.getElementById('amountInput').value) || 0;
        const category = document.getElementById('categoryInput').value;
        const vatRate = parseFloat(document.getElementById('vatInput').value);

        if (!merchant || amount <= 0) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        const receipt = {
            id: Date.now(),
            merchant,
            amount,
            category,
            vatRate,
            date: new Date(),
            status: 'approved',
            image: null
        };

        this.receipts.unshift(receipt);
        this.renderReceipts();
        this.updateDashboard();
        this.closeModal();
        this.showToast('Receipt saved successfully', 'success');

        // Clear form
        document.getElementById('merchantInput').value = '';
        document.getElementById('amountInput').value = '';
    }

    loadSampleData() {
        // Sample receipts
        this.receipts = [
            { id: 1, merchant: 'Migros', amount: 127.50, category: 'meals', date: new Date('2024-01-15'), status: 'approved' },
            { id: 2, merchant: 'SBB', amount: 89.00, category: 'travel', date: new Date('2024-01-14'), status: 'approved' },
            { id: 3, merchant: 'Coop', amount: 245.30, category: 'office', date: new Date('2024-01-13'), status: 'pending' },
            { id: 4, merchant: 'Swisscom', amount: 65.00, category: 'office', date: new Date('2024-01-12'), status: 'approved' }
        ];

        // Sample ledger entries
        this.ledger = [
            { date: '2024-01-15', description: 'Office Supplies - Migros', account: '6000', debit: 127.50, credit: 0 },
            { date: '2024-01-15', description: 'Bank Payment', account: '1020', debit: 0, credit: 127.50 },
            { date: '2024-01-14', description: 'Travel Expenses - SBB', account: '6100', debit: 89.00, credit: 0 },
            { date: '2024-01-14', description: 'Bank Payment', account: '1020', debit: 0, credit: 89.00 }
        ];

        this.renderReceipts();
        this.renderLedger();
        this.updateDashboard();
    }

    renderLedger() {
        const tbody = document.getElementById('ledgerBody');
        if (!tbody) return;

        tbody.innerHTML = this.ledger.map(entry => `
            <tr style="border-bottom: 1px solid var(--border);">
                <td style="padding: 1rem;">${entry.date}</td>
                <td style="padding: 1rem;">${entry.description}</td>
                <td style="padding: 1rem;">${entry.account}</td>
                <td style="padding: 1rem; text-align: right;">${entry.debit > 0 ? entry.debit.toFixed(2) : ''}</td>
                <td style="padding: 1rem; text-align: right;">${entry.credit > 0 ? entry.credit.toFixed(2) : ''}</td>
                <td style="padding: 1rem; text-align: center;">
                    <button class="btn btn-secondary" style="padding: 0.25rem 0.5rem;">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    updateDashboard() {
        const totalRevenue = 500000; // Sample
        const totalExpenses = this.receipts.reduce((sum, r) => sum + r.amount, 0);
        const taxSaved = totalExpenses * 0.15; // Simplified
        const pendingCount = this.receipts.filter(r => r.status === 'pending').length;
        const vatRecoverable = this.receipts
            .filter(r => r.status === 'approved')
            .reduce((sum, r) => sum + (r.amount * (r.vatRate || 8.1) / 100), 0);

        document.getElementById('totalRevenue').textContent = 'CHF ' + totalRevenue.toLocaleString();
        document.getElementById('taxSaved').textContent = 'CHF ' + Math.round(taxSaved).toLocaleString();
        document.getElementById('pendingReceipts').textContent = pendingCount;
        document.getElementById('vatRecoverable').textContent = 'CHF ' + Math.round(vatRecoverable).toLocaleString();
    }

    renderOverviewChart() {
        const ctx = document.getElementById('overviewChart');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Salary', 'Taxes', 'Investments', 'Operating Costs', 'Retained'],
                datasets: [{
                    data: [150000, 67420, 50000, 80000, 152580],
                    backgroundColor: [
                        '#3b82f6',
                        '#dc2626',
                        '#059669',
                        '#f59e0b',
                        '#6b7280'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right' }
                }
            }
        });
    }

    showUploadModal() {
        document.getElementById('uploadModal').classList.add('active');
    }

    closeModal() {
        document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
    }

    showEntryModal() {
        this.showToast('Journal Entry feature - Add debit/credit entries', 'info');
    }

    exportLedger(format) {
        this.showToast(`Exporting ledger as ${format.toUpperCase()}...`, 'success');
        // In real implementation, this would generate and download file
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            ${message}
        `;
        container.appendChild(toast);

        gsap.from(toast, { x: 100, opacity: 0, duration: 0.3 });

        setTimeout(() => {
            gsap.to(toast, { 
                x: 100, 
                opacity: 0, 
                duration: 0.3, 
                onComplete: () => toast.remove() 
            });
        }, 4000);
    }

    animateEntrance() {
        gsap.from('.navbar', { y: -100, opacity: 0, duration: 0.8, ease: 'power3.out' });
        gsap.from('.stat-card', { 
            y: 50, 
            opacity: 0, 
            duration: 0.6, 
            stagger: 0.1, 
            delay: 0.3,
            ease: 'power2.out'
        });
    }
}

// Global functions for HTML onclick handlers
function showUploadModal() {
    app.showUploadModal();
}

function closeModal() {
    app.closeModal();
}

function submitReceipt() {
    app.submitReceipt();
}

function showEntryModal() {
    app.showEntryModal();
}

function exportLedger(format) {
    app.exportLedger(format);
}

// Initialize app
const app = new SwissBizApp();

// Service Worker for PWA
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(() => {
        console.log('Service Worker registered');
    });
}
