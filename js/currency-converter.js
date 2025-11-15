document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const amountInput = document.getElementById('amount');
    const fromCurrencySelect = document.getElementById('fromCurrency');
    const toCurrencySelect = document.getElementById('toCurrency');
    const swapBtn = document.getElementById('swapCurrencies');
    const convertBtn = document.getElementById('convertBtn');
    const resultContainer = document.getElementById('result');
    const rateInfo = document.getElementById('rateInfo');
    const rateChange = document.getElementById('rateChange');
    const lastUpdated = document.getElementById('lastUpdated');
    const updateTimer = document.getElementById('updateTimer');
    const invertRateBtn = document.getElementById('invertRate');
    const favoriteBtn = document.getElementById('favoriteBtn');
    const historyBtn = document.getElementById('historyBtn');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const periodBtns = document.querySelectorAll('.period-btn');
    const favoritesList = document.querySelector('.favorites-list');
    const historyList = document.querySelector('.history-list');
    
    // State
    let exchangeRates = {};
    let lastUpdateTime = null;
    let countdownInterval = null;
    let chart = null;
    let favorites = JSON.parse(localStorage.getItem('currencyFavorites')) || [];
    let history = JSON.parse(localStorage.getItem('conversionHistory')) || [];
    
    // API Configuration
    const API_KEY = 'YOUR_EXCHANGE_RATE_API_KEY'; // Replace with your API key
    const BASE_URL = 'https://v6.exchangerate-api.com/v6';
    const DEFAULT_FROM = 'USD';
    const DEFAULT_TO = 'EUR';
    
    // Initialize the application
    async function init() {
        setupEventListeners();
        await loadCurrencies();
        await fetchExchangeRates();
        updateFavoritesList();
        updateHistoryList();
        startCountdown();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Convert button click
        convertBtn.addEventListener('click', convert);
        
        // Swap currencies
        swapBtn.addEventListener('click', swapCurrencies);
        
        // Invert rate display
        invertRateBtn.addEventListener('click', invertRateDisplay);
        
        // Add to favorites
        favoriteBtn.addEventListener('click', toggleFavorite);
        
        // Tab switching
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => switchTab(btn.dataset.tab));
        });
        
        // Period buttons for charts
        periodBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelector('.period-btn.active').classList.remove('active');
                btn.classList.add('active');
                // In a real app, you would fetch historical data for the selected period
                updateChart('7d'); // Default to 7 days for demo
            });
        });
        
        // Amount input - allow only numbers and one decimal point
        amountInput.addEventListener('keydown', function(e) {
            if (!((e.key >= '0' && e.key <= '9') || e.key === '.' || e.key === 'Backspace' || e.key === 'Delete' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab')) {
                e.preventDefault();
            }
            
            // Allow only one decimal point
            if (e.key === '.' && this.value.includes('.')) {
                e.preventDefault();
            }
        });
        
        // Convert on Enter key
        amountInput.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                convert();
            }
        });
        
        // Initialize Select2 for currency dropdowns
        $(document).ready(function() {
            $('.currency-select').select2({
                templateResult: formatCurrency,
                templateSelection: formatCurrency,
                width: '100%',
                dropdownAutoWidth: true,
                minimumResultsForSearch: 6
            });
            
            // Trigger conversion when currency changes
            $('.currency-select').on('change', convert);
        });
    }
    
    // Format currency for Select2 dropdown
    function formatCurrency(currency) {
        if (!currency.id) return currency.text;
        const $span = document.createElement('span');
        $span.textContent = `${currency.id} - ${currency.text}`;
        return $span;
    }
    
    // Load available currencies
    async function loadCurrencies() {
        try {
            // In a real app, you would fetch this from your API
            const currencies = [
                { code: 'USD', name: 'US Dollar' },
                { code: 'EUR', name: 'Euro' },
                { code: 'GBP', name: 'British Pound' },
                { code: 'JPY', name: 'Japanese Yen' },
                { code: 'AUD', name: 'Australian Dollar' },
                { code: 'CAD', name: 'Canadian Dollar' },
                { code: 'CHF', name: 'Swiss Franc' },
                { code: 'CNY', name: 'Chinese Yuan' },
                { code: 'INR', name: 'Indian Rupee' },
                { code: 'SGD', name: 'Singapore Dollar' },
                { code: 'NZD', name: 'New Zealand Dollar' },
                { code: 'MXN', name: 'Mexican Peso' },
                { code: 'ZAR', name: 'South African Rand' },
                { code: 'BRL', name: 'Brazilian Real' },
                { code: 'RUB', name: 'Russian Ruble' },
                { code: 'HKD', name: 'Hong Kong Dollar' },
                { code: 'SEK', name: 'Swedish Krona' },
                { code: 'NOK', name: 'Norwegian Krone' },
                { code: 'KRW', name: 'South Korean Won' },
                { code: 'TRY', name: 'Turkish Lira' },
                { code: 'BTC', name: 'Bitcoin' },
                { code: 'ETH', name: 'Ethereum' }
            ];
            
            // Populate dropdowns
            currencies.forEach(currency => {
                const option1 = document.createElement('option');
                option1.value = currency.code;
                option1.textContent = `${currency.code} - ${currency.name}`;
                
                const option2 = option1.cloneNode(true);
                
                fromCurrencySelect.appendChild(option1);
                toCurrencySelect.appendChild(option2);
                
                // Set default selections
                if (currency.code === DEFAULT_FROM) {
                    option1.selected = true;
                }
                if (currency.code === DEFAULT_TO) {
                    option2.selected = true;
                }
            });
            
            // Trigger Select2 update
            $(fromCurrencySelect).trigger('change');
            $(toCurrencySelect).trigger('change');
            
        } catch (error) {
            console.error('Error loading currencies:', error);
            showError('Failed to load currencies. Please try again later.');
        }
    }
    
    // Fetch exchange rates from API
    async function fetchExchangeRates() {
        try {
            showLoading(true);
            
            // In a real app, you would make an API call like this:
            // const response = await fetch(`${BASE_URL}/${API_KEY}/latest/USD`);
            // const data = await response.json();
            
            // For demo purposes, we'll use mock data
            const data = {
                result: 'success',
                base_code: 'USD',
                conversion_rates: {
                    USD: 1,
                    EUR: 0.92,
                    GBP: 0.79,
                    JPY: 151.23,
                    AUD: 1.52,
                    CAD: 1.37,
                    CHF: 0.89,
                    CNY: 7.23,
                    INR: 83.45,
                    SGD: 1.35,
                    NZD: 1.67,
                    MXN: 16.78,
                    ZAR: 18.92,
                    BRL: 5.04,
                    RUB: 92.45,
                    HKD: 7.83,
                    SEK: 10.67,
                    NOK: 10.78,
                    KRW: 1356.78,
                    TRY: 32.12,
                    BTC: 0.000015,
                    ETH: 0.00024
                },
                time_last_update_utc: new Date().toUTCString()
            };
            
            if (data.result === 'success') {
                exchangeRates = data.conversion_rates;
                lastUpdateTime = new Date(data.time_last_update_utc);
                updateLastUpdated();
                convert();
                updateChart('7d');
            } else {
                throw new Error('Failed to fetch exchange rates');
            }
            
        } catch (error) {
            console.error('Error fetching exchange rates:', error);
            showError('Failed to fetch exchange rates. Using default rates.');
            
            // Fallback to default rates
            exchangeRates = {
                USD: 1,
                EUR: 0.92,
                GBP: 0.79,
                JPY: 151.23,
                AUD: 1.52,
                CAD: 1.37
            };
            lastUpdateTime = new Date();
            updateLastUpdated();
            convert();
        } finally {
            showLoading(false);
        }
    }
    
    // Convert currencies
    function convert() {
        const amount = parseFloat(amountInput.value) || 0;
        const fromCurrency = fromCurrencySelect.value;
        const toCurrency = toCurrencySelect.value;
        
        if (fromCurrency === toCurrency) {
            showResult(amount, fromCurrency, toCurrency, 1);
            return;
        }
        
        // In a real app, you would use the exchange rates from the API
        // For demo, we'll use the mock rates
        const fromRate = exchangeRates[fromCurrency] || 1;
        const toRate = exchangeRates[toCurrency] || 1;
        const rate = toRate / fromRate;
        const result = amount * rate;
        
        showResult(result, fromCurrency, toCurrency, rate);
        addToHistory(amount, fromCurrency, toCurrency, result, rate);
        updateFavoritesButton();
    }
    
    // Display the conversion result
    function showResult(result, fromCurrency, toCurrency, rate) {
        const formattedResult = formatCurrencyValue(result, toCurrency);
        const formattedRate = formatCurrencyValue(1, fromCurrency) + ' = ' + formatCurrencyValue(rate, toCurrency);
        
        resultContainer.innerHTML = `
            <div class="result-amount">${formattedResult}</div>
            <div class="conversion-rate">${formattedRate}</div>
        `;
        
        // Update rate info
        rateInfo.textContent = `1 ${fromCurrency} = ${rate.toFixed(6)} ${toCurrency}`;
        
        // Simulate rate change for demo
        const change = (Math.random() * 0.5) * (Math.random() > 0.5 ? 1 : -1);
        const changeElement = rateChange.querySelector('span');
        
        if (change > 0) {
            rateChange.className = 'rate-change up';
            rateChange.innerHTML = `<i class="fas fa-arrow-up"></i> <span>+${change.toFixed(2)}% (24h)</span>`;
        } else {
            rateChange.className = 'rate-change down';
            rateChange.innerHTML = `<i class="fas fa-arrow-down"></i> <span>${change.toFixed(2)}% (24h)</span>`;
        }
    }
    
    // Format currency value with proper symbols and formatting
    function formatCurrencyValue(amount, currency) {
        // In a real app, you would use Intl.NumberFormat with proper locale settings
        const formatter = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 6
        });
        
        // For demo, we'll handle a few common currencies
        const symbols = {
            'USD': '$',
            'EUR': '€',
            'GBP': '£',
            'JPY': '¥',
            'AUD': 'A$',
            'CAD': 'C$',
            'INR': '₹',
            'CNY': '¥',
            'BTC': '₿',
            'ETH': 'Ξ'
        };
        
        const symbol = symbols[currency] || (currency + ' ');
        
        // Format the number with proper decimal places
        let formatted;
        if (currency === 'BTC' || currency === 'ETH') {
            formatted = amount.toFixed(8).replace(/\.?0+$/, '');
        } else if (['JPY', 'KRW', 'VND'].includes(currency)) {
            formatted = Math.round(amount).toLocaleString();
        } else {
            formatted = amount.toFixed(2);
        }
        
        return `${symbol}${formatted}`;
    }
    
    // Swap the from and to currencies
    function swapCurrencies() {
        const temp = fromCurrencySelect.value;
        fromCurrencySelect.value = toCurrencySelect.value;
        toCurrencySelect.value = temp;
        
        // Trigger Select2 update
        $(fromCurrencySelect).trigger('change');
        $(toCurrencySelect).trigger('change');
        
        convert();
    }
    
    // Invert the rate display
    function invertRateDisplay() {
        const rateText = rateInfo.textContent;
        if (rateText.includes('=')) {
            const [from, to] = rateText.split('=').map(s => s.trim());
            rateInfo.textContent = `1 ${to.split(' ')[1]} = ${(1 / parseFloat(rateText.split(' ')[2])).toFixed(6)} ${from.split(' ')[1]}`;
        }
    }
    
    // Toggle favorite status
    function toggleFavorite() {
        const fromCurrency = fromCurrencySelect.value;
        const toCurrency = toCurrencySelect.value;
        const pair = `${fromCurrency}_${toCurrency}`;
        
        const index = favorites.indexOf(pair);
        if (index === -1) {
            favorites.unshift(pair);
            if (favorites.length > 10) favorites.pop(); // Limit to 10 favorites
            favoriteBtn.innerHTML = '<i class="fas fa-star"></i>';
            favoriteBtn.title = 'Remove from favorites';
            favoriteBtn.classList.add('active');
        } else {
            favorites.splice(index, 1);
            favoriteBtn.innerHTML = '<i class="far fa-star"></i>';
            favoriteBtn.title = 'Add to favorites';
            favoriteBtn.classList.remove('active');
        }
        
        localStorage.setItem('currencyFavorites', JSON.stringify(favorites));
        updateFavoritesList();
    }
    
    // Update the favorites button state
    function updateFavoritesButton() {
        const fromCurrency = fromCurrencySelect.value;
        const toCurrency = toCurrencySelect.value;
        const pair = `${fromCurrency}_${toCurrency}`;
        
        if (favorites.includes(pair)) {
            favoriteBtn.innerHTML = '<i class="fas fa-star"></i>';
            favoriteBtn.title = 'Remove from favorites';
            favoriteBtn.classList.add('active');
        } else {
            favoriteBtn.innerHTML = '<i class="far fa-star"></i>';
            favoriteBtn.title = 'Add to favorites';
            favoriteBtn.classList.remove('active');
        }
    }
    
    // Add conversion to history
    function addToHistory(amount, fromCurrency, toCurrency, result, rate) {
        const entry = {
            id: Date.now(),
            amount,
            fromCurrency,
            toCurrency,
            result,
            rate,
            timestamp: new Date().toISOString()
        };
        
        history.unshift(entry);
        if (history.length > 20) history.pop(); // Limit to 20 entries
        
        localStorage.setItem('conversionHistory', JSON.stringify(history));
        updateHistoryList();
    }
    
    // Update the favorites list in the UI
    function updateFavoritesList() {
        if (favorites.length === 0) {
            favoritesList.innerHTML = `
                <div class="empty-state">
                    <i class="far fa-star"></i>
                    <h4>No favorites yet</h4>
                    <p>Click the star button to add currency pairs to your favorites</p>
                </div>
            `;
            return;
        }
        
        let html = '<div class="favorites-grid">';
        
        favorites.forEach(pair => {
            const [from, to] = pair.split('_');
            const rate = exchangeRates[to] / exchangeRates[from] || 0;
            
            html += `
                <div class="favorite-item" data-pair="${pair}">
                    <div class="favorite-pair">
                        <span class="from">1 ${from}</span>
                        <i class="fas fa-exchange-alt"></i>
                        <span class="to">${rate.toFixed(6)} ${to}</span>
                    </div>
                    <div class="favorite-actions">
                        <button class="btn-text use-favorite" title="Use this pair">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn-text remove-favorite" title="Remove from favorites">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        favoritesList.innerHTML = html;
        
        // Add event listeners to favorite items
        document.querySelectorAll('.use-favorite').forEach(btn => {
            btn.addEventListener('click', function() {
                const pair = this.closest('.favorite-item').dataset.pair;
                const [from, to] = pair.split('_');
                
                fromCurrencySelect.value = from;
                toCurrencySelect.value = to;
                
                // Trigger Select2 update
                $(fromCurrencySelect).trigger('change');
                $(toCurrencySelect).trigger('change');
                
                convert();
                switchTab('charts');
            });
        });
        
        document.querySelectorAll('.remove-favorite').forEach(btn => {
            btn.addEventListener('click', function() {
                const pair = this.closest('.favorite-item').dataset.pair;
                const index = favorites.indexOf(pair);
                
                if (index !== -1) {
                    favorites.splice(index, 1);
                    localStorage.setItem('currencyFavorites', JSON.stringify(favorites));
                    updateFavoritesList();
                    updateFavoritesButton();
                }
            });
        });
    }
    
    // Update the history list in the UI
    function updateHistoryList() {
        if (history.length === 0) {
            historyList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-history"></i>
                    <h4>No conversion history</h4>
                    <p>Your conversion history will appear here</p>
                </div>
            `;
            return;
        }
        
        let html = '<div class="history-grid">';
        
        history.slice(0, 10).forEach(entry => {
            const date = new Date(entry.timestamp);
            const formattedDate = date.toLocaleString();
            
            html += `
                <div class="history-item" data-id="${entry.id}">
                    <div class="history-details">
                        <div class="history-amount">${formatCurrencyValue(entry.amount, entry.fromCurrency)}</div>
                        <div class="history-conversion">
                            <i class="fas fa-exchange-alt"></i>
                            <span>${formatCurrencyValue(entry.result, entry.toCurrency)}</span>
                        </div>
                        <div class="history-rate">1 ${entry.fromCurrency} = ${entry.rate.toFixed(6)} ${entry.toCurrency}</div>
                        <div class="history-time">${formattedDate}</div>
                    </div>
                    <div class="history-actions">
                        <button class="btn-text use-history" title="Use this conversion">
                            <i class="fas fa-redo"></i>
                        </button>
                        <button class="btn-text delete-history" title="Delete from history">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        historyList.innerHTML = html;
        
        // Add event listeners to history items
        document.querySelectorAll('.use-history').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.closest('.history-item').dataset.id);
                const entry = history.find(item => item.id === id);
                
                if (entry) {
                    amountInput.value = entry.amount;
                    fromCurrencySelect.value = entry.fromCurrency;
                    toCurrencySelect.value = entry.toCurrency;
                    
                    // Trigger Select2 update
                    $(fromCurrencySelect).trigger('change');
                    $(toCurrencySelect).trigger('change');
                    
                    convert();
                    switchTab('charts');
                }
            });
        });
        
        document.querySelectorAll('.delete-history').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.closest('.history-item').dataset.id);
                history = history.filter(item => item.id !== id);
                localStorage.setItem('conversionHistory', JSON.stringify(history));
                updateHistoryList();
            });
        });
    }
    
    // Switch between tabs
    function switchTab(tabName) {
        // Hide all tab contents
        tabContents.forEach(content => {
            content.classList.remove('active');
        });
        
        // Deactivate all tab buttons
        tabBtns.forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Activate the selected tab
        document.getElementById(`${tabName}Tab`).classList.add('active');
        document.querySelector(`.tab-btn[data-tab="${tabName}"]`).classList.add('active');
        
        // Update chart if switching to charts tab
        if (tabName === 'charts') {
            updateChart('7d');
        }
    }
    
    // Update the chart with historical data
    function updateChart(period) {
        const ctx = document.createElement('canvas');
        const chartContainer = document.getElementById('rateChart');
        
        // Clear previous chart
        chartContainer.innerHTML = '';
        chartContainer.appendChild(ctx);
        
        // In a real app, you would fetch historical data from an API
        // For demo, we'll generate some random data
        const labels = [];
        const data = [];
        
        let days = 7;
        if (period === '1m') days = 30;
        else if (period === '3m') days = 90;
        else if (period === '1y') days = 365;
        
        const today = new Date();
        const fromCurrency = fromCurrencySelect.value;
        const toCurrency = toCurrencySelect.value;
        
        // Generate labels and data
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            
            // Format date for label
            const month = date.toLocaleString('default', { month: 'short' });
            const day = date.getDate();
            labels.push(`${month} ${day}`);
            
            // Generate random rate around the current rate
            const baseRate = (exchangeRates[toCurrency] / exchangeRates[fromCurrency]) || 1;
            const randomFactor = 1 + (Math.random() * 0.02 - 0.01); // +/- 1%
            data.push(baseRate * randomFactor);
        }
        
        // Create the chart
        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `${fromCurrency} to ${toCurrency} Exchange Rate`,
                    data: data,
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    borderWidth: 2,
                    pointRadius: 2,
                    pointHoverRadius: 5,
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function(context) {
                                return `1 ${fromCurrency} = ${context.raw.toFixed(6)} ${toCurrency}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(4);
                            }
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }
    
    // Update the last updated time
    function updateLastUpdated() {
        if (!lastUpdateTime) return;
        
        const options = { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true
        };
        
        const formattedTime = lastUpdateTime.toLocaleString('en-US', options);
        lastUpdated.innerHTML = `<i class="far fa-clock"></i> Last updated: ${formattedTime}`;
    }
    
    // Start the countdown timer for rate updates
    function startCountdown() {
        const updateInterval = 5 * 60; // 5 minutes in seconds
        let secondsLeft = updateInterval;
        
        updateTimer.textContent = formatTime(secondsLeft);
        
        countdownInterval = setInterval(() => {
            secondsLeft--;
            
            if (secondsLeft <= 0) {
                secondsLeft = updateInterval;
                fetchExchangeRates();
            }
            
            updateTimer.textContent = formatTime(secondsLeft);
        }, 1000);
    }
    
    // Format time in MM:SS format
    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    // Show loading state
    function showLoading(isLoading) {
        if (isLoading) {
            resultContainer.innerHTML = `
                <div class="loading-spinner">
                    <div class="spinner"></div>
                    <span>Updating rates...</span>
                </div>
            `;
        }
    }
    
    // Show error message
    function showError(message) {
        resultContainer.innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <span>${message}</span>
            </div>
        `;
    }
    
    // Initialize the app
    init();
});
