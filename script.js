/**
 * EarnApp - Frontend JavaScript
 * 
 * This file contains all the frontend logic for the earning app.
 * Code is organized with clear separation for easy backend integration.
 * 
 * Structure:
 * 1. Configuration & Constants
 * 2. Utility Functions
 * 3. LocalStorage Management
 * 4. Authentication System
 * 5. Earning Logic
 * 6. Wallet & Withdrawal System
 * 7. Admin Panel
 * 8. UI Management
 * 9. Event Listeners
 * 10. Initialization
 */

// =================
// 1. CONFIGURATION & CONSTANTS
// =================

const APP_CONFIG = {
    // Earning rates (can be easily modified)
    AD_REWARD: 5,
    TASK_REWARDS: {
        'social-like': 2,
        'share-app': 10,
        'rate-app': 15,
        'refer-friend': 25,
        'survey': 8,
        'install-app': 20
    },
    // Withdrawal settings
    MIN_WITHDRAWAL: 100,
    // Admin credentials (for demo purposes)
    ADMIN_EMAIL: 'admin@earnapp.com',
    ADMIN_PASSWORD: 'admin123',
    // API endpoints (for future backend integration)
    API_ENDPOINTS: {
        LOGIN: '/api/auth/login',
        REGISTER: '/api/auth/register',
        COMPLETE_TASK: '/api/tasks/complete',
        WATCH_AD: '/api/ads/complete',
        REQUEST_WITHDRAWAL: '/api/withdrawals/request',
        ADMIN_USERS: '/api/admin/users',
        ADMIN_WITHDRAWALS: '/api/admin/withdrawals'
    }
};

// Task completion cooldowns (in milliseconds)
const TASK_COOLDOWNS = {
    'social-like': 24 * 60 * 60 * 1000, // 24 hours
    'share-app': 24 * 60 * 60 * 1000,   // 24 hours
    'rate-app': 7 * 24 * 60 * 60 * 1000, // 7 days
    'refer-friend': 0,                    // No cooldown
    'survey': 6 * 60 * 60 * 1000,        // 6 hours
    'install-app': 24 * 60 * 60 * 1000,  // 24 hours
    'watch-ad': 10 * 60 * 1000           // 10 minutes
};

// =================
// 2. UTILITY FUNCTIONS
// =================

/**
 * Format currency amount
 * @param {number} amount 
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount) {
    return `₹${amount.toFixed(0)}`;
}

/**
 * Format date for display
 * @param {Date|string} date 
 * @returns {string} Formatted date string
 */
function formatDate(date) {
    const d = new Date(date);
    return d.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Generate unique ID
 * @returns {string} Unique ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Show success modal
 * @param {string} message 
 */
function showSuccess(message) {
    const modal = document.getElementById('success-modal');
    const messageEl = document.getElementById('success-message');
    messageEl.textContent = message;
    modal.classList.add('show');
}

/**
 * Show error modal
 * @param {string} message 
 */
function showError(message) {
    const modal = document.getElementById('error-modal');
    const messageEl = document.getElementById('error-message');
    messageEl.textContent = message;
    modal.classList.add('show');
}

/**
 * Hide modal
 * @param {string} modalId 
 */
function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('show');
}

/**
 * Check if task is on cooldown
 * @param {string} taskId 
 * @returns {boolean} True if on cooldown
 */
function isTaskOnCooldown(taskId) {
    const user = getCurrentUser();
    if (!user || !user.taskCompletions) return false;
    
    const lastCompletion = user.taskCompletions[taskId];
    if (!lastCompletion) return false;
    
    const cooldown = TASK_COOLDOWNS[taskId] || 0;
    const timeSinceCompletion = Date.now() - lastCompletion;
    
    return timeSinceCompletion < cooldown;
}

/**
 * Get remaining cooldown time
 * @param {string} taskId 
 * @returns {number} Remaining cooldown in milliseconds
 */
function getRemainingCooldown(taskId) {
    const user = getCurrentUser();
    if (!user || !user.taskCompletions) return 0;
    
    const lastCompletion = user.taskCompletions[taskId];
    if (!lastCompletion) return 0;
    
    const cooldown = TASK_COOLDOWNS[taskId] || 0;
    const timeSinceCompletion = Date.now() - lastCompletion;
    
    return Math.max(0, cooldown - timeSinceCompletion);
}

// =================
// 3. LOCALSTORAGE MANAGEMENT
// =================

/**
 * Save data to localStorage
 * @param {string} key 
 * @param {any} data 
 */
function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        showError('Error saving data. Please check your browser settings.');
    }
}

/**
 * Load data from localStorage
 * @param {string} key 
 * @returns {any} Parsed data or null
 */
function loadFromStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return null;
    }
}

/**
 * Initialize app data in localStorage
 */
