# EarnApp - Responsive Earning Application

A modern, responsive earning application built with HTML, CSS, and JavaScript that allows users to complete tasks, watch ads, and earn money with a comprehensive admin panel.

## 🌟 Features

### User Features
- **User Authentication**: Register and login with mock authentication system
- **Task Completion**: Complete various tasks to earn rewards (₹2-₹25 per task)
- **Ad Watching**: Watch rewarded video ads (₹5 per ad with 10-minute cooldown)
- **Wallet System**: Track balance, earnings, and transaction history
- **Withdrawal System**: Request withdrawals after reaching ₹100 minimum
- **Responsive Design**: Mobile-first design that works on all devices
- **Real-time Updates**: Balance and UI updates in real-time

### Admin Features
- **User Management**: View all registered users and their statistics
- **Withdrawal Processing**: Approve or reject withdrawal requests
- **Statistics Dashboard**: Overview of total users, pending withdrawals, and payouts
- **Admin Panel**: Separate interface for administrative tasks

### Technical Features
- **localStorage Persistence**: All data stored locally for demo purposes
- **API-Ready Structure**: Code organized for easy backend integration
- **SEO Optimized**: Proper meta tags and semantic HTML
- **Accessibility**: WCAG compliant with proper focus states
- **Modern CSS**: Uses CSS Grid, Flexbox, and modern styling techniques

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- Local web server (optional but recommended)

### Installation

1. **Clone or download** the project files to your local machine

2. **File Structure**:
   ```
   earnapp/
   ├── index.html          # Main HTML file
   ├── styles.css          # CSS styles
   ├── script.js           # JavaScript logic
   └── README.md           # This file
   ```

3. **Run the application**:
   - **Option 1**: Double-click `index.html` to open in browser
   - **Option 2**: Use a local server (recommended):
     ```bash
     # Using Python
     python -m http.server 8000
     
     # Using Node.js
     npx http-server
     
     # Using PHP
     php -S localhost:8000
     ```

4. **Access the application**:
   - Open your browser and navigate to `http://localhost:8000`
   - The app will show a loading screen, then the login/register interface

## 💰 How to Use

### For Users

1. **Registration**:
   - Click "Register here" on the login page
   - Fill in your details (name, email, password, phone)
   - Click "Register" to create your account

2. **Login**:
   - Enter your email and password
   - Click "Login" to access the dashboard
   - **Demo Credentials**:
     - User: `user@demo.com` / `demo123`
     - Admin: `admin@earnapp.com` / `admin123`

3. **Earning Money**:
   - **Watch Ads**: Click "Watch Ad" to earn ₹5 (10-minute cooldown)
   - **Complete Tasks**: Choose from various tasks with different rewards:
     - Like Social Media Post: ₹2 (24h cooldown)
     - Share App: ₹10 (12h cooldown)
     - Rate Our App: ₹15 (7 days cooldown)
     - Refer a Friend: ₹25 (24h cooldown)
     - Complete Survey: ₹8 (6h cooldown)
     - Install Partner App: ₹20 (24h cooldown)

4. **Withdrawal**:
   - Navigate to the "Wallet" section
   - Once you have ₹100+, the withdrawal form will appear
   - Enter amount, payment method, and details
   - Submit your withdrawal request

### For Admins

1. **Admin Access**:
   - Login with: `admin@earnapp.com` / `admin123`
   - Or use the floating admin button (demo feature)

2. **Managing Users**:
   - View all registered users
   - See user statistics and details
   - Monitor user activity

3. **Processing Withdrawals**:
   - Review pending withdrawal requests
   - Approve or reject requests with optional notes
   - View processing history

## 🛠️ Configuration

### Earning Rates
Edit the `APP_CONFIG` object in `script.js`:

```javascript
const APP_CONFIG = {
    AD_REWARD: 5,           // Reward for watching ads
    TASK_REWARDS: {
        'social-like': 2,
        'share-app': 10,
        'rate-app': 15,
        'refer-friend': 25,
        'survey': 8,
        'install-app': 20
    },
    MIN_WITHDRAWAL: 100,    // Minimum withdrawal amount
};
```

### Task Cooldowns
Modify cooldown periods in `TASK_COOLDOWNS`:

```javascript
const TASK_COOLDOWNS = {
    'social-like': 24 * 60 * 60 * 1000,  // 24 hours
    'watch-ad': 10 * 60 * 1000,          // 10 minutes
    // Add more as needed
};
```

## 🔧 Backend Integration

The application is structured for easy backend integration:

### API Endpoints
Replace mock functions with actual API calls:

```javascript
// Example: Replace registerUser function
async function registerUser(userData) {
    const response = await fetch(APP_CONFIG.API_ENDPOINTS.REGISTER, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    });
    return await response.json();
}
```

### Database Schema
Suggested database tables:

```sql
-- Users table
CREATE TABLE users (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    balance DECIMAL(10,2) DEFAULT 0,
    total_earned DECIMAL(10,2) DEFAULT 0,
    tasks_completed INT DEFAULT 0,
    ads_watched INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions table
CREATE TABLE transactions (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    type ENUM('task_completion', 'ad_reward', 'withdrawal_request', 'withdrawal_refund'),
    amount DECIMAL(10,2) NOT NULL,
    description TEXT,
    task_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Withdrawals table
CREATE TABLE withdrawals (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    payment_details TEXT NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Task completions table
CREATE TABLE task_completions (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    task_id VARCHAR(50) NOT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Firebase Integration
For Firebase integration:

1. **Install Firebase SDK**:
   ```html
   <script src="https://www.gstatic.com/firebasejs/9.0.0/firebase-app.js"></script>
   <script src="https://www.gstatic.com/firebasejs/9.0.0/firebase-auth.js"></script>
   <script src="https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore.js"></script>
   ```

2. **Replace localStorage functions** with Firebase calls
3. **Update authentication** to use Firebase Auth
4. **Use Firestore** for data persistence

### AdMob Integration
Replace the mock ad function:

```javascript
// Replace watchAd function with AdMob
async function watchAd() {
    return new Promise((resolve, reject) => {
        // Initialize AdMob rewarded ad
        const rewardedAd = new google.ads.RewardedAd('YOUR_AD_UNIT_ID');
        
        rewardedAd.load().then(() => {
            return rewardedAd.show();
        }).then((reward) => {
            // User watched the ad successfully
            resolve({
                success: true,
                reward: APP_CONFIG.AD_REWARD
            });
        }).catch((error) => {
            reject({ message: 'Ad failed to load or show' });
        });
    });
}
```

## 📱 Mobile Responsiveness

The app is built with mobile-first design:

- **Breakpoints**:
  - Mobile: < 480px
  - Tablet: 481px - 768px
  - Desktop: > 768px

- **Features**:
  - Touch-friendly buttons
  - Responsive navigation menu
  - Optimized layouts for all screen sizes
  - Proper viewport settings

## 🎨 Customization

### Styling
- **Colors**: Modify CSS custom properties in `styles.css`
- **Fonts**: Change font family in the CSS base styles
- **Layout**: Adjust grid and flexbox properties

### Branding
- **Logo**: Replace the coin icon in navigation
- **App Name**: Change "EarnApp" throughout the code
- **Color Scheme**: Update the gradient and accent colors

## 🔒 Security Considerations

**Note**: This is a demo application. For production use:

1. **Authentication**: Implement proper password hashing
2. **Validation**: Add server-side validation
3. **Rate Limiting**: Implement API rate limiting
4. **HTTPS**: Use HTTPS for all communications
5. **Input Sanitization**: Sanitize all user inputs
6. **Session Management**: Implement proper session handling

## 🐛 Troubleshooting

### Common Issues

1. **localStorage not working**:
   - Ensure you're not in private/incognito mode
   - Check browser settings for localStorage permissions

2. **Styles not loading**:
   - Verify file paths are correct
   - Check browser console for errors

3. **JavaScript errors**:
   - Open browser developer tools
   - Check console for error messages

### Browser Compatibility
- **Chrome**: ✅ Fully supported
- **Firefox**: ✅ Fully supported
- **Safari**: ✅ Fully supported
- **Edge**: ✅ Fully supported
- **Internet Explorer**: ❌ Not supported

## 📈 Performance

The application is optimized for performance:

- **Lazy Loading**: Images and content loaded as needed
- **Minimal Dependencies**: Only Font Awesome for icons
- **Efficient DOM Manipulation**: Minimal reflows and repaints
- **LocalStorage Optimization**: Efficient data storage and retrieval

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 Support

For support and questions:

- Create an issue in the project repository
- Contact: [your-email@example.com]

## 🚀 Future Enhancements

- [ ] Push notifications for new tasks
- [ ] Referral system implementation
- [ ] Social media integration
- [ ] Multi-language support
- [ ] Dark mode theme
- [ ] Progressive Web App (PWA) features
- [ ] Real-time chat support
- [ ] Advanced analytics dashboard

## 🎯 Key Features Implemented

✅ **Complete Authentication System**
- User registration and login
- Password validation
- Session management
- Demo user accounts

✅ **Task Management System**
- 6 different task types with varying rewards
- Cooldown periods for each task
- Real-time task availability updates
- Progress tracking

✅ **Ad Watching Feature**
- Simulated ad watching experience
- Reward distribution
- Cooldown management
- Timer display

✅ **Wallet & Transaction System**
- Real-time balance updates
- Transaction history
- Withdrawal requests
- Payment method selection

✅ **Admin Panel**
- User management dashboard
- Withdrawal processing
- Statistics overview
- Data tables with sorting

✅ **Responsive Design**
- Mobile-first approach
- Touch-friendly interface
- Cross-device compatibility
- Modern UI/UX

✅ **Real-time Updates**
- Live balance updates
- Instant notifications
- Dynamic UI changes
- Progress indicators

---

**Made with ❤️ for the earning app community**

**Demo is now ready! Visit http://localhost:8000 to test the application.**