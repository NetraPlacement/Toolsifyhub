// DOM Elements
const form = document.querySelector('.calculator-inputs');
const principalInput = document.getElementById('principal');
const principalRange = document.getElementById('principalRange');
const monthlyContributionInput = document.getElementById('monthlyContribution');
const contributionRange = document.getElementById('contributionRange');
const yearsInput = document.getElementById('years');
const yearsRange = document.getElementById('yearsRange');
const rateInput = document.getElementById('rate');
const rateRange = document.getElementById('rateRange');
const compoundingSelect = document.getElementById('compounding');
const inflationRateInput = document.getElementById('inflationRate');
const taxRateInput = document.getElementById('taxRate');
const adjustForInflationCheckbox = document.getElementById('adjustForInflation');
const includeTaxCheckbox = document.getElementById('includeTax');
const toggleAdvancedBtn = document.getElementById('toggleAdvanced');
const advancedPanel = document.getElementById('advancedPanel');
const calculateBtn = document.getElementById('calculate');
const resetBtn = document.getElementById('reset');
const exportPdfBtn = document.getElementById('exportPdf');
const exportExcelBtn = document.getElementById('exportExcel');

// Result Elements
const totalInvestmentEl = document.getElementById('totalInvestment');
const totalInterestEl = document.getElementById('totalInterest');
const finalAmountEl = document.getElementById('finalAmount');
const realValueEl = document.getElementById('realValue');
const annualReturnEl = document.getElementById('annualReturn');
const monthlyReturnEl = document.getElementById('monthlyReturn');
const totalTaxEl = document.getElementById('totalTax');
const afterTaxAmountEl = document.getElementById('afterTaxAmount');
const breakdownBody = document.getElementById('breakdownBody');

// Chart
let growthChart;

// Initialize the calculator
document.addEventListener('DOMContentLoaded', () => {
    // Set current year in footer
    document.getElementById('currentYear').textContent = new Date().getFullYear();
    
    // Initialize tooltips
    initializeTooltips();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize chart
    initializeChart();
    
    // Calculate with default values
    calculate();
});

function initializeTooltips() {
    // Initialize any tooltips if needed
    // Example: tippy('[data-tippy-content]');
}

function setupEventListeners() {
    // Toggle advanced options
    toggleAdvancedBtn.addEventListener('click', () => {
        advancedPanel.classList.toggle('show');
        const icon = toggleAdvancedBtn.querySelector('i');
        if (advancedPanel.classList.contains('show')) {
            icon.classList.remove('fa-cog');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-cog');
        }
    });
    
    // Handle currency input formatting and syncing
    const handleCurrencyInput = (input, range) => {
        // Remove non-numeric characters but keep the raw value for calculation
        input.value = input.value.replace(/[^0-9]/g, '');
        syncInputs(input, range);
    };

    const handleCurrencyBlur = (input) => {
        // Format with commas when input loses focus
        formatCurrency(input);
        calculate();
    };

    // Principal input events
    principalInput.addEventListener('input', () => handleCurrencyInput(principalInput, principalRange));
    principalInput.addEventListener('blur', () => handleCurrencyBlur(principalInput));
    principalRange.addEventListener('input', () => {
        principalInput.value = principalRange.value;
        calculate();
    });

    // Monthly contribution input events
    monthlyContributionInput.addEventListener('input', () => handleCurrencyInput(monthlyContributionInput, contributionRange));
    monthlyContributionInput.addEventListener('blur', () => handleCurrencyBlur(monthlyContributionInput));
    contributionRange.addEventListener('input', () => {
        monthlyContributionInput.value = contributionRange.value;
        calculate();
    });

    // Years input events
    yearsInput.addEventListener('input', () => {
        syncInputs(yearsInput, yearsRange);
        calculate();
    });
    yearsRange.addEventListener('input', () => {
        syncInputs(yearsRange, yearsInput);
        calculate();
    });
    
    // Rate input events
    rateInput.addEventListener('input', () => {
        syncInputs(rateInput, rateRange);
        calculate();
    });
    rateRange.addEventListener('input', () => {
        syncInputs(rateRange, rateInput);
        calculate();
    });
    
    // Recalculate when other inputs change
    [compoundingSelect, inflationRateInput, taxRateInput, 
     adjustForInflationCheckbox, includeTaxCheckbox].forEach(input => {
        if (input.type === 'checkbox') {
            input.addEventListener('change', calculate);
        } else {
            input.addEventListener('input', debounce(calculate, 300));
        }
    });
    
    // Calculate button
    calculateBtn.addEventListener('click', calculate);
    
    // Reset form
    resetBtn.addEventListener('click', resetForm);
    
    // Export buttons
    exportPdfBtn?.addEventListener('click', exportToPdf);
    exportExcelBtn?.addEventListener('click', exportToExcel);
}