function initializeAppData() {
    // Initialize users array if not exists
    if (!loadFromStorage('earnapp_users')) {
        saveToStorage('earnapp_users', []);
    }
    
    // Initialize withdrawals array if not exists
    if (!loadFromStorage('earnapp_withdrawals')) {
        saveToStorage('earnapp_withdrawals', []);
    }
    
    // Initialize current user if not exists
    if (!loadFromStorage('earnapp_current_user')) {
        saveToStorage('earnapp_current_user', null);
    }
}

// =================
// 4. AUTHENTICATION SYSTEM
// =================

/**
 * Register new user (Mock implementation)
 * @param {Object} userData 
 * @returns {Promise<Object>} User object or error
 */
async function registerUser(userData) {
    // TODO: Replace with actual API call
    // const response = await fetch(APP_CONFIG.API_ENDPOINTS.REGISTER, {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify(userData)
    // });
    
    // Mock implementation using localStorage
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const users = loadFromStorage('earnapp_users') || [];
            
            // Check if email already exists
            const existingUser = users.find(user => user.email === userData.email);
            if (existingUser) {
                reject({ message: 'Email already registered' });
                return;
            }
            
            // Create new user
            const newUser = {
                id: generateId(),
                name: userData.name,
                email: userData.email,
                phone: userData.phone,
                password: userData.password, // In real app, this would be hashed
                balance: 0,
                totalEarned: 0,
                tasksCompleted: 0,
                adsWatched: 0,
                joinedDate: new Date().toISOString(),
                taskCompletions: {},
                transactions: [],
                withdrawalRequests: []
            };
            
            users.push(newUser);
            saveToStorage('earnapp_users', users);
            
            resolve({
                success: true,
                user: {
                    id: newUser.id,
                    name: newUser.name,
                    email: newUser.email,
                    phone: newUser.phone,
                    balance: newUser.balance,
                    totalEarned: newUser.totalEarned,
                    tasksCompleted: newUser.tasksCompleted,
                    adsWatched: newUser.adsWatched,
                    joinedDate: newUser.joinedDate
                }
            });
        }, 1000); // Simulate network delay
    });
}

/**
 * Login user (Mock implementation)
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<Object>} User object or error
 */
async function loginUser(email, password) {
    // TODO: Replace with actual API call
    // const response = await fetch(APP_CONFIG.API_ENDPOINTS.LOGIN, {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ email, password })
    // });
    
    // Mock implementation using localStorage
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Check for admin login
            if (email === APP_CONFIG.ADMIN_EMAIL && password === APP_CONFIG.ADMIN_PASSWORD) {
                resolve({
                    success: true,
                    isAdmin: true,
                    user: {
                        id: 'admin',
                        name: 'Administrator',
                        email: APP_CONFIG.ADMIN_EMAIL,
                        isAdmin: true
                    }
                });
                return;
            }
            
            const users = loadFromStorage('earnapp_users') || [];
            const user = users.find(u => u.email === email && u.password === password);
            
            if (!user) {
                reject({ message: 'Invalid email or password' });
                return;
            }
            
            resolve({
                success: true,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    balance: user.balance,
                    totalEarned: user.totalEarned,
                    tasksCompleted: user.tasksCompleted,
                    adsWatched: user.adsWatched,
                    joinedDate: user.joinedDate
                }
            });
        }, 1000); // Simulate network delay
    });
}

/**
 * Get current logged-in user
 * @returns {Object|null} Current user or null
 */
function getCurrentUser() {
    return loadFromStorage('earnapp_current_user');
}

/**
 * Set current user
 * @param {Object} user 
 */
function setCurrentUser(user) {
    saveToStorage('earnapp_current_user', user);
}

/**
 * Logout current user
 */
function logoutUser() {
    saveToStorage('earnapp_current_user', null);
    showAuthSection();
}

/**
 * Update user data in storage
 * @param {Object} updatedUser 
 */
function updateUserInStorage(updatedUser) {
    const users = loadFromStorage('earnapp_users') || [];
    const userIndex = users.findIndex(u => u.id === updatedUser.id);
    
    if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...updatedUser };
        saveToStorage('earnapp_users', users);
        
        // Update current user if it's the same user
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.id === updatedUser.id) {
            setCurrentUser({ ...currentUser, ...updatedUser });
        }
    }
}

// =================
// 5. EARNING LOGIC
// =================

/**
 * Complete a task and award points (Mock implementation)
 * @param {string} taskId 
 * @returns {Promise<Object>} Result object
 */
