document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const birthDateInput = document.getElementById('birthDate');
    const ageAtDateInput = document.getElementById('ageAtDate');
    const calculateBtn = document.getElementById('calculateAge');
    const resetBtn = document.getElementById('resetAge');
    const ageResult = document.getElementById('ageResult');
    const yearsEl = document.getElementById('years');
    const monthsEl = document.getElementById('months');
    const weeksEl = document.getElementById('weeks');
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const nextBirthdayEl = document.getElementById('nextBirthday');
    const birthDayEl = document.getElementById('birthDay');
    const toggleAdvanced = document.querySelector('.toggle-advanced');
    const advancedOptions = document.querySelector('.advanced-options');
    
    // Set default dates
    const today = new Date();
    ageAtDateInput.valueAsDate = today;
    
    // Toggle advanced options
    if (toggleAdvanced && advancedOptions) {
        toggleAdvanced.addEventListener('click', function() {
            advancedOptions.classList.toggle('active');
        });
    }
    
    // Calculate age
    function calculateAge() {
        const birthDate = new Date(birthDateInput.value);
        const ageAtDate = new Date(ageAtDateInput.value);
        
        if (!birthDateInput.value) {
            alert('Please enter your birth date');
            return;
        }
        
        if (birthDate > ageAtDate) {
            alert('Birth date cannot be in the future');
            return;
        }
        
        // Calculate age
        let years = ageAtDate.getFullYear() - birthDate.getFullYear();
        let months = ageAtDate.getMonth() - birthDate.getMonth();
        let days = ageAtDate.getDate() - birthDate.getDate();
        
        if (days < 0) {
            months--;
            // Get the last day of the previous month
            const lastDayOfMonth = new Date(
                ageAtDate.getFullYear(),
                ageAtDate.getMonth(),
                0
            ).getDate();
            days += lastDayOfMonth;
        }
        
        if (months < 0) {
            years--;
            months += 12;
        }
        
        // Calculate total days
        const diffTime = Math.abs(ageAtDate - birthDate);
        const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // Update UI
        ageResult.textContent = `${years} years, ${months} months, ${days} days`;
        yearsEl.textContent = years.toLocaleString();
        monthsEl.textContent = (years * 12 + months).toLocaleString();
        weeksEl.textContent = Math.floor(totalDays / 7).toLocaleString();
        daysEl.textContent = totalDays.toLocaleString();
        hoursEl.textContent = (totalDays * 24).toLocaleString();
        minutesEl.textContent = (totalDays * 24 * 60).toLocaleString();
        
        // Calculate next birthday
        const nextBirthday = new Date(
            ageAtDate.getFullYear(),
            birthDate.getMonth(),
            birthDate.getDate()
        );
        
        if (nextBirthday < ageAtDate) {
            nextBirthday.setFullYear(nextBirthday.getFullYear() + 1);
        }
        
        const daysUntilNextBirthday = Math.ceil((nextBirthday - ageAtDate) / (1000 * 60 * 60 * 24));
        nextBirthdayEl.textContent = nextBirthday.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Show birth day
        birthDayEl.textContent = birthDate.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    // Reset form
    function resetForm() {
        birthDateInput.value = '';
        ageAtDateInput.valueAsDate = new Date();
        ageResult.textContent = '--';
        yearsEl.textContent = '--';
        monthsEl.textContent = '--';
        weeksEl.textContent = '--';
        daysEl.textContent = '--';
        hoursEl.textContent = '--';
        minutesEl.textContent = '--';
        nextBirthdayEl.textContent = '--';
        birthDayEl.textContent = '--';
    }
    
    // Event listeners
    if (calculateBtn) calculateBtn.addEventListener('click', calculateAge);
    if (resetBtn) resetBtn.addEventListener('click', resetForm);
    
    // Initialize with current date
    resetForm();
});
