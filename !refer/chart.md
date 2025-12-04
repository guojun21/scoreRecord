<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Modern SaaS CRM Dashboard</title>
    <link rel="stylesheet" href="styles.css">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/apexcharts"></script>
</head>
<body>
    <div class="dashboard">
        <header>
            <div class="logo-container">
                <img src="logo.svg" alt="Company Logo" class="logo">
                <h1>SaaS CRM Dashboard</h1>
            </div>
            <div class="controls">
                <div class="date-range">
                    <button id="date-range-btn">Last 30 days</button>
                </div>
                <button id="customize-dashboard" class="icon-button" title="Customize Dashboard">
                    <i class="fas fa-cog"></i>
                </button>
                <button id="toggle-theme" class="icon-button" title="Toggle Theme">
                    <i class="fas fa-moon"></i>
                </button>
            </div>
        </header>
        <nav>
            <ul>
                <li><a href="#overview" class="active">Overview</a></li>
                <li><a href="#acquisition">Acquisition</a></li>
                <li><a href="#revenue">Revenue</a></li>
                <li><a href="#retention">Retention</a></li>
                <li><a href="#product-usage">Product Usage</a></li>
                <li><a href="#support">Support</a></li>
            </ul>
        </nav>
        <main>
            <section id="overview">
                <h2>Overview</h2>
                <div class="metrics-grid">
                    <div class="metric-card" id="new-customers">
                        <h3>New Customers</h3>
                        <p class="metric-value">0</p>
                        <p class="metric-trend">+0% vs last period</p>
                    </div>
                    <div class="metric-card" id="mrr">
                        <h3>MRR</h3>
                        <p class="metric-value">$0</p>
                        <p class="metric-trend">+0% vs last period</p>
                    </div>
                    <div class="metric-card" id="churn-rate">
                        <h3>Churn Rate</h3>
                        <p class="metric-value">0%</p>
                        <p class="metric-trend">+0% vs last period</p>
                    </div>
                    <div class="metric-card" id="cac">
                        <h3>CAC</h3>
                        <p class="metric-value">$0</p>
                        <p class="metric-trend">+0% vs last period</p>
                    </div>
                </div>
                <div class="chart-container">
                    <h3>Key Metrics Trend</h3>
                    <div id="key-metrics-chart"></div>
                  
                </div>
            </section>
            
            <!-- Other sections (acquisition, revenue, retention, product-usage, support) follow a similar structure -->
            
        </main>
    </div>
    <script src="dashboard.js"></script>
</body>
</html>


/* styles.css */

:root {
    --primary-color: #4477AA;
    --secondary-color: #999999;
    --background-color: #f5f7fa;
    --card-background: #ffffff;
    --text-color: #333333;
    --border-color: #e0e0e0;
}

body {
    font-family: 'Roboto', sans-serif;
    margin: 0;
    padding: 0;
    background-color: var(--background-color);
    color: var(--text-color);
    transition: background-color 0.3s ease;
}

.dashboard {
    max-width: 1400px;
    margin: 0 auto;
    padding: 20px;
}

header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.logo-container {
    display: flex;
    align-items: center;
}

.logo {
    width: 40px;
    height: 40px;
    margin-right: 10px;
}

h1, h2, h3 {
    margin: 0;
    font-weight: 500;
}

.controls {
    display: flex;
    align-items: center;
}

.icon-button {
    background: none;
    border: none;
    font-size: 1.2rem;
    color: var(--text-color);
    cursor: pointer;
    margin-left: 15px;
    transition: color 0.3s ease;
}

.icon-button:hover {
    color: var(--primary-color);
}

nav ul {
    display: flex;
    list-style-type: none;
    padding: 0;
    margin: 0 0 20px 0;
    border-bottom: 1px solid var(--border-color);
}

nav li {
    margin-right: 20px;
}

nav a {
    text-decoration: none;
    color: var(--text-color);
    padding: 10px 0;
    display: inline-block;
    border-bottom: 2px solid transparent;
    transition: border-color 0.3s ease;
}

nav a.active, nav a:hover {
    border-bottom-color: var(--primary-color);
}

.metrics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-bottom: 20px;
}

.metric-card {
    background-color: var(--card-background);
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.metric-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
}

.metric-value {
    font-size: 24px;
    font-weight: bold;
    color: var(--primary-color);
    margin: 10px 0 5px;
}

