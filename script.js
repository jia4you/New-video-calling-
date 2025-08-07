// ===== APP CONFIGURATION =====
const APP_CONFIG = {
    AD_REWARD: 5,
    TASK_REWARDS: {
        'social-like': 2,
        'share-app': 10,
        'rate-app': 15,
        'refer-friend': 25,
        'survey': 8,
        'install-app': 20
    },
    MIN_WITHDRAWAL: 100,
    AD_COOLDOWN: 10 * 60 * 1000, // 10 minutes
    TASK_COOLDOWNS: {
        'social-like': 24 * 60 * 60 * 1000, // 24 hours
        'share-app': 12 * 60 * 60 * 1000,   // 12 hours
        'rate-app': 7 * 24 * 60 * 60 * 1000, // 7 days
        'refer-friend': 24 * 60 * 60 * 1000, // 24 hours
        'survey': 6 * 60 * 60 * 1000,        // 6 hours
        'install-app': 24 * 60 * 60 * 1000   // 24 hours
    },
    DEMO_USERS: {
        'user@demo.com': {
            password: 'demo123',
            name: 'Demo User',
            phone: '+1234567890',
            isAdmin: false
        },
        'admin@earnapp.com': {
            password: 'admin123',
            name: 'Admin User',
            phone: '+1234567890',
            isAdmin: true
        }
    }
};

// ===== GLOBAL VARIABLES =====
let currentUser = null;
let currentSection = 'dashboard';
let adCooldownTimer = null;
let taskCooldownTimers = {};

// ===== UTILITY FUNCTIONS =====
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatCurrency(amount) {
    return `₹${amount.toFixed(0)}`;
}