function syncInputs(source, target) {
    if (source.type === 'range') {
        // For range to number input
        target.value = source.value;
    } else {
        // For number input to range
        target.value = source.value;
    }
    
    // Format currency inputs
    if (source === principalInput || source === monthlyContributionInput) {
        formatCurrency(source);
    }
    
    // Trigger calculation if not already handled by input event
    if (source !== yearsInput && source !== yearsRange && 
        source !== rateInput && source !== rateRange) {
        calculate();
    }
}

function formatCurrency(input) {
    // Only format when input loses focus
    if (document.activeElement === input) return;
    
    // Remove non-numeric characters and leading zeros
    let value = input.value.replace(/[^0-9]/g, '');
    
    // Format with commas if there's a value
    if (value) {
        value = parseInt(value, 10).toLocaleString('en-IN');
    }
    
    // Update input value if it's different to prevent cursor jumping
    if (input.value !== value) {
        input.value = value;
    }
}

function debounce(func, wait) {
    let timeout;
    return function() {
        const context = this;
        const args = arguments;
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            func.apply(context, args);
        }, wait);
    };
}

function calculate() {
    // Get input values
    const principal = parseFloat(principalInput.value.replace(/,/g, '')) || 0;
    const monthlyContribution = parseFloat(monthlyContributionInput.value.replace(/,/g, '')) || 0;
    const years = parseFloat(yearsInput.value) || 0;
    const annualRate = parseFloat(rateInput.value) / 100 || 0; // Convert to decimal
    const compoundingFreq = parseInt(compoundingSelect.value) || 1;
    const inflationRate = parseFloat(inflationRateInput.value) / 100 || 0; // Convert to decimal
    const taxRate = parseFloat(taxRateInput.value) / 100 || 0; // Convert to decimal
    const adjustForInflation = adjustForInflationCheckbox.checked;
    const includeTax = includeTaxCheckbox.checked;
    
    // Calculate compound interest with regular contributions
    const months = years * 12;
    const monthlyRate = annualRate / 12;
    
    let totalInvestment = principal + (monthlyContribution * months);
    let futureValue = principal;
    let yearlyData = [];
    
    // Calculate year by year
    for (let year = 1; year <= years; year++) {
        const startBalance = futureValue;
        let yearlyInterest = 0;
        
        // Calculate monthly contributions and interest for the year
        for (let month = 1; month <= 12; month++) {
            // Add monthly contribution at the beginning of the month
            futureValue += monthlyContribution;
            
            // Calculate monthly interest
            const monthlyInterest = futureValue * monthlyRate;
            yearlyInterest += monthlyInterest;
            
            // Add interest to the future value
            futureValue += monthlyInterest;
        }
        
        // Calculate tax on interest if applicable
        let taxOnInterest = 0;
        if (includeTax) {
            taxOnInterest = yearlyInterest * taxRate;
            futureValue -= taxOnInterest;
        }
        
        // Store yearly data for the table
        yearlyData.push({
            year,
            startBalance,
            yearlyInterest,
            yearlyContribution: monthlyContribution * 12,
            taxOnInterest,
            endBalance: futureValue
        });
    }
    
    // Calculate total interest earned
    const totalInterest = futureValue - totalInvestment;
    
    // Calculate real value (inflation-adjusted)
    let realValue = futureValue;
    if (adjustForInflation) {
        realValue = futureValue / Math.pow(1 + inflationRate, years);
    }
    
    // Calculate annual and monthly returns
    const annualReturn = (futureValue / totalInvestment) ** (1 / years) - 1;
    const monthlyReturn = (1 + annualReturn) ** (1 / 12) - 1;
    
    // Calculate total tax paid
    const totalTax = yearlyData.reduce((sum, year) => sum + year.taxOnInterest, 0);
    
    // Update the UI
    updateResults({
        totalInvestment,
        totalInterest,
        futureValue,
        realValue,
        annualReturn,
        monthlyReturn,
        totalTax,
        afterTaxAmount: futureValue - totalTax
    });
    
    // Update the chart
    updateChart(yearlyData);
    
    // Update the breakdown table
    updateBreakdownTable(yearlyData);
}

function updateResults({
    totalInvestment,
    totalInterest,
    futureValue,
    realValue,
    annualReturn,
    monthlyReturn,
    totalTax,
    afterTaxAmount
}) {
    // Format numbers with commas and 2 decimal places
    const formatCurrency = (amount) => {
        return '₹' + amount.toLocaleString('en-IN', {
            maximumFractionDigits: 2,
            minimumFractionDigits: 2
        });
    };
    
    const formatPercent = (value) => {
        return (value * 100).toFixed(2) + '%';
    };
    
    // Update result elements
    totalInvestmentEl.textContent = formatCurrency(totalInvestment);
    totalInterestEl.textContent = formatCurrency(totalInterest);
    finalAmountEl.textContent = formatCurrency(futureValue);
    realValueEl.textContent = formatCurrency(realValue);
    
    // Update detailed results
    annualReturnEl.textContent = formatPercent(annualReturn);
    monthlyReturnEl.textContent = formatPercent(monthlyReturn);
    totalTaxEl.textContent = formatCurrency(totalTax);
    afterTaxAmountEl.textContent = formatCurrency(afterTaxAmount);
}