async function completeTask(taskId) {
    // TODO: Replace with actual API call
    // const response = await fetch(APP_CONFIG.API_ENDPOINTS.COMPLETE_TASK, {
    //     method: 'POST',
    //     headers: { 
    //         'Content-Type': 'application/json',
    //         'Authorization': `Bearer ${userToken}`
    //     },
    //     body: JSON.stringify({ taskId })
    // });
    
    // Mock implementation
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = getCurrentUser();
            if (!user) {
                reject({ message: 'User not logged in' });
                return;
            }
            
            // Check if task is on cooldown
            if (isTaskOnCooldown(taskId)) {
                const remaining = getRemainingCooldown(taskId);
                const hours = Math.ceil(remaining / (60 * 60 * 1000));
                reject({ message: `Task can be completed again in ${hours} hours` });
                return;
            }
            
            const reward = APP_CONFIG.TASK_REWARDS[taskId];
            if (!reward) {
                reject({ message: 'Invalid task' });
                return;
            }
            
            // Update user data
            const users = loadFromStorage('earnapp_users') || [];
            const userIndex = users.findIndex(u => u.id === user.id);
            
            if (userIndex === -1) {
                reject({ message: 'User not found' });
                return;
            }
            
            const updatedUser = {
                ...users[userIndex],
                balance: users[userIndex].balance + reward,
                totalEarned: users[userIndex].totalEarned + reward,
                tasksCompleted: users[userIndex].tasksCompleted + 1,
                taskCompletions: {
                    ...users[userIndex].taskCompletions,
                    [taskId]: Date.now()
                }
            };
            
            // Add transaction
            const transaction = {
                id: generateId(),
                type: 'task_completion',
                taskId: taskId,
                amount: reward,
                date: new Date().toISOString(),
                description: `Task completed: ${getTaskName(taskId)}`
            };
            
            updatedUser.transactions = updatedUser.transactions || [];
            updatedUser.transactions.unshift(transaction);
            
            // Keep only last 50 transactions
            if (updatedUser.transactions.length > 50) {
                updatedUser.transactions = updatedUser.transactions.slice(0, 50);
            }
            
            users[userIndex] = updatedUser;
            saveToStorage('earnapp_users', users);
            
            // Update current user
            setCurrentUser({
                ...user,
                balance: updatedUser.balance,
                totalEarned: updatedUser.totalEarned,
                tasksCompleted: updatedUser.tasksCompleted
            });
            
            resolve({
                success: true,
                reward: reward,
                newBalance: updatedUser.balance,
                taskId: taskId
            });
        }, 1500); // Simulate task completion delay
    });
}

/**
 * Watch ad and get reward (Mock implementation)
 * @returns {Promise<Object>} Result object
 */
async function watchAd() {
    // TODO: Replace with AdMob integration
    // This is where you would integrate with AdMob SDK
    // Example:
    // const adReward = await showRewardedAd();
    // if (!adReward.success) return adReward;
    
    // Mock implementation
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = getCurrentUser();
            if (!user) {
                reject({ message: 'User not logged in' });
                return;
            }
            
            // Check if ad watching is on cooldown
            if (isTaskOnCooldown('watch-ad')) {
                const remaining = getRemainingCooldown('watch-ad');
                const minutes = Math.ceil(remaining / (60 * 1000));
                reject({ message: `Next ad available in ${minutes} minutes` });
                return;
            }
            
            const reward = APP_CONFIG.AD_REWARD;
            
            // Update user data
            const users = loadFromStorage('earnapp_users') || [];
            const userIndex = users.findIndex(u => u.id === user.id);
            
            if (userIndex === -1) {
                reject({ message: 'User not found' });
                return;
            }
            
            const updatedUser = {
                ...users[userIndex],
                balance: users[userIndex].balance + reward,
                totalEarned: users[userIndex].totalEarned + reward,
                adsWatched: users[userIndex].adsWatched + 1,
                taskCompletions: {
                    ...users[userIndex].taskCompletions,
                    'watch-ad': Date.now()
                }
            };
            
            // Add transaction
            const transaction = {
                id: generateId(),
                type: 'ad_reward',
                amount: reward,
                date: new Date().toISOString(),
                description: 'Rewarded video ad watched'
            };
            
            updatedUser.transactions = updatedUser.transactions || [];
            updatedUser.transactions.unshift(transaction);
            
            // Keep only last 50 transactions
            if (updatedUser.transactions.length > 50) {
                updatedUser.transactions = updatedUser.transactions.slice(0, 50);
            }
            
            users[userIndex] = updatedUser;
            saveToStorage('earnapp_users', users);
            
            // Update current user
            setCurrentUser({
                ...user,
                balance: updatedUser.balance,
                totalEarned: updatedUser.totalEarned,
                adsWatched: updatedUser.adsWatched
            });
            
            resolve({
                success: true,
                reward: reward,
                newBalance: updatedUser.balance
            });
        }, 3000); // Simulate ad watching time
    });
}

/**
 * Get task name by ID
 * @param {string} taskId 
 * @returns {string} Task name
 */
