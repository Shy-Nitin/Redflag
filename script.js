let isMonitoring = true;
let transactionCount = 0;
let fraudCount = 0;
let fraudChart;

// Initialize chart with modern styling
const ctx = document.getElementById('fraudChart').getContext('2d');
fraudChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
        labels: ['Legitimate', 'Fraudulent'],
        datasets: [{
            data: [100, 0],
            backgroundColor: ['#00d4aa', '#ff6b6b'],
            borderWidth: 0,
            hoverBackgroundColor: ['#00b894', '#ee5a52']
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    font: {
                        size: 12,
                        weight: '500'
                    }
                }
            }
        },
        cutout: '70%'
    }
});

// Sample transaction data with Indian names and businesses
const merchants = ['Flipkart', 'Amazon India', 'Swiggy', 'Zomato', 'Paytm Mall', 'Big Bazaar', 'Reliance Fresh', 'BookMyShow', 'Ola Cabs', 'Indian Oil', 'HDFC Bank', 'SBI', 'Cafe Coffee Day', 'Dominos India', 'PVR Cinemas'];
const locations = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Kanpur', 'Nagpur', 'Indore', 'Thane', 'Bhopal'];
const users = ['Arjun_Kumar', 'Priya_Sharma', 'Rahul_Singh', 'Ananya_Gupta', 'Vikram_Patel', 'Sneha_Reddy', 'Amit_Joshi', 'Kavya_Nair', 'Rohan_Agarwal', 'Meera_Shah', 'Karan_Mehta', 'Ishika_Verma', 'Aditya_Rao', 'Pooja_Chopra', 'Siddharth_Iyer'];

function generateTransaction() {
    const isFraud = Math.random() < 0.15; // 15% chance of fraud
    const amount = isFraud ? 
        (Math.random() * 200000 + 50000).toFixed(2) : // Higher amounts for fraud (₹50K-₹2.5L)
        (Math.random() * 25000 + 500).toFixed(2);     // Normal amounts (₹500-₹25K)
    
    const location = locations[Math.floor(Math.random() * locations.length)];
    const merchant = merchants[Math.floor(Math.random() * merchants.length)];
    const user = users[Math.floor(Math.random() * users.length)];
    const time = new Date().toLocaleTimeString();
    
    let riskFactors = [];
    let riskLevel = 'low';
    
    if (isFraud) {
        riskLevel = 'high';
        if (amount > 50000) riskFactors.push('Unusually high transaction amount (>₹50,000)');
        if (Math.random() > 0.5) riskFactors.push('Transaction from new geographic location');
        if (Math.random() > 0.7) riskFactors.push('Multiple transactions in short time period');
        if (Math.random() > 0.6) riskFactors.push('Unusual merchant category for this user profile');
        if (Math.random() > 0.8) riskFactors.push('Transaction during unusual hours');
    } else if (amount > 10000) {
        riskLevel = Math.random() > 0.7 ? 'medium' : 'low';
        if (riskLevel === 'medium') {
            riskFactors.push('Amount higher than usual spending pattern');
        }
    }

    return {
        id: 'TXN' + Date.now(),
        amount,
        location,
        merchant,
        user,
        time,
        isFraud,
        riskLevel,
        riskFactors
    };
}

function addTransactionToFeed(transaction) {
    const feed = document.getElementById('transactionFeed');
    
    // Remove placeholder if it exists
    if (feed.children.length === 1 && feed.children[0].style.textAlign === 'center') {
        feed.innerHTML = '';
    }

    const transactionDiv = document.createElement('div');
    transactionDiv.className = `transaction ${transaction.isFraud ? 'fraud' : ''}`;
    
    let explanationHTML = '';
    if (transaction.isFraud && transaction.riskFactors.length > 0) {
        explanationHTML = `
            <div class="explanation">
                <h4>🧠 AI Explanation - Why this was flagged:</h4>
                <ul>
                    ${transaction.riskFactors.map(factor => `<li>${factor}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    transactionDiv.innerHTML = `
        <div class="transaction-header">
            <span><strong>${transaction.id}</strong></span>
            <span class="risk-score ${transaction.riskLevel}">${transaction.riskLevel.toUpperCase()} RISK</span>
        </div>
        <div class="transaction-details">
            <div><strong>Amount:</strong> ₹${transaction.amount}</div>
            <div><strong>Merchant:</strong> ${transaction.merchant}</div>
            <div><strong>User:</strong> ${transaction.user}</div>
            <div><strong>Location:</strong> ${transaction.location}</div>
            <div><strong>Time:</strong> ${transaction.time}</div>
            <div><strong>Status:</strong> ${transaction.isFraud ? '❌ FRAUD DETECTED' : '✅ Legitimate'}</div>
        </div>
        ${explanationHTML}
    `;

    feed.insertBefore(transactionDiv, feed.firstChild);

    // Keep only last 10 transactions
    while (feed.children.length > 10) {
        feed.removeChild(feed.lastChild);
    }

    // Update statistics
    transactionCount++;
    if (transaction.isFraud) {
        fraudCount++;
        addCommunityAlert(transaction);
    }
    updateStats();
}

function addCommunityAlert(transaction) {
    const alerts = document.getElementById('communityAlerts');
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert-item';
    alertDiv.style.animation = 'slideIn 0.5s ease-out';
    
    alertDiv.innerHTML = `
        <div class="alert-header">
            <span class="alert-icon">🚨</span>
            <strong>FRAUD ALERT</strong>
        </div>
        <p>Fraud detected at ${transaction.merchant} in ${transaction.location}. Similar users in this region should be cautious of high-value transactions.</p>
    `;

    alerts.insertBefore(alertDiv, alerts.firstChild);

    // Keep only last 5 alerts
    while (alerts.children.length > 5) {
        alerts.removeChild(alerts.lastChild);
    }
}

function updateStats() {
    document.getElementById('totalTransactions').textContent = transactionCount;
    document.getElementById('fraudCount').textContent = fraudCount;
    
    const rate = transactionCount > 0 ? ((fraudCount / transactionCount) * 100).toFixed(1) : 0;
    document.getElementById('fraudRate').textContent = rate + '%';

    // Update chart with modern colors
    fraudChart.data.datasets[0].data = [transactionCount - fraudCount, fraudCount];
    fraudChart.data.datasets[0].backgroundColor = ['#00d4aa', '#ff6b6b'];
    fraudChart.update();
}

function toggleMonitoring() {
    const btn = document.getElementById('toggleBtn');
    const dot = document.querySelector('.status-dot');
    const status = document.querySelector('.status-indicator span');
    
    isMonitoring = !isMonitoring;
    
    if (isMonitoring) {
        btn.textContent = 'Stop Monitoring';
        btn.className = 'btn';
        dot.style.background = '#00d4aa';
        dot.style.boxShadow = '0 0 10px rgba(0, 212, 170, 0.5)';
        status.textContent = 'System Active - Monitoring Transactions';
    } else {
        btn.textContent = 'Start Monitoring';
        btn.className = 'btn stop';
        dot.style.background = '#95a5a6';
        dot.style.boxShadow = 'none';
        status.textContent = 'System Paused';
    }
}

// Simulate real-time transactions
function simulateTransactions() {
    if (isMonitoring) {
        const transaction = generateTransaction();
        addTransactionToFeed(transaction);
    }
    
    // Random interval between 1-4 seconds
    setTimeout(simulateTransactions, Math.random() * 3000 + 1000);
}

// Start simulation
setTimeout(simulateTransactions, 2000);