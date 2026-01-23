// Quran data - List of all 114 Surahs
const surahs = [
    { number: 1, name: "Al-Fatihah", nameEn: "The Opening", verses: 7 },
    { number: 2, name: "Al-Baqarah", nameEn: "The Cow", verses: 286 },
    { number: 3, name: "Aal-i-Imran", nameEn: "Family of Imran", verses: 200 },
    { number: 4, name: "An-Nisa", nameEn: "The Women", verses: 176 },
    { number: 5, name: "Al-Maidah", nameEn: "The Table Spread", verses: 120 },
    { number: 6, name: "Al-An'am", nameEn: "The Cattle", verses: 165 },
    { number: 7, name: "Al-A'raf", nameEn: "The Heights", verses: 206 },
    { number: 8, name: "Al-Anfal", nameEn: "The Spoils of War", verses: 75 },
    { number: 9, name: "At-Tawbah", nameEn: "The Repentance", verses: 129 },
    { number: 10, name: "Yunus", nameEn: "Jonah", verses: 109 },
    { number: 11, name: "Hud", nameEn: "Hud", verses: 123 },
    { number: 12, name: "Yusuf", nameEn: "Joseph", verses: 111 },
    { number: 13, name: "Ar-Ra'd", nameEn: "The Thunder", verses: 43 },
    { number: 14, name: "Ibrahim", nameEn: "Abraham", verses: 52 },
    { number: 15, name: "Al-Hijr", nameEn: "The Rocky Tract", verses: 99 },
    { number: 16, name: "An-Nahl", nameEn: "The Bees", verses: 128 },
    { number: 17, name: "Al-Isra", nameEn: "The Night Journey", verses: 111 },
    { number: 18, name: "Al-Kahf", nameEn: "The Cave", verses: 110 },
    { number: 19, name: "Maryam", nameEn: "Mary", verses: 98 },
    { number: 20, name: "Ta-Ha", nameEn: "Ta-Ha", verses: 135 },
    { number: 21, name: "Al-Anbiya", nameEn: "The Prophets", verses: 112 },
    { number: 22, name: "Al-Hajj", nameEn: "The Pilgrimage", verses: 78 },
    { number: 23, name: "Al-Mu'minun", nameEn: "The Believers", verses: 118 },
    { number: 24, name: "An-Nur", nameEn: "The Light", verses: 64 },
    { number: 25, name: "Al-Furqan", nameEn: "The Criterion", verses: 77 },
    { number: 26, name: "Ash-Shu'ara", nameEn: "The Poets", verses: 227 },
    { number: 27, name: "An-Naml", nameEn: "The Ant", verses: 93 },
    { number: 28, name: "Al-Qasas", nameEn: "The Stories", verses: 88 },
    { number: 29, name: "Al-Ankabut", nameEn: "The Spider", verses: 69 },
    { number: 30, name: "Ar-Rum", nameEn: "The Romans", verses: 60 },
    { number: 31, name: "Luqman", nameEn: "Luqman", verses: 34 },
    { number: 32, name: "As-Sajdah", nameEn: "The Prostration", verses: 30 },
    { number: 33, name: "Al-Ahzab", nameEn: "The Clans", verses: 73 },
    { number: 34, name: "Saba", nameEn: "Sheba", verses: 54 },
    { number: 35, name: "Fatir", nameEn: "The Originator", verses: 45 },
    { number: 36, name: "Ya-Sin", nameEn: "Ya-Sin", verses: 83 },
    { number: 37, name: "As-Saffat", nameEn: "Those Ranged in Rows", verses: 182 },
    { number: 38, name: "Sad", nameEn: "Sad", verses: 88 },
    { number: 39, name: "Az-Zumar", nameEn: "The Groups", verses: 75 },
    { number: 40, name: "Ghafir", nameEn: "The Forgiver", verses: 85 },
    { number: 41, name: "Fussilat", nameEn: "Explained in Detail", verses: 54 },
    { number: 42, name: "Ash-Shura", nameEn: "The Consultation", verses: 53 },
    { number: 43, name: "Az-Zukhruf", nameEn: "The Gold", verses: 89 },
    { number: 44, name: "Ad-Dukhan", nameEn: "The Smoke", verses: 59 },
    { number: 45, name: "Al-Jathiyah", nameEn: "The Crouching", verses: 37 },
    { number: 46, name: "Al-Ahqaf", nameEn: "The Wind-Curved Sandhills", verses: 35 },
    { number: 47, name: "Muhammad", nameEn: "Muhammad", verses: 38 },
    { number: 48, name: "Al-Fath", nameEn: "The Victory", verses: 29 },
    { number: 49, name: "Al-Hujurat", nameEn: "The Rooms", verses: 18 },
    { number: 50, name: "Qaf", nameEn: "Qaf", verses: 45 },
    { number: 51, name: "Adh-Dhariyat", nameEn: "The Winnowing Winds", verses: 60 },
    { number: 52, name: "At-Tur", nameEn: "The Mount", verses: 49 },
    { number: 53, name: "An-Najm", nameEn: "The Star", verses: 62 },
    { number: 54, name: "Al-Qamar", nameEn: "The Moon", verses: 55 },
    { number: 55, name: "Ar-Rahman", nameEn: "The Beneficent", verses: 78 },
    { number: 56, name: "Al-Waqi'ah", nameEn: "The Event", verses: 96 },
    { number: 57, name: "Al-Hadid", nameEn: "The Iron", verses: 29 },
    { number: 58, name: "Al-Mujadila", nameEn: "The Pleading Woman", verses: 22 },
    { number: 59, name: "Al-Hashr", nameEn: "The Exile", verses: 24 },
    { number: 60, name: "Al-Mumtahanah", nameEn: "She That Is To Be Examined", verses: 13 },
    { number: 61, name: "As-Saff", nameEn: "The Ranks", verses: 14 },
    { number: 62, name: "Al-Jumu'ah", nameEn: "Friday", verses: 11 },
    { number: 63, name: "Al-Munafiqun", nameEn: "The Hypocrites", verses: 11 },
    { number: 64, name: "At-Taghabun", nameEn: "The Mutual Disillusion", verses: 18 },
    { number: 65, name: "At-Talaq", nameEn: "The Divorce", verses: 12 },
    { number: 66, name: "At-Tahrim", nameEn: "The Prohibition", verses: 12 },
    { number: 67, name: "Al-Mulk", nameEn: "The Sovereignty", verses: 30 },
    { number: 68, name: "Al-Qalam", nameEn: "The Pen", verses: 52 },
    { number: 69, name: "Al-Haqqah", nameEn: "The Reality", verses: 52 },
    { number: 70, name: "Al-Ma'arij", nameEn: "The Ascending Stairways", verses: 44 },
    { number: 71, name: "Nuh", nameEn: "Noah", verses: 28 },
    { number: 72, name: "Al-Jinn", nameEn: "The Jinn", verses: 28 },
    { number: 73, name: "Al-Muzzammil", nameEn: "The Enshrouded One", verses: 20 },
    { number: 74, name: "Al-Muddaththir", nameEn: "The Cloaked One", verses: 56 },
    { number: 75, name: "Al-Qiyamah", nameEn: "The Resurrection", verses: 40 },
    { number: 76, name: "Al-Insan", nameEn: "The Human", verses: 31 },
    { number: 77, name: "Al-Mursalat", nameEn: "The Emissaries", verses: 50 },
    { number: 78, name: "An-Naba", nameEn: "The Tidings", verses: 40 },
    { number: 79, name: "An-Nazi'at", nameEn: "Those Who Drag Forth", verses: 46 },
    { number: 80, name: "Abasa", nameEn: "He Frowned", verses: 42 },
    { number: 81, name: "At-Takwir", nameEn: "The Overthrowing", verses: 29 },
    { number: 82, name: "Al-Infitar", nameEn: "The Cleaving", verses: 19 },
    { number: 83, name: "Al-Mutaffifin", nameEn: "The Defrauding", verses: 36 },
    { number: 84, name: "Al-Inshiqaq", nameEn: "The Splitting Open", verses: 25 },
    { number: 85, name: "Al-Buruj", nameEn: "The Constellations", verses: 22 },
    { number: 86, name: "At-Tariq", nameEn: "The Night-Comer", verses: 17 },
    { number: 87, name: "Al-A'la", nameEn: "The Most High", verses: 19 },
    { number: 88, name: "Al-Ghashiyah", nameEn: "The Overwhelming", verses: 26 },
    { number: 89, name: "Al-Fajr", nameEn: "The Dawn", verses: 30 },
    { number: 90, name: "Al-Balad", nameEn: "The City", verses: 20 },
    { number: 91, name: "Ash-Shams", nameEn: "The Sun", verses: 15 },
    { number: 92, name: "Al-Layl", nameEn: "The Night", verses: 21 },
    { number: 93, name: "Ad-Duha", nameEn: "The Morning Hours", verses: 11 },
    { number: 94, name: "Ash-Sharh", nameEn: "The Relief", verses: 8 },
    { number: 95, name: "At-Tin", nameEn: "The Fig", verses: 8 },
    { number: 96, name: "Al-Alaq", nameEn: "The Clot", verses: 19 },
    { number: 97, name: "Al-Qadr", nameEn: "The Power", verses: 5 },
    { number: 98, name: "Al-Bayyinah", nameEn: "The Evidence", verses: 8 },
    { number: 99, name: "Az-Zalzalah", nameEn: "The Earthquake", verses: 8 },
    { number: 100, name: "Al-Adiyat", nameEn: "The Courser", verses: 11 },
    { number: 101, name: "Al-Qari'ah", nameEn: "The Calamity", verses: 11 },
    { number: 102, name: "At-Takathur", nameEn: "The Rivalry", verses: 8 },
    { number: 103, name: "Al-Asr", nameEn: "The Declining Day", verses: 3 },
    { number: 104, name: "Al-Humazah", nameEn: "The Traducer", verses: 9 },
    { number: 105, name: "Al-Fil", nameEn: "The Elephant", verses: 5 },
    { number: 106, name: "Quraysh", nameEn: "Quraysh", verses: 4 },
    { number: 107, name: "Al-Ma'un", nameEn: "The Small Kindnesses", verses: 7 },
    { number: 108, name: "Al-Kawthar", nameEn: "The Abundance", verses: 3 },
    { number: 109, name: "Al-Kafirun", nameEn: "The Disbelievers", verses: 6 },
    { number: 110, name: "An-Nasr", nameEn: "The Help", verses: 4 },
    { number: 111, name: "Al-Masad", nameEn: "The Palm Fibre", verses: 5 },
    { number: 112, name: "Al-Ikhlas", nameEn: "The Sincerity", verses: 4 },
    { number: 113, name: "Al-Falaq", nameEn: "The Daybreak", verses: 5 },
    { number: 114, name: "An-Nas", nameEn: "The Mankind", verses: 5 }
];

