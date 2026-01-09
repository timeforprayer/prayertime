// Update current time every second
function updateCurrentTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    const dateString = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    document.getElementById('currentTime').textContent = timeString;
    document.getElementById('currentDate').textContent = dateString;
}

// Update time immediately and then every second
updateCurrentTime();
setInterval(updateCurrentTime, 1000);

// Track current selected date
let currentDate = new Date();

// Detect user's location using geolocation API
async function detectLocation(silent = false) {
    if (!navigator.geolocation) {
        if (!silent) showError('Geolocation is not supported by your browser.');
        return;
    }

    try {
        const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            });
        });

        const { latitude, longitude } = position.coords;
        
        // Reverse geocoding to get city and country
        try {
            const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`);
            const data = await response.json();
            
            if (data.city && data.countryName) {
                document.getElementById('city').value = data.city;
                document.getElementById('country').value = data.countryName;
                resetToToday();
            } else {
                if (!silent) showError('Could not determine your location. Please enter manually.');
            }
        } catch (error) {
            // Fallback: try using a different geocoding service
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                const data = await response.json();
                
                if (data.address) {
                    const city = data.address.city || data.address.town || data.address.village || data.address.municipality || '';
                    const country = data.address.country || '';
                    
                    if (city && country) {
                        document.getElementById('city').value = city;
                        document.getElementById('country').value = country;
                        resetToToday();
                    } else {
                        if (!silent) showError('Could not determine your location. Please enter manually.');
                    }
                } else {
                    if (!silent) showError('Could not determine your location. Please enter manually.');
                }
            } catch (fallbackError) {
                if (!silent) showError('Could not determine your location. Please enter manually.');
            }
        }
    } catch (error) {
        if (!silent) {
            if (error.code === error.PERMISSION_DENIED) {
                showError('Location access denied. Please enable location permissions or enter manually.');
            } else if (error.code === error.POSITION_UNAVAILABLE) {
                showError('Location information unavailable. Please enter manually.');
            } else {
                showError('Error detecting location. Please enter manually.');
            }
        }
    }
}

// Make detectLocation available globally
window.detectLocation = detectLocation;

// Format date for API (DD-MM-YYYY)
function formatDateForAPI(date) {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
}

// Navigate to previous day
function goToPreviousDay() {
    currentDate.setDate(currentDate.getDate() - 1);
    fetchPrayerTimes();
}

// Navigate to next day
function goToNextDay() {
    currentDate.setDate(currentDate.getDate() + 1);
    fetchPrayerTimes();
}

// Reset to today
function resetToToday() {
    currentDate = new Date();
    fetchPrayerTimes();
}

// Fetch prayer times from API
async function fetchPrayerTimes() {
    const city = document.getElementById('city').value.trim();
    const country = document.getElementById('country').value.trim();
    const method = document.getElementById('method').value;
    
    if (!city || !country) {
        showError('Please enter both city and country');
        return;
    }
    
    // Show loading state
    document.getElementById('loading').style.display = 'block';
    document.getElementById('error').style.display = 'none';
    document.getElementById('results').style.display = 'none';
    
    try {
        const encodedCity = encodeURIComponent(city);
        const encodedCountry = encodeURIComponent(country);
        const dateStr = formatDateForAPI(currentDate);
        const url = `https://api.aladhan.com/v1/timingsByCity/${dateStr}?city=${encodedCity}&country=${encodedCountry}&method=${method}`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.code === 200 && data.status === 'OK') {
            displayPrayerTimes(data.data, city, country);
        } else {
            showError('Failed to fetch prayer times. Please check your city and country names.');
        }
    } catch (error) {
        showError('Error fetching prayer times: ' + error.message);
    } finally {
        document.getElementById('loading').style.display = 'none';
    }
}

// Convert time string (HH:MM) to Date object for today
function timeStringToDate(timeString) {
    const [hours, minutes] = timeString.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
}

// Find current or next prayer time
function getCurrentOrNextPrayer(timings) {
    const now = new Date();
    const prayerOrder = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    
    // Check if we're viewing today's date
    const isToday = currentDate.toDateString() === new Date().toDateString();
    
    if (!isToday) {
        // If viewing a different day, highlight the first prayer (Fajr)
        return 'Fajr';
    }
    
    // Find the next prayer time
    for (const prayer of prayerOrder) {
        if (timings[prayer]) {
            const prayerTime = timeStringToDate(timings[prayer]);
            // If prayer time is in the future or within the last 5 minutes (current prayer)
            const timeDiff = (prayerTime - now) / (1000 * 60); // minutes
            if (timeDiff >= -5) {
                return prayer;
            }
        }
    }
    
    // If all prayers have passed, return the first prayer of next day (Fajr)
    return 'Fajr';
}

