// Helper code removed from here and moved inside init to prevent crash if Utils is missing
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
    tomorrowMaghrib: "",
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
    userLat: null,
    userLng: null,
    hijriMonthNumber: 0,
    qiblaAngle: null,
    deviceHeading: null,
    orientationPermissionNeeded: false,
    ramadanStopEatingTime: "",
    ramadanStopEatingCountdown: "--:--",
    ramadanStopEatingLabel: "Stop eating",
    ramadanIftarTime: "",
    ramadanIftarCountdown: "--:--",

    get selectedAdkar() {
      if (typeof ADKAR_DATA === 'undefined') return [];
      return ADKAR_DATA[this.selectedAdkarCategory] || [];
    },

    async init() {
      // Add formatApiDate helper to Utils if not present
      if (typeof Utils !== 'undefined' && !Utils.formatApiDate) {
        Utils.formatApiDate = function(dateString) {
          try {
            const date = this.parseLocalDate(dateString);
            const d = this.pad(date.getDate());
            const m = this.pad(date.getMonth() + 1);
            const y = date.getFullYear();
            return `${d}-${m}-${y}`;
          } catch (e) { return ""; }
        };
      }

      // Load saved settings
      try {
        const savedAuto = localStorage.getItem('prayer_auto_detect');
        this.autoDetect = savedAuto === null ? true : savedAuto === 'true';
        this.city = localStorage.getItem('prayer_city') || "";
        this.country = localStorage.getItem('prayer_country') || "";
        this.method = localStorage.getItem('prayer_method') || "2";
      } catch (e) {
        this.autoDetect = true;
      }

      try {
        this.setToday();
        this.updateClock();
        setInterval(() => this.updateClock(), 1000);
      } catch (e) { console.error("Clock/Date init failed", e); }

      // Device orientation for Qibla compass (iOS 13+ needs user gesture → request on Qibla tab)
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        this.orientationPermissionNeeded = true;
      } else {
        this.startCompassListener();
      }

      // Parallel fetches with error handling
      this.fetchSurahList().catch(e => console.error("SurahList fetch failed", e));
      this.fetchSurah().catch(e => console.error("Initial Surah fetch failed", e));
      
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
      this.updateRamadanCountdown();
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
        this.userLat = lat;
        this.userLng = lng;
        this.qiblaAngle = this.calcQiblaBearing(lat, lng);

        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`, {
          headers: { "Accept-Language": "en", "User-Agent": "TimeForPrayer/1.0" }
        });
        const data = await res.json();
        const addr = data.address || {};
        this.city = addr.city || addr.town || addr.village || addr.municipality || addr.county || addr.state_district || addr.state || "";
        this.country = addr.country || "";
        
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
        this.hijriMonthNumber = parseInt(data.data.date.hijri.month.number, 10) || 0;
        this.timezone = data.data.meta.timezone;

        await this.fetchTomorrowFajr();
        this.updateNextPrayerCountdown();
        this.updateRamadanCountdown();
        if (!this.userLat && this.city && this.country) this.fetchCoordsForQibla();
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
        this.tomorrowMaghrib = Utils.cleanTime(data.data.timings.Maghrib);
      } catch (e) {
        this.tomorrowFajr = "";
        this.tomorrowMaghrib = "";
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

    updateRamadanCountdown() {
      if (!Object.keys(this.prayerTimes).length || !this.prayerTimes.Fajr || !this.prayerTimes.Maghrib) return;
      if (!this.isViewingToday()) return;
      const today = Utils.parseLocalDate(this.selectedDate);
      const fajrToday = Utils.combineDateTime(today, this.prayerTimes.Fajr);
      const maghribToday = Utils.combineDateTime(today, this.prayerTimes.Maghrib);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const fajrTomorrow = Utils.combineDateTime(tomorrow, this.tomorrowFajr || this.prayerTimes.Fajr);
      const maghribTomorrow = Utils.combineDateTime(tomorrow, this.tomorrowMaghrib || this.prayerTimes.Maghrib);
      const now = this.remoteNow || new Date();

      if (now < fajrToday) {
        this.ramadanStopEatingTime = this.prayerTimes.Fajr;
        this.ramadanStopEatingLabel = "Stop eating";
        const d = Math.max(0, fajrToday - now);
        this.ramadanStopEatingCountdown = `${Math.floor(d / 3600000)}:${Utils.pad(Math.floor((d % 3600000) / 60000))}`;
        this.ramadanIftarTime = this.prayerTimes.Maghrib;
        const d2 = Math.max(0, maghribToday - now);
        this.ramadanIftarCountdown = `${Math.floor(d2 / 3600000)}:${Utils.pad(Math.floor((d2 % 3600000) / 60000))}`;
      } else if (now < maghribToday) {
        this.ramadanStopEatingTime = this.tomorrowFajr || this.prayerTimes.Fajr;
        this.ramadanStopEatingLabel = "Next stop eating";
        const d = Math.max(0, fajrTomorrow - now);
        this.ramadanStopEatingCountdown = `${Math.floor(d / 3600000)}:${Utils.pad(Math.floor((d % 3600000) / 60000))}`;
        this.ramadanIftarTime = this.prayerTimes.Maghrib;
        const d2 = Math.max(0, maghribToday - now);
        this.ramadanIftarCountdown = `${Math.floor(d2 / 3600000)}:${Utils.pad(Math.floor((d2 % 3600000) / 60000))}`;
      } else {
        this.ramadanStopEatingTime = this.tomorrowFajr || this.prayerTimes.Fajr;
        this.ramadanStopEatingLabel = "Next stop eating";
        const d = Math.max(0, fajrTomorrow - now);
        this.ramadanStopEatingCountdown = `${Math.floor(d / 3600000)}:${Utils.pad(Math.floor((d % 3600000) / 60000))}`;
        this.ramadanIftarTime = this.tomorrowMaghrib || this.prayerTimes.Maghrib;
        const d2 = Math.max(0, maghribTomorrow - now);
        this.ramadanIftarCountdown = `${Math.floor(d2 / 3600000)}:${Utils.pad(Math.floor((d2 % 3600000) / 60000))}`;
      }
    },

    calcQiblaBearing(lat, lng) {
      const toRad = (d) => (d * Math.PI) / 180;
      const toDeg = (r) => (r * 180) / Math.PI;
      const meccaLat = 21.4225;
      const meccaLng = 39.8262;
      const φ1 = toRad(lat);
      const φ2 = toRad(meccaLat);
      const Δλ = toRad(meccaLng - lng);
      const y = Math.sin(Δλ);
      const x = Math.cos(φ1) * Math.tan(φ2) - Math.sin(φ1) * Math.cos(Δλ);
      let bearing = toDeg(Math.atan2(y, x));
      return (bearing + 360) % 360;
    },

    async fetchCoordsForQibla() {
      try {
        const q = [this.city, this.country].filter(Boolean).join(", ");
        if (!q) return;
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`, {
          headers: { "Accept-Language": "en", "User-Agent": "TimeForPrayer/1.0 (Islamic prayer times app)" }
        });
        const arr = await res.json();
        if (arr && arr[0] && arr[0].lat != null && arr[0].lon != null) {
          this.userLat = parseFloat(arr[0].lat);
          this.userLng = parseFloat(arr[0].lon);
          this.qiblaAngle = this.calcQiblaBearing(this.userLat, this.userLng);
        }
      } catch (e) {}
    },

    startCompassListener() {
      let last = 0;
      const handler = (e) => {
        const now = Date.now();
        if (now - last < 50) return;
        last = now;
        const h = e.webkitCompassHeading != null ? e.webkitCompassHeading : e.alpha;
        if (h != null && !isNaN(h)) this.deviceHeading = h;
      };
      if (this._compassHandler) window.removeEventListener('deviceorientation', this._compassHandler, true);
      this._compassHandler = handler;
      window.addEventListener('deviceorientation', handler, true);
    },

    async requestQiblaCompass() {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
          const perm = await DeviceOrientationEvent.requestPermission();
          if (perm === 'granted') {
            this.orientationPermissionNeeded = false;
            this.startCompassListener();
          }
        } catch (e) {}
      }
    },

    get qiblaCompassRotation() {
      if (this.qiblaAngle == null || this.deviceHeading == null) return 0;
      return (this.qiblaAngle - this.deviceHeading + 360) % 360;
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
      this.quranError = "";
      try {
        const arUrl = `https://api.alquran.cloud/v1/surah/${this.surahNumber}/${this.arabicEdition}`;
        const trUrl = `https://api.alquran.cloud/v1/surah/${this.surahNumber}/${this.translationEdition}`;
        
        const [arRes, trRes] = await Promise.all([
          fetch(arUrl).catch(() => null),
          this.showTranslation ? fetch(trUrl).catch(() => null) : Promise.resolve({ json: () => ({}) })
        ]);

        if (!arRes) throw new Error("Arabic fetch failed");
        
        const arData = await arRes.json();
        const trData = trRes ? await trRes.json() : {};
        
        if (!arData || !arData.data || !arData.data.ayahs) {
          throw new Error("Invalid Arabic data format");
        }

        const transAyahs = trData.data?.ayahs || [];
        this.quranAyahs = arData.data.ayahs.map((a, i) => ({
          ...a,
          translation: transAyahs[i]?.text || ""
        }));
      } catch (e) {
        console.error(e);
        this.quranError = "Failed to load Quran.";
      } finally {
        this.quranLoading = false;
      }
    }
  };
}
