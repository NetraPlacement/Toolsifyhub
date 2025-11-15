document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const calculationSections = document.querySelectorAll('.calculation-section');
    const radioOptions = document.querySelectorAll('input[name="calcType"]');
    const calculateBtn = document.getElementById('calculateBtn');
    const resetBtn = document.getElementById('resetBtn');
    const resultContainer = document.getElementById('resultContainer');
    const resultContent = document.getElementById('resultContent');
    const resultText = document.getElementById('resultText');
    const resultFormula = document.getElementById('resultFormula');
    const resultExplanation = document.getElementById('resultExplanation');
    const resultDetails = document.getElementById('resultDetails');
    const copyBtn = document.getElementById('copyResult');
    const saveBtn = document.getElementById('saveCalculation');
    const savedList = document.getElementById('savedList');
    const increaseBtn = document.getElementById('increaseBtn');
    const decreaseBtn = document.getElementById('decreaseBtn');

    // Initialize the calculator
    function initCalculator() {
        // Set default date to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('startDate').value = today;
        document.getElementById('endDate').value = today;
        document.getElementById('operationDate').value = today;
        
        // Add event listeners
        setupEventListeners();
        
        // Load saved calculations
        loadSavedCalculations();
    }

    // Set up event listeners
    function setupEventListeners() {
        // Radio button change
        radioOptions.forEach(radio => {
            radio.addEventListener('change', function() {
                updateCalculationSection(this.value);
                resetResults();
            });
        });

        // Calculate button
        calculateBtn.addEventListener('click', calculate);
        
        // Reset button
        resetBtn.addEventListener('click', resetCalculator);
        
        // Copy result
        copyBtn.addEventListener('click', copyResult);
        
        // Save calculation
        saveBtn.addEventListener('click', saveCalculation);
        
        // Increase/Decrease buttons
        if (increaseBtn) increaseBtn.addEventListener('click', () => adjustPercentage('increase'));
        if (decreaseBtn) decreaseBtn.addEventListener('click', () => adjustPercentage('decrease'));
        
        // Allow Enter key to trigger calculation
        document.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                calculate();
            }
        });
    }

    // Show/hide calculation sections based on selection
    function updateCalculationSection(selectedType) {
        // Hide all sections first
        calculationSections.forEach(section => {
            section.style.display = 'none';
        });
        
        // Show selected section
        document.getElementById(`${selectedType}Section`).style.display = 'block';
    }

    // Main calculation function
    function calculate() {
        const selectedType = document.querySelector('input[name="calcType"]:checked').value;
        let result, formula, explanation, details = [];
        
        try {
            switch(selectedType) {
                case 'findPercentage':
                    const part = parseFloat(document.getElementById('partValue').value);
                    const whole = parseFloat(document.getElementById('wholeValue').value);
                    
                    if (isNaN(part) || isNaN(whole)) {
                        throw new Error('Please enter valid numbers');
                    }
                    
                    if (whole === 0) {
                        throw new Error('Whole value cannot be zero');
                    }
                    
                    const percentage = (part / whole) * 100;
                    result = `${part} is ${percentage.toFixed(2)}% of ${whole}`;
                    formula = `(${part} ÷ ${whole}) × 100 = ${percentage.toFixed(2)}%`;
                    explanation = `To find what percentage ${part} is of ${whole}, divide ${part} by ${whole} and multiply by 100.`;
                    
                    details.push(
                        { label: 'Part', value: part },
                        { label: 'Whole', value: whole },
                        { label: 'Percentage', value: `${percentage.toFixed(2)}%` }
                    );
                    break;
                    
                case 'percentageOf':
                    const percent = parseFloat(document.getElementById('percentageValue').value);
                    const number = parseFloat(document.getElementById('ofNumber').value);
                    
                    if (isNaN(percent) || isNaN(number)) {
                        throw new Error('Please enter valid numbers');
                    }
                    
                    const resultValue = (percent / 100) * number;
                    result = `${percent}% of ${number} is ${resultValue.toFixed(2)}`;
                    formula = `(${percent} ÷ 100) × ${number} = ${resultValue.toFixed(2)}`;
                    explanation = `To find ${percent}% of ${number}, multiply ${number} by ${percent/100}.`;
                    
                    details.push(
                        { label: 'Percentage', value: `${percent}%` },
                        { label: 'Of Number', value: number },
                        { label: 'Result', value: resultValue.toFixed(2) }
                    );
                    break;
                    
                case 'increaseDecrease':
                    const original = parseFloat(document.getElementById('originalValue').value);
                    const change = parseFloat(document.getElementById('changePercentage').value);
                    
                    if (isNaN(original) || isNaN(change)) {
                        throw new Error('Please enter valid numbers');
                    }
                    
                    const changeAmount = original * (Math.abs(change) / 100);
                    let newValue, changeType;
                    
                    if (change >= 0) {
                        newValue = original + changeAmount;
                        changeType = 'increase';
                        result = `${original} increased by ${change}% is ${newValue.toFixed(2)}`;
                        formula = `${original} + (${original} × ${change}%) = ${newValue.toFixed(2)}`;
                        explanation = `To increase ${original} by ${change}%, add ${changeAmount.toFixed(2)} to ${original}.`;
                    } else {
                        newValue = original - changeAmount;
                        changeType = 'decrease';
                        result = `${original} decreased by ${Math.abs(change)}% is ${newValue.toFixed(2)}`;
                        formula = `${original} - (${original} × ${Math.abs(change)}%) = ${newValue.toFixed(2)}`;
                        explanation = `To decrease ${original} by ${Math.abs(change)}%, subtract ${changeAmount.toFixed(2)} from ${original}.`;
                    }
                    
                    details.push(
                        { label: 'Original Value', value: original },
                        { label: changeType === 'increase' ? 'Increase By' : 'Decrease By', value: `${Math.abs(change)}%` },
                        { label: 'Change Amount', value: changeAmount.toFixed(2) },
                        { label: 'New Value', value: newValue.toFixed(2) }
                    );
                    break;
                    
                case 'difference':
                    const value1 = parseFloat(document.getElementById('value1').value);
                    const value2 = parseFloat(document.getElementById('value2').value);
                    
                    if (isNaN(value1) || isNaN(value2)) {
                        throw new Error('Please enter valid numbers');
                    }
                    
                    const avg = (value1 + value2) / 2;
                    const diff = Math.abs(value1 - value2);
                    const percentageDiff = (diff / avg) * 100;
                    
                    result = `The percentage difference between ${value1} and ${value2} is ${percentageDiff.toFixed(2)}%`;
                    formula = `(|${value1} - ${value2}| / ((${value1} + ${value2})/2)) × 100 = ${percentageDiff.toFixed(2)}%`;
                    explanation = `The percentage difference is calculated by finding the absolute difference between the two numbers, dividing by their average, and multiplying by 100.`;
                    
                    details.push(
                        { label: 'Value 1', value: value1 },
                        { label: 'Value 2', value: value2 },
                        { label: 'Absolute Difference', value: diff.toFixed(2) },
                        { label: 'Average', value: avg.toFixed(2) },
                        { label: 'Percentage Difference', value: `${percentageDiff.toFixed(2)}%` }
                    );
                    break;
            }
            
            // Display results
            displayResults(result, formula, explanation, details);
            
        } catch (error) {
            displayError(error.message);
        }
    }

    // Display calculation results
    function displayResults(result, formula, explanation, details) {
        resultText.textContent = result;
        resultFormula.innerHTML = formula.replace(/\n/g, '<br>');
        resultExplanation.textContent = explanation;
        
        // Clear previous details
        resultDetails.innerHTML = '';
        
        // Add new details
        details.forEach(detail => {
            const detailElement = document.createElement('div');
            detailElement.className = 'result-detail';
            detailElement.innerHTML = `
                <span class="detail-label">${detail.label}:</span>
                <span class="detail-value">${detail.value}</span>
            `;
            resultDetails.appendChild(detailElement);
        });
        
        // Show the result content
        resultContent.style.display = 'block';
        document.querySelector('.initial-state').style.display = 'none';
        
        // Scroll to results
        resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    // Display error message
    function displayError(message) {
        resultText.textContent = 'Error: ' + message;
        resultFormula.textContent = '';
        resultDetails.innerHTML = '';
        resultContent.style.display = 'block';
        document.querySelector('.initial-state').style.display = 'none';
        resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // Highlight problematic fields
        document.querySelectorAll('input').forEach(input => {
            if (input.value === '' || isNaN(input.value)) {
                input.style.borderColor = '#ff6b6b';
                input.addEventListener('input', function() {
                    this.style.borderColor = '';
                }, { once: true });
            }
        });
    }

    // Reset calculator
    function resetCalculator() {
        document.querySelectorAll('input[type="number"]').forEach(input => {
            input.value = '';
            input.style.borderColor = ''; // Reset any error highlighting
        });
        resetResults();
    }
    
    // Copy result to clipboard
    function copyResult() {
        const result = resultText.textContent;
        navigator.clipboard.writeText(result).then(() => {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
            }, 2000);
        });
    }
    
    // Save calculation
    function saveCalculation() {
        const result = resultText.textContent;
        const formula = resultFormula.textContent;
        const timestamp = new Date().toLocaleString();
        
        // Get saved calculations from localStorage
        let savedCalcs = JSON.parse(localStorage.getItem('percentageCalculations') || '[]');
        
        // Add new calculation
        savedCalcs.unshift({ result, formula, timestamp });
        
        // Keep only the last 10 calculations
        if (savedCalcs.length > 10) {
            savedCalcs = savedCalcs.slice(0, 10);
        }
        
        // Save to localStorage
        localStorage.setItem('percentageCalculations', JSON.stringify(savedCalcs));
        
        // Update UI
        loadSavedCalculations();
        
        // Show confirmation
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
        setTimeout(() => {
            saveBtn.innerHTML = originalText;
        }, 2000);
    }
    
    // Load saved calculations
    function loadSavedCalculations() {
        const savedCalcs = JSON.parse(localStorage.getItem('percentageCalculations') || '[]');
        
        if (savedCalcs.length === 0) {
            savedList.innerHTML = '<p class="text-muted">Your recent calculations will appear here</p>';
            return;
        }
        
        savedList.innerHTML = savedCalcs.map(calc => `
            <div class="saved-item">
                <span class="expression">${calc.result}</span>
                <span class="result">${calc.formula.split('=').pop().trim()}</span>
            </div>
        `).join('');
    }
    
    // Adjust percentage (for increase/decrease buttons)
    function adjustPercentage(action) {
        const input = document.getElementById('changePercentage');
        let value = parseFloat(input.value) || 0;
        
        if (action === 'increase') {
            value = Math.abs(value);
        } else if (action === 'decrease') {
            value = -Math.abs(value);
        }
        
        input.value = value;
    }

    // Initialize the calculator when the page loads
    initCalculator();
});
