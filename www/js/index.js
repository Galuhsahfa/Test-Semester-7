let currentUser = {
    name: 'Syifaul',
    accountNumber: '1234567890',
    balance: 50000000
};

let transactions = [];
let pendingTransfer = null;
let isCordovaApp = false;

// Cordova initialization
document.addEventListener('deviceready', onDeviceReady, false);

function onDeviceReady() {
    console.log('Cordova is ready!');
    isCordovaApp = true;
    
    // Initialize app after Cordova is ready
    initializeApp();
    
    // Handle back button for Android
    document.addEventListener("backbutton", onBackKeyDown, false);
}

function onBackKeyDown(e) {
    e.preventDefault();
    
    // Check if modal is open
    const modal = document.getElementById('confirmModal');
    if (modal && modal.classList.contains('active')) {
        closeModal();
        return;
    }
    
    // Check if on dashboard
    const dashboardPage = document.getElementById('dashboard');
    if (dashboardPage && dashboardPage.classList.contains('active')) {
        // Ask before exit
        navigator.notification.confirm(
            'Apakah Anda yakin ingin keluar dari aplikasi?',
            function(buttonIndex) {
                if (buttonIndex === 1) {
                    navigator.app.exitApp();
                }
            },
            'Keluar Aplikasi',
            ['Ya', 'Tidak']
        );
    } else {
        // Go back to dashboard
        navigateTo('dashboard');
    }
}

// Profile Dropdown Functions
function toggleProfileDropdown() {
    console.log('Toggle profile dropdown clicked'); // Debug
    const profileMenu = document.getElementById('profileMenu');
    const profileBtn = document.querySelector('.profile-btn');
    
    console.log('Profile Menu:', profileMenu); // Debug
    console.log('Profile Button:', profileBtn); // Debug
    
    if (profileMenu && profileBtn) {
        profileMenu.classList.toggle('active');
        profileBtn.classList.toggle('active');
        console.log('Toggled - Menu active:', profileMenu.classList.contains('active')); // Debug
    } else {
        console.error('Profile elements not found!');
    }
}

function initializeApp() {
    console.log('Initializing app...');
    loadFromLocalStorage();
    setupEventListeners();
    updateClock();
    setInterval(updateClock, 1000);
    updateDashboard();
    updateAllDisplays();
    
    // Setup profile dropdown close on outside click
    document.addEventListener('click', function(event) {
        const profileDropdown = document.querySelector('.profile-dropdown');
        const profileMenu = document.getElementById('profileMenu');
        const profileBtn = document.querySelector('.profile-btn');
        
        if (profileDropdown && profileMenu && profileBtn && !profileDropdown.contains(event.target)) {
            profileMenu.classList.remove('active');
            profileBtn.classList.remove('active');
        }
    });
}

function loadFromLocalStorage() {
    const savedUser = localStorage.getItem('minibank_user');
    const savedTransactions = localStorage.getItem('minibank_transactions');

    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    } else {
        initializeSampleData();
        saveToLocalStorage();
    }

    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
    }
}

function initializeSampleData() {
    const now = new Date();

    transactions = [
        {
            date: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
            description: 'Saldo Awal',
            type: 'credit',
            amount: 50000000,
            balance: 50000000
        },
        {
            date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            description: 'Transfer ke Bank BCA - 9876543210',
            type: 'debit',
            amount: 1000000,
            balance: 49000000
        },
        {
            date: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            description: 'Transfer masuk dari 5555666677',
            type: 'credit',
            amount: 2000000,
            balance: 51000000
        },
        {
            date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
            description: 'Transfer Overbooking ke 3344556677',
            type: 'debit',
            amount: 1000000,
            balance: 50000000
        }
    ];

    currentUser.balance = 50000000;
}

function saveToLocalStorage() {
    localStorage.setItem('minibank_user', JSON.stringify(currentUser));
    localStorage.setItem('minibank_transactions', JSON.stringify(transactions));
}

function setupEventListeners() {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const pageName = item.getAttribute('data-page');
            navigateTo(pageName);
        });
    });

    document.getElementById('transferOnlineForm').addEventListener('submit', (e) => {
        e.preventDefault();
        handleTransferOnline();
    });

    document.getElementById('transferOverbookingForm').addEventListener('submit', (e) => {
        e.preventDefault();
        handleTransferOverbooking();
    });
}

function navigateTo(pageName) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));

    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.classList.remove('active'));

    document.getElementById(pageName).classList.add('active');
    document.querySelector(`[data-page="${pageName}"]`).classList.add('active');

    if (pageName === 'dashboard') {
        updateDashboard();
    } else if (pageName === 'saldo') {
        updateSaldoPage();
    } else if (pageName === 'histori') {
        displayHistori();
    } else if (pageName === 'mutasi') {
        displayMutasi();
    }
}

