document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const measurementType = document.getElementById('measurementType');
    const fromUnit = document.getElementById('fromUnit');
    const toUnit = document.getElementById('toUnit');
    const inputValue = document.getElementById('inputValue');
    const outputValue = document.getElementById('outputValue');
    const swapBtn = document.getElementById('swapUnits');
    const addConverterBtn = document.getElementById('addConverter');
    const additionalConverters = document.getElementById('additionalConverters');
    const formulaText = document.getElementById('formulaText');
    const historyList = document.getElementById('historyList');
    const clearHistoryBtn = document.getElementById('clearHistory');
    const quickLinks = document.querySelectorAll('.quick-links .btn');

    // Unit conversion data
    const unitData = {
        length: {
            name: 'Length',
            units: {
                meters: { name: 'Meters (m)', factor: 1 },
                kilometers: { name: 'Kilometers (km)', factor: 1000 },
                centimeters: { name: 'Centimeters (cm)', factor: 0.01 },
                millimeters: { name: 'Millimeters (mm)', factor: 0.001 },
                micrometers: { name: 'Micrometers (µm)', factor: 0.000001 },
                nanometers: { name: 'Nanometers (nm)', factor: 1e-9 },
                miles: { name: 'Miles (mi)', factor: 1609.344 },
                yards: { name: 'Yards (yd)', factor: 0.9144 },
                feet: { name: 'Feet (ft)', factor: 0.3048 },
                inches: { name: 'Inches (in)', factor: 0.0254 },
                'nautical-miles': { name: 'Nautical Miles', factor: 1852 }
            },
            baseUnit: 'meters'
        },
        weight: {
            name: 'Weight',
            units: {
                kilograms: { name: 'Kilograms (kg)', factor: 1 },
                grams: { name: 'Grams (g)', factor: 0.001 },
                milligrams: { name: 'Milligrams (mg)', factor: 0.000001 },
                'metric-tons': { name: 'Metric Tons (t)', factor: 1000 },
                pounds: { name: 'Pounds (lb)', factor: 0.453592 },
                ounces: { name: 'Ounces (oz)', factor: 0.0283495 },
                stones: { name: 'Stones (st)', factor: 6.35029 },
                'us-tons': { name: 'US Tons (short)', factor: 907.185 },
                'imperial-tons': { name: 'Imperial Tons (long)', factor: 1016.05 }
            },
            baseUnit: 'kilograms'
        },
        volume: {
            name: 'Volume',
            units: {
                liters: { name: 'Liters (L)', factor: 1 },
                milliliters: { name: 'Milliliters (mL)', factor: 0.001 },
                'cubic-meters': { name: 'Cubic Meters (m³)', factor: 1000 },
                'cubic-centimeters': { name: 'Cubic Centimeters (cm³)', factor: 0.001 },
                'cubic-inches': { name: 'Cubic Inches (in³)', factor: 0.0163871 },
                'cubic-feet': { name: 'Cubic Feet (ft³)', factor: 28.3168 },
                'us-gallons': { name: 'US Gallons (gal)', factor: 3.78541 },
                'us-quarts': { name: 'US Quarts (qt)', factor: 0.946353 },
                'us-pints': { name: 'US Pints (pt)', factor: 0.473176 },
                'us-cups': { name: 'US Cups', factor: 0.236588 },
                'us-fluid-ounces': { name: 'US Fluid Ounces (fl oz)', factor: 0.0295735 },
                'imperial-gallons': { name: 'Imperial Gallons', factor: 4.54609 },
                'imperial-pints': { name: 'Imperial Pints', factor: 0.568261 },
                'imperial-fluid-ounces': { name: 'Imperial Fluid Ounces', factor: 0.0284131 }
            },
            baseUnit: 'liters'
        },
        temperature: {
            name: 'Temperature',
            units: {
                celsius: { name: 'Celsius (°C)', factor: 1 },
                fahrenheit: { name: 'Fahrenheit (°F)', factor: 1 },
                kelvin: { name: 'Kelvin (K)', factor: 1 }
            },
            baseUnit: 'celsius',
            isTemperature: true
        },
        area: {
            name: 'Area',
            units: {
                'square-meters': { name: 'Square Meters (m²)', factor: 1 },
                'square-kilometers': { name: 'Square Kilometers (km²)', factor: 1000000 },
                'square-centimeters': { name: 'Square Centimeters (cm²)', factor: 0.0001 },
                'square-millimeters': { name: 'Square Millimeters (mm²)', factor: 0.000001 },
                'square-miles': { name: 'Square Miles (mi²)', factor: 2589988.11 },
                'square-yards': { name: 'Square Yards (yd²)', factor: 0.836127 },
                'square-feet': { name: 'Square Feet (ft²)', factor: 0.092903 },
                'square-inches': { name: 'Square Inches (in²)', factor: 0.00064516 },
                acres: { name: 'Acres', factor: 4046.86 },
                hectares: { name: 'Hectares (ha)', factor: 10000 }
            },
            baseUnit: 'square-meters'
        },
        speed: {
            name: 'Speed',
            units: {
                'meters-per-second': { name: 'Meters per Second (m/s)', factor: 1 },
                'kilometers-per-hour': { name: 'Kilometers per Hour (km/h)', factor: 0.277778 },
                'miles-per-hour': { name: 'Miles per Hour (mph)', factor: 0.44704 },
                knots: { name: 'Knots (kn)', factor: 0.514444 },
                'feet-per-second': { name: 'Feet per Second (ft/s)', factor: 0.3048 }
            },
            baseUnit: 'meters-per-second'
        },
        time: {
            name: 'Time',
            units: {
                seconds: { name: 'Seconds (s)', factor: 1 },
                milliseconds: { name: 'Milliseconds (ms)', factor: 0.001 },
                microseconds: { name: 'Microseconds (µs)', factor: 0.000001 },
                nanoseconds: { name: 'Nanoseconds (ns)', factor: 1e-9 },
                minutes: { name: 'Minutes (min)', factor: 60 },
                hours: { name: 'Hours (hr)', factor: 3600 },
                days: { name: 'Days', factor: 86400 },
                weeks: { name: 'Weeks', factor: 604800 },
                months: { name: 'Months (30 days)', factor: 2592000 },
                years: { name: 'Years (365 days)', factor: 31536000 }
            },
            baseUnit: 'seconds'
        },
        digital: {
            name: 'Digital Storage',
            units: {
                bits: { name: 'Bits (b)', factor: 1 },
                bytes: { name: 'Bytes (B)', factor: 8 },
                kilobits: { name: 'Kilobits (Kb)', factor: 1000 },
                kilobytes: { name: 'Kilobytes (KB)', factor: 8000 },
                megabits: { name: 'Megabits (Mb)', factor: 1000000 },
                megabytes: { name: 'Megabytes (MB)', factor: 8000000 },
                gigabits: { name: 'Gigabits (Gb)', factor: 1e9 },
                gigabytes: { name: 'Gigabytes (GB)', factor: 8e9 },
                terabits: { name: 'Terabits (Tb)', factor: 1e12 },
                terabytes: { name: 'Terabytes (TB)', factor: 8e12 },
                kibibits: { name: 'Kibibits (Kib)', factor: 1024 },
                kibibytes: { name: 'Kibibytes (KiB)', factor: 8192 },
                mebibits: { name: 'Mebibits (Mib)', factor: 1048576 },
                mebibytes: { name: 'Mebibytes (MiB)', factor: 8388608 },
                gibibits: { name: 'Gibibits (Gib)', factor: 1073741824 },
                gibibytes: { name: 'Gibibytes (GiB)', factor: 8589934592 }
            },
            baseUnit: 'bits'
        },
        energy: {
            name: 'Energy',
            units: {
                joules: { name: 'Joules (J)', factor: 1 },
                'kilojoules': { name: 'Kilojoules (kJ)', factor: 1000 },
                'calories': { name: 'Calories (cal)', factor: 4.184 },
                'kilocalories': { name: 'Kilocalories (kcal)', factor: 4184 },
                'watt-hours': { name: 'Watt-hours (Wh)', factor: 3600 },
                'kilowatt-hours': { name: 'Kilowatt-hours (kWh)', factor: 3600000 },
                'electronvolts': { name: 'Electronvolts (eV)', factor: 1.60218e-19 },
                'british-thermal-units': { name: 'British Thermal Units (BTU)', factor: 1055.06 },
                'us-therms': { name: 'US Therms', factor: 1.05506e8 },
                'foot-pounds': { name: 'Foot-pounds (ft-lb)', factor: 1.35582 }
            },
            baseUnit: 'joules'
        },
        pressure: {
            name: 'Pressure',
            units: {
                pascals: { name: 'Pascals (Pa)', factor: 1 },
                kilopascals: { name: 'Kilopascals (kPa)', factor: 1000 },
                megapascals: { name: 'Megapascals (MPa)', factor: 1000000 },
                'pounds-per-square-inch': { name: 'Pounds per Square Inch (psi)', factor: 6894.76 },
                'bars': { name: 'Bars (bar)', factor: 100000 },
                'millibars': { name: 'Millibars (mbar)', factor: 100 },
                'atmospheres': { name: 'Atmospheres (atm)', factor: 101325 },
                'torr': { name: 'Torr (mmHg)', factor: 133.322 },
                'millimeters-of-mercury': { name: 'Millimeters of Mercury (mmHg)', factor: 133.322 },
                'inches-of-mercury': { name: 'Inches of Mercury (inHg)', factor: 3386.39 }
            },
            baseUnit: 'pascals'
        },
        angle: {
            name: 'Angle',
            units: {
                degrees: { name: 'Degrees (°)', factor: 1 },
                radians: { name: 'Radians (rad)', factor: 57.2958 },
                gradians: { name: 'Gradians (grad)', factor: 0.9 },
                'arcminutes': { name: 'Arcminutes (\u2032)', factor: 0.0166667 },
                'arcseconds': { name: 'Arcseconds (\u2033)', factor: 0.000277778 },
                'turns': { name: 'Turns (tr)', factor: 360 },
                'milliradians': { name: 'Milliradians (mrad)', factor: 0.0572958 },
                'microradians': { name: 'Microradians (µrad)', factor: 0.0000572958 }
            },
            baseUnit: 'degrees'
        }
    };

    // Initialize the converter
    function init() {
        // Initialize Select2 for better dropdowns
        $('.unit-select').select2({
            minimumResultsForSearch: 6
        });

        // Populate measurement types
        Object.keys(unitData).forEach(type => {
            const option = document.createElement('option');
            option.value = type;
            option.textContent = unitData[type].name;
            measurementType.appendChild(option);
        });

        // Set up event listeners
        setupEventListeners();
        
        // Load initial units
        updateUnits();
        
        // Load conversion history
        loadHistory();
    }

    // Set up event listeners
    function setupEventListeners() {
        // Measurement type change
        measurementType.addEventListener('change', updateUnits);
        
        // Input value change
        inputValue.addEventListener('input', convert);
        
        // Unit changes
        fromUnit.addEventListener('change', convert);
        toUnit.addEventListener('change', convert);
        
        // Swap units
        swapBtn.addEventListener('click', swapUnits);
        
        // Add converter
        addConverterBtn.addEventListener('click', addAdditionalConverter);
        
        // Clear history
        if (clearHistoryBtn) {
            clearHistoryBtn.addEventListener('click', clearHistory);
        }
        
        // Quick links
        quickLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const type = this.dataset.type;
                const from = this.dataset.from;
                const to = this.dataset.to;
                
                // Set measurement type
                measurementType.value = type;
                $(measurementType).trigger('change');
                
                // Set units after a small delay to allow the units to update
                setTimeout(() => {
                    fromUnit.value = from;
                    toUnit.value = to;
                    $(fromUnit).trigger('change');
                    $(toUnit).trigger('change');
                    
                    // Focus the input
                    inputValue.focus();
                }, 10);
            });
        });
    }
    
    // Update units based on selected measurement type
    function updateUnits() {
        const type = measurementType.value;
        const units = unitData[type].units;
        const baseUnit = unitData[type].baseUnit;
        
        // Clear current options
        fromUnit.innerHTML = '';
        toUnit.innerHTML = '';
        
        // Add units to dropdowns
        Object.keys(units).forEach(unit => {
            const option1 = document.createElement('option');
            const option2 = document.createElement('option');
            
            option1.value = unit;
            option1.textContent = units[unit].name;
            
            option2.value = unit;
            option2.textContent = units[unit].name;
            
            fromUnit.appendChild(option1);
            toUnit.appendChild(option2);
        });
        
        // Set default units
        const unitKeys = Object.keys(units);
        if (unitKeys.length >= 2) {
            fromUnit.value = unitKeys[0];
            toUnit.value = unitKeys[1];
        }
        
        // Trigger Select2 update
        $(fromUnit).trigger('change');
        $(toUnit).trigger('change');
        
        // Update formula
        updateFormula();
        
        // Convert with new units
        convert();
    }
    
    // Convert between units
    function convert() {
        const type = measurementType.value;
        const from = fromUnit.value;
        const to = toUnit.value;
        let value = parseFloat(inputValue.value) || 0;
        
        // Special case for temperature
        if (unitData[type].isTemperature) {
            const result = convertTemperature(value, from, to);
            outputValue.textContent = formatNumber(result);
        } else {
            // Standard conversion for other units
            const fromFactor = unitData[type].units[from].factor;
            const toFactor = unitData[type].units[to].factor;
            const baseValue = value * fromFactor;
            const result = baseValue / toFactor;
            
            outputValue.textContent = formatNumber(result);
        }
        
        // Update formula
        updateFormula();
        
        // Save to history
        saveToHistory(type, from, to, value);
    }
    
    // Special handling for temperature conversions
    function convertTemperature(value, from, to) {
        // Convert to Celsius first
        let celsius;
        switch (from) {
            case 'celsius':
                celsius = value;
                break;
            case 'fahrenheit':
                celsius = (value - 32) * 5/9;
                break;
            case 'kelvin':
                celsius = value - 273.15;
                break;
        }
        
        // Convert from Celsius to target unit
        switch (to) {
            case 'celsius':
                return celsius;
            case 'fahrenheit':
                return (celsius * 9/5) + 32;
            case 'kelvin':
                return celsius + 273.15;
        }
    }
    
    // Update the formula text
    function updateFormula() {
        const type = measurementType.value;
        const from = fromUnit.value;
        const to = toUnit.value;
        const fromName = unitData[type].units[from].name.split(' (')[0];
        const toName = unitData[type].units[to].name.split(' (')[0];
        
        if (unitData[type].isTemperature) {
            // Special formula for temperature
            let formula = '';
            
            if (from === 'celsius' && to === 'fahrenheit') {
                formula = '°F = (°C × 9/5) + 32';
            } else if (from === 'fahrenheit' && to === 'celsius') {
                formula = '°C = (°F - 32) × 5/9';
            } else if (from === 'celsius' && to === 'kelvin') {
                formula = 'K = °C + 273.15';
            } else if (from === 'kelvin' && to === 'celsius') {
                formula = '°C = K - 273.15';
            } else if (from === 'fahrenheit' && to === 'kelvin') {
                formula = 'K = (°F + 459.67) × 5/9';
            } else if (from === 'kelvin' && to === 'fahrenheit') {
                formula = '°F = (K × 9/5) - 459.67';
            } else {
                formula = `${toName} = ${fromName}`;
            }
            
            formulaText.textContent = formula;
        } else {
            // Standard conversion formula
            const fromFactor = unitData[type].units[from].factor;
            const toFactor = unitData[type].units[to].factor;
            const conversionFactor = (fromFactor / toFactor).toPrecision(6);
            
            formulaText.textContent = `${toName} = ${fromName} × ${conversionFactor}`;
        }
    }
    
    // Swap the from and to units
    function swapUnits() {
        const temp = fromUnit.value;
        fromUnit.value = toUnit.value;
        toUnit.value = temp;
        
        $(fromUnit).trigger('change');
        $(toUnit).trigger('change');
        
        convert();
    }
    
    // Add an additional converter
    function addAdditionalConverter() {
        const converter = document.createElement('div');
        converter.className = 'additional-converter';
        converter.innerHTML = `
            <button class="remove-converter" title="Remove converter">×</button>
            <div class="converter-body">
                <div class="conversion-input">
                    <input type="number" class="form-control additional-input" placeholder="Enter value" step="any">
                    <select class="form-control unit-select additional-from">
                        <!-- Units will be populated by JavaScript -->
                    </select>
                </div>
                
                <div class="conversion-actions">
                    <button class="btn btn-icon swap-units" title="Swap units">
                        <i class="fas fa-exchange-alt"></i>
                    </button>
                </div>
                
                <div class="conversion-output">
                    <div class="additional-output output-value">0</div>
                    <select class="form-control unit-select additional-to">
                        <!-- Units will be populated by JavaScript -->
                    </select>
                </div>
            </div>
        `;
        
        additionalConverters.appendChild(converter);
        
        // Initialize the additional converter
        initAdditionalConverter(converter);
    }
    
    // Initialize an additional converter
    function initAdditionalConverter(converter) {
        const type = measurementType.value;
        const units = unitData[type].units;
        const fromSelect = converter.querySelector('.additional-from');
        const toSelect = converter.querySelector('.additional-to');
        const input = converter.querySelector('.additional-input');
        const output = converter.querySelector('.additional-output');
        const swapBtn = converter.querySelector('.swap-units');
        const removeBtn = converter.querySelector('.remove-converter');
        
        // Populate unit dropdowns
        Object.keys(units).forEach(unit => {
            const option1 = document.createElement('option');
            const option2 = document.createElement('option');
            
            option1.value = unit;
            option1.textContent = units[unit].name;
            
            option2.value = unit;
            option2.textContent = units[unit].name;
            
            fromSelect.appendChild(option1);
            toSelect.appendChild(option2);
        });
        
        // Set default units (different from main converter to be useful)
        const unitKeys = Object.keys(units);
        if (unitKeys.length >= 2) {
            fromSelect.value = unitKeys[0];
            toSelect.value = unitKeys[1];
        }
        
        // Initialize Select2
        $(fromSelect).select2({
            minimumResultsForSearch: 6
        });
        
        $(toSelect).select2({
            minimumResultsForSearch: 6
        });
        
        // Add event listeners
        input.addEventListener('input', () => convertAdditional(converter));
        fromSelect.addEventListener('change', () => convertAdditional(converter));
        toSelect.addEventListener('change', () => convertAdditional(converter));
        
        swapBtn.addEventListener('click', () => {
            const temp = fromSelect.value;
            fromSelect.value = toSelect.value;
            toSelect.value = temp;
            $(fromSelect).trigger('change');
            $(toSelect).trigger('change');
            convertAdditional(converter);
        });
        
        removeBtn.addEventListener('click', () => {
            converter.remove();
        });
        
        // Initial conversion
        convertAdditional(converter);
    }
    
    // Convert for additional converters
    function convertAdditional(converter) {
        const type = measurementType.value;
        const fromSelect = converter.querySelector('.additional-from');
        const toSelect = converter.querySelector('.additional-to');
        const input = converter.querySelector('.additional-input');
        const output = converter.querySelector('.additional-output');
        
        const from = fromSelect.value;
        const to = toSelect.value;
        let value = parseFloat(input.value) || 0;
        
        let result;
        
        // Special case for temperature
        if (unitData[type].isTemperature) {
            result = convertTemperature(value, from, to);
        } else {
            // Standard conversion for other units
            const fromFactor = unitData[type].units[from].factor;
            const toFactor = unitData[type].units[to].factor;
            const baseValue = value * fromFactor;
            result = baseValue / toFactor;
        }
        
        output.textContent = formatNumber(result);
    }
    
    // Format number with appropriate decimal places
    function formatNumber(num) {
        // If the number is very small or very large, use scientific notation
        if (Math.abs(num) < 0.000001 || Math.abs(num) >= 1000000) {
            return num.toExponential(6).replace(/(\.\d*?[1-9])0+e/, '$1e').replace(/\.?e\+?/, ' × 10^');
        }
        
        // Otherwise, format with appropriate decimal places
        const decimalPlaces = Math.min(10, Math.max(0, 10 - Math.floor(Math.log10(Math.abs(num) || 1))));
        return parseFloat(num.toFixed(decimalPlaces)).toLocaleString();
    }
    
    // Save conversion to history
    function saveToHistory(type, from, to, value) {
        if (!value) return;
        
        let history = JSON.parse(localStorage.getItem('unitConversionHistory') || '[]');
        
        // Add new conversion
        history.unshift({
            type,
            from,
            to,
            value,
            timestamp: new Date().toISOString()
        });
        
        // Keep only the last 20 conversions
        if (history.length > 20) {
            history = history.slice(0, 20);
        }
        
        // Save to localStorage
        localStorage.setItem('unitConversionHistory', JSON.stringify(history));
        
        // Update history display
        loadHistory();
    }
    
    // Load conversion history
    function loadHistory() {
        const history = JSON.parse(localStorage.getItem('unitConversionHistory') || '[]');
        
        if (!historyList) return;
        
        if (history.length === 0) {
            historyList.innerHTML = '<p class="text-muted">Your recent conversions will appear here</p>';
            return;
        }
        
        historyList.innerHTML = history.map(item => {
            const fromName = unitData[item.type]?.units[item.from]?.name.split(' (')[0] || item.from;
            const toName = unitData[item.type]?.units[item.to]?.name.split(' (')[0] || item.to;
            const date = new Date(item.timestamp).toLocaleString();
            
            return `
                <div class="history-item" data-type="${item.type}" data-from="${item.from}" data-to="${item.to}">
                    <span class="from">${item.value} ${fromName}</span>
                    <span class="to">${formatNumber(convertForHistory(item))} ${toName}</span>
                    <small class="text-muted">${date}</small>
                </div>
            `;
        }).join('');
        
        // Add click handlers to history items
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', function() {
                const type = this.dataset.type;
                const from = this.dataset.from;
                const to = this.dataset.to;
                
                // Set measurement type
                measurementType.value = type;
                $(measurementType).trigger('change');
                
                // Set units after a small delay to allow the units to update
                setTimeout(() => {
                    fromUnit.value = from;
                    toUnit.value = to;
                    $(fromUnit).trigger('change');
                    $(toUnit).trigger('change');
                    
                    // Focus the input
                    inputValue.focus();
                }, 10);
            });
        });
    }
    
    // Convert value for history display
    function convertForHistory(item) {
        const type = item.type;
        const from = item.from;
        const to = item.to;
        const value = item.value;
        
        if (unitData[type]?.isTemperature) {
            return convertTemperature(value, from, to);
        } else if (unitData[type]?.units[from] && unitData[type]?.units[to]) {
            const fromFactor = unitData[type].units[from].factor;
            const toFactor = unitData[type].units[to].factor;
            return (value * fromFactor) / toFactor;
        }
        
        return value;
    }
    
    // Clear conversion history
    function clearHistory() {
        if (confirm('Are you sure you want to clear your conversion history?')) {
            localStorage.removeItem('unitConversionHistory');
            loadHistory();
        }
    }
    
    // Update all additional converters when measurement type changes
    measurementType.addEventListener('change', () => {
        const type = measurementType.value;
        const converters = document.querySelectorAll('.additional-converter');
        
        converters.forEach(converter => {
            const fromSelect = converter.querySelector('.additional-from');
            const toSelect = converter.querySelector('.additional-to');
            const units = unitData[type]?.units || {};
            
            // Save current selections if they exist in the new type
            const fromValue = fromSelect.value;
            const toValue = toSelect.value;
            
            // Clear and repopulate dropdowns
            fromSelect.innerHTML = '';
            toSelect.innerHTML = '';
            
            Object.keys(units).forEach(unit => {
                const option1 = document.createElement('option');
                const option2 = document.createElement('option');
                
                option1.value = unit;
                option1.textContent = units[unit].name;
                
                option2.value = unit;
                option2.textContent = units[unit].name;
                
                fromSelect.appendChild(option1);
                toSelect.appendChild(option2);
            });
            
            // Try to restore previous selections if they exist in the new type
            if (units[fromValue]) {
                fromSelect.value = fromValue;
            } else {
                fromSelect.selectedIndex = 0;
            }
            
            if (units[toValue] && toValue !== fromValue) {
                toSelect.value = toValue;
            } else {
                toSelect.selectedIndex = Math.min(1, Object.keys(units).length - 1);
            }
            
            // Trigger Select2 update
            $(fromSelect).trigger('change');
            $(toSelect).trigger('change');
            
            // Update the conversion
            convertAdditional(converter);
        });
    });
    
    // Initialize the converter when the page loads
    init();
});
