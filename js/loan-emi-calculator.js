document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const loanAmountInput = document.getElementById('loanAmount');
    const loanAmountRange = document.getElementById('loanAmountRange');
    const interestRateInput = document.getElementById('interestRate');
    const interestRateRange = document.getElementById('interestRateRange');
    const loanTenureInput = document.getElementById('loanTenure');
    const loanTenureRange = document.getElementById('loanTenureRange');
    const emiStartDateInput = document.getElementById('emiStartDate');
    const processingFeeInput = document.getElementById('processingFee');
    const prepaymentAmountInput = document.getElementById('prepaymentAmount');
    const prepaymentAfterInput = document.getElementById('prepaymentAfter');
    const prepaymentTypeSelect = document.getElementById('prepaymentType');
    const calculateBtn = document.getElementById('calculateBtn');
    const resetBtn = document.getElementById('resetBtn');
    const toggleAdvanceBtn = document.getElementById('toggleAdvance');
    const advancePanel = document.getElementById('advancePanel');
    const showAllInstallmentsBtn = document.getElementById('showAllInstallments');
    const exportToExcelBtn = document.getElementById('exportToExcel');
    const amortizationBody = document.getElementById('amortizationBody');
    
    // Result Elements
    const monthlyEmiEl = document.getElementById('monthlyEmi');
    const totalInterestEl = document.getElementById('totalInterest');
    const totalPaymentEl = document.getElementById('totalPayment');
    const summaryLoanAmountEl = document.getElementById('summaryLoanAmount');
    const summaryInterestRateEl = document.getElementById('summaryInterestRate');
    const summaryLoanTenureEl = document.getElementById('summaryLoanTenure');
    const summaryProcessingFeeEl = document.getElementById('summaryProcessingFee');
    
    // Chart
    let loanChart = null;
    
    // Initialize date to next month
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    const formattedDate = nextMonth.toISOString().split('T')[0];
    emiStartDateInput.value = formattedDate;
    
    // Toggle advanced options
    toggleAdvanceBtn.addEventListener('click', function() {
        advancePanel.classList.toggle('show');
        this.setAttribute('aria-expanded', advancePanel.classList.contains('show'));
    });
    
    // Sync range inputs with number inputs
    loanAmountInput.addEventListener('input', function() {
        loanAmountRange.value = this.value;
        calculateEMI();
    });
    
    loanAmountRange.addEventListener('input', function() {
        loanAmountInput.value = this.value;
        calculateEMI();
    });
    
    interestRateInput.addEventListener('input', function() {
        interestRateRange.value = this.value;
        calculateEMI();
    });
    
    interestRateRange.addEventListener('input', function() {
        interestRateInput.value = this.value;
        calculateEMI();
    });
    
    loanTenureInput.addEventListener('input', function() {
        loanTenureRange.value = this.value;
        calculateEMI();
    });
    
    loanTenureRange.addEventListener('input', function() {
        loanTenureInput.value = this.value;
        calculateEMI();
    });
    
    // Toggle between years and months for tenure
    document.querySelectorAll('.btn-toggle').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.btn-toggle').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            calculateEMI();
        });
    });
    
    // Calculate EMI on input changes
    [loanAmountInput, interestRateInput, loanTenureInput, processingFeeInput, 
     prepaymentAmountInput, prepaymentAfterInput, prepaymentTypeSelect].forEach(input => {
        input.addEventListener('input', calculateEMI);
    });
    
    // Reset form
    resetBtn.addEventListener('click', function() {
        loanAmountInput.value = 1000000;
        loanAmountRange.value = 1000000;
        interestRateInput.value = 8.5;
        interestRateRange.value = 8.5;
        loanTenureInput.value = 5;
        loanTenureRange.value = 5;
        processingFeeInput.value = 1;
        prepaymentAmountInput.value = 0;
        prepaymentAfterInput.value = 12;
        prepaymentTypeSelect.value = 'reduce_emi';
        
        // Reset to years
        document.querySelectorAll('.btn-toggle').forEach(btn => {
            if (btn.textContent.trim().toLowerCase() === 'years') {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        calculateEMI();
    });
    
    // Show all installments
    showAllInstallmentsBtn.addEventListener('click', function() {
        const rows = amortizationBody.querySelectorAll('tr');
        rows.forEach(row => {
            row.style.display = '';
        });
    });
    
    // Export to Excel
    exportToExcelBtn.addEventListener('click', exportToExcel);
    
    // Calculate EMI function
    function calculateEMI() {
        // Get input values
        const loanAmount = parseFloat(loanAmountInput.value) || 0;
        const interestRate = parseFloat(interestRateInput.value) || 0;
        let tenure = parseFloat(loanTenureInput.value) || 1;
        const isYears = document.querySelector('.btn-toggle.active').dataset.type === 'years';
        
        // Convert years to months if needed
        const totalMonths = isYears ? tenure * 12 : tenure;
        
        // Calculate monthly interest rate
        const monthlyRate = (interestRate / 12) / 100;
        
        // Calculate EMI using the formula: P * r * (1 + r)^n / ((1 + r)^n - 1)
        const emi = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
        
        // Calculate total payment and total interest
        const totalPayment = emi * totalMonths;
        const totalInterest = totalPayment - loanAmount;
        
        // Calculate processing fee
        const processingFee = (parseFloat(processingFeeInput.value) || 0) / 100 * loanAmount;
        
        // Update result elements
        monthlyEmiEl.textContent = formatCurrency(emi);
        totalInterestEl.textContent = formatCurrency(totalInterest);
        totalPaymentEl.textContent = formatCurrency(totalPayment);
        
        // Update summary
        summaryLoanAmountEl.textContent = formatCurrency(loanAmount);
        summaryInterestRateEl.textContent = `${interestRate}% p.a.`;
        summaryLoanTenureEl.textContent = `${isYears ? tenure : Math.ceil(tenure/12)} ${isYears ? 'Years' : 'Months'} (${totalMonths} Months)`;
        summaryProcessingFeeEl.textContent = formatCurrency(processingFee);
        
        // Generate amortization schedule
        generateAmortizationSchedule(loanAmount, monthlyRate, emi, totalMonths);
        
        // Update chart
        updateChart(loanAmount, totalInterest);
        
        // Update comparison
        updateComparison();
    }
    
    // Generate amortization schedule
    function generateAmortizationSchedule(principal, monthlyRate, emi, totalMonths) {
        let balance = principal;
        let totalInterestPaid = 0;
        const startDate = new Date(emiStartDateInput.value);
        
        // Clear previous rows
        amortizationBody.innerHTML = '';
        
        // Generate rows for each month
        for (let month = 1; month <= totalMonths; month++) {
            const interest = balance * monthlyRate;
            const principalPaid = emi - interest;
            const prevBalance = balance;
            
            // Update balance and total interest
            balance -= principalPaid;
            totalInterestPaid += interest;
            
            // Ensure balance doesn't go below zero due to floating point inaccuracies
            if (balance < 0.01) balance = 0;
            
            // Format date
            const paymentDate = new Date(startDate);
            paymentDate.setMonth(startDate.getMonth() + month - 1);
            const formattedDate = paymentDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
            
            // Create row
            const row = document.createElement('tr');
            
            // Only show first 6 months by default, hide others
            const isHidden = month > 6 ? 'style="display: none;"' : '';
            
            row.innerHTML = `
                <td>${month}</td>
                <td>${formattedDate}</td>
                <td>${formatCurrency(prevBalance)}</td>
                <td>${formatCurrency(emi)}</td>
                <td>${formatCurrency(principalPaid)}</td>
                <td>${formatCurrency(interest)}</td>
                <td>${formatCurrency(balance)}</td>
                <td>${formatCurrency(totalInterestPaid)}</td>
            `;
            
            // Hide rows beyond the first 6
            if (month > 6) {
                row.style.display = 'none';
            }
            
            amortizationBody.appendChild(row);
        }
    }
    
    // Update chart
    function updateChart(principal, totalInterest) {
        const ctx = document.getElementById('loanChart').getContext('2d');
        
        // Destroy previous chart if it exists
        if (loanChart) {
            loanChart.destroy();
        }
        
        loanChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Principal Amount', 'Total Interest'],
                datasets: [{
                    data: [principal, totalInterest],
                    backgroundColor: ['#3498db', '#9b59b6'],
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
    
    // Update comparison
    function updateComparison() {
        document.querySelectorAll('.comparison-option').forEach((option, index) => {
            const loanAmount = parseFloat(option.querySelector('.compare-loan-amount').value) || 0;
            const interestRate = parseFloat(option.querySelector('.compare-interest-rate').value) || 0;
            let tenure = parseFloat(option.querySelector('.compare-tenure').value) || 1;
            
            // Default to years if not specified
            const isYears = document.querySelector('.btn-toggle.active').dataset.type === 'years';
            const totalMonths = isYears ? tenure * 12 : tenure;
            
            // Calculate monthly interest rate
            const monthlyRate = (interestRate / 12) / 100;
            
            // Calculate EMI
            const emi = loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
            const totalPayment = emi * totalMonths;
            const totalInterest = totalPayment - loanAmount;
            
            // Update results
            option.querySelector('.compare-emi').textContent = formatCurrency(emi);
            option.querySelector('.compare-total-interest').textContent = formatCurrency(totalInterest);
        });
    }
    
    // Add event listeners to comparison inputs
    document.querySelectorAll('.comparison-option input').forEach(input => {
        input.addEventListener('input', updateComparison);
    });
    
    // Export to Excel function
    function exportToExcel() {
        // Get the table
        const table = document.getElementById('amortizationTable');
        
        // Create a new workbook
        const wb = XLSX.utils.table_to_book(table, {sheet: "Amortization Schedule"});
        
        // Generate a file name
        const fileName = `Loan_EMI_Amortization_${new Date().toISOString().split('T')[0]}.xlsx`;
        
        // Save the file
        XLSX.writeFile(wb, fileName);
    }
    
    // Format currency
    function formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }
    
    // Initialize calculation on page load
    calculateEMI();
});
