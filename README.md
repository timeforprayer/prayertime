# TimeForPrayer

A modern, "people-first" Islamic prayer times application built with Tailwind CSS and Alpine.js. Optimized for mobile and web with real-time location detection, timezone awareness, and a comprehensive Quran/Adkar experience.

## ✨ Features

- **Dynamic Prayer Times:** Automatic location detection with manual override.
- **Timezone Aware:** Always shows the current time and prayer timings for the selected city, regardless of your local device time.
- **Next Prayer Hero:** High-visibility countdown and details for the upcoming prayer.
- **Universal Navigation:** Seamless day-to-day calendar navigation for history or future timings.
- **Quran Reader:**
  - Searchable 114 Surahs (English & Arabic).
  - Multiple editions (Hafs/Warsh).
  - Instant Translation & Large Text toggles.
- **Adkar (Remembrances):** Organized categories (Morning, Evening, After Prayer, etc.) with transliteration and repeat counts.
- **Modern UI:** Floating bottom navigation, bottom-sheet pickers, and smooth Alpine.js transitions.

## 🚀 Getting Started

Simply open `index.html` in any modern web browser.

For the best experience (to ensure smooth tab transitions and fragment loading), it is recommended to serve the folder using a local development server:

```bash
# Example using Python
python3 -m http.server
```

## 🛠 Technology Stack

- **Framework:** [Alpine.js](https://alpinejs.dev/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **APIs:** 
  - [Aladhan API](https://aladhan.com/prayer-times-api) (Prayer Times)
  - [BigDataCloud](https://www.bigdatacloud.com/) (Reverse Geocoding)
  - [Alquran.cloud](https://alquran.cloud/api) (Quran Content)

## 📄 License

Open-source and free to use.
