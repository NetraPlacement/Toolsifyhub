document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const minInput = document.getElementById('min');
    const maxInput = document.getElementById('max');
    const countInput = document.getElementById('count');
    const uniqueCheckbox = document.getElementById('unique');
    const decimalsSelect = document.getElementById('decimals');
    const sortSelect = document.getElementById('sort');
    const generateBtn = document.getElementById('generate');
    const resetBtn = document.getElementById('reset');
    const copyBtn = document.getElementById('copy');
    const output = document.getElementById('output');
    const countDisplay = document.getElementById('count-display');
    const sumDisplay = document.getElementById('sum-display');
    const avgDisplay = document.getElementById('avg-display');

    // Initialize the tool
    function init() {
        // Set default values
        minInput.value = 1;
        maxInput.value = 100;
        countInput.value = 1;
        uniqueCheckbox.checked = true;
        decimalsSelect.value = 0;
        sortSelect.value = 'none';
        updateOutput();
        addEventListeners();
    }

    // Add event listeners
    function addEventListeners() {
        generateBtn.addEventListener('click', generateNumbers);
        resetBtn.addEventListener('click', resetForm);
        copyBtn.addEventListener('click', copyToClipboard);
        
        // Input validation
        [minInput, maxInput, countInput].forEach(input => {
            input.addEventListener('input', validateInputs);
        });
    }

    // Validate form inputs
    function validateInputs() {
        const min = parseFloat(minInput.value) || 0;
        const max = parseFloat(maxInput.value) || 0;
        const count = parseInt(countInput.value) || 1;
        const maxPossibleNumbers = max - min + 1;
        
        // Ensure max is greater than min
        if (max <= min) {
            maxInput.setCustomValidity('Maximum value must be greater than minimum value');
            maxInput.reportValidity();
            return false;
        } else {
            maxInput.setCustomValidity('');
        }

        // If unique numbers are required, ensure count doesn't exceed possible unique numbers
        if (uniqueCheckbox.checked && count > maxPossibleNumbers) {
            countInput.setCustomValidity(`Only ${maxPossibleNumbers} unique numbers available in this range`);
            countInput.reportValidity();
            return false;
        } else {
            countInput.setCustomValidity('');
        }

        return true;
    }

    // Generate random numbers based on user input
    function generateNumbers() {
        if (!validateInputs()) return;

        const min = parseFloat(minInput.value);
        const max = parseFloat(maxInput.value);
        const count = parseInt(countInput.value);
        const decimals = parseInt(decimalsSelect.value);
        const unique = uniqueCheckbox.checked;
        const sort = sortSelect.value;

        let numbers = [];
        
        if (unique) {
            // Generate unique numbers
            const allPossible = [];
            const step = 1 / Math.pow(10, decimals);
            
            // Create array of all possible numbers in the range with specified decimal places
            for (let i = min; i <= max; i += step) {
                allPossible.push(parseFloat(i.toFixed(decimals)));
                // Prevent infinite loop with very small steps
                if (allPossible.length > 10000) break;
            }
            
            // Shuffle and take first 'count' numbers
            numbers = shuffleArray(allPossible).slice(0, count);
        } else {
            // Generate non-unique random numbers
            for (let i = 0; i < count; i++) {
                const random = min + Math.random() * (max - min);
                numbers.push(parseFloat(random.toFixed(decimals)));
            }
        }

        // Sort if needed
        if (sort === 'asc') {
            numbers.sort((a, b) => a - b);
        } else if (sort === 'desc') {
            numbers.sort((a, b) => b - a);
        }

        updateOutput(numbers);
    }

    // Update the output display with generated numbers
    function updateOutput(numbers = []) {
        if (numbers.length === 0) {
            output.innerHTML = '<p class="placeholder">Your random numbers will appear here...</p>';
            countDisplay.textContent = '0';
            sumDisplay.textContent = '0';
            avgDisplay.textContent = '0';
            return;
        }

        // Format numbers with proper decimal places
        const formattedNumbers = numbers.map(num => {
            // Convert to string to handle trailing zeros
            let str = num.toString();
            // If it's an integer and we want decimals, add .0
            if (decimalsSelect.value > 0 && !str.includes('.')) {
                str += '.' + '0'.repeat(decimalsSelect.value);
            }
            return str;
        });

        // Display numbers in a grid or list based on count
        let html = '';
        if (numbers.length <= 10) {
            html = `<div class="numbers-grid">${formattedNumbers.map(n => `<span class="number">${n}</span>`).join('')}</div>`;
        } else {
            html = `<div class="numbers-list">${formattedNumbers.join(', ')}</div>`;
        }

        output.innerHTML = html;
        
        // Update statistics
        updateStatistics(numbers);
    }

    // Update statistics
    function updateStatistics(numbers) {
        const count = numbers.length;
        const sum = numbers.reduce((a, b) => a + b, 0);
        const avg = sum / count;
        const decimals = parseInt(decimalsSelect.value);

        countDisplay.textContent = count;
        sumDisplay.textContent = sum.toFixed(decimals);
        avgDisplay.textContent = avg.toFixed(decimals);
    }

    // Reset the form
    function resetForm() {
        minInput.value = 1;
        maxInput.value = 100;
        countInput.value = 1;
        uniqueCheckbox.checked = true;
        decimalsSelect.value = 0;
        sortSelect.value = 'none';
        updateOutput();
    }

    // Copy numbers to clipboard
    async function copyToClipboard() {
        const numbers = Array.from(document.querySelectorAll('.number')).map(el => el.textContent);
        if (numbers.length === 0) return;
        
        try {
            await navigator.clipboard.writeText(numbers.join(', '));
            
            // Visual feedback
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<i class="fas fa-check"></i>';
            copyBtn.classList.add('copied');
            
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.classList.remove('copied');
            }, 2000);
        } catch (err) {
            console.error('Failed to copy: ', err);
            alert('Failed to copy to clipboard. Please try again or copy manually.');
        }
    }

    // Helper function to shuffle an array (Fisher-Yates algorithm)
    function shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }

    // Initialize the tool when the page loads
    init();
});