function getTaskName(taskId) {
    const taskNames = {
        'social-like': 'Social Media Like',
        'share-app': 'Share App',
        'rate-app': 'Rate App',
        'refer-friend': 'Refer Friend',
        'survey': 'Complete Survey',
        'install-app': 'Install App'
    };
    return taskNames[taskId] || 'Unknown Task';
}

// =================
// 6. WALLET & WITHDRAWAL SYSTEM
// =================

/**
 * Request withdrawal (Mock implementation)
 * @param {Object} withdrawalData 
 * @returns {Promise<Object>} Result object
 */
async function requestWithdrawal(withdrawalData) {
    // TODO: Replace with actual API call
    // const response = await fetch(APP_CONFIG.API_ENDPOINTS.REQUEST_WITHDRAWAL, {
    //     method: 'POST',
    //     headers: { 
    //         'Content-Type': 'application/json',
    //         'Authorization': `Bearer ${userToken}`
    //     },
    //     body: JSON.stringify(withdrawalData)
    // });
    
    // Mock implementation
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const user = getCurrentUser();
            if (!user) {
                reject({ message: 'User not logged in' });
                return;
            }
            
            const { amount, paymentMethod, paymentDetails } = withdrawalData;
            
            // Validation
            if (amount < APP_CONFIG.MIN_WITHDRAWAL) {
                reject({ message: `Minimum withdrawal amount is ${formatCurrency(APP_CONFIG.MIN_WITHDRAWAL)}` });
                return;
            }
            
            if (amount > user.balance) {
                reject({ message: 'Insufficient balance' });
                return;
            }
            
            if (!paymentDetails.trim()) {
                reject({ message: 'Payment details are required' });
                return;
            }
            
            // Check if user has pending withdrawal
            const withdrawals = loadFromStorage('earnapp_withdrawals') || [];
            const pendingWithdrawal = withdrawals.find(w => w.userId === user.id && w.status === 'pending');
            
            if (pendingWithdrawal) {
                reject({ message: 'You already have a pending withdrawal request' });
                return;
            }
            
            // Create withdrawal request
            const withdrawal = {
                id: generateId(),
                userId: user.id,
                userName: user.name,
                userEmail: user.email,
                amount: amount,
                paymentMethod: paymentMethod,
                paymentDetails: paymentDetails,
                status: 'pending',
                requestDate: new Date().toISOString(),
                processedDate: null
            };
            
            withdrawals.push(withdrawal);
            saveToStorage('earnapp_withdrawals', withdrawals);
            
            // Deduct amount from user balance
            const users = loadFromStorage('earnapp_users') || [];
            const userIndex = users.findIndex(u => u.id === user.id);
            
            if (userIndex !== -1) {
                users[userIndex].balance -= amount;
                
                // Add transaction
                const transaction = {
                    id: generateId(),
                    type: 'withdrawal_request',
                    amount: -amount,
                    date: new Date().toISOString(),
                    description: `Withdrawal request - ${paymentMethod}`,
                    withdrawalId: withdrawal.id
                };
                
                users[userIndex].transactions = users[userIndex].transactions || [];
                users[userIndex].transactions.unshift(transaction);
                
                saveToStorage('earnapp_users', users);
                
                // Update current user
                setCurrentUser({
                    ...user,
                    balance: users[userIndex].balance
                });
            }
            
            resolve({
                success: true,
                withdrawalId: withdrawal.id,
                newBalance: user.balance - amount
            });
        }, 1000);
    });
}

/**
 * Check if user can withdraw
 * @returns {boolean} True if user can withdraw
 */
function canUserWithdraw() {
    const user = getCurrentUser();
    if (!user) return false;
    
    const withdrawals = loadFromStorage('earnapp_withdrawals') || [];
    const pendingWithdrawal = withdrawals.find(w => w.userId === user.id && w.status === 'pending');
    
    return user.balance >= APP_CONFIG.MIN_WITHDRAWAL && !pendingWithdrawal;
}

/**
 * Check if user has pending withdrawal
 * @returns {boolean} True if user has pending withdrawal
 */
function hasPendingWithdrawal() {
    const user = getCurrentUser();
    if (!user) return false;
    
    const withdrawals = loadFromStorage('earnapp_withdrawals') || [];
    return withdrawals.some(w => w.userId === user.id && w.status === 'pending');
}

// =================
// 7. ADMIN PANEL
// =================

/**
 * Get all users (Admin function)
 * @returns {Array} Array of users
 */
function getAllUsers() {
    const users = loadFromStorage('earnapp_users') || [];
    return users.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        balance: user.balance,
        totalEarned: user.totalEarned,
        tasksCompleted: user.tasksCompleted,
        adsWatched: user.adsWatched,
        joinedDate: user.joinedDate
    }));
}

