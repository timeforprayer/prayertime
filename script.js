// Store current prayer times data
let currentPrayerData = null;
let nextDayFajrTime = null;
let countdownInterval = null;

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
    
    // Update current prayer display if we have prayer data
    if (currentPrayerData) {
        updateCurrentPrayerDisplay(currentPrayerData);
        updateNextPrayerInfo(currentPrayerData);
    }
}

// Update countdown timer
function updateCountdown(targetTime) {
    if (!targetTime) return;
    
    const now = new Date();
    const diff = targetTime - now;
    
    if (diff <= 0) {
        document.getElementById('countdownTimer').textContent = '';
        return;
    }
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    let countdownText = '';
    if (hours > 0) {
        countdownText = `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
        countdownText = `${minutes}m ${seconds}s`;
    } else {
        countdownText = `${seconds}s`;
    }
    
    document.getElementById('countdownTimer').textContent = `in ${countdownText}`;
}

// Update current prayer display in header
function updateCurrentPrayerDisplay(data) {
    if (!data || !data.timings) {
        const nameEl = document.getElementById('currentPrayerName');
        const timeEl = document.getElementById('currentPrayerTimeLarge');
        if (nameEl) nameEl.textContent = 'Enter location';
        if (timeEl) timeEl.textContent = '--:--';
        return;
    }
    
    const timings = data.timings;
    const now = new Date();
    const prayerOrder = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const prayerNames = {
        'Fajr': 'Fajr',
        'Sunrise': 'Sunrise',
        'Dhuhr': 'Dhuhr',
        'Asr': 'Asr',
        'Maghrib': 'Maghrib',
        'Isha': 'Isha'
    };
    
    // Check if we're viewing today
    const isToday = currentDate.toDateString() === new Date().toDateString();
    
    let nextPrayer = null;
    let nextPrayerTime = null;
    let isNextDayFajr = false;
    const labelEl = document.getElementById('currentPrayerLabel');
    
    if (isToday) {
        // Find next prayer today
        for (const prayer of prayerOrder) {
            if (timings[prayer]) {
                const prayerTime = timeStringToDate(timings[prayer]);
                if (prayerTime > now) {
                    nextPrayer = prayer;
                    nextPrayerTime = timings[prayer];
                    break;
                }
            }
        }
        
        // If no next prayer today, use tomorrow's Fajr
        if (!nextPrayer) {
            if (nextDayFajrTime) {
                nextPrayer = 'Fajr';
                nextPrayerTime = nextDayFajrTime;
                isNextDayFajr = true;
                if (labelEl) labelEl.textContent = 'Next Prayer (Tomorrow)';
            } else {
                // Show first prayer of today if all passed and no tomorrow data yet
                nextPrayer = 'Fajr';
                nextPrayerTime = timings['Fajr'];
                if (labelEl) labelEl.textContent = 'Next Prayer';
            }
        } else {
            if (labelEl) labelEl.textContent = 'Next Prayer';
        }
    } else {
        // If viewing a different day, show first prayer (Fajr)
        nextPrayer = 'Fajr';
        nextPrayerTime = timings['Fajr'];
        if (labelEl) labelEl.textContent = 'Prayer Time';
    }
    
    // Update display
    const nameEl = document.getElementById('currentPrayerName');
    const timeEl = document.getElementById('currentPrayerTimeLarge');
    const countdownEl = document.getElementById('countdownTimer');
    
    if (nameEl && timeEl) {
        if (nextPrayer && nextPrayerTime) {
            nameEl.textContent = isNextDayFajr ? 'Fajr (Tomorrow)' : (prayerNames[nextPrayer] || nextPrayer);
            timeEl.textContent = nextPrayerTime;
            
            // Update countdown
            const targetTime = isNextDayFajr ? 
                (() => {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    const [hours, minutes] = nextPrayerTime.split(':').map(Number);
                    tomorrow.setHours(hours, minutes, 0, 0);
                    return tomorrow;
                })() : 
                timeStringToDate(nextPrayerTime);
            
            // Clear old interval
            if (countdownInterval) {
                clearInterval(countdownInterval);
            }
            
            // Update countdown immediately and then every second
            if (countdownEl) {
                updateCountdown(targetTime);
                countdownInterval = setInterval(() => updateCountdown(targetTime), 1000);
            }
        } else {
            nameEl.textContent = 'Enter location';
            timeEl.textContent = '--:--';
            if (countdownEl) countdownEl.textContent = '';
        }
    }
}

// Update next prayer information
function updateNextPrayerInfo(data) {
    const timings = data.timings;
    const now = new Date();
    const prayerOrder = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const prayerNames = {
        'Fajr': 'Fajr',
        'Sunrise': 'Sunrise',
        'Dhuhr': 'Dhuhr',
        'Asr': 'Asr',
        'Maghrib': 'Maghrib',
        'Isha': 'Isha'
    };
    
    // Find next prayer
    let nextPrayer = null;
    let nextPrayerTime = null;
    
    for (const prayer of prayerOrder) {
        if (timings[prayer]) {
            const prayerTime = timeStringToDate(timings[prayer]);
            const timeDiff = (prayerTime - now) / (1000 * 60); // minutes
            if (timeDiff > 0) {
                nextPrayer = prayer;
                nextPrayerTime = timings[prayer];
                break;
            }
        }
    }
    
    // If no next prayer today, get Fajr of next day
    if (!nextPrayer) {
        // We'll fetch next day's Fajr separately
        return;
    }
    
    const nextPrayerInfo = document.getElementById('nextPrayerInfo');
    if (nextPrayer && nextPrayerTime) {
        const hours = Math.floor((timeStringToDate(nextPrayerTime) - now) / (1000 * 60 * 60));
        const minutes = Math.floor(((timeStringToDate(nextPrayerTime) - now) / (1000 * 60)) % 60);
        let timeUntil = '';
        if (hours > 0) {
            timeUntil = `${hours}h ${minutes}m`;
        } else {
            timeUntil = `${minutes}m`;
        }
        nextPrayerInfo.innerHTML = `<span class="next-prayer-label">Next:</span> <strong>${prayerNames[nextPrayer]}</strong> at <strong>${nextPrayerTime}</strong> (in ${timeUntil})`;
        nextPrayerInfo.setAttribute('aria-label', `Next prayer is ${prayerNames[nextPrayer]} at ${nextPrayerTime} in ${timeUntil}`);
    } else {
        nextPrayerInfo.innerHTML = '';
    }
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
                // Fetch prayer times after setting location
                setTimeout(() => resetToToday(), 100);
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
                        // Fetch prayer times after setting location
                        setTimeout(() => resetToToday(), 100);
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

// Find current or next prayer time for highlighting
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
            // If prayer time is in the future
            if (prayerTime > now) {
                return prayer;
            }
        }
    }
    
    // If all prayers have passed, return 'NextDayFajr' to highlight tomorrow's Fajr
    return 'NextDayFajr';
}

// Fetch next day's Fajr
async function fetchNextDayFajr(city, country, method) {
    try {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateStr = formatDateForAPI(tomorrow);
        const encodedCity = encodeURIComponent(city);
        const encodedCountry = encodeURIComponent(country);
        const url = `https://api.aladhan.com/v1/timingsByCity/${dateStr}?city=${encodedCity}&country=${encodedCountry}&method=${method}`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.code === 200 && data.status === 'OK') {
            return data.data.timings.Fajr;
        }
    } catch (error) {
        console.error('Error fetching next day Fajr:', error);
    }
    return null;
}