function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    const dateString = now.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    document.getElementById('clock').textContent = `${dateString} | ${timeString}`;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function updateAllDisplays() {
    document.getElementById('userName').textContent = currentUser.name;
    
    // Update profile dropdown
    const profileName = document.getElementById('profileName');
    const profileAccount = document.getElementById('profileAccount');
    if (profileName) profileName.textContent = currentUser.name;
    if (profileAccount) profileAccount.textContent = `Rek: ${currentUser.accountNumber}`;
    
    updateDashboard();
    updateSaldoPage();
}

function updateDashboard() {
    document.getElementById('dashAccountNumber').textContent = currentUser.accountNumber;
    document.getElementById('dashBalance').textContent = formatCurrency(currentUser.balance);
    document.getElementById('dashUserName').textContent = currentUser.name;
    document.getElementById('dashAccountNum').textContent = currentUser.accountNumber;

    const recentContainer = document.getElementById('recentTransactions');
    const recentTransactions = transactions.slice(-5).reverse();

    if (recentTransactions.length === 0) {
        recentContainer.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>Belum ada transaksi</p></div>';
    } else {
        recentContainer.innerHTML = recentTransactions.map(t => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <h4>${t.description}</h4>
                    <p>${formatDate(t.date)}</p>
                </div>
                <div class="transaction-amount ${t.type}">
                    ${t.type === 'credit' ? '+' : '-'} ${formatCurrency(t.amount)}
                </div>
            </div>
        `).join('');
    }
}

function updateSaldoPage() {
    document.getElementById('saldoAccountNumber').textContent = currentUser.accountNumber;
    document.getElementById('saldoUserName').textContent = currentUser.name;
    document.getElementById('saldoBalance').textContent = formatCurrency(currentUser.balance);
}

function displayHistori(startDate = null, endDate = null, type = 'all') {
    const tbody = document.getElementById('historiTableBody');
    let filteredTransactions = [...transactions];

    if (startDate) {
        filteredTransactions = filteredTransactions.filter(t =>
            new Date(t.date) >= new Date(startDate)
        );
    }

    if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59);
        filteredTransactions = filteredTransactions.filter(t =>
            new Date(t.date) <= end
        );
    }

    if (type !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.type === type);
    }

    if (filteredTransactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--gray-dark);">Tidak ada transaksi ditemukan</td></tr>';
    } else {
        tbody.innerHTML = filteredTransactions.reverse().map(t => `
            <tr>
                <td>${formatDate(t.date)}</td>
                <td>${t.description}</td>
                <td><span style="color: ${t.type === 'credit' ? 'var(--success)' : 'var(--danger)'}; font-weight: 600;">${t.type === 'credit' ? 'Kredit' : 'Debit'}</span></td>
                <td class="${t.type}-amount">${formatCurrency(t.amount)}</td>
                <td>${formatCurrency(t.balance)}</td>
            </tr>
        `).join('');
    }
}

function displayMutasi(startDate = null, endDate = null) {
    const tbody = document.getElementById('mutasiTableBody');
    let filteredTransactions = [...transactions];

    if (startDate) {
        filteredTransactions = filteredTransactions.filter(t =>
            new Date(t.date) >= new Date(startDate)
        );
    }

    if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59);
        filteredTransactions = filteredTransactions.filter(t =>
            new Date(t.date) <= end
        );
    }

    if (filteredTransactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: var(--gray-dark);">Tidak ada mutasi ditemukan</td></tr>';
    } else {
        tbody.innerHTML = filteredTransactions.reverse().map(t => `
            <tr>
                <td>${formatDate(t.date)}</td>
                <td>${t.description}</td>
                <td class="debit-amount">${t.type === 'debit' ? formatCurrency(t.amount) : '-'}</td>
                <td class="credit-amount">${t.type === 'credit' ? formatCurrency(t.amount) : '-'}</td>
                <td>${formatCurrency(t.balance)}</td>
            </tr>
        `).join('');
    }
}

function filterHistori() {
    const startDate = document.getElementById('historiStartDate').value;
    const endDate = document.getElementById('historiEndDate').value;
    const type = document.getElementById('historiType').value;

    displayHistori(startDate, endDate, type);
}

function filterMutasi() {
    const startDate = document.getElementById('mutasiStartDate').value;
    const endDate = document.getElementById('mutasiEndDate').value;

    displayMutasi(startDate, endDate);
}

function handleTransferOnline() {
    const bank = document.getElementById('bankTujuan').value;
    const rekening = document.getElementById('rekeningTujuan').value;
    const nama = document.getElementById('namaPenerima').value;
    const jumlah = parseInt(document.getElementById('jumlahTransfer').value);
    const keterangan = document.getElementById('keteranganTransfer').value;

    if (jumlah > currentUser.balance) {
        alert('Saldo tidak mencukupi!');
        return;
    }

    if (jumlah < 10000) {
        alert('Minimal transfer Rp 10.000');
        return;
    }

    pendingTransfer = {
        type: 'online',
        bank,
        rekening,
        nama,
        jumlah,
        keterangan: keterangan || '-'
    };

    showConfirmationModal();
}

function handleTransferOverbooking() {
    const rekening = document.getElementById('rekeningOverbooking').value;
    const nama = document.getElementById('namaOverbooking').value;
    const jumlah = parseInt(document.getElementById('jumlahOverbooking').value);
    const keterangan = document.getElementById('keteranganOverbooking').value;

    if (jumlah > currentUser.balance) {
        alert('Saldo tidak mencukupi!');
        return;
    }

    if (jumlah < 10000) {
        alert('Minimal transfer Rp 10.000');
        return;
    }

    if (rekening === currentUser.accountNumber) {
        alert('Tidak dapat transfer ke rekening sendiri!');
        return;
    }

    pendingTransfer = {
        type: 'overbooking',
        rekening,
        nama,
        jumlah,
        keterangan: keterangan || '-'
    };

    showConfirmationModal();
}

function showConfirmationModal() {
    const modal = document.getElementById('confirmModal');
    const modalBody = document.getElementById('modalBody');

    let content = '';

    if (pendingTransfer.type === 'online') {
        content = `
            <div class="confirm-detail">
                <span class="confirm-label">Bank Tujuan:</span>
                <span class="confirm-value">${pendingTransfer.bank}</span>
            </div>
            <div class="confirm-detail">
                <span class="confirm-label">Nomor Rekening:</span>
                <span class="confirm-value">${pendingTransfer.rekening}</span>
            </div>
            <div class="confirm-detail">
                <span class="confirm-label">Nama Penerima:</span>
                <span class="confirm-value">${pendingTransfer.nama}</span>
            </div>
            <div class="confirm-detail">
                <span class="confirm-label">Keterangan:</span>
                <span class="confirm-value">${pendingTransfer.keterangan}</span>
            </div>
            <div class="confirm-detail">
                <span class="confirm-label">Jumlah Transfer:</span>
                <span class="confirm-value" style="color: var(--danger);">${formatCurrency(pendingTransfer.jumlah)}</span>
            </div>
        `;
    } else {
        content = `
            <div class="confirm-detail">
                <span class="confirm-label">Nomor Rekening:</span>
                <span class="confirm-value">${pendingTransfer.rekening}</span>
            </div>
            <div class="confirm-detail">
                <span class="confirm-label">Nama Penerima:</span>
                <span class="confirm-value">${pendingTransfer.nama}</span>
            </div>
            <div class="confirm-detail">
                <span class="confirm-label">Keterangan:</span>
                <span class="confirm-value">${pendingTransfer.keterangan}</span>
            </div>
            <div class="confirm-detail">
                <span class="confirm-label">Jumlah Transfer:</span>
                <span class="confirm-value" style="color: var(--danger);">${formatCurrency(pendingTransfer.jumlah)}</span>
            </div>
        `;
    }

    modalBody.innerHTML = content;
    modal.classList.add('active');
}

function closeModal() {
    const modal = document.getElementById('confirmModal');
    modal.classList.remove('active');
    pendingTransfer = null;
}

function confirmTransfer() {
    if (!pendingTransfer) return;

    currentUser.balance -= pendingTransfer.jumlah;

    let description = '';
    if (pendingTransfer.type === 'online') {
        description = `Transfer ke ${pendingTransfer.bank} - ${pendingTransfer.rekening} (${pendingTransfer.nama})`;
    } else {
        description = `Transfer Overbooking ke ${pendingTransfer.rekening} (${pendingTransfer.nama})`;
    }

    const newTransaction = {
        date: new Date().toISOString(),
        description: description,
        type: 'debit',
        amount: pendingTransfer.jumlah,
        balance: currentUser.balance
    };

    transactions.push(newTransaction);
    saveToLocalStorage();

    closeModal();

    if (pendingTransfer.type === 'online') {
        document.getElementById('transferOnlineForm').reset();
    } else {
        document.getElementById('transferOverbookingForm').reset();
    }

    alert('Transfer berhasil!');

    updateAllDisplays();
    navigateTo('dashboard');
}

function logout() {
    const confirmMessage = 'Apakah Anda yakin ingin keluar?';
    
    if (isCordovaApp && navigator.notification) {
        // Use Cordova dialog
        navigator.notification.confirm(
            confirmMessage,
            function(buttonIndex) {
                if (buttonIndex === 1) {
                    showLogoutMessage();
                }
            },
            'Konfirmasi Keluar',
            ['Ya', 'Tidak']
        );
    } else {
        // Use browser confirm
        if (confirm(confirmMessage)) {
            showLogoutMessage();
        }
    }
}

function showLogoutMessage() {
    if (isCordovaApp && navigator.notification) {
        navigator.notification.alert(
            'Terima kasih telah menggunakan MiniBank',
            function() {
                location.reload();
            },
            'BankKrut',
            'OK'
        );
    } else {
        alert('Terima kasih telah menggunakan MiniBank');
        location.reload();
    }
}

// Fallback for web browser - DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded');
    // Only initialize if not Cordova or Cordova not detected within 1 second
    setTimeout(function() {
        if (!isCordovaApp) {
            console.log('Running in browser mode');
            initializeApp();
        }
    }, 100);
});
