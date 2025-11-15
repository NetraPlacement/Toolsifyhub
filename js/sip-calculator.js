document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const monthlyInvestmentInput = document.getElementById('monthlyInvestment');
    const monthlyInvestmentRange = document.getElementById('monthlyInvestmentRange');
    const investmentPeriodInput = document.getElementById('investmentPeriod');
    const investmentPeriodRange = document.getElementById('investmentPeriodRange');
    const periodUnitSelect = document.getElementById('periodUnit');
    const expectedReturnRateInput = document.getElementById('expectedReturnRate');
    const expectedReturnRateRange = document.getElementById('expectedReturnRateRange');
    const stepUpSIPInput = document.getElementById('stepUpSIP');
    const inflationRateInput = document.getElementById('inflationRate');
    const taxRateInput = document.getElementById('taxRate');
    const investmentFrequencySelect = document.getElementById('investmentFrequency');
    const calculateBtn = document.getElementById('calculateBtn');
    const resetBtn = document.getElementById('resetBtn');
    const toggleAdvanceBtn = document.getElementById('toggleAdvance');
    const advancePanel = document.getElementById('advancePanel');
    
    // Result Elements
    const totalInvestmentEl = document.getElementById('totalInvestment');
    const wealthGainedEl = document.getElementById('wealthGained');
    const maturityValueEl = document.getElementById('maturityValue');
    const summaryMonthlyInvestmentEl = document.getElementById('summaryMonthlyInvestment');
    const summaryInvestmentPeriodEl = document.getElementById('summaryInvestmentPeriod');
    const summaryReturnRateEl = document.getElementById('summaryReturnRate');
    const summaryStepUpEl = document.getElementById('summaryStepUp');
    const summaryInflationEl = document.getElementById('summaryInflation');
    const summaryTaxRateEl = document.getElementById('summaryTaxRate');
    
    // Charts
    let sipChart = null;
    let projectionChart = null;
    
    // Toggle advanced options
    toggleAdvanceBtn.addEventListener('click', function() {
        advancePanel.classList.toggle('show');
        this.setAttribute('aria-expanded', advancePanel.classList.contains('show'));
    });
    
    // Sync range inputs with number inputs
    monthlyInvestmentInput.addEventListener('input', function() {
        monthlyInvestmentRange.value = this.value;
        calculateSIP();
    });
    
    monthlyInvestmentRange.addEventListener('input', function() {
        monthlyInvestmentInput.value = this.value;
        calculateSIP();
    });
    
    investmentPeriodInput.addEventListener('input', function() {
        investmentPeriodRange.value = this.value;
        calculateSIP();
    });
    
    investmentPeriodRange.addEventListener('input', function() {
        investmentPeriodInput.value = this.value;
        calculateSIP();
    });
    
    expectedReturnRateInput.addEventListener('input', function() {
        expectedReturnRateRange.value = this.value;
        calculateSIP();
    });
    
    expectedReturnRateRange.addEventListener('input', function() {
        expectedReturnRateInput.value = this.value;
        calculateSIP();
    });
    
    // Add event listeners to all inputs for calculation
    [monthlyInvestmentInput, investmentPeriodInput, expectedReturnRateInput, 
     stepUpSIPInput, inflationRateInput, taxRateInput, periodUnitSelect, 
     investmentFrequencySelect].forEach(input => {
        input.addEventListener('input', calculateSIP);
    });
    
    // Reset form
    resetBtn.addEventListener('click', function() {
        monthlyInvestmentInput.value = 5000;
        monthlyInvestmentRange.value = 5000;
        investmentPeriodInput.value = 10;
        investmentPeriodRange.value = 10;
        periodUnitSelect.value = 'years';
        expectedReturnRateInput.value = 12;
        expectedReturnRateRange.value = 12;
        stepUpSIPInput.value = 10;
        inflationRateInput.value = 6;
        taxRateInput.value = 10;
        investmentFrequencySelect.value = '12';
        
        calculateSIP();
    });
    
    // Calculate SIP function
    function calculateSIP() {
        // Get input values
        const monthlyInvestment = parseFloat(monthlyInvestmentInput.value) || 0;
        let investmentPeriod = parseFloat(investmentPeriodInput.value) || 1;
        const periodUnit = periodUnitSelect.value;
        const expectedReturnRate = parseFloat(expectedReturnRateInput.value) || 0;
        const stepUpSIP = parseFloat(stepUpSIPInput.value) || 0;
        const inflationRate = parseFloat(inflationRateInput.value) || 0;
        const taxRate = parseFloat(taxRateInput.value) || 0;
        const investmentFrequency = parseInt(investmentFrequencySelect.value) || 12;
        
        // Convert investment period to months if in years
        const totalMonths = periodUnit === 'years' ? investmentPeriod * 12 : investmentPeriod;
        const totalYears = totalMonths / 12;
        
        // Calculate periodic rate (monthly, quarterly, etc.)
        const periodicRate = (expectedReturnRate / 100) / (12 / investmentFrequency);
        const periods = totalMonths / (12 / investmentFrequency);
        
        // Calculate total investment with step-up
        let totalInvestment = 0;
        let sipAmount = monthlyInvestment * (12 / investmentFrequency);
        const yearlySIP = monthlyInvestment * 12;
        
        // Calculate future value with step-up
        let futureValue = 0;
        
        for (let year = 0; year < totalYears; year++) {
            const yearSIP = sipAmount * Math.pow(1 + stepUpSIP / 100, year);
            const remainingMonths = Math.min(12, (totalYears - year) * 12);
            const periodsRemaining = remainingMonths / (12 / investmentFrequency);
            
            // Future value of this year's investments
            if (periodicRate > 0) {
                futureValue += yearSIP * (Math.pow(1 + periodicRate, periodsRemaining) - 1) / periodicRate * (1 + periodicRate);
            } else {
                futureValue += yearSIP * periodsRemaining;
            }
            
            totalInvestment += yearSIP * (12 / investmentFrequency);
        }
        
        // Calculate wealth gained
        let wealthGained = futureValue - totalInvestment;
        
        // Adjust for tax on returns
        const taxAmount = (wealthGained * taxRate) / 100;
        wealthGained -= taxAmount;
        
        // Calculate real rate of return (adjusting for inflation)
        const realRateOfReturn = ((1 + expectedReturnRate / 100) / (1 + inflationRate / 100) - 1) * 100;
        
        // Update result elements
        totalInvestmentEl.textContent = formatCurrency(totalInvestment);
        wealthGainedEl.textContent = formatCurrency(wealthGained);
        maturityValueEl.textContent = formatCurrency(totalInvestment + wealthGained);
        
        // Update summary
        summaryMonthlyInvestmentEl.textContent = formatCurrency(monthlyInvestment) + (stepUpSIP > 0 ? ` (with ${stepUpSIP}% step-up)` : '');
        summaryInvestmentPeriodEl.textContent = `${investmentPeriod} ${periodUnit} (${totalMonths} months)`;
        summaryReturnRateEl.textContent = `${expectedReturnRate}% p.a.`;
        summaryStepUpEl.textContent = `${stepUpSIP}% Yearly`;
        summaryInflationEl.textContent = `${inflationRate}% p.a.`;
        summaryTaxRateEl.textContent = `${taxRate}%`;
        
        // Update charts
        updateSIPChart(totalInvestment, wealthGained);
        updateProjectionChart(monthlyInvestment, totalYears, expectedReturnRate, stepUpSIP);
        
        // Update comparison
        updateComparison();
    }
    
    // Update SIP chart (pie chart)
    function updateSIPChart(totalInvestment, wealthGained) {
        const ctx = document.getElementById('sipChart').getContext('2d');
        
        // Destroy previous chart if it exists
        if (sipChart) {
            sipChart.destroy();
        }
        
        sipChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Total Investment', 'Wealth Gained'],
                datasets: [{
                    data: [totalInvestment, wealthGained],
                    backgroundColor: ['#3498db', '#2ecc71'],
                    borderWidth: 0,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle',
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${formatCurrency(value)} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Update projection chart (line chart)
    function updateProjectionChart(monthlyInvestment, years, returnRate, stepUpRate) {
        const ctx = document.getElementById('projectionChart').getContext('2d');
        const labels = [];
        const investmentData = [];
        const valueData = [];
        
        let totalInvestment = 0;
        let sipAmount = monthlyInvestment * 12; // Yearly SIP
        let futureValue = 0;
        
        // Generate data points for each year
        for (let year = 0; year <= years; year++) {
            labels.push(`Year ${year}`);
            
            // Calculate investment up to this year
            if (year > 0) {
                const yearSIP = sipAmount * Math.pow(1 + stepUpRate / 100, year - 1);
                totalInvestment += yearSIP;
                
                // Calculate future value with compounding
                if (returnRate > 0) {
                    futureValue = (futureValue + yearSIP) * (1 + returnRate / 100);
                } else {
                    futureValue += yearSIP;
                }
            }
            
            investmentData.push(totalInvestment);
            valueData.push(futureValue);
        }
        
        // Destroy previous chart if it exists
        if (projectionChart) {
            projectionChart.destroy();
        }
        
        projectionChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Total Investment',
                        data: investmentData,
                        borderColor: '#3498db',
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.3
                    },
                    {
                        label: 'Maturity Value',
                        data: valueData,
                        borderColor: '#2ecc71',
                        backgroundColor: 'rgba(46, 204, 113, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.3
                    }
                ]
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
                                return `${context.dataset.label}: ${formatCurrency(context.raw)}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Years'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Amount (₹)'
                        },
                        ticks: {
                            callback: function(value) {
                                return formatCurrencyShort(value);
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Update comparison
    function updateComparison() {
        document.querySelectorAll('.comparison-option').forEach((option, index) => {
            const sipAmount = parseFloat(option.querySelector('.compare-sip-amount').value) || 0;
            const returnRate = parseFloat(option.querySelector('.compare-return-rate').value) || 0;
            const period = parseFloat(option.querySelector('.compare-period').value) || 1;
            
            // Calculate future value
            const monthlyRate = returnRate / 100 / 12;
            const months = period * 12;
            
            let futureValue = 0;
            if (monthlyRate > 0) {
                futureValue = sipAmount * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate * (1 + monthlyRate);
            } else {
                futureValue = sipAmount * months;
            }
            
            const totalInvestment = sipAmount * months;
            const wealthGained = futureValue - totalInvestment;
            
            // Update results
            option.querySelector('.compare-maturity').textContent = formatCurrency(futureValue);
            option.querySelector('.compare-gain').textContent = formatCurrency(wealthGained);
        });
    }
    
    // Add event listeners to comparison inputs
    document.querySelectorAll('.comparison-option input').forEach(input => {
        input.addEventListener('input', updateComparison);
    });
    
    // Format currency
    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }
    
    // Format currency in short form (for chart axes)
    function formatCurrencyShort(amount) {
        if (amount >= 10000000) {
            return '₹' + (amount / 10000000).toFixed(1) + 'Cr';
        } else if (amount >= 100000) {
            return '₹' + (amount / 100000).toFixed(1) + 'L';
        } else if (amount >= 1000) {
            return '₹' + (amount / 1000).toFixed(1) + 'K';
        }
        return '₹' + amount;
    }
    
    // Initialize calculation on page load
    calculateSIP();
});
