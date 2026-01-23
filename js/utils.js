const Utils = {
  pad(value) {
    return String(value).padStart(2, "0");
  },

  formatTime(date, timezone) {
    return date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: timezone || undefined,
    });
  },

  formatShortTime(date, timezone) {
    return date.toLocaleTimeString(undefined, {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: timezone || undefined,
    });
  },

  // Convert "HH:MM" (24h) to "h:MM AM/PM" for people-first display.
  formatDisplayTime(timeStr) {
    if (!timeStr) return "--:--";
    const cleaned = this.cleanTime(timeStr);
    const m = String(cleaned).match(/(\d{1,2}:\d{2})/);
    const hhmm = m ? m[1] : cleaned;

    const parts = hhmm.split(":");
    if (parts.length < 2) return "--:--";

    const hh = parseInt(parts[0], 10);
    const mm = parseInt(parts[1], 10);

    const period = hh >= 12 ? "PM" : "AM";
    const hour12 = ((hh + 11) % 12) + 1;
    const mm2 = isNaN(mm) ? "00" : this.pad(mm);

    return `${hour12}:${mm2} ${period}`;
  },

  parseLocalDate(dateString) {
    if (!dateString) return new Date();
    const [year, month, day] = dateString.split("-").map((item) => parseInt(item, 10));
    return new Date(year, month - 1, day);
  },

  toLocalISODate(date) {
    return `${date.getFullYear()}-${this.pad(date.getMonth() + 1)}-${this.pad(
      date.getDate()
    )}`;
  },

  cleanTime(value) {
    if (!value) return "";
    return String(value).split(" ")[0].trim();
  },

  combineDateTime(date, timeStr) {
    const [hour, minute] = timeStr.split(":").map((item) => parseInt(item, 10));
    const combined = new Date(date);
    combined.setHours(hour, minute, 0, 0);
    return combined;
  }
};