// Populate surah dropdown on page load
document.addEventListener('DOMContentLoaded', () => {
    const surahSelect = document.getElementById('surahSelect');
    surahs.forEach(surah => {
        const option = document.createElement('option');
        option.value = surah.number;
        option.textContent = `${surah.number}. ${surah.name} (${surah.nameEn}) - ${surah.verses} verses`;
        surahSelect.appendChild(option);
    });

    // Enable verse range input when surah is selected
    surahSelect.addEventListener('change', (e) => {
        const selectedSurah = surahs.find(s => s.number === parseInt(e.target.value));
        const verseRange = document.getElementById('verseRange');
        if (selectedSurah) {
            verseRange.disabled = false;
            verseRange.placeholder = `e.g., 1-${selectedSurah.verses} or single verse`;
        } else {
            verseRange.disabled = true;
            verseRange.value = '';
        }
    });
});

// Load Quran verses
async function loadQuranVerses() {
    const surahNumber = document.getElementById('surahSelect').value;
    const verseRange = document.getElementById('verseRange').value.trim();
    
    if (!surahNumber) {
        showQuranError('Please select a Surah');
        return;
    }

    const selectedSurah = surahs.find(s => s.number === parseInt(surahNumber));
    let startVerse = 1;
    let endVerse = selectedSurah.verses;

    // Parse verse range
    if (verseRange) {
        if (verseRange.includes('-')) {
            const [start, end] = verseRange.split('-').map(v => parseInt(v.trim()));
            if (start && end && start <= end && end <= selectedSurah.verses) {
                startVerse = start;
                endVerse = end;
            } else {
                showQuranError(`Invalid verse range. Please enter between 1-${selectedSurah.verses}`);
                return;
            }
        } else {
            const verse = parseInt(verseRange);
            if (verse && verse <= selectedSurah.verses) {
                startVerse = verse;
                endVerse = verse;
            } else {
                showQuranError(`Invalid verse number. Please enter between 1-${selectedSurah.verses}`);
                return;
            }
        }
    }

    // Show loading
    document.getElementById('quranLoading').style.display = 'block';
    document.getElementById('quranError').style.display = 'none';
    document.getElementById('quranVerses').innerHTML = '';

    try {
        // Using quran.com API (better translation - Sahih International)
        // Fetch Arabic text with diacritics
        const arabicUrl = `https://api.alquran.cloud/v1/surah/${surahNumber}/ar.alafasy`;
        const arabicResponse = await fetch(arabicUrl);
        const arabicData = await arabicResponse.json();
        
        // Fetch English translation - Sahih International (better translation)
        const englishUrl = `https://api.alquran.cloud/v1/surah/${surahNumber}/en.sahih`;
        const englishResponse = await fetch(englishUrl);
        const englishData = await englishResponse.json();

        if (arabicData.code === 200 && arabicData.data && englishData.code === 200 && englishData.data) {
            displayQuranVerses(arabicData.data, englishData.data, selectedSurah, startVerse, endVerse);
        } else {
            showQuranError('Failed to load verses. Please try again.');
        }
    } catch (error) {
        showQuranError('Error loading verses: ' + error.message);
    } finally {
        document.getElementById('quranLoading').style.display = 'none';
    }
}

