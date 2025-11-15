document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const distributionButtons = document.querySelectorAll('.distribution-btn');
    const distributionParams = document.querySelectorAll('.distribution-params');
    const probTypeRadios = document.querySelectorAll('input[name="prob-type"]');
    const xValueInput = document.getElementById('x-value');
    const x2ValueGroup = document.getElementById('x2-value-group');
    const x2ValueInput = document.getElementById('x2-value');
    const calculateBtn = document.getElementById('calculate');
    const resultContent = document.getElementById('result-content');
    const resultPlaceholder = document.querySelector('.result-placeholder');
    const probabilityResult = document.getElementById('probability-result');
    const probabilityPercent = document.getElementById('probability-percent');
    const formulaDisplay = document.getElementById('formula-display');
    
    // Chart initialization
    const ctx = document.getElementById('probabilityChart').getContext('2d');
    let probabilityChart = null;
    
    // Current distribution state
    let currentDistribution = 'binomial';
    
    // Initialize the calculator
    function init() {
        setupEventListeners();
        updateProbabilityTypeUI();
        calculateProbability();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Distribution buttons
        distributionButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                currentDistribution = btn.dataset.distribution;
                updateDistributionUI();
                calculateProbability();
            });
        });
        
        // Probability type radios
        probTypeRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                updateProbabilityTypeUI();
                calculateProbability();
            });
        });
        
        // Input fields
        const inputFields = [
            ...document.querySelectorAll('input[type="number"]'),
            ...document.querySelectorAll('input[type="radio"]')
        ];
        
        inputFields.forEach(input => {
            input.addEventListener('input', calculateProbability);
        });
        
        // Calculate button
        calculateBtn.addEventListener('click', calculateProbability);
        
        // Window scroll for header effect
        window.addEventListener('scroll', handleScroll);
    }
    
    // Update UI when distribution changes
    function updateDistributionUI() {
        // Update active button
        distributionButtons.forEach(btn => {
            if (btn.dataset.distribution === currentDistribution) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Update visible parameters
        distributionParams.forEach(param => {
            if (param.id === `${currentDistribution}-params`) {
                param.classList.add('active');
            } else {
                param.classList.remove('active');
            }
        });
        
        // Update input constraints based on distribution
        updateInputConstraints();
    }
    
    // Update UI when probability type changes
    function updateProbabilityTypeUI() {
        const selectedType = document.querySelector('input[name="prob-type"]:checked').value;
        
        // Show/hide second x-value input for between probability
        if (selectedType === 'between') {
            x2ValueGroup.classList.remove('d-none');
        } else {
            x2ValueGroup.classList.add('d-none');
        }
    }
    
    // Update input constraints based on distribution
    function updateInputConstraints() {
        switch (currentDistribution) {
            case 'binomial':
                xValueInput.min = 0;
                xValueInput.step = '1';
                x2ValueInput.min = 0;
                x2ValueInput.step = '1';
                break;
            case 'normal':
                xValueInput.step = '0.01';
                x2ValueInput.step = '0.01';
                break;
            case 'poisson':
                xValueInput.min = 0;
                xValueInput.step = '1';
                x2ValueInput.min = 0;
                x2ValueInput.step = '1';
                break;
            case 'geometric':
                xValueInput.min = 1;
                xValueInput.step = '1';
                x2ValueInput.min = 1;
                x2ValueInput.step = '1';
                break;
        }
    }
    
    // Calculate probability based on current inputs
    function calculateProbability() {
        try {
            // Get selected probability type
            const probType = document.querySelector('input[name="prob-type"]:checked').value;
            
            // Get x values
            let x1 = parseFloat(xValueInput.value);
            let x2 = probType === 'between' ? parseFloat(x2ValueInput.value) : x1;
            
            // Validate inputs
            if (isNaN(x1) || (probType === 'between' && isNaN(x2))) {
                throw new Error('Please enter valid numbers');
            }
            
            // Calculate probability based on distribution
            let probability = 0;
            let formula = '';
            
            switch (currentDistribution) {
                case 'binomial':
                    const n = parseInt(document.getElementById('trials').value);
                    const p = parseFloat(document.getElementById('probability').value);
                    
                    if (p < 0 || p > 1) {
                        throw new Error('Probability must be between 0 and 1');
                    }
                    
                    switch (probType) {
                        case 'less':
                            probability = binomialCumulative(x1, n, p);
                            formula = `P(X ≤ ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'greater':
                            probability = 1 - binomialCumulative(x1 - 1, n, p);
                            formula = `P(X ≥ ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'equal':
                            probability = binomialPMF(x1, n, p);
                            formula = `P(X = ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'between':
                            probability = binomialCumulative(x2, n, p) - 
                                         (x1 > 0 ? binomialCumulative(x1 - 1, n, p) : 0);
                            formula = `P(${x1} ≤ X ≤ ${x2}) = ${probability.toFixed(4)}`;
                            break;
                    }
                    break;
                    
                case 'normal':
                    const mean = parseFloat(document.getElementById('mean').value);
                    const stddev = parseFloat(document.getElementById('stddev').value);
                    
                    if (stddev <= 0) {
                        throw new Error('Standard deviation must be greater than 0');
                    }
                    
                    switch (probType) {
                        case 'less':
                            probability = normalCDF((x1 - mean) / stddev);
                            formula = `P(X ≤ ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'greater':
                            probability = 1 - normalCDF((x1 - mean) / stddev);
                            formula = `P(X ≥ ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'equal':
                            // For continuous distributions, P(X = x) is technically 0
                            // We'll show a small interval around x
                            const epsilon = 0.0001;
                            probability = normalCDF((x1 + epsilon - mean) / stddev) - 
                                         normalCDF((x1 - epsilon - mean) / stddev);
                            formula = `P(${x1-epsilon} ≤ X ≤ ${x1+epsilon}) ≈ 0`;
                            break;
                        case 'between':
                            probability = normalCDF((x2 - mean) / stddev) - 
                                         normalCDF((x1 - mean) / stddev);
                            formula = `P(${x1} ≤ X ≤ ${x2}) = ${probability.toFixed(4)}`;
                            break;
                    }
                    break;
                    
                case 'poisson':
                    const lambda = parseFloat(document.getElementById('lambda').value);
                    
                    if (lambda <= 0) {
                        throw new Error('Lambda must be greater than 0');
                    }
                    
                    switch (probType) {
                        case 'less':
                            probability = poissonCumulative(x1, lambda);
                            formula = `P(X ≤ ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'greater':
                            probability = 1 - poissonCumulative(x1 - 1, lambda);
                            formula = `P(X ≥ ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'equal':
                            probability = poissonPMF(x1, lambda);
                            formula = `P(X = ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'between':
                            probability = poissonCumulative(x2, lambda) - 
                                         (x1 > 0 ? poissonCumulative(x1 - 1, lambda) : 0);
                            formula = `P(${x1} ≤ X ≤ ${x2}) = ${probability.toFixed(4)}`;
                            break;
                    }
                    break;
                    
                case 'geometric':
                    const pGeo = parseFloat(document.getElementById('success-prob').value);
                    
                    if (pGeo <= 0 || pGeo > 1) {
                        throw new Error('Probability must be between 0 and 1');
                    }
                    
                    switch (probType) {
                        case 'less':
                            probability = geometricCumulative(x1, pGeo);
                            formula = `P(X ≤ ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'greater':
                            probability = Math.pow(1 - pGeo, x1);
                            formula = `P(X ≥ ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'equal':
                            probability = geometricPMF(x1, pGeo);
                            formula = `P(X = ${x1}) = ${probability.toFixed(4)}`;
                            break;
                        case 'between':
                            probability = geometricCumulative(x2, pGeo) - 
                                         (x1 > 1 ? geometricCumulative(x1 - 1, pGeo) : 0);
                            formula = `P(${x1} ≤ X ≤ ${x2}) = ${probability.toFixed(4)}`;
                            break;
                    }
                    break;
            }
            
            // Update UI with results
            updateResults(probability, formula);
            updateChart();
            
        } catch (error) {
            // Show error message
            resultContent.classList.add('d-none');
            resultPlaceholder.classList.remove('d-none');
            resultPlaceholder.innerHTML = `
                <i class="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
                <p class="text-danger">${error.message}</p>
            `;
            
            // Clear chart on error
            if (probabilityChart) {
                probabilityChart.destroy();
            }
        }
    }
    
    // Update results display
    function updateResults(probability, formula) {
        // Show results
        resultContent.classList.remove('d-none');
        resultPlaceholder.classList.add('d-none');
        
        // Update probability values
        probabilityResult.textContent = probability.toFixed(4);
        probabilityPercent.textContent = `${(probability * 100).toFixed(2)}%`;
        formulaDisplay.textContent = formula;
    }
    
    // Update chart
    function updateChart() {
        // Get distribution parameters
        let labels = [];
        let data = [];
        let title = '';
        let xLabel = '';
        let yLabel = 'Probability';
        
        switch (currentDistribution) {
            case 'binomial':
                const n = parseInt(document.getElementById('trials').value);
                const p = parseFloat(document.getElementById('probability').value);
                
                // Generate data for PMF
                for (let k = 0; k <= n; k++) {
                    labels.push(k);
                    data.push(binomialPMF(k, n, p));
                }
                
                title = `Binomial Distribution (n=${n}, p=${p})`;
                xLabel = 'Number of Successes (k)';
                break;
                
            case 'normal':
                const mean = parseFloat(document.getElementById('mean').value);
                const stddev = parseFloat(document.getElementById('stddev').value);
                
                // Generate data for PDF
                const minX = mean - 4 * stddev;
                const maxX = mean + 4 * stddev;
                const step = (maxX - minX) / 100;
                
                for (let x = minX; x <= maxX; x += step) {
                    labels.push(x.toFixed(2));
                    data.push(normalPDF(x, mean, stddev));
                }
                
                title = `Normal Distribution (μ=${mean}, σ=${stddev})`;
                xLabel = 'X';
                yLabel = 'Density';
                break;
                
            case 'poisson':
                const lambda = parseFloat(document.getElementById('lambda').value);
                
                // Generate data for PMF
                const maxK = Math.min(2 * Math.ceil(lambda) + 10, 30);
                for (let k = 0; k <= maxK; k++) {
                    labels.push(k);
                    data.push(poissonPMF(k, lambda));
                }
                
                title = `Poisson Distribution (λ=${lambda})`;
                xLabel = 'Number of Events (k)';
                break;
                
            case 'geometric':
                const pGeo = parseFloat(document.getElementById('success-prob').value);
                
                // Generate data for PMF
                const maxTrials = Math.min(Math.ceil(10 / pGeo), 30);
                for (let k = 1; k <= maxTrials; k++) {
                    labels.push(k);
                    data.push(geometricPMF(k, pGeo));
                }
                
                title = `Geometric Distribution (p=${pGeo})`;
                xLabel = 'Trial of First Success (k)';
                break;
        }
        
        // Create or update chart
        const chartData = {
            labels: labels,
            datasets: [{
                label: yLabel,
                data: data,
                backgroundColor: 'rgba(74, 107, 255, 0.5)',
                borderColor: 'rgba(74, 107, 255, 1)',
                borderWidth: 1,
                fill: true
            }]
        };
        
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: xLabel
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: yLabel
                    },
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: title
                }
            }
        };
        
        if (probabilityChart) {
            probabilityChart.data = chartData;
            probabilityChart.options = chartOptions;
            probabilityChart.update();
        } else {
            probabilityChart = new Chart(ctx, {
                type: currentDistribution === 'normal' ? 'line' : 'bar',
                data: chartData,
                options: chartOptions
            });
        }
    }
    
    // Handle scroll for header effect
    function handleScroll() {
        const header = document.querySelector('.header');
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
    
    // --- Probability Distribution Functions ---
    
    // Binomial PMF: P(X = k)
    function binomialPMF(k, n, p) {
        if (k < 0 || k > n) return 0;
        return combination(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
    }
    
    // Binomial CDF: P(X ≤ k)
    function binomialCumulative(k, n, p) {
        let sum = 0;
        for (let i = 0; i <= k; i++) {
            sum += binomialPMF(i, n, p);
        }
        return sum;
    }
    
    // Normal PDF
    function normalPDF(x, mean, stddev) {
        const variance = stddev * stddev;
        return (1 / Math.sqrt(2 * Math.PI * variance)) * 
               Math.exp(-Math.pow(x - mean, 2) / (2 * variance));
    }
    
    // Normal CDF (approximation)
    function normalCDF(x) {
        // Abramowitz and Stegun approximation
        const a1 = 0.254829592;
        const a2 = -0.284496736;
        const a3 = 1.421413741;
        const a4 = -1.453152027;
        const a5 = 1.061405429;
        const p = 0.3275911;
        
        const sign = x < 0 ? -1 : 1;
        x = Math.abs(x) / Math.sqrt(2.0);
        
        const t = 1.0 / (1.0 + p * x);
        const y = 1.0 - ((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);
        
        return 0.5 * (1.0 + sign * y);
    }
    
    // Poisson PMF: P(X = k)
    function poissonPMF(k, lambda) {
        if (k < 0) return 0;
        return (Math.pow(lambda, k) * Math.exp(-lambda)) / factorial(k);
    }
    
    // Poisson CDF: P(X ≤ k)
    function poissonCumulative(k, lambda) {
        let sum = 0;
        for (let i = 0; i <= k; i++) {
            sum += poissonPMF(i, lambda);
        }
        return sum;
    }
    
    // Geometric PMF: P(X = k)
    function geometricPMF(k, p) {
        if (k < 1) return 0;
        return Math.pow(1 - p, k - 1) * p;
    }
    
    // Geometric CDF: P(X ≤ k)
    function geometricCumulative(k, p) {
        if (k < 1) return 0;
        return 1 - Math.pow(1 - p, k);
    }
    
    // Helper: Factorial
    function factorial(n) {
        if (n < 0) return 0;
        if (n === 0 || n === 1) return 1;
        
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }
    
    // Helper: Combination (n choose k)
    function combination(n, k) {
        if (k < 0 || k > n) return 0;
        if (k === 0 || k === n) return 1;
        
        k = Math.min(k, n - k);
        let result = 1;
        for (let i = 1; i <= k; i++) {
            result *= (n - k + i) / i;
        }
        return Math.round(result);
    }
    
    // Initialize the calculator
    init();
});
