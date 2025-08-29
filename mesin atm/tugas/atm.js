// ATM Banking System - JavaScript Logic
class ATMSystem {
    constructor() {
        this.currentUser = null;
        this.users = {
            '200907': {
                name: 'Muhammad Kevin',
                balance: 100000000,
                pin: '200907'
            },
            '654321': {
                name: 'Muhammad Ariel',
                balance: 2000000,
                pin: '654321'
            }
        };
        this.transactions = {
            '200907': [],
            '654321': []
        };
        this.init();
    }

    init() {
        this.showScreen('loginScreen');
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Enter key support for PIN input
        document.getElementById('pinInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.login();
            }
        });
    }

    login() {
        const pin = document.getElementById('pinInput').value;
        const errorDiv = document.getElementById('loginError');
        
        if (pin.length !== 6 || !/^\d+$/.test(pin)) {
            this.showError('loginError', 'PIN harus 6 digit angka!');
            return;
        }

        if (this.users[pin]) {
            this.currentUser = pin;
            document.getElementById('userName').textContent = this.users[pin].name;
            this.showScreen('mainMenu');
            this.clearInput('pinInput');
            this.hideError('loginError');
            this.addTransaction('LOGIN', 0, 'Login berhasil');
        } else {
            this.showError('loginError', 'PIN tidak terdaftar!');
        }
    }

    logout() {
        this.currentUser = null;
        this.showScreen('loginScreen');
        this.clearInput('pinInput');
    }

    showBalance() {
        const balance = this.users[this.currentUser].balance;
        document.getElementById('balanceAmount').textContent = this.formatCurrency(balance);
        this.showScreen('balanceScreen');
        this.addTransaction('BALANCE_CHECK', 0, 'Cek saldo');
    }

    showDeposit() {
        this.showScreen('depositScreen');
        this.clearInput('depositAmount');
    }

    showWithdraw() {
        this.showScreen('withdrawScreen');
        this.clearInput('customWithdrawAmount');
    }

    showHistory() {
        this.displayTransactionHistory();
        this.showScreen('historyScreen');
    }

    deposit() {
        const amount = parseInt(document.getElementById('depositAmount').value);
        
        if (!amount || amount < 50000) {
            this.showResult('error', 'Jumlah setoran minimal Rp 50.000!');
            return;
        }

        if (amount % 50000 !== 0) {
            this.showResult('error', 'Jumlah harus kelipatan Rp 50.000!');
            return;
        }

        this.users[this.currentUser].balance += amount;
        this.addTransaction('DEPOSIT', amount, 'Setor tunai');
        this.showResult('success', `Setoran berhasil! Saldo Anda sekarang: ${this.formatCurrency(this.users[this.currentUser].balance)}`);
    }

    withdraw(amount) {
        if (!amount) {
            amount = parseInt(document.getElementById('customWithdrawAmount').value);
        }

        if (!amount || amount < 50000) {
            this.showResult('error', 'Jumlah penarikan minimal Rp 50.000!');
            return;
        }

        if (amount % 50000 !== 0) {
            this.showResult('error', 'Jumlah harus kelipatan Rp 50.000!');
            return;
        }

        if (amount > this.users[this.currentUser].balance) {
            this.showResult('error', 'Saldo tidak mencukupi!');
            return;
        }

        this.users[this.currentUser].balance -= amount;
        this.addTransaction('WITHDRAW', amount, 'Tarik tunai');
        this.showResult('success', `Penarikan berhasil! Saldo Anda sekarang: ${this.formatCurrency(this.users[this.currentUser].balance)}`);
    }

    customWithdraw() {
        const amount = parseInt(document.getElementById('customWithdrawAmount').value);
        this.withdraw(amount);
    }

    addTransaction(type, amount, description) {
        const transaction = {
            type: type,
            amount: amount,
            description: description,
            date: new Date().toLocaleString('id-ID'),
            balance: this.users[this.currentUser].balance
        };
        
        this.transactions[this.currentUser].unshift(transaction);
        
        // Keep only last 10 transactions
        if (this.transactions[this.currentUser].length > 10) {
            this.transactions[this.currentUser] = this.transactions[this.currentUser].slice(0, 10);
        }
    }

    displayTransactionHistory() {
        const history = this.transactions[this.currentUser];
        const container = document.getElementById('transactionHistory');
        
        if (history.length === 0) {
            container.innerHTML = '<div class="alert alert-info">Belum ada transaksi</div>';
            return;
        }

        container.innerHTML = history.map(transaction => `
            <div class="list-group-item transaction-item ${transaction.type.toLowerCase()}">
                <div class="d-flex w-100 justify-content-between">
                    <h6 class="mb-1">${this.getTransactionTypeText(transaction.type)}</h6>
                    <small class="transaction-date">${transaction.date}</small>
                </div>
                <p class="mb-1">${transaction.description}</p>
                <div class="d-flex justify-content-between align-items-center">
                    <span class="transaction-amount ${transaction.type === 'DEPOSIT' ? 'text-success' : 'text-danger'}">
                        ${transaction.type === 'DEPOSIT' ? '+' : '-'} ${this.formatCurrency(transaction.amount)}
                    </span>
                    <small class="text-muted">Saldo: ${this.formatCurrency(transaction.balance)}</small>
                </div>
            </div>
        `).join('');
    }

    getTransactionTypeText(type) {
        const types = {
            'LOGIN': 'Login',
            'BALANCE_CHECK': 'Cek Saldo',
            'DEPOSIT': 'Setor Tunai',
            'WITHDRAW': 'Tarik Tunai'
        };
        return types[type] || type;
    }

    showScreen(screenId) {
        const screens = ['loginScreen', 'mainMenu', 'balanceScreen', 'depositScreen', 'withdrawScreen', 'historyScreen', 'resultScreen'];
        screens.forEach(screen => {
            document.getElementById(screen).classList.add('d-none');
        });
        document.getElementById(screenId).classList.remove('d-none');
        document.getElementById(screenId).classList.add('screen-transition');
    }

    showResult(type, message) {
        const resultDiv = document.getElementById('resultMessage');
        resultDiv.className = `alert text-center ${type === 'success' ? 'success-message' : 'error-message'}`;
        resultDiv.textContent = message;
        this.showScreen('resultScreen');
    }

    showError(errorId, message) {
        const errorDiv = document.getElementById(errorId);
        errorDiv.textContent = message;
        errorDiv.classList.remove('d-none');
    }

    hideError(errorId) {
        document.getElementById(errorId).classList.add('d-none');
    }

    clearInput(inputId) {
        document.getElementById(inputId).value = '';
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('id-ID').format(amount);
    }

    backToMenu() {
        this.showScreen('mainMenu');
    }
}