// Display prayer times
function displayPrayerTimes(data, city, country) {
    const timings = data.timings;
    const gregorian = data.date.gregorian;
    const hijri = data.date.hijri;
    const location = data.meta;
    
    // Display date information
    document.getElementById('gregorianDate').textContent = 
        `${gregorian.weekday.en}, ${gregorian.date}`;
    document.getElementById('hijriDate').textContent = 
        `${hijri.weekday.en} ${hijri.date} (${hijri.month.en} ${hijri.year} ${hijri.designation.abbreviated})`;
    
    // Display location
    document.getElementById('location').textContent = 
        `${city}, ${country} | Timezone: ${location.timezone}`;
    
    // Find current or next prayer
    const currentOrNextPrayer = getCurrentOrNextPrayer(timings);
    
    // Display prayer times
    const prayerTimesContainer = document.getElementById('prayerTimes');
    prayerTimesContainer.innerHTML = '';
    
    const prayerNames = {
        'Fajr': 'Fajr',
        'Sunrise': 'Sunrise',
        'Dhuhr': 'Dhuhr',
        'Asr': 'Asr',
        'Maghrib': 'Maghrib',
        'Isha': 'Isha',
        'Imsak': 'Imsak',
        'Midnight': 'Midnight'
    };
    
    Object.keys(prayerNames).forEach(prayer => {
        if (timings[prayer]) {
            const isCurrent = prayer === currentOrNextPrayer;
            const card = document.createElement('div');
            card.className = `prayer-time-card ${isCurrent ? 'current-prayer' : ''}`;
            card.setAttribute('role', 'article');
            card.setAttribute('aria-label', `${prayerNames[prayer]} prayer time is ${timings[prayer]}`);
            if (isCurrent) {
                card.setAttribute('aria-current', 'time');
                card.setAttribute('aria-live', 'polite');
            }
            card.innerHTML = `
                <div class="prayer-name">${prayerNames[prayer]}</div>
                <div class="prayer-time">${timings[prayer]}</div>
                ${isCurrent ? '<div class="current-indicator" aria-label="Current or next prayer">Current</div>' : ''}
            `;
            prayerTimesContainer.appendChild(card);
        }
    });
    
    document.getElementById('results').style.display = 'block';
    
    // Update highlight every minute to catch prayer time changes
    if (window.prayerUpdateInterval) {
        clearInterval(window.prayerUpdateInterval);
    }
    window.prayerUpdateInterval = setInterval(() => {
        const newCurrentPrayer = getCurrentOrNextPrayer(timings);
        const cards = prayerTimesContainer.querySelectorAll('.prayer-time-card');
        cards.forEach(card => {
            const prayerName = card.querySelector('.prayer-name').textContent;
            const isCurrent = Object.keys(prayerNames).find(key => prayerNames[key] === prayerName) === newCurrentPrayer;
            if (isCurrent && !card.classList.contains('current-prayer')) {
                card.classList.add('current-prayer');
                card.setAttribute('aria-current', 'time');
                const indicator = document.createElement('div');
                indicator.className = 'current-indicator';
                indicator.setAttribute('aria-label', 'Current or next prayer');
                indicator.textContent = 'Current';
                card.appendChild(indicator);
            } else if (!isCurrent && card.classList.contains('current-prayer')) {
                card.classList.remove('current-prayer');
                card.removeAttribute('aria-current');
                const indicator = card.querySelector('.current-indicator');
                if (indicator) indicator.remove();
            }
        });
    }, 60000); // Update every minute
}

// Show error message
function showError(message) {
    const errorDiv = document.getElementById('error');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

// Event listeners
document.getElementById('fetchBtn').addEventListener('click', () => {
    resetToToday();
});

document.getElementById('prevDayBtn').addEventListener('click', goToPreviousDay);
document.getElementById('nextDayBtn').addEventListener('click', goToNextDay);

// Allow Enter key to trigger fetch
document.getElementById('city').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        resetToToday();
    }
});

document.getElementById('country').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        resetToToday();
    }
});

// Fetch prayer times on page load - try to detect location first
window.addEventListener('DOMContentLoaded', () => {
    // Try to detect location silently on load
    if (navigator.geolocation) {
        detectLocation(true).catch(() => {
            // Silently fail on initial load - user can manually enter or click button
        });
    }
});