/**
 * Get all withdrawal requests (Admin function)
 * @returns {Array} Array of withdrawal requests
 */
function getAllWithdrawals() {
    return loadFromStorage('earnapp_withdrawals') || [];
}

/**
 * Process withdrawal request (Admin function)
 * @param {string} withdrawalId 
 * @param {string} status 
 * @returns {boolean} Success status
 */
function processWithdrawal(withdrawalId, status) {
    const withdrawals = loadFromStorage('earnapp_withdrawals') || [];
    const withdrawalIndex = withdrawals.findIndex(w => w.id === withdrawalId);
    
    if (withdrawalIndex === -1) return false;
    
    withdrawals[withdrawalIndex].status = status;
    withdrawals[withdrawalIndex].processedDate = new Date().toISOString();
    
    saveToStorage('earnapp_withdrawals', withdrawals);
    
    // If rejected, refund the amount to user
    if (status === 'rejected') {
        const withdrawal = withdrawals[withdrawalIndex];
        const users = loadFromStorage('earnapp_users') || [];
        const userIndex = users.findIndex(u => u.id === withdrawal.userId);
        
        if (userIndex !== -1) {
            users[userIndex].balance += withdrawal.amount;
            
            // Add refund transaction
            const transaction = {
                id: generateId(),
                type: 'withdrawal_refund',
                amount: withdrawal.amount,
                date: new Date().toISOString(),
                description: 'Withdrawal request rejected - amount refunded',
                withdrawalId: withdrawal.id
            };
            
            users[userIndex].transactions = users[userIndex].transactions || [];
            users[userIndex].transactions.unshift(transaction);
            
            saveToStorage('earnapp_users', users);
        }
    }
    
    return true;
}

/**
 * Get admin statistics
 * @returns {Object} Admin stats
 */
function getAdminStats() {
    const users = getAllUsers();
    const withdrawals = getAllWithdrawals();
    
    const totalUsers = users.length;
    const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending').length;
    const totalPayouts = withdrawals
        .filter(w => w.status === 'approved')
        .reduce((sum, w) => sum + w.amount, 0);
    
    return {
        totalUsers,
        pendingWithdrawals,
        totalPayouts
    };
}

// =================
// 8. UI MANAGEMENT
// =================

/**
 * Show authentication section
 */
function showAuthSection() {
    document.getElementById('auth-section').style.display = 'block';
    document.getElementById('dashboard-section').style.display = 'none';
    document.getElementById('admin-section').style.display = 'none';
    document.getElementById('logout-btn').style.display = 'none';
    document.querySelector('.admin-access').style.display = 'none';
}

/**
 * Show dashboard section
 */
function showDashboard() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('dashboard-section').style.display = 'block';
    document.getElementById('admin-section').style.display = 'none';
    document.getElementById('logout-btn').style.display = 'block';
    
    // Show admin access for demo (in real app, this would be role-based)
    document.querySelector('.admin-access').style.display = 'block';
    
    updateDashboardUI();
}

/**
 * Show admin section
 */
function showAdminPanel() {
    document.getElementById('auth-section').style.display = 'none';
    document.getElementById('dashboard-section').style.display = 'none';
    document.getElementById('admin-section').style.display = 'block';
    document.getElementById('logout-btn').style.display = 'none';
    document.querySelector('.admin-access').style.display = 'none';
    
    updateAdminUI();
}

/**
 * Update dashboard UI with user data
 */
function updateDashboardUI() {
    const user = getCurrentUser();
    if (!user) return;
    
    // Update user info
    document.getElementById('user-name').textContent = user.name;
    document.getElementById('profile-name').textContent = user.name;
    document.getElementById('profile-email').textContent = user.email;
    document.getElementById('profile-phone').textContent = user.phone || 'Not provided';
    document.getElementById('member-since').textContent = formatDate(user.joinedDate);
    
    // Update balance display
    document.getElementById('balance-amount').textContent = formatCurrency(user.balance);
    
    // Update wallet stats
    document.getElementById('total-earned').textContent = formatCurrency(user.totalEarned);
    document.getElementById('tasks-completed').textContent = user.tasksCompleted;
    document.getElementById('ads-watched').textContent = user.adsWatched;
    
    // Update withdrawal section
    updateWithdrawalSection();
    
    // Update transaction history
    updateTransactionHistory();
    
    // Update task buttons
    updateTaskButtons();
    
    // Update ad button
    updateAdButton();
}

/**
 * Update withdrawal section visibility and status
 */
