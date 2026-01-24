function prayerApp() {
  return {
    tab: "home",
    now: new Date(),
    nowTime: "--:--:--",
    displayDate: "",
    locationLabel: "Detecting...",
    selectedDate: "",
    selectedDateLabel: "",
    city: "",
    country: "",
    method: "2",
    prayerTimes: {},
    tomorrowFajr: "",
    nextPrayerLabel: "--",
    nextPrayerCountdown: "--:--:--",
    nextPrayerTimeDisplay: "--:--",
    timezone: "",
    hijriDate: "--",
    hijriInfo: "",
    errorMessage: "",
    surahList: [],
    surahNumber: 1,
    arabicEditions: [
      { identifier: "quran-uthmani", name: "Hafs (Uthmani)" },
      { identifier: "quran-warsh", name: "Warsh" },
    ],
    arabicEdition: "quran-uthmani",
    translationEdition: "en.sahih",
    showTranslation: true,
    isLargeText: false,
    showSurah: false,
    showArabic: false,
    showTrans: false,
    surahSearch: "",
    quranAyahs: [],
    quranLoading: false,
    quranError: "",
    adkarCategories: [
      { id: "morning", name: "Morning Adhkar" },
      { id: "evening", name: "Evening Adhkar" },
      { id: "prayer", name: "After Prayer" },
      { id: "sleep", name: "Before Sleep" },
      { id: "general", name: "General" },
    ],
    selectedAdkarCategory: "morning",
    showAdkarCat: false,
    autoDetect: true,

    get selectedAdkar() {
      return ADKAR_DATA[this.selectedAdkarCategory] || [];
    },

    async init() {
      // Load saved settings
      const savedAuto = localStorage.getItem('prayer_auto_detect');
      this.autoDetect = savedAuto === null ? true : savedAuto === 'true';
      this.city = localStorage.getItem('prayer_city') || "";
      this.country = localStorage.getItem('prayer_country') || "";
      this.method = localStorage.getItem('prayer_method') || "2";

      this.setToday();
      this.updateClock();
      setInterval(() => this.updateClock(), 1000);
      this.fetchSurahList();
      this.fetchSurah();
      
      // Only auto-detect if enabled OR if no city is saved
      if (this.autoDetect || !this.city) {
        this.getLocation();
      }
    },

    updateClock() {
      const systemNow = new Date();
      this.now = systemNow;
      
      // Calculate "Now" in the target timezone for comparisons
      if (this.timezone) {
        try {
          const remoteStr = systemNow.toLocaleString("en-US", { timeZone: this.timezone });
          this.remoteNow = new Date(remoteStr);
        } catch (e) {
          this.remoteNow = systemNow;
        }
      } else {
        this.remoteNow = systemNow;
      }

      this.nowTime = Utils.formatTime(systemNow, this.timezone);
      this.displayDate = systemNow.toLocaleDateString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: this.timezone || undefined,
      });
      this.updateNextPrayerCountdown();
    },

    setToday() {
      if (this.timezone) {
        const remoteStr = new Date().toLocaleString("en-US", { timeZone: this.timezone });
        const remoteDate = new Date(remoteStr);
        this.selectedDate = Utils.toLocalISODate(remoteDate);
      } else {
        this.selectedDate = Utils.toLocalISODate(new Date());
      }
      this.updateSelectedDateLabel();
      this.fetchPrayerTimes();
    },

    shiftDate(days) {
      const base = Utils.parseLocalDate(this.selectedDate);
      base.setDate(base.getDate() + days);
      this.selectedDate = Utils.toLocalISODate(base);
      this.updateSelectedDateLabel();
      this.fetchPrayerTimes();
    },

    isViewingToday() {
      if (!this.timezone) return this.selectedDate === Utils.toLocalISODate(new Date());
      const remoteDate = new Date(new Date().toLocaleString("en-US", { timeZone: this.timezone }));
      return this.selectedDate === Utils.toLocalISODate(remoteDate);
    },

    async getLocation() {
      if (!navigator.geolocation) {
        this.errorMessage = "Geolocation unsupported.";
        return;
      }
      this.errorMessage = "";
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          await this.reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          this.errorMessage = "Location denied. Enter city manually.";
        }
      );
    },

    async reverseGeocode(lat, lng) {
      try {
        const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`);
        const data = await res.json();
        this.city = data.city || data.locality || "";
        this.country = data.countryName || "";
        
        // When location is detected, force sync to that city's "Today"
        await this.syncDateToTimezone();
        
        await this.fetchPrayerTimes();
      } catch (e) {
        this.errorMessage = "City detection failed.";
      }
    },

    async syncDateToTimezone() {
      if (!this.timezone) return;
      try {
        const remoteStr = new Date().toLocaleString("en-US", { timeZone: this.timezone });
        const remoteDate = new Date(remoteStr);
        const remoteISO = Utils.toLocalISODate(remoteDate);
        if (this.selectedDate !== remoteISO) {
          this.selectedDate = remoteISO;
          this.updateSelectedDateLabel();
        }
      } catch (e) {}
    },

    async fetchPrayerTimes() {
      if (!this.city) return;
      this.errorMessage = "";
      
      // Persist settings
      localStorage.setItem('prayer_city', this.city);
      localStorage.setItem('prayer_country', this.country);
      localStorage.setItem('prayer_method', this.method);
      localStorage.setItem('prayer_auto_detect', this.autoDetect);

      this.locationLabel = `${this.city}${this.country ? ', ' + this.country : ''}`;
      
      const date = Utils.formatApiDate(this.selectedDate);
      try {
        const res = await fetch(`https://api.aladhan.com/v1/timingsByCity/${date}?city=${encodeURIComponent(this.city)}&country=${encodeURIComponent(this.country)}&method=${this.method}`);
        const data = await res.json();
        if (data.code !== 200) throw new Error();
        
        const t = data.data.timings;
        this.prayerTimes = {
          Fajr: Utils.cleanTime(t.Fajr),
          Sunrise: Utils.cleanTime(t.Sunrise),
          Dhuhr: Utils.cleanTime(t.Dhuhr),
          Asr: Utils.cleanTime(t.Asr),
          Maghrib: Utils.cleanTime(t.Maghrib),
          Isha: Utils.cleanTime(t.Isha),
        };
        this.hijriDate = `${data.data.date.hijri.day} ${data.data.date.hijri.month.en} ${data.data.date.hijri.year}`;
        this.hijriInfo = data.data.date.hijri.designation.abbreviated;
        this.timezone = data.data.meta.timezone;

        await this.fetchTomorrowFajr();
        this.updateNextPrayerCountdown();
      } catch (e) {
        this.errorMessage = "Failed to load times.";
      }
    },

    async fetchTomorrowFajr() {
      const base = Utils.parseLocalDate(this.selectedDate);
      base.setDate(base.getDate() + 1);
      const date = Utils.formatApiDate(Utils.toLocalISODate(base));
      try {
        const res = await fetch(`https://api.aladhan.com/v1/timingsByCity/${date}?city=${encodeURIComponent(this.city)}&country=${encodeURIComponent(this.country)}&method=${this.method}`);
        const data = await res.json();
        this.tomorrowFajr = Utils.cleanTime(data.data.timings.Fajr);
      } catch (e) {
        this.tomorrowFajr = "";
      }
    },

    updateNextPrayerCountdown() {
      if (!Object.keys(this.prayerTimes).length) return;
      
      const order = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
      const today = Utils.parseLocalDate(this.selectedDate);
      let next = null;
      let nextTime = null;

      for (const p of order) {
        const pDate = Utils.combineDateTime(today, this.prayerTimes[p]);
        if (this.remoteNow < pDate) {
          next = p;
          nextTime = pDate;
          break;
        }
      }

      if (!next) {
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        next = "Fajr";
        nextTime = Utils.combineDateTime(tomorrow, this.tomorrowFajr || "05:00");
      }

      this.nextPrayerLabel = next;
      this.nextPrayerTimeDisplay = Utils.formatDisplayTime(this.prayerTimes[next] || this.tomorrowFajr);
      
      const diff = Math.max(0, nextTime - this.remoteNow);
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      this.nextPrayerCountdown = `${Utils.pad(h)}:${Utils.pad(m)}`;
    },

    updateSelectedDateLabel() {
      const date = Utils.parseLocalDate(this.selectedDate);
      this.selectedDateLabel = date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    },

    // Bridge for templates to use Utils
    formatDisplayTime(t) { return Utils.formatDisplayTime(t); },

    async fetchSurahList() {
      try {
        const res = await fetch("https://api.alquran.cloud/v1/surah");
        const data = await res.json();
        this.surahList = data.data || [];
      } catch (e) {}
    },

    async fetchSurah() {
      this.quranLoading = true;
      try {
        const arUrl = `https://api.alquran.cloud/v1/surah/${this.surahNumber}/${this.arabicEdition}`;
        const trUrl = `https://api.alquran.cloud/v1/surah/${this.surahNumber}/${this.translationEdition}`;
        const [arRes, trRes] = await Promise.all([
          fetch(arUrl),
          this.showTranslation ? fetch(trUrl) : Promise.resolve({ json: () => ({}) })
        ]);
        const arData = await arRes.json();
        const trData = await trRes.json();
        
        const transAyahs = trData.data?.ayahs || [];
        this.quranAyahs = arData.data.ayahs.map((a, i) => ({
          ...a,
          translation: transAyahs[i]?.text || ""
        }));
      } catch (e) {
        this.quranError = "Failed to load Quran.";
      } finally {
        this.quranLoading = false;
      }
    }
  };
}

// Add formatApiDate to Utils since it was used in app.js
Utils.formatApiDate = function(dateString) {
  const date = this.parseLocalDate(dateString);
  const d = this.pad(date.getDate());
  const m = this.pad(date.getMonth() + 1);
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
};
