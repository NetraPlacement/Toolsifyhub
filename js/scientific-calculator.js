document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const display = document.getElementById('display');
    const history = document.getElementById('history');
    const memoryIndicator = document.getElementById('memory-indicator');
    const angleUnit = document.getElementById('angle-unit');
    const calculatorMode = document.getElementById('calculator-mode');
    const toggleAdvancedBtn = document.getElementById('toggle-advanced');
    const advancedPanel = document.getElementById('advanced-panel');
    const toggleThemeBtn = document.getElementById('toggle-theme');
    const body = document.body;
    
    // State
    let currentInput = '0';
    let previousInput = '';
    let operation = null;
    let resetScreen = false;
    let memory = 0;
    let isAdvancedMode = false;
    let isRadians = false;
    let isSciNotation = false;
    let isSecondFunction = false;
    
    // Chart instance
    let chart = null;
    
    // Initialize the calculator
    function init() {
        updateDisplay();
        setupEventListeners();
        setupAdvancedPanel();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Number buttons
        document.querySelectorAll('.btn-number').forEach(button => {
            button.addEventListener('click', () => appendNumber(button.textContent));
        });
        
        // Operator buttons
        document.querySelectorAll('.btn-operator').forEach(button => {
            button.addEventListener('click', () => setOperation(button.dataset.value));
        });
        
        // Function buttons
        document.querySelectorAll('.btn-function').forEach(button => {
            button.addEventListener('click', () => handleFunction(button.dataset.value));
        });
        
        // Scientific buttons
        document.querySelectorAll('.btn-sci').forEach(button => {
            button.addEventListener('click', () => handleScientific(button.dataset.value));
        });
        
        // Constant buttons
        document.querySelectorAll('.btn-constant').forEach(button => {
            button.addEventListener('click', () => {
                currentInput = button.dataset.value;
                updateDisplay();
            });
        });
        
        // Memory buttons
        document.querySelectorAll('.btn-memory').forEach(button => {
            button.addEventListener('click', () => handleMemory(button.dataset.value));
        });
        
        // Clear and delete
        document.querySelector('.btn-clear').addEventListener('click', clearAll);
        document.querySelector('.btn-delete').addEventListener('click', deleteLastChar);
        
        // Equals
        document.querySelector('.btn-equals').addEventListener('click', calculate);
        
        // Toggle advanced panel
        toggleAdvancedBtn.addEventListener('click', toggleAdvancedPanel);
        
        // Toggle theme
        toggleThemeBtn.addEventListener('click', toggleTheme);
        
        // Keyboard support
        document.addEventListener('keydown', handleKeyPress);
    }
    
    // Set up advanced panel tabs
    function setupAdvancedPanel() {
        const tabs = document.querySelectorAll('.panel-tab');
        const tabContents = document.querySelectorAll('.tab-content');
        
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // Remove active class from all tabs and contents
                tabs.forEach(t => t.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                // Add active class to clicked tab and corresponding content
                tab.classList.add('active');
                const tabId = tab.dataset.tab + '-tab';
                document.getElementById(tabId).classList.add('active');
                
                // If graph tab is selected, update the graph
                if (tab.dataset.tab === 'graph') {
                    updateGraph();
                }
            });
        });
        
        // Set up conversion
        document.getElementById('convert-btn').addEventListener('click', handleConversion);
        
        // Set up graph
        document.getElementById('plot-btn').addEventListener('click', updateGraph);
        
        // Initialize chart
        const ctx = document.getElementById('graph-canvas').getContext('2d');
        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'f(x)',
                    data: [],
                    borderColor: '#4a6bff',
                    borderWidth: 2,
                    fill: false,
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        type: 'linear',
                        position: 'center',
                        title: {
                            display: true,
                            text: 'x'
                        }
                    },
                    y: {
                        type: 'linear',
                        position: 'center',
                        title: {
                            display: true,
                            text: 'y'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
    
    // Update the display
    function updateDisplay() {
        // Format number for display
        let displayValue = currentInput;
        
        // Handle scientific notation for very large/small numbers
        if (isSciNotation && currentInput.length > 10) {
            displayValue = Number(currentInput).toExponential(4);
        }
        
        display.value = displayValue;
    }
    
    // Append a number to the current input
    function appendNumber(num) {
        if (currentInput === '0' || resetScreen) {
            currentInput = num;
            resetScreen = false;
        } else {
            currentInput += num;
        }
        updateDisplay();
    }
    
    // Set the operation
    function setOperation(op) {
        if (operation !== null) calculate();
        previousInput = currentInput;
        operation = op;
        resetScreen = true;
        updateHistory();
    }
    
    // Perform calculation
    function calculate() {
        if (operation === null || resetScreen) return;
        
        const prev = parseFloat(previousInput);
        const current = parseFloat(currentInput);
        let result;
        
        switch (operation) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '×':
                result = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    alert('Cannot divide by zero');
                    return;
                }
                result = prev / current;
                break;
            case '^':
                result = Math.pow(prev, current);
                break;
            case 'mod':
                result = prev % current;
                break;
            default:
                return;
        }
        
        // Update history
        history.textContent = `${previousInput} ${operation} ${currentInput} =`;
        
        // Update current input with result
        currentInput = result.toString();
        operation = null;
        resetScreen = true;
        updateDisplay();
    }
    
    // Handle function buttons
    function handleFunction(func) {
        let result;
        const num = parseFloat(currentInput);
        
        switch (func) {
            case 'sin':
                result = isRadians ? Math.sin(num) : Math.sin((num * Math.PI) / 180);
                break;
            case 'cos':
                result = isRadians ? Math.cos(num) : Math.cos((num * Math.PI) / 180);
                break;
            case 'tan':
                result = isRadians ? Math.tan(num) : Math.tan((num * Math.PI) / 180);
                break;
            case 'sinh':
                result = Math.sinh(isRadians ? num : (num * Math.PI) / 180);
                break;
            case 'cosh':
                result = Math.cosh(isRadians ? num : (num * Math.PI) / 180);
                break;
            case 'tanh':
                result = Math.tanh(isRadians ? num : (num * Math.PI) / 180);
                break;
            case 'log':
                result = Math.log10(num);
                break;
            case 'ln':
                result = Math.log(num);
                break;
            case 'x²':
                result = Math.pow(num, 2);
                break;
            case 'x³':
                result = Math.pow(num, 3);
                break;
            case 'x^y':
                operation = '^';
                previousInput = currentInput;
                resetScreen = true;
                updateHistory();
                return;
            case '√':
                result = Math.sqrt(num);
                break;
            case 'cube-root':
                result = Math.cbrt(num);
                break;
            case 'y-root':
                operation = 'y√x';
                previousInput = currentInput;
                resetScreen = true;
                updateHistory();
                return;
            case '1/x':
                result = 1 / num;
                break;
            case '|':
                result = Math.abs(num);
                break;
            case 'exp':
                operation = '×10^';
                previousInput = currentInput;
                resetScreen = true;
                updateHistory();
                return;
            case 'fact':
                result = factorial(num);
                break;
            case 'deg':
                isRadians = !isRadians;
                angleUnit.textContent = isRadians ? 'RAD' : 'DEG';
                return;
            case '2nd':
                toggleSecondFunction();
                return;
            default:
                return;
        }
        
        // Update history
        history.textContent = `${func}(${currentInput}) =`;
        
        // Update current input with result
        currentInput = result.toString();
        resetScreen = true;
        updateDisplay();
    }
    
    // Handle scientific functions (second function)
    function handleScientific(func) {
        let result;
        const num = parseFloat(currentInput);
        
        switch (func) {
            case 'asin':
                result = isRadians ? Math.asin(num) : (Math.asin(num) * 180) / Math.PI;
                break;
            case 'acos':
                result = isRadians ? Math.acos(num) : (Math.acos(num) * 180) / Math.PI;
                break;
            case 'atan':
                result = isRadians ? Math.atan(num) : (Math.atan(num) * 180) / Math.PI;
                break;
            case 'log2':
                result = Math.log2(num);
                break;
            case 'log10':
                result = Math.log10(num);
                break;
            case 'rand':
                result = Math.random();
                break;
            case 'e^x':
                result = Math.exp(num);
                break;
            case '10^x':
                result = Math.pow(10, num);
                break;
            case '1/ln':
                result = 1 / Math.log(num);
                break;
            case 'nPr':
                operation = 'P';
                previousInput = currentInput;
                resetScreen = true;
                updateHistory();
                return;
            case 'nCr':
                operation = 'C';
                previousInput = currentInput;
                resetScreen = true;
                updateHistory();
                return;
            default:
                return;
        }
        
        // Update history
        history.textContent = `${func}(${currentInput}) =`;
        
        // Update current input with result
        currentInput = result.toString();
        resetScreen = true;
        updateDisplay();
    }
    
    // Handle memory functions
    function handleMemory(memOp) {
        const num = parseFloat(currentInput);
        
        switch (memOp) {
            case 'mc': // Memory clear
                memory = 0;
                memoryIndicator.textContent = '';
                break;
            case 'mr': // Memory recall
                currentInput = memory.toString();
                updateDisplay();
                break;
            case 'm+': // Memory add
                memory += num;
                memoryIndicator.textContent = 'M';
                resetScreen = true;
                break;
            case 'm-': // Memory subtract
                memory -= num;
                memoryIndicator.textContent = 'M';
                resetScreen = true;
                break;
            case 'ms': // Memory store
                memory = num;
                memoryIndicator.textContent = 'M';
                break;
        }
    }
    
    // Toggle advanced panel
    function toggleAdvancedPanel() {
        advancedPanel.classList.toggle('active');
        toggleAdvancedBtn.textContent = 
            advancedPanel.classList.contains('active') ? 'Advanced ▲' : 'Advanced ▼';
    }
    
    // Toggle theme
    function toggleTheme() {
        body.classList.toggle('dark-theme');
        const isDark = body.classList.contains('dark-theme');
        toggleThemeBtn.textContent = isDark ? '🌙' : '☀️';
        
        // Save preference to localStorage
        localStorage.setItem('calculator-theme', isDark ? 'dark' : 'light');
    }
    
    // Handle unit conversion
    function handleConversion() {
        const fromUnit = document.getElementById('from-unit').value;
        const toUnit = document.getElementById('to-unit').value;
        const value = parseFloat(document.getElementById('conversion-value').value);
        
        if (isNaN(value)) {
            alert('Please enter a valid number');
            return;
        }
        
        // Convert to meters first (base unit)
        let inMeters;
        switch (fromUnit) {
            case 'kilometer':
                inMeters = value * 1000;
                break;
            case 'centimeter':
                inMeters = value / 100;
                break;
            case 'millimeter':
                inMeters = value / 1000;
                break;
            case 'mile':
                inMeters = value * 1609.344;
                break;
            case 'yard':
                inMeters = value * 0.9144;
                break;
            case 'foot':
                inMeters = value * 0.3048;
                break;
            case 'inch':
                inMeters = value * 0.0254;
                break;
            default: // meter
                inMeters = value;
        }
        
        // Convert from meters to target unit
        let result;
        switch (toUnit) {
            case 'kilometer':
                result = inMeters / 1000;
                break;
            case 'centimeter':
                result = inMeters * 100;
                break;
            case 'millimeter':
                result = inMeters * 1000;
                break;
            case 'mile':
                result = inMeters / 1609.344;
                break;
            case 'yard':
                result = inMeters / 0.9144;
                break;
            case 'foot':
                result = inMeters / 0.3048;
                break;
            case 'inch':
                result = inMeters / 0.0254;
                break;
            default: // meter
                result = inMeters;
        }
        
        // Update result display
        document.getElementById('converted-value').textContent = result.toFixed(6).replace(/\.?0+$/, '');
        document.getElementById('to-unit-display').textContent = toUnit;
    }
    
    // Update graph with current function
    function updateGraph() {
        const funcInput = document.getElementById('function-input').value;
        const minX = parseFloat(document.getElementById('min-x').value);
        const maxX = parseFloat(document.getElementById('max-x').value);
        const step = parseFloat(document.getElementById('step').value);
        
        if (isNaN(minX) || isNaN(maxX) || isNaN(step) || step <= 0) {
            alert('Please enter valid values for the graph range and step');
            return;
        }
        
        const labels = [];
        const data = [];
        
        // Generate data points
        for (let x = minX; x <= maxX; x += step) {
            try {
                // Replace 'x' with the current value and evaluate
                const expr = funcInput.replace(/x/g, `(${x})`);
                // Use math.js to evaluate the expression
                const y = math.evaluate(expr);
                
                // Only add finite numbers to the graph
                if (isFinite(y)) {
                    labels.push(x);
                    data.push(y);
                }
            } catch (error) {
                console.error('Error evaluating function:', error);
            }
        }
        
        // Update chart
        chart.data.labels = labels;
        chart.data.datasets[0].data = data;
        chart.data.datasets[0].label = `f(x) = ${funcInput}`;
        chart.update();
    }
    
    // Toggle second function mode
    function toggleSecondFunction() {
        isSecondFunction = !isSecondFunction;
        
        // Toggle button styles
        const functionButtons = document.querySelectorAll('.btn-function');
        functionButtons.forEach(btn => {
            if (isSecondFunction) {
                // Show second function labels
                const secondFunc = btn.dataset.secondFunc;
                if (secondFunc) {
                    const originalText = btn.textContent;
                    btn.dataset.originalText = originalText;
                    btn.textContent = secondFunc;
                    btn.classList.add('second-function');
                }
            } else {
                // Restore original labels
                if (btn.dataset.originalText) {
                    btn.textContent = btn.dataset.originalText;
                    btn.classList.remove('second-function');
                }
            }
        });
    }
    
    // Update calculation history
    function updateHistory() {
        if (operation) {
            history.textContent = `${previousInput} ${operation}`;
        }
    }
    
    // Clear all
    function clearAll() {
        currentInput = '0';
        previousInput = '';
        operation = null;
        resetScreen = false;
        updateDisplay();
        history.textContent = '';
    }
    
    // Delete last character
    function deleteLastChar() {
        if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
            currentInput = '0';
        } else {
            currentInput = currentInput.slice(0, -1);
        }
        updateDisplay();
    }
    
    // Handle keyboard input
    function handleKeyPress(e) {
        // Allow numbers
        if (/[0-9.]/.test(e.key)) {
            if (e.key === '.' && currentInput.includes('.')) return;
            appendNumber(e.key);
            return;
        }
        
        // Handle operators
        if (['+', '-', '*', '/', '^', '%'].includes(e.key)) {
            let op = e.key;
            if (op === '*') op = '×';
            if (op === '/') op = '÷';
            setOperation(op);
            return;
        }
        
        // Handle Enter key
        if (e.key === 'Enter' || e.key === '=') {
            e.preventDefault();
            calculate();
            return;
        }
        
        // Handle Backspace
        if (e.key === 'Backspace') {
            e.preventDefault();
            deleteLastChar();
            return;
        }
        
        // Handle Escape
        if (e.key === 'Escape') {
            clearAll();
            return;
        }
        
        // Handle scientific functions with keyboard shortcuts
        if (e.altKey || e.ctrlKey || e.metaKey) {
            // Handle alt/ctrl/cmd + key combinations
            switch (e.key.toLowerCase()) {
                case 's':
                    handleFunction('sin');
                    break;
                case 'c':
                    handleFunction('cos');
                    break;
                case 't':
                    handleFunction('tan');
                    break;
                case 'l':
                    handleFunction('log');
                    break;
                case 'n':
                    handleFunction('ln');
                    break;
                case 'r':
                    handleFunction('√');
                    break;
            }
        }
    }
    
    // Helper function to calculate factorial
    function factorial(n) {
        if (n < 0) return NaN;
        if (n === 0 || n === 1) return 1;
        
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }
    
    // Load saved theme preference
    function loadThemePreference() {
        const savedTheme = localStorage.getItem('calculator-theme');
        if (savedTheme === 'dark') {
            body.classList.add('dark-theme');
            toggleThemeBtn.textContent = '🌙';
        } else {
            toggleThemeBtn.textContent = '☀️';
        }
    }
    
    // Initialize the calculator
    loadThemePreference();
    init();
});