.metric-trend {
    font-size: 14px;
    color: var(--secondary-color);
}

.chart-container {
    background-color: var(--card-background);
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    margin-bottom: 20px;
}

/* Dark theme */
body.dark-theme {
    --background-color: #1a1a1a;
    --card-background: #2c2c2c;
    --text-color: #f0f0f0;
    --border-color: #444444;
}

/* Animations */
@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.metric-card.animate {
    animation: fadeInUp 0.5s ease forwards;
}

/* Responsive design */
@media (max-width: 768px) {
    .metrics-grid {
        grid-template-columns: 1fr;
    }
    
    nav ul {
        flex-wrap: wrap;
    }
    
    nav li {
        margin-bottom: 10px;
    }
}




// Example of implementing micro-interactions
const buttons = document.querySelectorAll('.interactive-button');
buttons.forEach(button => {
  button.addEventListener('mouseenter', () => {
    button.classList.add('pulse');
  });
  button.addEventListener('mouseleave', () => {
    button.classList.remove('pulse');
  });
});

// Example of implementing real-time updates
function setupRealTimeUpdates() {
  const updateInterval = 30000; // 30 seconds
  setInterval(() => {
    fetchLatestData().then(data => {
      updateDashboard(data);
      showUpdateNotification();
    });
  }, updateInterval);
}

// Example of implementing keyboard navigation
function setupKeyboardNavigation() {
  const focusableElements = document.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    }
  });
}

// Example of implementing reduced motion
function setupReducedMotion() {
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  function handleReducedMotion(e) {
    if (e.matches) {
      // Disable animations
      document.body.classList.add('reduced-motion');
    } else {
      // Enable animations
      document.body.classList.remove('reduced-motion');
    }
  }
  mediaQuery.addListener(handleReducedMotion);
  handleReducedMotion(mediaQuery);
}

// Initialize new features
setupRealTimeUpdates();
setupKeyboardNavigation();
setupReducedMotion();

// dashboard.js

const sampleData = {
    newCustomers: {
        current: 150,
        previous: 120,
        trend: 25
    },
    mrr: {
        current: 50000,
        previous: 45000,
        trend: 11.11
    },
    churnRate: {
        current: 2.5,
        previous: 3.0,
        trend: -16.67
    },
    cac: {
        current: 500,
        previous: 550,
        trend: -9.09
    },
    keyMetrics: [
        { date: '2023-01-01', newCustomers: 100, mrr: 40000, churnRate: 3.0, cac: 600 },
        { date: '2023-02-01', newCustomers: 110, mrr: 42000, churnRate: 2.8, cac: 580 },
        { date: '2023-03-01', newCustomers: 120, mrr: 44000, churnRate: 2.7, cac: 560 },
        { date: '2023-04-01', newCustomers: 130, mrr: 46000, churnRate: 2.6, cac: 540 },
        { date: '2023-05-01', newCustomers: 140, mrr: 48000, churnRate: 2.5, cac: 520 },
        { date: '2023-06-01', newCustomers: 150, mrr: 50000, churnRate: 2.5, cac: 500 }
    ],
    revenueByPlan: [
        { plan: 'Basic', revenue: 15000 },
        { plan: 'Pro', revenue: 25000 },
        { plan: 'Enterprise', revenue: 10000 }
    ],
    customerSatisfaction: [
        { aspect: 'Ease of Use', score: 4.2 },
        { aspect: 'Features', score: 4.0 },
        { aspect: 'Support', score: 4.5 },
        { aspect: 'Value for Money', score: 4.1 },
        { aspect: 'Overall', score: 4.2 }
    ]
};

function initializeDashboard() {
    updateMetrics();
    createCharts();
    setupInteractivity();
    setupModernUIFeatures();
}

function updateMetrics() {
    updateMetricCard('new-customers', sampleData.newCustomers.current, sampleData.newCustomers.trend);
    updateMetricCard('mrr', sampleData.mrr.current, sampleData.mrr.trend, '$');
    updateMetricCard('churn-rate', sampleData.churnRate.current, sampleData.churnRate.trend, '', '%');
    updateMetricCard('cac', sampleData.cac.current, sampleData.cac.trend, '$');
}

