// GST Calculator JavaScript

// DOM Elements
const gstCalcTypeRadios = document.querySelectorAll('input[name="gstCalcType"]');
const addGstSection = document.getElementById('addGstSection');
const removeGstSection = document.getElementById('removeGstSection');
const findGstSection = document.getElementById('findGstSection');
const gstRateSelect = document.getElementById('gstRate');
const customGstRateInput = document.getElementById('customGstRate');
const calculateGstBtn = document.getElementById('calculateGst');
const findGstRateBtn = document.getElementById('findGstRate');
const resultContainer = document.getElementById('resultContainer');
const gstResult = document.getElementById('gstResult');
const originalAmountEl = document.getElementById('originalAmount');
const resultGstRateEl = document.getElementById('resultGstRate');
const gstAmountEl = document.getElementById('gstAmount');
const totalAmountEl = document.getElementById('totalAmount');
const breakdownDetails = document.getElementById('breakdownDetails');

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the calculator
    initCalculator();
    
    // Add event listeners
    gstCalcTypeRadios.forEach(radio => {
        radio.addEventListener('change', handleCalculationTypeChange);
    });
    
    gstRateSelect.addEventListener('change', handleGstRateChange);
    calculateGstBtn.addEventListener('click', calculateGst);
    findGstRateBtn.addEventListener('click', findGstRate);
    
    // Add input validation
    const numberInputs = document.querySelectorAll('input[type="number"]');
    numberInputs.forEach(input => {
        input.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9.]/g, '');
            if ((this.value.match(/\./g) || []).length > 1) {
                this.value = this.value.slice(0, -1);
            }
        });
    });
});

// Initialize the calculator
function initCalculator() {
    // Set default calculation type to 'add'
    document.querySelector('input[name="gstCalcType"][value="add"]').checked = true;
    showSection('addGstSection');
    
    // Initialize tooltips
    initializeTooltips();
}

// Handle calculation type change
function handleCalculationTypeChange(e) {
    const type = e.target.value;
    showSection(`${type}GstSection`);
    
    // Reset form when changing calculation type
    resetForm();
    
    // Show/hide custom rate input based on selection
    if (type === 'add' || type === 'remove') {
        handleGstRateChange();
    }
}

// Show the selected section and hide others
function showSection(sectionId) {
    // Hide all sections first
    [addGstSection, removeGstSection, findGstSection].forEach(section => {
        if (section) section.style.display = 'none';
    });
    
    // Show the selected section
    const section = document.getElementById(sectionId);
    if (section) section.style.display = 'block';
    
    // Hide results when changing sections
    hideResults();
}

// Handle GST rate selection change
function handleGstRateChange() {
    if (gstRateSelect.value === 'custom') {
        customGstRateInput.style.display = 'block';
        customGstRateInput.focus();
    } else {
        customGstRateInput.style.display = 'none';
    }
}

// Calculate GST
function calculateGst() {
    const type = document.querySelector('input[name="gstCalcType"]:checked').value;
    
    if (type === 'add' || type === 'remove') {
        const amount = parseFloat(document.getElementById('amount').value);
        let gstRate = 0;
        
        if (gstRateSelect.value === 'custom') {
            gstRate = parseFloat(customGstRateInput.value) || 0;
        } else {
            gstRate = parseFloat(gstRateSelect.value) || 0;
        }
        
        if (isNaN(amount) || amount <= 0) {
            showError('Please enter a valid amount');
            return;
        }
        
        if (gstRate <= 0 || gstRate > 100) {
            showError('Please enter a valid GST rate between 0.01% and 100%');
            return;
        }
        
        if (type === 'add') {
            calculateAddGst(amount, gstRate);
        } else {
            calculateRemoveGst(amount, gstRate);
        }
    }
}

// Calculate GST to add to amount
function calculateAddGst(amount, gstRate) {
    const gstAmount = (amount * gstRate) / 100;
    const totalAmount = amount + gstAmount;
    
    displayResults(amount, gstRate, gstAmount, totalAmount, 'add');
}

// Calculate GST to remove from amount
function calculateRemoveGst(amount, gstRate) {
    const originalAmount = (amount * 100) / (100 + gstRate);
    const gstAmount = amount - originalAmount;
    
    displayResults(originalAmount, gstRate, gstAmount, amount, 'remove');
}

// Find GST rate between two amounts
function findGstRate() {
    const netAmount = parseFloat(document.getElementById('netAmount').value);
    const grossAmount = parseFloat(document.getElementById('grossAmount').value);
    
    if (isNaN(netAmount) || netAmount <= 0) {
        showError('Please enter a valid net amount');
        return;
    }
    
    if (isNaN(grossAmount) || grossAmount <= 0) {
        showError('Please enter a valid gross amount');
        return;
    }
    
    if (grossAmount <= netAmount) {
        showError('Gross amount must be greater than net amount');
        return;
    }
    
    const gstAmount = grossAmount - netAmount;
    const gstRate = (gstAmount / netAmount) * 100;
    
    displayResults(netAmount, gstRate, gstAmount, grossAmount, 'find');
}

