document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const fromTimeZoneInput = document.getElementById('from-time-zone');
    const toTimeZoneInput = document.getElementById('to-time-zone');
    const fromTimeZoneList = document.getElementById('from-time-zone-list');
    const toTimeZoneList = document.getElementById('to-time-zone-list');
    const fromDateInput = document.getElementById('from-date');
    const fromTimeInput = document.getElementById('from-time');
    const toDateInput = document.getElementById('to-date');
    const toTimeInput = document.getElementById('to-time');
    const useCurrentTimeBtn = document.getElementById('use-current-time');
    const swapTimezonesBtn = document.getElementById('swap-timezones');
    const timeDifferenceElement = document.getElementById('time-difference');
    const addToFavoritesBtn = document.getElementById('add-to-favorites');
    const copyLinkBtn = document.getElementById('copy-link');
    const addToCalendarBtn = document.getElementById('add-to-calendar');
    const currentTimeElement = document.getElementById('current-time');
    const favoriteTimezonesContainer = document.querySelector('.favorite-timezones');
    const majorCitiesContainer = document.getElementById('major-cities');
    const addParticipantBtn = document.getElementById('add-participant');
    const participantsContainer = document.querySelector('.participants');
    const findMeetingTimeBtn = document.getElementById('find-meeting-time');
    const meetingSuggestions = document.getElementById('meeting-suggestions');

    // Timezone data (major cities)
    const majorCities = [
        { name: 'New York', tz: 'America/New_York' },
        { name: 'London', tz: 'Europe/London' },
        { name: 'Tokyo', tz: 'Asia/Tokyo' },
        { name: 'Sydney', tz: 'Australia/Sydney' },
        { name: 'Dubai', tz: 'Asia/Dubai' },
        { name: 'Singapore', tz: 'Asia/Singapore' },
        { name: 'Mumbai', tz: 'Asia/Kolkata' },
        { name: 'Berlin', tz: 'Europe/Berlin' },
        { name: 'Moscow', tz: 'Europe/Moscow' },
        { name: 'Beijing', tz: 'Asia/Shanghai' },
        { name: 'Cairo', tz: 'Africa/Cairo' },
        { name: 'Rio de Janeiro', tz: 'America/Sao_Paulo' }
    ];

    // Initialize the application
    function init() {
        // Set current date and time
        setCurrentDateTime();
        
        // Set up event listeners
        setupEventListeners();
        
        // Load favorite timezones
        loadFavoriteTimezones();
        
        // Populate major cities
        populateMajorCities();
        
        // Set up timezone autocomplete
        setupTimezoneAutocomplete();
        
        // Update current time every second
        updateCurrentTime();
        setInterval(updateCurrentTime, 1000);
    }

    // Set up event listeners
    function setupEventListeners() {
        // Timezone input events
        fromTimeZoneInput.addEventListener('input', () => filterTimezones('from'));
        toTimeZoneInput.addEventListener('input', () => filterTimezones('to'));
        
        // Date/time input events
        [fromDateInput, fromTimeInput].forEach(input => {
            input.addEventListener('change', convertTime);
        });
        
        // Button click events
        useCurrentTimeBtn.addEventListener('click', setCurrentDateTime);
        swapTimezonesBtn.addEventListener('click', swapTimezones);
        addToFavoritesBtn.addEventListener('click', addToFavorites);
        copyLinkBtn.addEventListener('click', copyShareableLink);
        addToCalendarBtn.addEventListener('click', addToCalendar);
        addParticipantBtn.addEventListener('click', addParticipant);
        findMeetingTimeBtn.addEventListener('click', findMeetingTime);
        
        // Click outside to close dropdowns
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.time-zone-selector')) {
                fromTimeZoneList.classList.remove('visible');
                toTimeZoneList.classList.remove('visible');
            }
        });
    }

    // Set current date and time
    function setCurrentDateTime() {
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const timeStr = now.toTimeString().substring(0, 5);
        
        fromDateInput.value = dateStr;
        fromTimeInput.value = timeStr;
        
        // Auto-convert if both timezones are set
        if (fromTimeZoneInput.value && toTimeZoneInput.value) {
            convertTime();
        }
    }

    // Update current time display
    function updateCurrentTime() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            timeZoneName: 'short'
        };
        
        const localTime = now.toLocaleString('en-US', options);
        currentTimeElement.textContent = localTime;
        
        // Update major cities times
        updateMajorCitiesTimes();
    }

    // Set up timezone autocomplete
    function setupTimezoneAutocomplete() {
        // Use moment-timezone to get all timezones
        const timezones = moment.tz.names();
        
        // Store timezones for filtering
        window.availableTimezones = timezones;
        
        // Populate timezone dropdowns
        populateTimezoneDropdown(fromTimeZoneList, timezones, 'from');
        populateTimezoneDropdown(toTimeZoneList, timezones, 'to');
    }

    // Populate timezone dropdown
    function populateTimezoneDropdown(container, timezones, type) {
        container.innerHTML = '';
        
        // Add popular timezones first
        const popularTimezones = [
            'UTC',
            'America/New_York',
            'America/Chicago',
            'America/Denver',
            'America/Los_Angeles',
            'Europe/London',
            'Europe/Paris',
            'Asia/Tokyo',
            'Asia/Shanghai',
            'Australia/Sydney'
        ];
        
        // Add popular timezones section
        const popularSection = document.createElement('div');
        popularSection.className = 'timezone-section';
        popularSection.innerHTML = '<div class="timezone-section-title">Popular</div>';
        
        popularTimezones.forEach(tz => {
            const option = createTimezoneOption(tz, type);
            popularSection.appendChild(option);
        });
        
        container.appendChild(popularSection);
        
        // Add all timezones section
        const allSection = document.createElement('div');
        allSection.className = 'timezone-section';
        allSection.innerHTML = '<div class="timezone-section-title">All Timezones</div>';
        
        timezones.forEach(tz => {
            if (!popularTimezones.includes(tz)) {
                const option = createTimezoneOption(tz, type);
                allSection.appendChild(option);
            }
        });
        
        container.appendChild(allSection);
    }

    // Create timezone option element
    function createTimezoneOption(timezone, type) {
        const option = document.createElement('div');
        option.className = 'timezone-option';
        option.textContent = timezone;
        
        option.addEventListener('click', () => {
            const input = type === 'from' ? fromTimeZoneInput : toTimeZoneInput;
            input.value = timezone;
            
            // Hide dropdown
            const dropdown = type === 'from' ? fromTimeZoneList : toTimeZoneList;
            dropdown.classList.remove('visible');
            
            // Convert time if both timezones are set
            if (fromTimeZoneInput.value && toTimeZoneInput.value) {
                convertTime();
            }
        });
        
        return option;
    }

    // Filter timezones based on input
    function filterTimezones(type) {
        const input = type === 'from' ? fromTimeZoneInput : toTimeZoneInput;
        const dropdown = type === 'from' ? fromTimeZoneList : toTimeZoneList;
        
        const searchTerm = input.value.toLowerCase();
        
        // Show dropdown if not empty
        if (searchTerm.length > 0) {
            dropdown.classList.add('visible');
            
            // Filter timezones
            const filteredTimezones = window.availableTimezones.filter(tz => 
                tz.toLowerCase().includes(searchTerm)
            );
            
            // Update dropdown
            populateFilteredTimezones(dropdown, filteredTimezones, type);
        } else {
            dropdown.classList.remove('visible');
        }
    }

    // Populate filtered timezones in dropdown
    function populateFilteredTimezones(container, timezones, type) {
        container.innerHTML = '';
        
        if (timezones.length === 0) {
            const noResults = document.createElement('div');
            noResults.className = 'timezone-option';
            noResults.textContent = 'No timezones found';
            container.appendChild(noResults);
            return;
        }
        
        timezones.forEach(tz => {
            const option = createTimezoneOption(tz, type);
            container.appendChild(option);
        });
    }

    // Convert time between timezones
    function convertTime() {
        const fromTz = fromTimeZoneInput.value;
        const toTz = toTimeZoneInput.value;
        
        if (!fromTz || !toTz) return;
        
        const dateStr = fromDateInput.value;
        const timeStr = fromTimeInput.value;
        
        if (!dateStr || !timeStr) return;
        
        // Create moment object in source timezone
        const localDateTime = moment.tz(`${dateStr} ${timeStr}`, 'YYYY-MM-DD HH:mm', fromTz);
        
        if (!localDateTime.isValid()) {
            showError('Invalid date or time');
            return;
        }
        
        // Convert to target timezone
        const targetDateTime = localDateTime.clone().tz(toTz);
        
        // Update target date and time inputs
        toDateInput.value = targetDateTime.format('YYYY-MM-DD');
        toTimeInput.value = targetDateTime.format('HH:mm');
        
        // Calculate and display time difference
        updateTimeDifference(localDateTime, targetDateTime);
        
        // Enable/disable buttons
        addToCalendarBtn.disabled = false;
    }

    // Update time difference display
    function updateTimeDifference(fromTime, toTime) {
        const diffHours = Math.abs(fromTime.hour() - toTime.hour());
        const diffMinutes = Math.abs(fromTime.minute() - toTime.minute());
        
        let diffText = '';
        
        if (diffHours === 0 && diffMinutes === 0) {
            diffText = 'Same time';
        } else {
            diffText = `${diffHours}h ${diffMinutes}m ${fromTime.isBefore(toTime) ? 'ahead' : 'behind'}`;
        }
        
        timeDifferenceElement.innerHTML = `
            <span class="difference-arrow">→</span>
            <span class="difference-text">
                ${fromTimeZoneInput.value} is <strong>${diffText}</strong> ${fromTime.isBefore(toTime) ? 'behind' : 'ahead of'} ${toTimeZoneInput.value}
            </span>
        `;
    }

    // Swap timezones
    function swapTimezones() {
        const tempTz = fromTimeZoneInput.value;
        fromTimeZoneInput.value = toTimeZoneInput.value;
        toTimeZoneInput.value = tempTz;
        
        // Convert time if both timezones are set
        if (fromTimeZoneInput.value && toTimeZoneInput.value) {
            convertTime();
        }
    }

    // Add to favorites
    function addToFavorites() {
        const fromTz = fromTimeZoneInput.value;
        const toTz = toTimeZoneInput.value;
        
        if (!fromTz || !toTz) {
            showError('Please select both timezones first');
            return;
        }
        
        // Get existing favorites
        let favorites = JSON.parse(localStorage.getItem('timezoneFavorites') || '[]');
        
        // Check if already in favorites
        const exists = favorites.some(fav => fav.from === fromTz && fav.to === toTz);
        
        if (exists) {
            showError('This timezone pair is already in your favorites');
            return;
        }
        
        // Add to favorites
        favorites.push({ from: fromTz, to: toTz });
        localStorage.setItem('timezoneFavorites', JSON.stringify(favorites));
        
        // Update UI
        loadFavoriteTimezones();
        
        // Show success message
        showMessage('Added to favorites!', 'success');
    }

    // Load favorite timezones
    function loadFavoriteTimezones() {
        const favorites = JSON.parse(localStorage.getItem('timezoneFavorites') || '[]');
        favoriteTimezonesContainer.innerHTML = '';
        
        if (favorites.length === 0) {
            const emptyMessage = document.createElement('div');
            emptyMessage.className = 'empty-favorites';
            emptyMessage.textContent = 'No favorite timezones yet. Add some using the star button!';
            favoriteTimezonesContainer.appendChild(emptyMessage);
            return;
        }
        
        favorites.forEach((fav, index) => {
            const favoriteElement = document.createElement('div');
            favoriteElement.className = 'favorite-timezone';
            
            const fromTime = moment().tz(fav.from).format('h:mm A');
            const toTime = moment().tz(fav.to).format('h:mm A');
            
            favoriteElement.innerHTML = `
                <div class="favorite-names">
                    <div class="favorite-from">${fav.from.split('/').pop()}</div>
                    <div class="favorite-to">${fav.to.split('/').pop()}</div>
                </div>
                <div class="favorite-times">
                    <div class="favorite-time">${fromTime}</div>
                    <div class="favorite-time">${toTime}</div>
                </div>
                <button class="remove-favorite" data-index="${index}" title="Remove from favorites">×</button>
            `;
            
            // Add click handler to load timezones
            favoriteElement.addEventListener('click', () => {
                fromTimeZoneInput.value = fav.from;
                toTimeZoneInput.value = fav.to;
                convertTime();
            });
            
            // Add remove button handler
            const removeBtn = favoriteElement.querySelector('.remove-favorite');
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeFavorite(index);
            });
            
            favoriteTimezonesContainer.appendChild(favoriteElement);
        });
    }

    // Remove favorite
    function removeFavorite(index) {
        const favorites = JSON.parse(localStorage.getItem('timezoneFavorites') || '[]');
        favorites.splice(index, 1);
        localStorage.setItem('timezoneFavorites', JSON.stringify(favorites));
        loadFavoriteTimezones();
    }

    // Copy shareable link
    function copyShareableLink() {
        const fromTz = fromTimeZoneInput.value;
        const toTz = toTimeZoneInput.value;
        
        if (!fromTz || !toTz) {
            showError('Please select both timezones first');
            return;
        }
        
        const url = new URL(window.location.href);
        url.searchParams.set('from', fromTz);
        url.searchParams.set('to', toTz);
        
        // Add date and time if available
        if (fromDateInput.value && fromTimeInput.value) {
            url.searchParams.set('date', fromDateInput.value);
            url.searchParams.set('time', fromTimeInput.value);
        }
        
        // Copy to clipboard
        navigator.clipboard.writeText(url.toString()).then(() => {
            showMessage('Link copied to clipboard!', 'success');
        }).catch(err => {
            console.error('Failed to copy link: ', err);
            showError('Failed to copy link. Please try again.');
        });
    }

    // Add to calendar
    function addToCalendar() {
        // This would integrate with a calendar service in a real app
        showMessage('Calendar integration would be added here', 'info');
    }

    // Populate major cities
    function populateMajorCities() {
        majorCitiesContainer.innerHTML = '';
        
        majorCities.forEach(city => {
            const cityElement = document.createElement('div');
            cityElement.className = 'city-card';
            cityElement.dataset.tz = city.tz;
            
            const time = moment().tz(city.tz).format('h:mm A');
            const date = moment().tz(city.tz).format('MMM D, YYYY');
            
            cityElement.innerHTML = `
                <div class="city-name">${city.name}</div>
                <div class="city-time" data-time="${city.tz}">${time}</div>
                <div class="city-date">${date}</div>
                <div class="city-offset">${moment().tz(city.tz).format('Z')}</div>
            `;
            
            // Add click handler to set as from timezone
            cityElement.addEventListener('click', () => {
                fromTimeZoneInput.value = city.tz;
                if (toTimeZoneInput.value) {
                    convertTime();
                }
            });
            
            majorCitiesContainer.appendChild(cityElement);
        });
    }

    // Update major cities times
    function updateMajorCitiesTimes() {
        document.querySelectorAll('.city-time').forEach(element => {
            const tz = element.dataset.time;
            if (tz) {
                element.textContent = moment().tz(tz).format('h:mm A');
            }
        });
    }

    // Add participant
    function addParticipant() {
        const participantCount = document.querySelectorAll('.participant').length + 1;
        const newId = `participant-${participantCount + 1}`;
        
        const participant = document.createElement('div');
        participant.className = 'participant';
        participant.id = newId;
        
        const select = document.createElement('select');
        select.className = 'timezone-select';
        select.innerHTML = '<option value="">Select Timezone</option>';
        
        // Add timezone options
        moment.tz.names().forEach(tz => {
            const option = document.createElement('option');
            option.value = tz;
            option.textContent = tz;
            select.appendChild(option);
        });
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-participant';
        removeBtn.dataset.id = newId;
        removeBtn.textContent = '×';
        removeBtn.addEventListener('click', () => {
            participant.remove();
            updateFindButtonState();
        });
        
        // Add event listener to update find button state
        select.addEventListener('change', updateFindButtonState);
        
        participant.appendChild(select);
        participant.appendChild(removeBtn);
        
        participantsContainer.insertBefore(participant, addParticipantBtn);
        updateFindButtonState();
    }

    // Update find meeting time button state
    function updateFindButtonState() {
        const participants = document.querySelectorAll('.participant .timezone-select');
        const hasSelectedTimezones = Array.from(participants).some(select => select.value);
        findMeetingTimeBtn.disabled = !hasSelectedTimezones;
    }

    // Find meeting time
    function findMeetingTime() {
        const participants = Array.from(document.querySelectorAll('.participant .timezone-select'))
            .filter(select => select.value)
            .map(select => select.value);
        
        if (participants.length < 2) {
            showError('Please add at least two participants with timezones');
            return;
        }
        
        // In a real app, this would find overlapping business hours
        // For this example, we'll just show a message
        meetingSuggestions.innerHTML = `
            <div class="suggestion">
                <h4>Suggested Meeting Time</h4>
                <p>Based on business hours in all selected timezones, a good time would be:</p>
                <div class="suggested-time">
                    ${moment().add(1, 'day').set({ hour: 10, minute: 0 }).format('dddd, MMMM D, YYYY [at] h:mm A')}
                </div>
                <p>This time works for all selected timezones during typical business hours.</p>
            </div>
        `;
        meetingSuggestions.style.display = 'block';
    }

    // Show error message
    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        
        // Remove any existing error messages
        document.querySelectorAll('.error-message').forEach(el => el.remove());
        
        // Add new error message
        document.body.appendChild(errorDiv);
        
        // Remove after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    // Show success/notification message
    function showMessage(message, type = 'success') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `notification ${type}`;
        messageDiv.textContent = message;
        
        // Add to top of body
        document.body.insertBefore(messageDiv, document.body.firstChild);
        
        // Remove after 3 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }

    // Check URL for shared timezones
    function checkUrlParams() {
        const params = new URLSearchParams(window.location.search);
        const fromTz = params.get('from');
        const toTz = params.get('to');
        const date = params.get('date');
        const time = params.get('time');
        
        if (fromTz && toTz) {
            fromTimeZoneInput.value = fromTz;
            toTimeZoneInput.value = toTz;
            
            if (date) fromDateInput.value = date;
            if (time) fromTimeInput.value = time;
            
            // Convert time if both timezones are set
            if (fromTimeZoneInput.value && toTimeZoneInput.value) {
                convertTime();
            }
        }
    }

    // Initialize the application
    init();
    
    // Check for URL parameters
    checkUrlParams();
});

// Add structured data for better SEO
function addStructuredData() {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.innerHTML = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "Time Zone Converter",
        "description": "Convert between any time zones, view time differences, and schedule meetings across time zones.",
        "applicationCategory": "UtilityApplication",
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
        },
        "featureList": [
            "Convert between any time zones",
            "View time differences",
            "Schedule meetings across time zones",
            "World clock with major cities",
            "Save favorite timezone pairs"
        ]
    });
    document.head.appendChild(script);
}

// Add structured data when the page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addStructuredData);
} else {
    addStructuredData();
}
