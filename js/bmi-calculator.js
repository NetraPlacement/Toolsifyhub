document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const measurementToggle = document.querySelectorAll('.measurement-toggle button');
    const metricInputs = document.getElementById('metricInputs');
    const imperialInputs = document.getElementById('imperialInputs');
    const heightCmInput = document.getElementById('heightCm');
    const weightKgInput = document.getElementById('weightKg');
    const heightFtInput = document.getElementById('heightFt');
    const heightInInput = document.getElementById('heightIn');
    const weightStInput = document.getElementById('weightSt');
    const weightLbInput = document.getElementById('weightLb');
    const calculateBtn = document.getElementById('calculateBmi');
    const resetBtn = document.getElementById('resetBmi');
    const bmiValueEl = document.getElementById('bmiValue');
    const bmiCategoryEl = document.getElementById('bmiCategory');
    const bmiIndicator = document.querySelector('.bmi-indicator');
    const healthyWeightRange = document.getElementById('healthyWeightRange');
    const idealWeightRange = document.getElementById('idealWeightRange');
    const bmiScale = document.querySelector('.bmi-scale');
    
    // Toggle between metric and imperial
    measurementToggle.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            measurementToggle.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            // Show/hide relevant inputs
            if (this.id === 'metricBtn') {
                metricInputs.style.display = 'block';
                imperialInputs.style.display = 'none';
            } else {
                metricInputs.style.display = 'none';
                imperialInputs.style.display = 'block';
            }
            
            // Clear results when changing measurement system
            resetResults();
        });
    });
    
    // Calculate BMI
    function calculateBMI() {
        let height, weight, bmi;
        
        if (document.getElementById('metricBtn').classList.contains('active')) {
            // Metric calculation
            height = parseFloat(heightCmInput.value) / 100; // Convert cm to m
            weight = parseFloat(weightKgInput.value);
            
            if (!height || !weight) {
                alert('Please enter both height and weight');
                return;
            }
            
            bmi = weight / (height * height);
            updateResults(bmi, 'metric');
        } else {
            // Imperial calculation
            const feet = parseFloat(heightFtInput.value) || 0;
            const inches = parseFloat(heightInInput.value) || 0;
            const stone = parseFloat(weightStInput.value) || 0;
            const pounds = parseFloat(weightLbInput.value) || 0;
            
            if ((!feet && !inches) || (!stone && !pounds)) {
                alert('Please enter both height and weight');
                return;
            }
            
            // Convert imperial to metric
            const totalInches = (feet * 12) + inches;
            height = totalInches * 0.0254; // Convert inches to meters
            const totalPounds = (stone * 14) + pounds;
            weight = totalPounds * 0.453592; // Convert pounds to kg
            
            bmi = weight / (height * height);
            updateResults(bmi, 'imperial');
        }
    }
    
    // Update results
    function updateResults(bmi, system) {
        // Update BMI value
        bmi = Math.round(bmi * 10) / 10; // Round to 1 decimal place
        bmiValueEl.textContent = bmi;
        
        // Update BMI category
        let category, categoryClass;
        
        if (bmi < 18.5) {
            category = 'Underweight';
            categoryClass = 'underweight';
        } else if (bmi >= 18.5 && bmi < 25) {
            category = 'Normal weight';
            categoryClass = 'normal';
        } else if (bmi >= 25 && bmi < 30) {
            category = 'Overweight';
            categoryClass = 'overweight';
        } else if (bmi >= 30 && bmi < 35) {
            category = 'Obese (Class I)';
            categoryClass = 'obese';
        } else if (bmi >= 35 && bmi < 40) {
            category = 'Obese (Class II)';
            categoryClass = 'obese';
        } else {
            category = 'Extremely Obese (Class III)';
            categoryClass = 'extremely-obese';
        }
        
        bmiCategoryEl.textContent = category;
        bmiCategoryEl.className = 'bmi-category ' + categoryClass;
        
        // Update BMI indicator position (0% = 15, 100% = 40)
        let indicatorPosition = ((bmi - 15) / 25) * 100;
        indicatorPosition = Math.max(0, Math.min(100, indicatorPosition)); // Clamp between 0 and 100
        bmiIndicator.style.left = `${indicatorPosition}%`;
        
        // Calculate and display healthy weight range
        const height = system === 'metric' 
            ? parseFloat(heightCmInput.value) / 100 
            : ((parseFloat(heightFtInput.value) * 12) + (parseFloat(heightInInput.value) || 0)) * 0.0254;
            
        if (height) {
            const minWeight = Math.round(18.5 * height * height * 10) / 10;
            const maxWeight = Math.round(24.9 * height * height * 10) / 10;
            
            if (system === 'metric') {
                healthyWeightRange.textContent = `${minWeight}kg - ${maxWeight}kg`;
                
                // Calculate ideal weight range (BMI 20-25)
                const idealMin = Math.round(20 * height * height * 10) / 10;
                const idealMax = Math.round(25 * height * height * 10) / 10;
                idealWeightRange.textContent = `${idealMin}kg - ${idealMax}kg`;
            } else {
                // Convert kg to stone and pounds for imperial
                const minSt = Math.floor(minWeight / 6.35029);
                const minLb = Math.round((minWeight % 6.35029) * 14);
                const maxSt = Math.floor(maxWeight / 6.35029);
                const maxLb = Math.round((maxWeight % 6.35029) * 14);
                
                healthyWeightRange.textContent = `${minSt}st ${minLb}lb - ${maxSt}st ${maxLb}lb`;
                
                // Calculate ideal weight range (BMI 20-25)
                const idealMin = 20 * height * height;
                const idealMax = 25 * height * height;
                const idealMinSt = Math.floor(idealMin / 6.35029);
                const idealMinLb = Math.round((idealMin % 6.35029) * 14);
                const idealMaxSt = Math.floor(idealMax / 6.35029);
                const idealMaxLb = Math.round((idealMax % 6.35029) * 14);
                
                idealWeightRange.textContent = `${idealMinSt}st ${idealMinLb}lb - ${idealMaxSt}st ${idealMaxLb}lb`;
            }
        }
    }
    
    // Reset form and results
    function resetResults() {
        bmiValueEl.textContent = '--';
        bmiCategoryEl.textContent = '--';
        bmiCategoryEl.className = 'bmi-category';
        healthyWeightRange.textContent = '--';
        idealWeightRange.textContent = '--';
        bmiIndicator.style.left = '-10px';
    }
    
    // Reset form
    function resetForm() {
        heightCmInput.value = '';
        weightKgInput.value = '';
        heightFtInput.value = '';
        heightInInput.value = '';
        weightStInput.value = '';
        weightLbInput.value = '';
        resetResults();
    }
    
    // Event listeners
    if (calculateBtn) calculateBtn.addEventListener('click', calculateBMI);
    if (resetBtn) resetBtn.addEventListener('click', resetForm);
    
    // Initialize with metric system
    document.getElementById('metricBtn').click();
});