// Display calculation results
function displayResults(originalAmount, gstRate, gstAmount, totalAmount, calculationType) {
    // Update result elements
    originalAmountEl.textContent = `₹${formatNumber(originalAmount)}`;
    resultGstRateEl.textContent = `${gstRate.toFixed(2)}%`;
    gstAmountEl.textContent = `₹${formatNumber(gstAmount)}`;
    totalAmountEl.textContent = `₹${formatNumber(totalAmount)}`;
    
    // Generate breakdown details
    let breakdownHTML = '';
    
    if (calculationType === 'add') {
        breakdownHTML = `
            <p>You entered: <strong>₹${formatNumber(originalAmount)}</strong> (pre-GST)</p>
            <p>GST @${gstRate.toFixed(2)}%: <strong>₹${formatNumber(gstAmount)}</strong></p>
            <p class="result-total">Total Amount (including GST): <strong>₹${formatNumber(totalAmount)}</strong></p>
        `;
    } else if (calculationType === 'remove') {
        breakdownHTML = `
            <p>You entered: <strong>₹${formatNumber(totalAmount)}</strong> (including GST)</p>
            <p>Original Amount (pre-GST): <strong>₹${formatNumber(originalAmount)}</strong></p>
            <p>GST @${gstRate.toFixed(2)}%: <strong>₹${formatNumber(gstAmount)}</strong></p>
        `;
    } else if (calculationType === 'find') {
        breakdownHTML = `
            <p>Net Amount (pre-GST): <strong>₹${formatNumber(originalAmount)}</strong></p>
            <p>Gross Amount (including GST): <strong>₹${formatNumber(totalAmount)}</strong></p>
            <p>GST Amount: <strong>₹${formatNumber(gstAmount)}</strong></p>
            <p class="result-total">Calculated GST Rate: <strong>${gstRate.toFixed(2)}%</strong></p>
        `;
    }
    
    // Add CGST/SGST/IGST breakdown if applicable
    if (calculationType !== 'find') {
        const isInterstate = confirm('Is this an inter-state transaction? (Click OK for IGST, Cancel for CGST+SGST)');
        
        if (isInterstate) {
            // IGST (Inter-state)
            breakdownHTML += `
                <div class="tax-breakdown">
                    <h5>IGST (${gstRate.toFixed(2)}%): <strong>₹${formatNumber(gstAmount)}</strong></h5>
                    <p class="tax-note">Inter-State GST (IGST) is applied for transactions between different states.</p>
                </div>
            `;
        } else {
            // CGST + SGST (Intra-state)
            const cgstSgstRate = gstRate / 2;
            const cgstSgstAmount = gstAmount / 2;
            
            breakdownHTML += `
                <div class="tax-breakdown">
                    <h5>CGST (${cgstSgstRate.toFixed(2)}%): <strong>₹${formatNumber(cgstSgstAmount)}</strong></h5>
                    <h5>SGST (${cgstSgstRate.toFixed(2)}%): <strong>₹${formatNumber(cgstSgstAmount)}</strong></h5>
                    <p class="tax-note">CGST (Central GST) and SGST (State GST) are applied for transactions within the same state.</p>
                </div>
            `;
        }
    }
    
    breakdownDetails.innerHTML = breakdownHTML;
    
    // Show results
    showResults();
    
    // Scroll to results
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Show results container
function showResults() {
    gstResult.style.display = 'block';
    
    // Hide initial state if visible
    const initialState = document.querySelector('.initial-state');
    if (initialState) {
        initialState.style.display = 'none';
    }
}

// Hide results container
function hideResults() {
    gstResult.style.display = 'none';
    
    // Show initial state
    const initialState = document.querySelector('.initial-state');
    if (initialState) {
        initialState.style.display = 'flex';
    }
}

// Reset form
function resetForm() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => form.reset());
    hideResults();
}

// Show error message
function showError(message) {
    alert(message);
}

// Format number with commas
function formatNumber(num) {
    return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Initialize tooltips
function initializeTooltips() {
    // Add tooltips to info icons
    const infoIcons = document.querySelectorAll('.info-icon');
    
    infoIcons.forEach(icon => {
        const tooltip = document.createElement('span');
        tooltip.className = 'tooltip';
        tooltip.textContent = icon.getAttribute('data-tooltip');
        icon.appendChild(tooltip);
        
        icon.addEventListener('mouseenter', function() {
            tooltip.style.visibility = 'visible';
            tooltip.style.opacity = '1';
        });
        
        icon.addEventListener('mouseleave', function() {
            tooltip.style.visibility = 'hidden';
            tooltip.style.opacity = '0';
        });
    });
}