function updateWithdrawalSection() {
    const user = getCurrentUser();
    if (!user) return;
    
    const withdrawalCard = document.getElementById('withdrawal-card');
    const withdrawalPending = document.getElementById('withdrawal-pending');
    
    if (hasPendingWithdrawal()) {
        withdrawalCard.style.display = 'none';
        withdrawalPending.style.display = 'block';
    } else if (user.balance >= APP_CONFIG.MIN_WITHDRAWAL) {
        withdrawalCard.style.display = 'block';
        withdrawalPending.style.display = 'none';
        
        // Set max withdrawal amount
        const withdrawalAmountInput = document.getElementById('withdrawal-amount');
        withdrawalAmountInput.max = user.balance;
        withdrawalAmountInput.placeholder = `Min: ${APP_CONFIG.MIN_WITHDRAWAL}, Max: ${user.balance}`;
    } else {
        withdrawalCard.style.display = 'none';
        withdrawalPending.style.display = 'none';
    }
}

/**
 * Update transaction history
 */
function updateTransactionHistory() {
    const user = getCurrentUser();
    if (!user) return;
    
    const users = loadFromStorage('earnapp_users') || [];
    const fullUser = users.find(u => u.id === user.id);
    
    if (!fullUser || !fullUser.transactions) {
        document.getElementById('transaction-list').innerHTML = '<p>No transactions yet</p>';
        return;
    }
    
    const transactionList = document.getElementById('transaction-list');
    transactionList.innerHTML = '';
    
    fullUser.transactions.slice(0, 10).forEach(transaction => {
        const transactionItem = document.createElement('div');
        transactionItem.className = 'transaction-item';
        
        const isPositive = transaction.amount > 0;
        const amountClass = isPositive ? 'positive' : 'negative';
        const amountPrefix = isPositive ? '+' : '';
        
        transactionItem.innerHTML = `
            <div class="transaction-info">
                <h5>${transaction.description}</h5>
                <p>${formatDate(transaction.date)}</p>
            </div>
            <div class="transaction-amount ${amountClass}">
                ${amountPrefix}${formatCurrency(Math.abs(transaction.amount))}
            </div>
        `;
        
        transactionList.appendChild(transactionItem);
    });
}

/**
 * Update task buttons based on cooldowns
 */
function updateTaskButtons() {
    const taskButtons = document.querySelectorAll('.btn-task');
    
    taskButtons.forEach(button => {
        const taskId = button.getAttribute('data-task');
        
        if (isTaskOnCooldown(taskId)) {
            button.disabled = true;
            const remaining = getRemainingCooldown(taskId);
            const hours = Math.ceil(remaining / (60 * 60 * 1000));
            button.innerHTML = `<i class="fas fa-clock"></i> ${hours}h`;
        } else {
            button.disabled = false;
            button.innerHTML = 'Complete';
        }
    });
}

/**
 * Update ad button based on cooldown
 */
function updateAdButton() {
    const adButton = document.getElementById('watch-ad-btn');
    
    if (isTaskOnCooldown('watch-ad')) {
        adButton.disabled = true;
        const remaining = getRemainingCooldown('watch-ad');
        const minutes = Math.ceil(remaining / (60 * 1000));
        adButton.innerHTML = `<i class="fas fa-clock"></i> ${minutes}m`;
    } else {
        adButton.disabled = false;
        adButton.innerHTML = '<i class="fas fa-play"></i> Watch Ad';
    }
}

/**
 * Update admin UI with data
 */
function updateAdminUI() {
    const stats = getAdminStats();
    
    // Update stats
    document.getElementById('total-users').textContent = stats.totalUsers;
    document.getElementById('pending-withdrawals').textContent = stats.pendingWithdrawals;
    document.getElementById('total-payouts').textContent = formatCurrency(stats.totalPayouts);
    
    // Update users table
    updateUsersTable();
    
    // Update withdrawals table
    updateWithdrawalsTable();
}

/**
 * Update users table in admin panel
 */