// Display Quran verses
function displayQuranVerses(arabicData, englishData, selectedSurah, startVerse, endVerse) {
    const container = document.getElementById('quranVerses');
    container.innerHTML = '';

    // Surah header
    const header = document.createElement('div');
    header.className = 'quran-header';
    header.innerHTML = `
        <h2>${selectedSurah.number}. ${selectedSurah.name}</h2>
        <p class="surah-name-en">${selectedSurah.nameEn}</p>
        <p class="surah-info">Verses ${startVerse}${startVerse !== endVerse ? `-${endVerse}` : ''} of ${selectedSurah.verses}</p>
    `;
    container.appendChild(header);

    // Display verses
    const arabicVerses = arabicData.ayahs.slice(startVerse - 1, endVerse);
    const englishVerses = englishData.ayahs.slice(startVerse - 1, endVerse);
    
    arabicVerses.forEach((arabicAyah, index) => {
        const englishAyah = englishVerses[index];
        const verseDiv = document.createElement('div');
        verseDiv.className = 'quran-verse';
        verseDiv.innerHTML = `
            <div class="verse-number">${startVerse + index}</div>
            <div class="verse-text">
                <div class="verse-arabic">${arabicAyah.text}</div>
                <div class="verse-translation">${englishAyah ? englishAyah.text : ''}</div>
            </div>
        `;
        container.appendChild(verseDiv);
    });
}

// Show error for Quran page
function showQuranError(message) {
    const errorDiv = document.getElementById('quranError');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

// Event listener for load button
document.addEventListener('DOMContentLoaded', () => {
    const loadBtn = document.getElementById('loadQuranBtn');
    if (loadBtn) {
        loadBtn.addEventListener('click', loadQuranVerses);
    }

    // Allow Enter key
    const verseRange = document.getElementById('verseRange');
    if (verseRange) {
        verseRange.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') loadQuranVerses();
        });
    }
});