// Global functions for HTML onclick
function login() {
    atm.login();
}

function logout() {
    atm.logout();
}

function showBalance() {
    atm.showBalance();
}

function showDeposit() {
    atm.showDeposit();
}

function showWithdraw() {
    atm.showWithdraw();
}

function showHistory() {
    atm.showHistory();
}

function deposit() {
    atm.deposit();
}

function withdraw(amount) {
    atm.withdraw(amount);
}

function customWithdraw() {
    atm.customWithdraw();
}

function backToMenu() {
    atm.backToMenu();
}

// Initialize ATM system
const atm = new ATMSystem();

// Add some sample transactions for demo
atm.transactions['123456'] = [
    {
        type: 'DEPOSIT',
        amount: 1000000,
        description: 'Setor awal',
        date: new Date().toLocaleString('id-ID'),
        balance: 6000000
    },
    {
        type: 'WITHDRAW',
        amount: 500000,
        description: 'Belanja harian',
        date: new Date(Date.now() - 86400000).toLocaleString('id-ID'),
        balance: 5500000
    }
];

atm.transactions['654321'] = [
    {
        type: 'DEPOSIT',
        amount: 2000000,
        description: 'Gaji bulanan',
        date: new Date().toLocaleString('id-ID'),
        balance: 12000000
    }
];