function updateMetricCard(id, value, trend, prefix = '', suffix = '') {
    const card = document.getElementById(id);
    card.querySelector('.metric-value').textContent = `${prefix}${value.toLocaleString()}${suffix}`;
    const trendElement = card.querySelector('.metric-trend');
    trendElement.textContent = `${trend >= 0 ? '+' : ''}${trend.toFixed(2)}% vs last period`;
    trendElement.classList.add(trend >= 0 ? 'positive' : 'negative');
}

function createCharts() {
    createKeyMetricsChart();
    createRevenueByPlanChart();
    createCustomerSatisfactionChart();
}

function createKeyMetricsChart() {
    const options = {
        chart: {
            type: 'line',
            height: 350,
            animations: {
                enabled: true,
                easing: 'easeinout',
                speed: 800,
                animateGradually: {
                    enabled: true,
                    delay: 150
                },
                dynamicAnimation: {
                    enabled: true,
                    speed: 350
                }
            }
        },
        series: [
            {
                name: 'New Customers',
                data: sampleData.keyMetrics.map(item => item.newCustomers)
            },
            {
                name: 'MRR',
                data: sampleData.keyMetrics.map(item => item.mrr)
            },
            {
                name: 'Churn Rate',
                data: sampleData.keyMetrics.map(item => item.churnRate)
            },
            {
                name: 'CAC',
                data: sampleData.keyMetrics.map(item => item.cac)
            }
        ],
        xaxis: {
            categories: sampleData.keyMetrics.map(item => item.date),
            type: 'datetime'
        },
        yaxis: [
            {
                title: {
                    text: 'New Customers'
                },
            },
            {
                opposite: true,
                title: {
                    text: 'MRR ($)'
                }
            }
        ],
        colors: ['#4477AA', '#66CCEE', '#228833', '#CCBB44'],
        stroke: {
            curve: 'smooth',
            width: 2
        },
        legend: {
            position: 'top'
        },
        tooltip: {
            shared: true,
            intersect: false,
            y: {
                formatter: function (value, { seriesIndex }) {
                    if (seriesIndex === 1) return `$${value.toLocaleString()}`;
                    if (seriesIndex === 2) return `${value.toFixed(2)}%`;
                    if (seriesIndex === 3) return `$${value.toLocaleString()}`;
                    return value;
                }
            }
        }
    };

    const chart = new ApexCharts(document.querySelector("#key-metrics-chart"), options);
    chart.render();
}

function createRevenueByPlanChart() {
    const options = {
        chart: {
            type: 'donut',
            height: 350
        },
        series: sampleData.revenueByPlan.map(item => item.revenue),
        labels: sampleData.revenueByPlan.map(item => item.plan),
        colors: ['#4477AA', '#66CCEE', '#228833'],
        legend: {
            position: 'bottom'
        },
        tooltip: {
            y: {
                formatter: function (value) {
                    return `$${value.toLocaleString()}`;
                }
            }
        },
        plotOptions: {
            pie: {
                donut: {
                    labels: {
                        show: true,
                        total: {
                            show: true,
                            label: 'Total Revenue',
                            formatter: function (w) {
                                return `$${w.globals.seriesTotals.reduce((a, b) => a + b, 0).toLocaleString()}`;
                            }
                        }
                    }
                }
            }
        }
    };

    const chart = new ApexCharts(document.querySelector("#revenue-by-plan-chart"), options);
    chart.render();
}

function createCustomerSatisfactionChart() {
    const options = {
        chart: {
            type: 'radar',
            height: 350
        },
        series: [{
            name: 'Satisfaction Score',
            data: sampleData.customerSatisfaction.map(item => item.score)
        }],
        labels: sampleData.customerSatisfaction.map(item => item.aspect),
        colors: ['#4477AA'],
        markers: {
            size: 4,
            colors: ['#fff'],
            strokeColor: '#4477AA',
            strokeWidth: 2,
        },
        tooltip: {
            y: {
                formatter: function (value) {
                    return value.toFixed(1);
                }
            }
        },
        yaxis: {
            show: false,
            min: 0,
            max: 5
        }
    };

    const chart = new ApexCharts(document.querySelector("#customer-satisfaction-chart"), options);
    chart.render();
}

function setupInteractivity() {
    // Implement interactivity features here
}

function setupModernUIFeatures() {
    setupThemeToggle();
    setupSmoothScrolling();
    setupMetricCardAnimations();
}

// ... (rest of the code remains the same)

initializeDashboard();