// Display prayer times
async function displayPrayerTimes(data, city, country) {
    const timings = data.timings;
    const gregorian = data.date.gregorian;
    const hijri = data.date.hijri;
    const location = data.meta;
    const method = document.getElementById('method').value;
    
    // Store for next prayer updates
    currentPrayerData = data;
    
    // Update current prayer display
    updateCurrentPrayerDisplay(data);
    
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
    
    // Get next day's Fajr (don't wait for it, update display first)
    fetchNextDayFajr(city, country, method).then(fajr => {
        nextDayFajrTime = fajr;
        // Update display again with tomorrow's Fajr if needed
        if (currentPrayerData) {
            updateCurrentPrayerDisplay(currentPrayerData);
        }
    });
    
    const nextDayFajr = null; // Will be set async
    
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
        'Imsak': 'Imsak'
        // Removed 'Midnight'
    };
    
    // Display prayers (excluding Midnight)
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
            const isNext = currentOrNextPrayer === 'NextDayFajr' ? false : isCurrent;
            card.innerHTML = `
                ${isNext ? '<div class="current-indicator-side" aria-label="Next prayer">Next</div>' : ''}
                <div class="prayer-name">${prayerNames[prayer]}</div>
                <div class="prayer-time">${timings[prayer]}</div>
            `;
            prayerTimesContainer.appendChild(card);
        }
    });
    
    // Add next day's Fajr after Isha (fetch it separately)
    fetchNextDayFajr(city, country, method).then(nextDayFajr => {
        if (nextDayFajr) {
            const isHighlighted = currentOrNextPrayer === 'NextDayFajr';
            const nextDayCard = document.createElement('div');
            nextDayCard.className = `prayer-time-card next-day-fajr ${isHighlighted ? 'current-prayer' : ''}`;
            nextDayCard.setAttribute('role', 'article');
            nextDayCard.setAttribute('aria-label', `Tomorrow's Fajr prayer time is ${nextDayFajr}`);
            if (isHighlighted) {
                nextDayCard.setAttribute('aria-current', 'time');
            }
            nextDayCard.innerHTML = `
                ${isHighlighted ? '<div class="current-indicator-side" aria-label="Next prayer">Next</div>' : ''}
                <div class="prayer-name">Fajr (Tomorrow)</div>
                <div class="prayer-time">${nextDayFajr}</div>
            `;
            prayerTimesContainer.appendChild(nextDayCard);
            nextDayFajrTime = nextDayFajr;
            // Update header display with tomorrow's Fajr if needed
            if (currentPrayerData) {
                updateCurrentPrayerDisplay(currentPrayerData);
            }
        }
    });
    
    // Update next prayer info
    updateNextPrayerInfo(data);
    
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
            const isNextDayFajr = prayerName === 'Fajr (Tomorrow)';
            let isCurrent = false;
            
            if (newCurrentPrayer === 'NextDayFajr' && isNextDayFajr) {
                isCurrent = true;
            } else if (newCurrentPrayer !== 'NextDayFajr' && !isNextDayFajr) {
                isCurrent = Object.keys(prayerNames).find(key => prayerNames[key] === prayerName) === newCurrentPrayer;
            }
            
            if (isCurrent && !card.classList.contains('current-prayer')) {
                card.classList.add('current-prayer');
                card.setAttribute('aria-current', 'time');
                let indicator = card.querySelector('.current-indicator-side');
                if (!indicator) {
                    indicator = document.createElement('div');
                    indicator.className = 'current-indicator-side';
                    indicator.setAttribute('aria-label', 'Next prayer');
                    card.insertBefore(indicator, card.firstChild);
                }
                indicator.textContent = 'Next';
            } else if (!isCurrent && card.classList.contains('current-prayer')) {
                card.classList.remove('current-prayer');
                card.removeAttribute('aria-current');
                const indicator = card.querySelector('.current-indicator-side');
                if (indicator) indicator.remove();
            }
        });
        if (currentPrayerData) {
            updateCurrentPrayerDisplay(currentPrayerData);
            updateNextPrayerInfo(currentPrayerData);
        }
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
    // Set default location
    const cityInput = document.getElementById('city');
    const countryInput = document.getElementById('country');
    
    // Always set defaults first
    cityInput.value = 'New York';
    countryInput.value = 'United States';
    
    // Try to detect location, but fetch immediately with defaults
    let locationDetected = false;
    
    if (navigator.geolocation) {
        detectLocation(true).then(() => {
            locationDetected = true;
            // Location detected, prayer times will be fetched automatically
        }).catch(() => {
            // Location failed, fetch with defaults
            if (!locationDetected) {
                fetchPrayerTimes();
            }
        });
    }
    
    // Fetch with defaults immediately (don't wait for location)
    setTimeout(() => {
        if (!locationDetected) {
            fetchPrayerTimes();
        }
    }, 500);
});