function initializeChart() {
    const ctx = document.getElementById('growthChart').getContext('2d');
    
    growthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Investment Growth',
                    data: [],
                    borderColor: '#4a6bff',
                    backgroundColor: 'rgba(74, 107, 255, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.3
                },
                {
                    label: 'Total Invested',
                    data: [],
                    borderColor: '#2ecc71',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        font: {
                            family: 'Poppins, sans-serif'
                        }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed.y !== null) {
                                label += '₹' + context.parsed.y.toLocaleString('en-IN', {
                                    maximumFractionDigits: 2,
                                    minimumFractionDigits: 2
                                });
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    title: {
                        display: true,
                        text: 'Years'
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        callback: function(value) {
                            return '₹' + value.toLocaleString('en-IN', {
                                maximumFractionDigits: 0
                            });
                        }
                    },
                    title: {
                        display: true,
                        text: 'Amount (₹)'
                    }
                }
            }
        }
    });
}

function updateChart(yearlyData) {
    const years = [];
    const futureValues = [];
    const totalInvested = [];
    
    yearlyData.forEach((data, index) => {
        years.push(`Year ${index + 1}`);
        futureValues.push(data.endBalance);
        totalInvested.push(
            parseFloat(principalInput.value.replace(/,/g, '') || 0) + 
            (parseFloat(monthlyContributionInput.value.replace(/,/g, '') || 0) * 12 * (index + 1))
        );
    });
    
    growthChart.data.labels = years;
    growthChart.data.datasets[0].data = futureValues;
    growthChart.data.datasets[1].data = totalInvested;
    growthChart.update();
}

function updateBreakdownTable(yearlyData) {
    // Clear existing rows
    breakdownBody.innerHTML = '';
    
    // Add rows for each year
    yearlyData.forEach((data, index) => {
        const row = document.createElement('tr');
        
        // Format numbers
        const formatCurrency = (amount) => {
            return '₹' + amount.toLocaleString('en-IN', {
                maximumFractionDigits: 2,
                minimumFractionDigits: 2
            });
        };
        
        // Create row HTML
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${formatCurrency(data.startBalance)}</td>
            <td>${formatCurrency(data.yearlyInterest)}</td>
            <td>${formatCurrency(data.yearlyContribution)}</td>
            <td>${formatCurrency(data.endBalance)}</td>
        `;
        
        // Add row to table
        breakdownBody.appendChild(row);
    });
}

function resetForm() {
    // Reset input values
    principalInput.value = '10,000';
    principalRange.value = 10000;
    monthlyContributionInput.value = '1,000';
    contributionRange.value = 1000;
    yearsInput.value = '10';
    yearsRange.value = 10;
    rateInput.value = '8';
    rateRange.value = 8;
    
    // Reset advanced options
    compoundingSelect.value = '4';
    inflationRateInput.value = '6';
    taxRateInput.value = '10';
    adjustForInflationCheckbox.checked = true;
    includeTaxCheckbox.checked = true;
    
    // Close advanced panel
    advancedPanel.classList.remove('show');
    const icon = toggleAdvancedBtn.querySelector('i');
    icon.classList.remove('fa-times');
    icon.classList.add('fa-cog');
    
    // Recalculate with default values
    calculate();
}

function exportToPdf() {
    // This would be implemented with a PDF generation library
    alert('PDF export functionality will be implemented here.');
    // Example: window.jsPDF = window.jspdf.jsPDF;
    // const doc = new jsPDF();
    // doc.text('Compound Interest Calculation', 10, 10);
    // ...
    // doc.save('compound-interest-calculation.pdf');
}

function exportToExcel() {
    try {
        // Get the table data
        const table = document.getElementById('breakdownTable');
        const ws = XLSX.utils.table_to_sheet(table);
        
        // Create a new workbook
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Yearly Breakdown');
        
        // Generate Excel file
        XLSX.writeFile(wb, 'compound-interest-calculator.xlsx');
    } catch (error) {
        console.error('Error exporting to Excel:', error);
        alert('Error exporting to Excel. Please try again.');
    }
}

// Initialize the calculator when the page loads
window.addEventListener('load', () => {
    // Format initial values
    formatCurrency(principalInput);
    formatCurrency(monthlyContributionInput);
    
    // Trigger initial calculation
    calculate();
});