function formatDate(date) {
    return new Date(date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatTime(milliseconds) {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = Math.floor((milliseconds % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function showToast(title, message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const iconMap = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">
            <i class="${iconMap[type]}"></i>
        </div>
        <div class="toast-content">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
        <button class="toast-close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 5000);
    
    // Manual close
    toast.querySelector('.toast-close').addEventListener('click', () => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    });
}

function showModal(title, content, onConfirm = null, confirmText = 'Confirm', cancelText = 'Cancel') {
    const modal = document.getElementById('modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalConfirm = document.getElementById('modal-confirm');
    const modalCancel = document.getElementById('modal-cancel');
    
    modalTitle.textContent = title;
    modalBody.innerHTML = content;
    modalConfirm.textContent = confirmText;
    modalCancel.textContent = cancelText;
    
    modal.classList.add('show');
    
    const closeModal = () => {
        modal.classList.remove('show');
    };
    
    modalCancel.onclick = closeModal;
    document.getElementById('modal-close').onclick = closeModal;
    
    if (onConfirm) {
        modalConfirm.onclick = () => {
            onConfirm();
            closeModal();
        };
    } else {
        modalConfirm.onclick = closeModal;
    }
}

// ===== LOCAL STORAGE FUNCTIONS =====
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
}

function getFromStorage(key, defaultValue = null) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
    } catch (error) {
        console.error('Error reading from localStorage:', error);
        return defaultValue;
    }
}

// ===== USER MANAGEMENT =====
function initializeUsers() {
    const users = getFromStorage('users', {});
    
    // Add demo users if they don't exist
    Object.keys(APP_CONFIG.DEMO_USERS).forEach(email => {
        if (!users[email]) {
            users[email] = {
                id: generateId(),
                email: email,
                ...APP_CONFIG.DEMO_USERS[email],
                balance: email === 'admin@earnapp.com' ? 1000 : 50,
                totalEarned: email === 'admin@earnapp.com' ? 1000 : 50,
                tasksCompleted: 0,
                adsWatched: 0,
                joinDate: Date.now(),
                lastLogin: null,
                completedTasks: {},
                lastAdWatch: null
            };
        }
    });
    
    saveToStorage('users', users);
    return users;
}

function registerUser(userData) {
    const users = getFromStorage('users', {});
    
    // Check if email already exists
    if (users[userData.email]) {
        throw new Error('Email already registered');
    }
    
    // Validate password confirmation
    if (userData.password !== userData.confirmPassword) {
        throw new Error('Passwords do not match');
    }
    
    // Create new user
    const newUser = {
        id: generateId(),
        email: userData.email,
        name: userData.name,
        phone: userData.phone,
        password: userData.password,
        balance: 0,
        totalEarned: 0,
        tasksCompleted: 0,
        adsWatched: 0,
        joinDate: Date.now(),
        lastLogin: null,
        completedTasks: {},
        lastAdWatch: null,
        isAdmin: false
    };
    
    users[userData.email] = newUser;
    saveToStorage('users', users);
    
    return { success: true, user: newUser };
}

function loginUser(email, password) {
    const users = getFromStorage('users', {});
    const user = users[email];
    
    if (!user || user.password !== password) {
        throw new Error('Invalid email or password');
    }
    
    // Update last login
    user.lastLogin = Date.now();
    users[email] = user;
    saveToStorage('users', users);
    
    return { success: true, user: user };
}

function updateUser(userId, updates) {
    const users = getFromStorage('users', {});
    const userEmail = Object.keys(users).find(email => users[email].id === userId);
    
    if (userEmail) {
        users[userEmail] = { ...users[userEmail], ...updates };
        saveToStorage('users', users);
        
        if (currentUser && currentUser.id === userId) {
            currentUser = users[userEmail];
        }
        
        return users[userEmail];
    }
    
    return null;
}

// ===== TASK MANAGEMENT =====
function getTasks() {
    return [
        {
            id: 'social-like',
            title: 'Like Social Media Post',
            description: 'Like our post on Facebook/Instagram to earn rewards',
            reward: APP_CONFIG.TASK_REWARDS['social-like'],
            icon: 'fas fa-thumbs-up',
            cooldown: APP_CONFIG.TASK_COOLDOWNS['social-like']
        },
        {
            id: 'share-app',
            title: 'Share App',
            description: 'Share EarnApp with your friends on social media',
            reward: APP_CONFIG.TASK_REWARDS['share-app'],
            icon: 'fas fa-share-alt',
            cooldown: APP_CONFIG.TASK_COOLDOWNS['share-app']
        },
        {
            id: 'rate-app',
            title: 'Rate Our App',
            description: 'Rate EarnApp 5 stars on Google Play Store',
            reward: APP_CONFIG.TASK_REWARDS['rate-app'],
            icon: 'fas fa-star',
            cooldown: APP_CONFIG.TASK_COOLDOWNS['rate-app']
        },
        {
            id: 'refer-friend',
            title: 'Refer a Friend',
            description: 'Invite friends to join EarnApp and earn together',
            reward: APP_CONFIG.TASK_REWARDS['refer-friend'],
            icon: 'fas fa-user-friends',
            cooldown: APP_CONFIG.TASK_COOLDOWNS['refer-friend']
        },
        {
            id: 'survey',
            title: 'Complete Survey',
            description: 'Fill out a quick survey about your experience',
            reward: APP_CONFIG.TASK_REWARDS['survey'],
            icon: 'fas fa-clipboard-list',
            cooldown: APP_CONFIG.TASK_COOLDOWNS['survey']
        },
        {
            id: 'install-app',
            title: 'Install Partner App',
            description: 'Install and try our partner apps for rewards',
            reward: APP_CONFIG.TASK_REWARDS['install-app'],
            icon: 'fas fa-download',
            cooldown: APP_CONFIG.TASK_COOLDOWNS['install-app']
        }
    ];
}

function canCompleteTask(taskId) {
    if (!currentUser) return false;
    
    const lastCompleted = currentUser.completedTasks[taskId];
    if (!lastCompleted) return true;
    
    const cooldown = APP_CONFIG.TASK_COOLDOWNS[taskId];
    return Date.now() - lastCompleted >= cooldown;
}

function completeTask(taskId) {
    if (!currentUser || !canCompleteTask(taskId)) {
        throw new Error('Task cannot be completed at this time');
    }
    
    const task = getTasks().find(t => t.id === taskId);
    if (!task) {
        throw new Error('Task not found');
    }
    
    // Update user data
    const updates = {
        balance: currentUser.balance + task.reward,
        totalEarned: currentUser.totalEarned + task.reward,
        tasksCompleted: currentUser.tasksCompleted + 1,
        completedTasks: {
            ...currentUser.completedTasks,
            [taskId]: Date.now()
        }
    };
    
    updateUser(currentUser.id, updates);
    
    // Add transaction
    addTransaction({
        type: 'task_completion',
        amount: task.reward,
        description: `Completed: ${task.title}`,
        taskId: taskId
    });
    
    showToast('Task Completed!', `You earned ${formatCurrency(task.reward)} for completing "${task.title}"`, 'success');
    
    return { success: true, reward: task.reward };
}

// ===== AD WATCHING =====
function canWatchAd() {
    if (!currentUser) return false;
    
    const lastAdWatch = currentUser.lastAdWatch;
    if (!lastAdWatch) return true;
    
    return Date.now() - lastAdWatch >= APP_CONFIG.AD_COOLDOWN;
}

function watchAd() {
    return new Promise((resolve, reject) => {
        if (!canWatchAd()) {
            reject({ message: 'Ad cooldown active. Please wait before watching another ad.' });
            return;
        }
        
        // Simulate ad watching with loading
        showToast('Loading Ad...', 'Please wait while we load your rewarded video ad', 'info');
        
        setTimeout(() => {
            // Simulate ad completion
            const updates = {
                balance: currentUser.balance + APP_CONFIG.AD_REWARD,
                totalEarned: currentUser.totalEarned + APP_CONFIG.AD_REWARD,
                adsWatched: currentUser.adsWatched + 1,
                lastAdWatch: Date.now()
            };
            
            updateUser(currentUser.id, updates);
            
            // Add transaction
            addTransaction({
                type: 'ad_reward',
                amount: APP_CONFIG.AD_REWARD,
                description: 'Watched rewarded video ad'
            });
            
            resolve({
                success: true,
                reward: APP_CONFIG.AD_REWARD
            });
        }, 3000); // 3 second simulated ad
    });
}

// ===== TRANSACTION MANAGEMENT =====
function addTransaction(transactionData) {
    const transactions = getFromStorage('transactions', []);
    
    const transaction = {
        id: generateId(),
        userId: currentUser.id,
        timestamp: Date.now(),
        ...transactionData
    };
    
    transactions.unshift(transaction); // Add to beginning
    saveToStorage('transactions', transactions);
    
    return transaction;
}

function getUserTransactions(userId = null) {
    const transactions = getFromStorage('transactions', []);
    const targetUserId = userId || currentUser?.id;
    
    return transactions.filter(t => t.userId === targetUserId);
}

// ===== WITHDRAWAL MANAGEMENT =====
function requestWithdrawal(withdrawalData) {
    if (!currentUser) {
        throw new Error('User not logged in');
    }
    
    const amount = parseFloat(withdrawalData.amount);
    
    if (amount < APP_CONFIG.MIN_WITHDRAWAL) {
        throw new Error(`Minimum withdrawal amount is ${formatCurrency(APP_CONFIG.MIN_WITHDRAWAL)}`);
    }
    
    if (amount > currentUser.balance) {
        throw new Error('Insufficient balance');
    }
    
    // Create withdrawal request
    const withdrawals = getFromStorage('withdrawals', []);
    const withdrawal = {
        id: generateId(),
        userId: currentUser.id,
        amount: amount,
        paymentMethod: withdrawalData.paymentMethod,
        paymentDetails: withdrawalData.paymentDetails,
        status: 'pending',
        requestDate: Date.now(),
        processedDate: null
    };
    
    withdrawals.unshift(withdrawal);
    saveToStorage('withdrawals', withdrawals);
    
    // Deduct from balance
    const updates = {
        balance: currentUser.balance - amount
    };
    updateUser(currentUser.id, updates);
    
    // Add transaction
    addTransaction({
        type: 'withdrawal_request',
        amount: -amount,
        description: `Withdrawal request via ${withdrawalData.paymentMethod}`,
        withdrawalId: withdrawal.id
    });
    
    showToast('Withdrawal Requested!', `Your withdrawal request for ${formatCurrency(amount)} has been submitted`, 'success');
    
    return { success: true, withdrawal: withdrawal };
}

function getUserWithdrawals(userId = null) {
    const withdrawals = getFromStorage('withdrawals', []);
    const targetUserId = userId || currentUser?.id;
    
    return withdrawals.filter(w => w.userId === targetUserId);
}

function processWithdrawal(withdrawalId, action, adminNotes = '') {
    const withdrawals = getFromStorage('withdrawals', []);
    const withdrawal = withdrawals.find(w => w.id === withdrawalId);
    
    if (!withdrawal) {
        throw new Error('Withdrawal not found');
    }
    
    if (withdrawal.status !== 'pending') {
        throw new Error('Withdrawal already processed');
    }
    
    withdrawal.status = action; // 'approved' or 'rejected'
    withdrawal.processedDate = Date.now();
    withdrawal.adminNotes = adminNotes;
    
    saveToStorage('withdrawals', withdrawals);
    
    // If rejected, refund the amount
    if (action === 'rejected') {
        const user = Object.values(getFromStorage('users', {})).find(u => u.id === withdrawal.userId);
        if (user) {
            const updates = {
                balance: user.balance + withdrawal.amount
            };
            updateUser(user.id, updates);
            
            // Add refund transaction
            addTransaction({
                type: 'withdrawal_refund',
                amount: withdrawal.amount,
                description: `Withdrawal refund: ${adminNotes || 'Request rejected'}`,
                withdrawalId: withdrawal.id
            });
        }
    }
    
    return { success: true, withdrawal: withdrawal };
}

// ===== UI FUNCTIONS =====
function updateUI() {
    if (!currentUser) return;
    
    // Update balance displays
    document.querySelectorAll('#user-balance, #wallet-balance').forEach(el => {
        if (el) el.textContent = formatCurrency(currentUser.balance);
    });
    
    // Update user name displays
    document.querySelectorAll('#user-name, #dashboard-user-name').forEach(el => {
        if (el) el.textContent = currentUser.name;
    });
    
    // Update stats
    const totalEarnedEl = document.getElementById('total-earned');
    const tasksCompletedEl = document.getElementById('tasks-completed');
    const adsWatchedEl = document.getElementById('ads-watched');
    
    if (totalEarnedEl) totalEarnedEl.textContent = formatCurrency(currentUser.totalEarned);
    if (tasksCompletedEl) tasksCompletedEl.textContent = currentUser.tasksCompleted;
    if (adsWatchedEl) adsWatchedEl.textContent = currentUser.adsWatched;
    
    // Update withdrawal form visibility
    updateWithdrawalSection();
    
    // Update recent transactions
    updateRecentTransactions();
    
    // Update transaction history
    updateTransactionHistory();
    
    // Update withdrawal history
    updateWithdrawalHistory();
    
    // Update tasks
    updateTasksUI();
    
    // Update ad section
    updateAdSection();
}

function updateWithdrawalSection() {
    const withdrawalSection = document.getElementById('withdrawal-section');
    if (!withdrawalSection) return;
    
    if (currentUser.balance >= APP_CONFIG.MIN_WITHDRAWAL) {
        withdrawalSection.style.display = 'block';
    } else {
        withdrawalSection.style.display = 'none';
    }
}

function updateRecentTransactions() {
    const container = document.getElementById('recent-transactions');
    if (!container) return;
    
    const transactions = getUserTransactions().slice(0, 5); // Last 5 transactions
    
    if (transactions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-history"></i>
                <p>No recent activity</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = transactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <h4>${transaction.description}</h4>
                <p>${formatDate(transaction.timestamp)}</p>
            </div>
            <div class="transaction-amount ${transaction.amount > 0 ? 'positive' : 'negative'}">
                ${transaction.amount > 0 ? '+' : ''}${formatCurrency(transaction.amount)}
            </div>
        </div>
    `).join('');
}

function updateTransactionHistory() {
    const container = document.getElementById('transaction-list');
    if (!container) return;
    
    const transactions = getUserTransactions();
    
    if (transactions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-receipt"></i>
                <p>No transactions yet</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = transactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <h4>${transaction.description}</h4>
                <p>${formatDate(transaction.timestamp)}</p>
            </div>
            <div class="transaction-amount ${transaction.amount > 0 ? 'positive' : 'negative'}">
                ${transaction.amount > 0 ? '+' : ''}${formatCurrency(transaction.amount)}
            </div>
        </div>
    `).join('');
}

function updateWithdrawalHistory() {
    const container = document.getElementById('withdrawal-list');
    if (!container) return;
    
    const withdrawals = getUserWithdrawals();
    
    if (withdrawals.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-download"></i>
                <p>No withdrawals yet</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = withdrawals.map(withdrawal => `
        <div class="withdrawal-item">
            <div class="withdrawal-info">
                <h4>${formatCurrency(withdrawal.amount)} via ${withdrawal.paymentMethod.toUpperCase()}</h4>
                <p>Requested: ${formatDate(withdrawal.requestDate)}</p>
                ${withdrawal.processedDate ? `<p>Processed: ${formatDate(withdrawal.processedDate)}</p>` : ''}
            </div>
            <div class="withdrawal-status ${withdrawal.status}">
                ${withdrawal.status}
            </div>
        </div>
    `).join('');
}

function updateTasksUI() {
    const container = document.getElementById('tasks-list');
    if (!container) return;
    
    const tasks = getTasks();
    
    container.innerHTML = tasks.map(task => {
        const canComplete = canCompleteTask(task.id);
        const lastCompleted = currentUser.completedTasks[task.id];
        const timeRemaining = lastCompleted ? task.cooldown - (Date.now() - lastCompleted) : 0;
        
        return `
            <div class="task-card ${!canComplete ? 'completed' : ''}">
                <div class="task-header">
                    <div class="task-icon">
                        <i class="${task.icon}"></i>
                    </div>
                    <div class="task-info">
                        <h3>${task.title}</h3>
                        <div class="task-reward">
                            <i class="fas fa-coins"></i>
                            <span>${formatCurrency(task.reward)}</span>
                        </div>
                    </div>
                </div>
                <div class="task-description">
                    ${task.description}
                </div>
                <div class="task-footer">
                    ${canComplete ? 
                        `<button class="btn btn-success" onclick="handleTaskCompletion('${task.id}')">
                            <i class="fas fa-play"></i>
                            Complete Task
                        </button>` :
                        `<div class="task-cooldown">
                            <i class="fas fa-clock"></i>
                            <span>Available in ${formatTime(timeRemaining)}</span>
                        </div>`
                    }
                </div>
            </div>
        `;
    }).join('');
}

function updateAdSection() {
    const watchBtn = document.getElementById('watch-ad-btn');
    const cooldownDiv = document.getElementById('ad-cooldown');
    const timerSpan = document.getElementById('ad-timer');
    
    if (!watchBtn || !cooldownDiv) return;
    
    if (canWatchAd()) {
        watchBtn.style.display = 'block';
        cooldownDiv.style.display = 'none';
        watchBtn.disabled = false;
    } else {
        const lastAdWatch = currentUser.lastAdWatch;
        const timeRemaining = APP_CONFIG.AD_COOLDOWN - (Date.now() - lastAdWatch);
        
        watchBtn.style.display = 'none';
        cooldownDiv.style.display = 'block';
        
        if (timerSpan) {
            timerSpan.textContent = formatTime(timeRemaining);
            
            // Update timer every second
            if (adCooldownTimer) clearInterval(adCooldownTimer);
            adCooldownTimer = setInterval(() => {
                const remaining = APP_CONFIG.AD_COOLDOWN - (Date.now() - lastAdWatch);
                if (remaining <= 0) {
                    clearInterval(adCooldownTimer);
                    updateAdSection(); // Refresh the section
                } else {
                    timerSpan.textContent = formatTime(remaining);
                }
            }, 1000);
        }
    }
}

// ===== ADMIN FUNCTIONS =====
function updateAdminUI() {
    if (!currentUser || !currentUser.isAdmin) return;
    
    const users = Object.values(getFromStorage('users', {}));
    const withdrawals = getFromStorage('withdrawals', []);
    const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');
    const approvedWithdrawals = withdrawals.filter(w => w.status === 'approved');
    const totalPayouts = approvedWithdrawals.reduce((sum, w) => sum + w.amount, 0);
    
    // Update admin stats
    const totalUsersEl = document.getElementById('total-users');
    const pendingWithdrawalsEl = document.getElementById('pending-withdrawals');
    const totalPayoutsEl = document.getElementById('total-payouts');
    
    if (totalUsersEl) totalUsersEl.textContent = users.length;
    if (pendingWithdrawalsEl) pendingWithdrawalsEl.textContent = pendingWithdrawals.length;
    if (totalPayoutsEl) totalPayoutsEl.textContent = formatCurrency(totalPayouts);
    
    // Update users table
    updateUsersTable(users);
    
    // Update withdrawals table
    updateWithdrawalsTable(withdrawals);
}

function updateUsersTable(users) {
    const container = document.getElementById('users-table');
    if (!container) return;
    
    if (users.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>No users found</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Balance</th>
                    <th>Total Earned</th>
                    <th>Tasks</th>
                    <th>Ads</th>
                    <th>Join Date</th>
                    <th>Last Login</th>
                </tr>
            </thead>
            <tbody>
                ${users.map(user => `
                    <tr>
                        <td>${user.name}</td>
                        <td>${user.email}</td>
                        <td>${formatCurrency(user.balance)}</td>
                        <td>${formatCurrency(user.totalEarned)}</td>
                        <td>${user.tasksCompleted}</td>
                        <td>${user.adsWatched}</td>
                        <td>${formatDate(user.joinDate)}</td>
                        <td>${user.lastLogin ? formatDate(user.lastLogin) : 'Never'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function updateWithdrawalsTable(withdrawals) {
    const container = document.getElementById('withdrawals-table');
    if (!container) return;
    
    if (withdrawals.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-download"></i>
                <p>No withdrawal requests</p>
            </div>
        `;
        return;
    }
    
    const users = getFromStorage('users', {});
    const getUserName = (userId) => {
        const user = Object.values(users).find(u => u.id === userId);
        return user ? user.name : 'Unknown User';
    };
    
    container.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>User</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Request Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${withdrawals.map(withdrawal => `
                    <tr>
                        <td>${getUserName(withdrawal.userId)}</td>
                        <td>${formatCurrency(withdrawal.amount)}</td>
                        <td>${withdrawal.paymentMethod.toUpperCase()}</td>
                        <td>${formatDate(withdrawal.requestDate)}</td>
                        <td>
                            <span class="withdrawal-status ${withdrawal.status}">
                                ${withdrawal.status}
                            </span>
                        </td>
                        <td>
                            ${withdrawal.status === 'pending' ? `
                                <button class="btn btn-success btn-sm" onclick="handleWithdrawalAction('${withdrawal.id}', 'approved')">
                                    Approve
                                </button>
                                <button class="btn btn-danger btn-sm" onclick="handleWithdrawalAction('${withdrawal.id}', 'rejected')">
                                    Reject
                                </button>
                            ` : `
                                <span>${withdrawal.processedDate ? formatDate(withdrawal.processedDate) : ''}</span>
                            `}
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// ===== EVENT HANDLERS =====
function handleTaskCompletion(taskId) {
    try {
        completeTask(taskId);
        updateUI();
    } catch (error) {
        showToast('Error', error.message, 'error');
    }
}

async function handleAdWatch() {
    const watchBtn = document.getElementById('watch-ad-btn');
    if (watchBtn) {
        watchBtn.disabled = true;
        watchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
    }
    
    try {
        await watchAd();
        showToast('Ad Completed!', `You earned ${formatCurrency(APP_CONFIG.AD_REWARD)} for watching the ad!`, 'success');
        updateUI();
    } catch (error) {
        showToast('Error', error.message, 'error');
    } finally {
        if (watchBtn) {
            watchBtn.disabled = false;
            watchBtn.innerHTML = '<i class="fas fa-play"></i> Watch Ad';
        }
    }
}

function handleWithdrawalAction(withdrawalId, action) {
    const title = action === 'approved' ? 'Approve Withdrawal' : 'Reject Withdrawal';
    const content = `
        <p>Are you sure you want to ${action} this withdrawal request?</p>
        <div class="form-group">
            <label for="admin-notes">Admin Notes (optional):</label>
            <textarea id="admin-notes" placeholder="Enter any notes about this decision..."></textarea>
        </div>
    `;
    
    showModal(title, content, () => {
        const notes = document.getElementById('admin-notes').value;
        try {
            processWithdrawal(withdrawalId, action, notes);
            showToast('Success', `Withdrawal ${action} successfully`, 'success');
            updateAdminUI();
        } catch (error) {
            showToast('Error', error.message, 'error');
        }
    }, action === 'approved' ? 'Approve' : 'Reject');
}

// ===== NAVIGATION =====
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.querySelectorAll(`[data-section="${sectionId}"]`).forEach(btn => {
        btn.classList.add('active');
    });
    
    currentSection = sectionId;
    
    // Update UI for the current section
    if (sectionId === 'wallet') {
        updateUI();
    } else if (sectionId === 'tasks') {
        updateTasksUI();
    } else if (sectionId === 'ads') {
        updateAdSection();
    }
}

function showAuthForm(formType) {
    document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.remove('active');
    });
    
    document.getElementById(`${formType}-form`).classList.add('active');
}

function showApp() {
    document.getElementById('loading-screen').classList.add('hidden');
    document.getElementById('auth-container').style.display = 'none';
    document.getElementById('app-container').style.display = 'flex';
    updateUI();
}

function showAuth() {
    document.getElementById('loading-screen').classList.add('hidden');
    document.getElementById('app-container').style.display = 'none';
    document.getElementById('auth-container').style.display = 'flex';
}

function showAdmin() {
    document.getElementById('app-container').style.display = 'none';
    document.getElementById('admin-container').style.display = 'block';
    updateAdminUI();
}

function hideAdmin() {
    document.getElementById('admin-container').style.display = 'none';
    document.getElementById('app-container').style.display = 'flex';
}

function logout() {
    currentUser = null;
    showAuth();
    showToast('Logged Out', 'You have been successfully logged out', 'info');
}

// ===== INITIALIZATION =====
function initializeApp() {
    // Initialize users
    initializeUsers();
    
    // Check for logged in user
    const savedUserId = getFromStorage('currentUserId');
    if (savedUserId) {
        const users = getFromStorage('users', {});
        const user = Object.values(users).find(u => u.id === savedUserId);
        if (user) {
            currentUser = user;
            setTimeout(() => {
                showApp();
            }, 2000);
            return;
        }
    }
    
    // Show auth screen
    setTimeout(() => {
        showAuth();
    }, 2000);
}

// ===== DOM EVENT LISTENERS =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    
    // Auth form handlers
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        try {
            const result = loginUser(email, password);
            currentUser = result.user;
            saveToStorage('currentUserId', currentUser.id);
            showToast('Welcome!', `Logged in successfully as ${currentUser.name}`, 'success');
            showApp();
        } catch (error) {
            showToast('Login Failed', error.message, 'error');
        }
    });
    
    document.getElementById('registerForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const userData = {
            name: document.getElementById('registerName').value,
            email: document.getElementById('registerEmail').value,
            phone: document.getElementById('registerPhone').value,
            password: document.getElementById('registerPassword').value,
            confirmPassword: document.getElementById('confirmPassword').value
        };
        
        try {
            const result = registerUser(userData);
            showToast('Registration Successful!', 'Please login with your credentials', 'success');
            showAuthForm('login');
            
            // Pre-fill login form
            document.getElementById('loginEmail').value = userData.email;
        } catch (error) {
            showToast('Registration Failed', error.message, 'error');
        }
    });
    
    // Auth form switching
    document.getElementById('show-register').addEventListener('click', (e) => {
        e.preventDefault();
        showAuthForm('register');
    });
    
    document.getElementById('show-login').addEventListener('click', (e) => {
        e.preventDefault();
        showAuthForm('login');
    });
    
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.getAttribute('data-section');
            showSection(section);
        });
    });
    
    document.querySelectorAll('.action-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.getAttribute('data-section');
            if (section) {
                showSection(section);
            }
        });
    });
    
    // User menu
    document.getElementById('user-menu-btn').addEventListener('click', () => {
        const dropdown = document.getElementById('user-dropdown');
        dropdown.classList.toggle('show');
    });
    
    document.getElementById('logout-btn').addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        const userMenu = document.querySelector('.user-menu');
        const dropdown = document.getElementById('user-dropdown');
        if (!userMenu.contains(e.target)) {
            dropdown.classList.remove('show');
        }
    });
    
    // Ad watching
    document.getElementById('watch-ad-btn').addEventListener('click', handleAdWatch);
    
    // Withdrawal form
    document.getElementById('withdrawal-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const withdrawalData = {
            amount: document.getElementById('withdrawal-amount').value,
            paymentMethod: document.getElementById('payment-method').value,
            paymentDetails: document.getElementById('payment-details').value
        };
        
        try {
            requestWithdrawal(withdrawalData);
            updateUI();
            e.target.reset();
        } catch (error) {
            showToast('Withdrawal Failed', error.message, 'error');
        }
    });
    
    // Balance refresh
    document.getElementById('refresh-balance').addEventListener('click', () => {
        updateUI();
        showToast('Balance Refreshed', 'Your balance has been updated', 'info');
    });
    
    // Admin panel
    document.getElementById('floating-admin-btn').addEventListener('click', () => {
        if (!currentUser || !currentUser.isAdmin) {
            // Demo mode - allow anyone to access admin panel
            showModal('Demo Admin Access', 'This is demo mode. In production, only authorized admins can access this panel.', () => {
                showAdmin();
            }, 'Continue');
        } else {
            showAdmin();
        }
    });
    
    document.getElementById('back-to-app').addEventListener('click', () => {
        hideAdmin();
    });
    
    document.getElementById('admin-logout').addEventListener('click', () => {
        logout();
    });
    
    // Modal close handlers
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('modal-overlay')) {
            document.getElementById('modal-overlay').classList.remove('show');
        }
    });
});

// ===== GLOBAL FUNCTIONS FOR INLINE EVENT HANDLERS =====
window.handleTaskCompletion = handleTaskCompletion;
window.handleWithdrawalAction = handleWithdrawalAction;