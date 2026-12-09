export interface SpecialHoursEntry {
  id: string;
  date: string; // YYYY-MM-DD in Asia/Manila
  label: string;
  isClosed: boolean;
  open?: string; // HH:MM 24h
  close?: string; // HH:MM 24h
}

export interface StudioHoursConfig {
  open: string; // '05:00'
  close: string; // '21:00'
  timezone: 'Asia/Manila';
  days: number[]; // [0,1,2,3,4,5,6] (Mon-Sun)
}

export const SITE = {
  name: 'SOLACE Movement Studio',
  location: {
    address: 'City of Mati, Davao Oriental',
    lat: 6.9351003,
    lng: 126.2557775,
    mapUrl: 'https://www.google.com/maps/@6.9351003,126.2557775,16z',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=6.9351003,126.2557775',
  },
  hours: {
    open: '05:00',
    close: '21:00',
    timezone: 'Asia/Manila',
    days: [0, 1, 2, 3, 4, 5, 6],
  } as StudioHoursConfig,
  dev: {
    name: 'Micwho-dev',
    githubUsername: 'Micwho-dev',
    githubUrl: 'https://github.com/Micwho-dev',
  },
};

export function parseHHMM(hhmm: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return 0;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function parseTimeLabelToMinutes(label: string): number | null {
  const trimmed = label.trim();
  const h24 = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (h24) {
    const h = Number(h24[1]);
    const m = Number(h24[2]);
    if (h >= 0 && h <= 23 && m >= 0 && m <= 59) return h * 60 + m;
  }
  const h12 = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(trimmed);
  if (!h12) return null;
  let hour = Number(h12[1]);
  const minute = Number(h12[2]);
  const meridiem = h12[3].toUpperCase();
  if (hour < 1 || hour > 12 || minute < 0 || minute > 59) return null;
  if (meridiem === 'AM') {
    if (hour === 12) hour = 0;
  } else if (hour !== 12) {
    hour += 12;
  }
  return hour * 60 + minute;
}

export function formatMinutes12h(totalMins: number): string {
  const norm = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(norm / 60);
  const m = norm % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatMinutes24h(totalMins: number): string {
  const norm = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatStudioHoursRange(hours: StudioHoursConfig = SITE.hours): string {
  const open12 = formatMinutes12h(parseHHMM(hours.open));
  const close12 = formatMinutes12h(parseHHMM(hours.close));
  return `Mon–Sun · ${open12} – ${close12}`;
}

export interface ManilaNowParts {
  dateStr: string;
  weekdayShort: string;
  dayIndex: number; // Mon=0 .. Sun=6
  minutesOfDay: number;
  time12h: string;
}

const WEEKDAY_MAP: Record<string, number> = {
  Mon: 0,
  Tue: 1,
  Wed: 2,
  Thu: 3,
  Fri: 4,
  Sat: 5,
  Sun: 6,
};

export function getManilaNowParts(nowMs: number = Date.now()): ManilaNowParts {
  const d = new Date(nowMs);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: SITE.hours.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(d);

  const pick = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const year = pick('year');
  const month = pick('month');
  const day = pick('day');
  const weekdayShort = pick('weekday');
  let hour = Number(pick('hour'));
  if (hour === 24) hour = 0;
  const minute = Number(pick('minute'));
  const minutesOfDay = hour * 60 + minute;

  return {
    dateStr: `${year}-${month}-${day}`,
    weekdayShort,
    dayIndex: WEEKDAY_MAP[weekdayShort] ?? 0,
    minutesOfDay,
    time12h: formatMinutes12h(minutesOfDay),
  };
}

export function getEffectiveHoursForDate(
  dateStr: string,
  hours: StudioHoursConfig = SITE.hours,
  specialDays: SpecialHoursEntry[] = []
): {
  isClosed: boolean;
  open: string;
  close: string;
  openMins: number;
  closeMins: number;
  isSpecial: boolean;
  label: string;
} {
  const override = specialDays.find((s) => s.date === dateStr);
  if (override) {
    if (override.isClosed) {
      return {
        isClosed: true,
        open: hours.open,
        close: hours.close,
        openMins: parseHHMM(hours.open),
        closeMins: parseHHMM(hours.close),
        isSpecial: true,
        label: override.label || 'Closed for holiday',
      };
    }
    const open = override.open || hours.open;
    const close = override.close || hours.close;
    return {
      isClosed: false,
      open,
      close,
      openMins: parseHHMM(open),
      closeMins: parseHHMM(close),
      isSpecial: true,
      label: `${formatMinutes12h(parseHHMM(open))} – ${formatMinutes12h(parseHHMM(close))}`,
    };
  }

  const openMins = parseHHMM(hours.open);
  const closeMins = parseHHMM(hours.close);
  return {
    isClosed: false,
    open: hours.open,
    close: hours.close,
    openMins,
    closeMins,
    isSpecial: false,
    label: `${formatMinutes12h(openMins)} – ${formatMinutes12h(closeMins)}`,
  };
}

export function isStudioOpenNow(
  hours: StudioHoursConfig = SITE.hours,
  specialDays: SpecialHoursEntry[] = [],
  nowMs: number = Date.now()
): {
  isOpen: boolean;
  badgeLabel: string;
  statusText: string;
  opensAt12h: string;
  closesAt12h: string;
} {
  const manila = getManilaNowParts(nowMs);
  const eff = getEffectiveHoursForDate(manila.dateStr, hours, specialDays);
  const opensAt12h = formatMinutes12h(eff.openMins);
  const closesAt12h = formatMinutes12h(eff.closeMins);
  const isDayEnabled = hours.days.includes(manila.dayIndex);

  if (!isDayEnabled || eff.isClosed) {
    return {
      isOpen: false,
      badgeLabel: 'Closed',
      statusText: `Opens at ${opensAt12h}`,
      opensAt12h,
      closesAt12h,
    };
  }

  const isOpen =
    manila.minutesOfDay >= eff.openMins && manila.minutesOfDay < eff.closeMins;

  return {
    isOpen,
    badgeLabel: isOpen ? 'Open now' : 'Closed',
    statusText: isOpen
      ? `Open until ${closesAt12h}`
      : `Opens at ${opensAt12h}`,
    opensAt12h,
    closesAt12h,
  };
}

export function validateClassTimeBounds(
  startTimeInput: string,
  durationMinutes: number,
  dateStr?: string,
  hours: StudioHoursConfig = SITE.hours,
  specialDays: SpecialHoursEntry[] = []
): { valid: boolean; reason: string | null; startMins: number; endMins: number } {
  const startMins = parseTimeLabelToMinutes(startTimeInput);
  if (startMins === null) {
    return { valid: false, reason: 'Invalid start time format.', startMins: 0, endMins: 0 };
  }
  const endMins = startMins + durationMinutes;
  const eff = dateStr
    ? getEffectiveHoursForDate(dateStr, hours, specialDays)
    : {
        isClosed: false,
        openMins: parseHHMM(hours.open),
        closeMins: parseHHMM(hours.close),
      };

  const openLabel = formatMinutes12h(eff.openMins);
  const closeLabel = formatMinutes12h(eff.closeMins);

  if (eff.isClosed) {
    return {
      valid: false,
      reason: `Studio is closed on ${dateStr}.`,
      startMins,
      endMins,
    };
  }
  if (startMins < eff.openMins) {
    return {
      valid: false,
      reason: `Class cannot start before ${openLabel}.`,
      startMins,
      endMins,
    };
  }
  if (startMins >= eff.closeMins) {
    return {
      valid: false,
      reason: `Class cannot start at or after closing time (${closeLabel}).`,
      startMins,
      endMins,
    };
  }
  if (endMins > eff.closeMins) {
    return {
      valid: false,
      reason: `Class ends at ${formatMinutes12h(endMins)}, past closing time (${closeLabel}).`,
      startMins,
      endMins,
    };
  }

  return { valid: true, reason: null, startMins, endMins };
}

export function getValidTimeSlots(
  durationMinutes = 60,
  stepMinutes = 30,
  hours: StudioHoursConfig = SITE.hours
): Array<{ label12h: string; hhmm: string; minutes: number }> {
  const openMins = parseHHMM(hours.open);
  const closeMins = parseHHMM(hours.close);
  const slots: Array<{ label12h: string; hhmm: string; minutes: number }> = [];

  for (let m = openMins; m + durationMinutes <= closeMins; m += stepMinutes) {
    slots.push({
      label12h: formatMinutes12h(m),
      hhmm: formatMinutes24h(m),
      minutes: m,
    });
  }
  return slots;
}

export function getCancellationCutoffInfo(
  startsAtIso: string,
  cutoffHours = 2,
  hours: StudioHoursConfig = SITE.hours,
  nowMs: number = Date.now()
): { cutoffMs: number; isPastCutoff: boolean; cutoffLabel: string } {
  const startMs = Date.parse(startsAtIso);
  if (!Number.isFinite(startMs)) {
    return { cutoffMs: nowMs, isPastCutoff: false, cutoffLabel: `${cutoffHours} hours prior` };
  }

  const startManila = getManilaNowParts(startMs);
  const openMins = parseHHMM(hours.open);
  const closeMins = parseHHMM(hours.close);
  const cutoffSpanMins = cutoffHours * 60;
  const rawCutoffMins = startManila.minutesOfDay - cutoffSpanMins;

  let effectiveCutoffMs: number;
  let cutoffLabel: string;

  // If 2 hours before a morning class falls prior to 5:00 AM open time,
  // cap cutoff to 9:00 PM the previous evening.
  if (rawCutoffMins < openMins) {
    const minutesBackToPrevClose =
      startManila.minutesOfDay + (1440 - closeMins);
    effectiveCutoffMs = startMs - minutesBackToPrevClose * 60_000;
    cutoffLabel = `${formatMinutes12h(closeMins)} the evening before`;
  } else {
    effectiveCutoffMs = startMs - cutoffSpanMins * 60_000;
    cutoffLabel = formatMinutes12h(rawCutoffMins);
  }

  return {
    cutoffMs: effectiveCutoffMs,
    isPastCutoff: nowMs >= effectiveCutoffMs,
    cutoffLabel,
  };
}
