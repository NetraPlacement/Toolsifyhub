document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const wholeInput = document.getElementById('wholeNumber');
    const numeratorInput = document.getElementById('numerator');
    const denominatorInput = document.getElementById('denominator');
    const convertBtn = document.getElementById('convertBtn');
    const resultWhole = document.getElementById('resultWhole');
    const resultFraction = document.getElementById('resultFraction');
    const decimalResult = document.getElementById('decimalResult');
    const errorElement = document.getElementById('error');
    const quickConversionBtns = document.querySelectorAll('.quick-conversions button');

    // Initialize the calculator
    function init() {
        // Set up event listeners
        convertBtn.addEventListener('click', convertFraction);
        
        // Add input validation
        [wholeInput, numeratorInput, denominatorInput].forEach(input => {
            input.addEventListener('input', validateInput);
        });

        // Add quick conversion buttons
        quickConversionBtns.forEach(button => {
            button.addEventListener('click', handleQuickConversion);
        });

        // Handle Enter key press
        document.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                convertFraction();
            }
        });
    }

    // Convert fraction to decimal
    function convertFraction() {
        // Reset error message
        errorElement.textContent = '';
        
        // Get input values
        let whole = parseInt(wholeInput.value) || 0;
        let numerator = parseInt(numeratorInput.value) || 0;
        let denominator = parseInt(denominatorInput.value) || 1;

        // Validate inputs
        if (numerator < 0 || denominator <= 0) {
            showError('Please enter valid positive numbers');
            return;
        }

        if (denominator === 0) {
            showError('Denominator cannot be zero');
            return;
        }

        // Calculate decimal value
        let decimalValue = whole + (numerator / denominator);
        
        // Update result display
        updateResult(whole, numerator, denominator, decimalValue);
        
        // Save to history
        saveToHistory(whole, numerator, denominator, decimalValue);
    }

    // Update the result display
    function updateResult(whole, numerator, denominator, decimalValue) {
        // Format the fraction display
        let fractionDisplay = '';
        
        if (whole > 0) {
            resultWhole.textContent = whole;
            resultWhole.style.display = 'inline';
            fractionDisplay = `${numerator}/${denominator}`;
        } else {
            resultWhole.style.display = 'none';
            fractionDisplay = `${numerator}/${denominator}`;
        }
        
        resultFraction.textContent = fractionDisplay;
        
        // Format decimal to show up to 10 decimal places, removing trailing zeros
        decimalResult.textContent = decimalValue % 1 === 0 
            ? decimalValue 
            : decimalValue.toFixed(10).replace(/\.?0+$/, '');
    }

    // Handle quick conversion buttons
    function handleQuickConversion(e) {
        const button = e.target;
        const whole = parseInt(button.dataset.whole) || 0;
        const numerator = parseInt(button.dataset.num) || 0;
        const denominator = parseInt(button.dataset.denom) || 1;
        
        // Update input fields
        wholeInput.value = whole || '';
        numeratorInput.value = numerator;
        denominatorInput.value = denominator;
        
        // Calculate and display result
        const decimalValue = whole + (numerator / denominator);
        updateResult(whole, numerator, denominator, decimalValue);
    }

    // Input validation
    function validateInput(e) {
        const input = e.target;
        // Remove any non-numeric characters
        input.value = input.value.replace(/[^0-9]/g, '');
        
        // Clear error when user starts typing
        if (errorElement.textContent) {
            errorElement.textContent = '';
        }
    }

    // Show error message
    function showError(message) {
        errorElement.textContent = message;
        decimalResult.textContent = 'Error';
        resultFraction.textContent = '0/1';
        resultWhole.textContent = '0';
    }

    // Save conversion to history (using localStorage)
    function saveToHistory(whole, numerator, denominator, decimalValue) {
        const history = JSON.parse(localStorage.getItem('fractionHistory') || '[]');
        
        // Add new conversion to history
        history.unshift({
            whole,
            numerator,
            denominator,
            decimal: decimalValue,
            timestamp: new Date().toISOString()
        });
        
        // Keep only the last 10 conversions
        if (history.length > 10) {
            history.pop();
        }
        
        // Save to localStorage
        localStorage.setItem('fractionHistory', JSON.stringify(history));
    }

    // Initialize the calculator
    init();
});

// Add structured data for better SEO
function addStructuredData() {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.innerHTML = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "Fraction to Decimal Converter",
        "description": "Convert any fraction to its decimal equivalent quickly and accurately. Supports proper, improper, and mixed fractions.",
        "applicationCategory": "EducationalApplication",
        "operatingSystem": "Web",
        "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
        },
        "creator": {
            "@type": "Organization",
            "name": "ToolsifyHub",
            "url": "https://toolsifyhub.com"
        }
    });
    document.head.appendChild(script);
}

// Add structured data when the page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addStructuredData);
} else {
    addStructuredData();
}
