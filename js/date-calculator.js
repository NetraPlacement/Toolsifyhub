document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const calculationType = document.querySelectorAll('input[name="calculationType"]');
    const dateDifferenceSection = document.getElementById('dateDifferenceSection');
    const addSubtractSection = document.getElementById('addSubtractSection');
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    const operationDateInput = document.getElementById('operationDate');
    const daysToAddInput = document.getElementById('daysToAdd');
    const monthsToAddInput = document.getElementById('monthsToAdd');
    const yearsToAddInput = document.getElementById('yearsToAdd');
    const includeEndDateCheckbox = document.getElementById('includeEndDate');
    const calculateBtn = document.getElementById('calculateDate');
    const resetBtn = document.getElementById('resetDate');
    const resultContainer = document.getElementById('dateResult');
    const resultDays = document.getElementById('resultDays');
    const resultWeeks = document.getElementById('resultWeeks');
    const resultMonths = document.getElementById('resultMonths');
    const resultYears = document.getElementById('resultYears');
    const resultWorkdays = document.getElementById('resultWorkdays');
    const resultWeekdays = document.getElementById('resultWeekdays');
    const resultDate = document.getElementById('resultDate');
    const resultWeekday = document.getElementById('resultWeekday');
    const resultDaysFromToday = document.getElementById('resultDaysFromToday');
    const calendarContainer = document.getElementById('calendarContainer');
    const calendarMonthYear = document.getElementById('calendarMonthYear');
    const calendarGrid = document.getElementById('calendarGrid');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    
    // Set default dates
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    startDateInput.valueAsDate = today;
    endDateInput.valueAsDate = tomorrow;
    operationDateInput.valueAsDate = today;
    
    // Initialize calendar
    let currentMonth = today.getMonth();
    let currentYear = today.getFullYear();
    renderCalendar(currentMonth, currentYear);
    
    // Toggle calculation type
    calculationType.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.value === 'difference') {
                dateDifferenceSection.style.display = 'block';
                addSubtractSection.style.display = 'none';
                resetResults();
            } else {
                dateDifferenceSection.style.display = 'none';
                addSubtractSection.style.display = 'block';
                resetResults();
            }
        });
    });
    
    // Calendar navigation
    prevMonthBtn.addEventListener('click', function() {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar(currentMonth, currentYear);
    });
    
    nextMonthBtn.addEventListener('click', function() {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar(currentMonth, currentYear);
    });
    
    // Calculate date difference
    function calculateDateDifference() {
        const startDate = new Date(startDateInput.value);
        let endDate = new Date(endDateInput.value);
        
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            alert('Please enter valid dates');
            return;
        }
        
        // If end date is before start date, swap them
        if (endDate < startDate) {
            [startDate, endDate] = [endDate, startDate];
            startDateInput.valueAsDate = startDate;
            endDateInput.valueAsDate = endDate;
        }
        
        // Include end date in calculation if checkbox is checked
        if (includeEndDateCheckbox.checked) {
            endDate.setDate(endDate.getDate() + 1);
        }
        
        // Calculate difference in milliseconds
        const diffTime = Math.abs(endDate - startDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        // Calculate years, months, and days
        let years = endDate.getFullYear() - startDate.getFullYear();
        let months = endDate.getMonth() - startDate.getMonth();
        let days = endDate.getDate() - startDate.getDate();
        
        if (days < 0) {
            months--;
            // Get the last day of the previous month
            const lastDayOfMonth = new Date(
                endDate.getFullYear(),
                endDate.getMonth(),
                0
            ).getDate();
            days += lastDayOfMonth;
        }
        
        if (months < 0) {
            years--;
            months += 12;
        }
        
        // Calculate workdays (Monday to Friday)
        let workdays = 0;
        let currentDate = new Date(startDate);
        
        while (currentDate < endDate) {
            const dayOfWeek = currentDate.getDay();
            if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday (0) or Saturday (6)
                workdays++;
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        // Calculate weekdays (Monday to Friday)
        const weekdays = Math.floor(diffDays / 7) * 5;
        let extraDays = diffDays % 7;
        let startDay = startDate.getDay();
        
        // Adjust for weekends in the remaining days
        for (let i = 0; i < extraDays; i++) {
            if ((startDay + i) % 7 !== 0 && (startDay + i) % 7 !== 6) {
                workdays++;
            }
        }
        
        // Update UI
        resultDays.textContent = diffDays.toLocaleString();
        resultWeeks.textContent = (diffDays / 7).toFixed(1);
        resultMonths.textContent = Math.round((diffDays / 30.44 * 10)) / 10;
        resultYears.textContent = (diffDays / 365.25).toFixed(1);
        resultWorkdays.textContent = workdays.toLocaleString();
        resultWeekdays.textContent = (diffDays - Math.floor(diffDays / 7) * 2).toLocaleString();
        
        // Show result container
        resultContainer.style.display = 'block';
        calendarContainer.style.display = 'none';
    }
    
    // Add/subtract days from date
    function calculateDateOperation() {
        const operationDate = new Date(operationDateInput.value);
        let daysToAdd = parseInt(daysToAddInput.value) || 0;
        let monthsToAdd = parseInt(monthsToAddInput.value) || 0;
        let yearsToAdd = parseInt(yearsToAddInput.value) || 0;
        
        if (isNaN(operationDate.getTime())) {
            alert('Please enter a valid start date');
            return;
        }
        
        // Create a new date object to avoid modifying the original
        const resultDateObj = new Date(operationDate);
        
        // Add years
        if (yearsToAdd !== 0) {
            resultDateObj.setFullYear(resultDateObj.getFullYear() + yearsToAdd);
        }
        
        // Add months
        if (monthsToAdd !== 0) {
            const newMonth = resultDateObj.getMonth() + monthsToAdd;
            resultDateObj.setMonth(newMonth);
            
            // Handle month overflow (e.g., Jan 31 + 1 month = Feb 28/29)
            if (resultDateObj.getMonth() !== (newMonth % 12 + 12) % 12) {
                resultDateObj.setDate(0); // Last day of previous month
            }
        }
        
        // Add days
        if (daysToAdd !== 0) {
            resultDateObj.setDate(resultDateObj.getDate() + daysToAdd);
        }
        
        // Format the result date
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        
        const formattedDate = resultDateObj.toLocaleDateString('en-US', options);
        const weekday = resultDateObj.toLocaleDateString('en-US', { weekday: 'long' });
        
        // Calculate days from today
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const resultDateOnly = new Date(resultDateObj);
        resultDateOnly.setHours(0, 0, 0, 0);
        
        const diffTime = resultDateOnly - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let daysFromToday = '';
        if (diffDays === 0) {
            daysFromToday = 'Today';
        } else if (diffDays === 1) {
            daysFromToday = 'Tomorrow';
        } else if (diffDays === -1) {
            daysFromToday = 'Yesterday';
        } else if (diffDays > 0) {
            daysFromToday = `In ${diffDays} days`;
        } else {
            daysFromToday = `${Math.abs(diffDays)} days ago`;
        }
        
        // Update UI
        resultDate.textContent = formattedDate;
        resultWeekday.textContent = weekday;
        resultDaysFromToday.textContent = daysFromToday;
        
        // Show calendar with the result date
        currentMonth = resultDateObj.getMonth();
        currentYear = resultDateObj.getFullYear();
        renderCalendar(currentMonth, currentYear, resultDateObj);
        
        // Show result container and calendar
        resultContainer.style.display = 'block';
        calendarContainer.style.display = 'block';
    }
    
    // Render calendar
    function renderCalendar(month, year, highlightDate = null) {
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDay = firstDay.getDay();
        
        // Set month and year in header
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        
        calendarMonthYear.textContent = `${monthNames[month]} ${year}`;
        
        // Clear previous calendar
        calendarGrid.innerHTML = '';
        
        // Add day headers
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayNames.forEach(day => {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day-header';
            dayElement.textContent = day;
            calendarGrid.appendChild(dayElement);
        });
        
        // Add empty cells for days before the first day of the month
        for (let i = 0; i < startingDay; i++) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'calendar-day other-month';
            calendarGrid.appendChild(emptyCell);
        }
        
        // Add days of the month
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = day;
            
            // Highlight today
            const isToday = date.getTime() === today.getTime();
            if (isToday) {
                dayElement.classList.add('today');
            }
            
            // Highlight selected date
            if (highlightDate && 
                date.getDate() === highlightDate.getDate() &&
                date.getMonth() === highlightDate.getMonth() &&
                date.getFullYear() === highlightDate.getFullYear()) {
                dayElement.classList.add('selected');
            }
            
            // Highlight weekends
            const dayOfWeek = date.getDay();
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                dayElement.classList.add('weekend');
            }
            
            calendarGrid.appendChild(dayElement);
        }
    }
    
    // Reset form and results
    function resetResults() {
        resultContainer.style.display = 'none';
        calendarContainer.style.display = 'none';
        
        // Reset date difference results
        resultDays.textContent = '--';
        resultWeeks.textContent = '--';
        resultMonths.textContent = '--';
        resultYears.textContent = '--';
        resultWorkdays.textContent = '--';
        resultWeekdays.textContent = '--';
        
        // Reset date operation results
        resultDate.textContent = '--';
        resultWeekday.textContent = '--';
        resultDaysFromToday.textContent = '--';
    }
    
    // Calculate button click handler
    calculateBtn.addEventListener('click', function() {
        const selectedCalculation = document.querySelector('input[name="calculationType"]:checked').value;
        
        if (selectedCalculation === 'difference') {
            calculateDateDifference();
        } else {
            calculateDateOperation();
        }
    });
    
    // Reset button click handler
    resetBtn.addEventListener('click', function() {
        // Reset form
        startDateInput.valueAsDate = today;
        endDateInput.valueAsDate = tomorrow;
        operationDateInput.valueAsDate = today;
        daysToAddInput.value = '';
        monthsToAddInput.value = '';
        yearsToAddInput.value = '';
        includeEndDateCheckbox.checked = false;
        
        // Reset results
        resetResults();
        
        // Reset calendar to current month
        currentMonth = today.getMonth();
        currentYear = today.getFullYear();
        renderCalendar(currentMonth, currentYear);
    });
    
    // Initialize with date difference calculation
    document.querySelector('input[value="difference"]').checked = true;
    dateDifferenceSection.style.display = 'block';
    addSubtractSection.style.display = 'none';
});