function updateUsersTable() {
    const users = getAllUsers();
    const tbody = document.getElementById('users-table-body');
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${formatCurrency(user.balance)}</td>
            <td>${formatDate(user.joinedDate)}</td>
            <td>
                <button class="btn btn-secondary" style="padding: 0.25rem 0.75rem; font-size: 0.8rem;" onclick="viewUserDetails('${user.id}')">
                    View Details
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

/**
 * Update withdrawals table in admin panel
 */
function updateWithdrawalsTable() {
    const withdrawals = getAllWithdrawals();
    const tbody = document.getElementById('withdrawals-table-body');
    tbody.innerHTML = '';
    
    withdrawals.forEach(withdrawal => {
        const row = document.createElement('tr');
        const statusClass = `status-${withdrawal.status}`;
        
        row.innerHTML = `
            <td>${withdrawal.userName}</td>
            <td>${formatCurrency(withdrawal.amount)}</td>
            <td>${withdrawal.paymentMethod.toUpperCase()}</td>
            <td>${withdrawal.paymentDetails}</td>
            <td>${formatDate(withdrawal.requestDate)}</td>
            <td><span class="status-badge ${statusClass}">${withdrawal.status.toUpperCase()}</span></td>
            <td>
                ${withdrawal.status === 'pending' ? `
                    <button class="btn btn-primary" style="padding: 0.25rem 0.75rem; font-size: 0.8rem; margin-right: 0.5rem;" onclick="processWithdrawalRequest('${withdrawal.id}', 'approved')">
                        Approve
                    </button>
                    <button class="btn btn-secondary" style="padding: 0.25rem 0.75rem; font-size: 0.8rem;" onclick="processWithdrawalRequest('${withdrawal.id}', 'rejected')">
                        Reject
                    </button>
                ` : '-'}
            </td>
        `;
        tbody.appendChild(row);
    });
}

/**
 * Toggle mobile navigation
 */
function toggleMobileNav() {
    const navList = document.getElementById('nav-list');
    navList.classList.toggle('active');
}

/**
 * Handle navigation clicks
 * @param {string} section 
 */
function handleNavigation(section) {
    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Add active class to clicked link
    event.target.classList.add('active');
    
    // Show/hide sections based on navigation
    const sections = ['earn-section', 'wallet-section', 'profile-section'];
    sections.forEach(sectionId => {
        const element = document.getElementById(sectionId);
        if (sectionId === `${section}-section`) {
            element.style.display = 'block';
        } else {
            element.style.display = 'none';
        }
    });
    
    // Close mobile nav
    document.getElementById('nav-list').classList.remove('active');
}

// =================
// 9. EVENT LISTENERS
// =================

/**
 * Initialize all event listeners
 */
function initializeEventListeners() {
    // Authentication form handlers
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // Auth form switching
    document.getElementById('show-register').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('login-form').style.display = 'none';
        document.getElementById('register-form').style.display = 'block';
    });
    
    document.getElementById('show-login').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('register-form').style.display = 'none';
        document.getElementById('login-form').style.display = 'block';
    });
    
    // Navigation handlers
    document.getElementById('nav-toggle').addEventListener('click', toggleMobileNav);
    document.getElementById('logout-btn').addEventListener('click', logoutUser);
    
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('href').substring(1);
            handleNavigation(section);
        });
    });
    
    // Task buttons
    document.querySelectorAll('.btn-task').forEach(button => {
        button.addEventListener('click', handleTaskCompletion);
    });
    
    // Ad button
    document.getElementById('watch-ad-btn').addEventListener('click', handleAdWatch);
    
    // Withdrawal form
    document.getElementById('request-withdrawal-btn').addEventListener('click', handleWithdrawalRequest);
    
    // Admin panel
    document.getElementById('admin-access-btn').addEventListener('click', showAdminPanel);
    document.getElementById('admin-logout').addEventListener('click', showDashboard);
    
    // Modal close buttons
    document.getElementById('success-ok').addEventListener('click', () => hideModal('success-modal'));
    document.getElementById('error-ok').addEventListener('click', () => hideModal('error-modal'));
    
    // Close modals when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    });
}

// =================
// EVENT HANDLERS
// =================

/**
 * Handle login form submission
 * @param {Event} e 
 */
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        showError('Please fill in all fields');
        return;
    }
    
    try {
        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
        submitBtn.disabled = true;
        
        const result = await loginUser(email, password);
        
        if (result.success) {
            setCurrentUser(result.user);
            
            if (result.isAdmin) {
                showAdminPanel();
            } else {
                showDashboard();
            }
            
            showSuccess('Login successful!');
        }
    } catch (error) {
        showError(error.message || 'Login failed');
    } finally {
        // Reset button state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.innerHTML = 'Login';
        submitBtn.disabled = false;
    }
}

/**
 * Handle register form submission
 * @param {Event} e 
 */
async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const phone = document.getElementById('register-phone').value;
    
    if (!name || !email || !password || !phone) {
        showError('Please fill in all fields');
        return;
    }
    
    if (password.length < 6) {
        showError('Password must be at least 6 characters long');
        return;
    }
    
    try {
        // Show loading state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registering...';
        submitBtn.disabled = true;
        
        const result = await registerUser({ name, email, password, phone });
        
        if (result.success) {
            setCurrentUser(result.user);
            showDashboard();
            showSuccess('Registration successful! Welcome to EarnApp!');
        }
    } catch (error) {
        showError(error.message || 'Registration failed');
    } finally {
        // Reset button state
        const submitBtn = e.target.querySelector('button[type="submit"]');
        submitBtn.innerHTML = 'Register';
        submitBtn.disabled = false;
    }
}

/**
 * Handle task completion
 * @param {Event} e 
 */
async function handleTaskCompletion(e) {
    const button = e.target.closest('.btn-task');
    const taskId = button.getAttribute('data-task');
    const reward = parseInt(button.getAttribute('data-reward'));
    
    if (button.disabled) return;
    
    try {
        // Show loading state
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        button.disabled = true;
        
        const result = await completeTask(taskId);
        
        if (result.success) {
            showSuccess(`Task completed! You earned ${formatCurrency(result.reward)}`);
            updateDashboardUI();
        }
    } catch (error) {
        showError(error.message || 'Task completion failed');
        updateTaskButtons(); // Reset button state
    }
}

/**
 * Handle ad watching
 * @param {Event} e 
 */
async function handleAdWatch(e) {
    const button = e.target.closest('.btn-ad');
    
    if (button.disabled) return;
    
    try {
        // Show loading state
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading Ad...';
        button.disabled = true;
        
        // Simulate ad loading and watching
        setTimeout(async () => {
            button.innerHTML = '<i class="fas fa-play"></i> Watching...';
            
            try {
                const result = await watchAd();
                
                if (result.success) {
                    showSuccess(`Ad completed! You earned ${formatCurrency(result.reward)}`);
                    updateDashboardUI();
                }
            } catch (error) {
                showError(error.message || 'Ad watching failed');
                updateAdButton(); // Reset button state
            }
        }, 1000);
        
    } catch (error) {
        showError(error.message || 'Ad loading failed');
        updateAdButton(); // Reset button state
    }
}

/**
 * Handle withdrawal request
 * @param {Event} e 
 */
async function handleWithdrawalRequest(e) {
    const amount = parseFloat(document.getElementById('withdrawal-amount').value);
    const paymentMethod = document.getElementById('payment-method').value;
    const paymentDetails = document.getElementById('payment-details').value;
    
    if (!amount || amount < APP_CONFIG.MIN_WITHDRAWAL) {
        showError(`Minimum withdrawal amount is ${formatCurrency(APP_CONFIG.MIN_WITHDRAWAL)}`);
        return;
    }
    
    if (!paymentDetails.trim()) {
        showError('Please enter your payment details');
        return;
    }
    
    try {
        // Show loading state
        const button = e.target;
        const originalText = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        button.disabled = true;
        
        const result = await requestWithdrawal({
            amount,
            paymentMethod,
            paymentDetails
        });
        
        if (result.success) {
            showSuccess('Withdrawal request submitted successfully!');
            updateDashboardUI();
            
            // Reset form
            document.getElementById('withdrawal-amount').value = '';
            document.getElementById('payment-details').value = '';
        }
    } catch (error) {
        showError(error.message || 'Withdrawal request failed');
    } finally {
        // Reset button state
        const button = e.target;
        button.innerHTML = '<i class="fas fa-paper-plane"></i> Request Withdrawal';
        button.disabled = false;
    }
}

// =================
// ADMIN FUNCTIONS
// =================

/**
 * View user details (Admin function)
 * @param {string} userId 
 */
function viewUserDetails(userId) {
    const users = loadFromStorage('earnapp_users') || [];
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        showError('User not found');
        return;
    }
    
    const details = `
        Name: ${user.name}
        Email: ${user.email}
        Phone: ${user.phone || 'Not provided'}
        Balance: ${formatCurrency(user.balance)}
        Total Earned: ${formatCurrency(user.totalEarned)}
        Tasks Completed: ${user.tasksCompleted}
        Ads Watched: ${user.adsWatched}
        Joined: ${formatDate(user.joinedDate)}
    `;
    
    alert(details); // In a real app, this would be a proper modal
}

/**
 * Process withdrawal request (Admin function)
 * @param {string} withdrawalId 
 * @param {string} status 
 */
function processWithdrawalRequest(withdrawalId, status) {
    const success = processWithdrawal(withdrawalId, status);
    
    if (success) {
        const action = status === 'approved' ? 'approved' : 'rejected';
        showSuccess(`Withdrawal request ${action} successfully`);
        updateAdminUI();
    } else {
        showError('Failed to process withdrawal request');
    }
}

// =================
// 10. INITIALIZATION
// =================

/**
 * Initialize the application
 */
function initializeApp() {
    // Initialize app data
    initializeAppData();
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Check if user is already logged in
    const currentUser = getCurrentUser();
    if (currentUser) {
        if (currentUser.isAdmin) {
            showAdminPanel();
        } else {
            showDashboard();
        }
    } else {
        showAuthSection();
    }
    
    // Hide loading screen
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.classList.add('hidden');
        
        // Remove loading screen after animation
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
    }, 2000);
    
    // Update task buttons and ad button every minute
    setInterval(() => {
        if (getCurrentUser() && document.getElementById('dashboard-section').style.display !== 'none') {
            updateTaskButtons();
            updateAdButton();
        }
    }, 60000);
    
    console.log('EarnApp initialized successfully!');
    console.log('Admin login: admin@earnapp.com / admin123');
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);