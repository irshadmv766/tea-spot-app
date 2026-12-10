import {
  addDaysYmd,
  boundsForYmd,
  formatDayShortFromYmd,
  getRangeForYmdSpan,
  shopTodayYmd,
  type DateRange,
  type ReportPreset,
} from "./dates";

export type ReportPeriodNav = {
  preset: ReportPreset;
  /** Steps into the past for today / 7-day / month presets (0 = current). */
  periodOffset: number;
  customFromYmd: string;
  customToYmd: string;
};

function monthBounds(offset: number): {
  fromYmd: string;
  toYmd: string;
  label: string;
} {
  const today = shopTodayYmd();
  const anchor = ymdToParts(today);
  const d = new Date(Date.UTC(anchor.y, anchor.m - 1 - offset, 1));
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const monthStart = `${y}-${String(m).padStart(2, "0")}-01`;
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const monthEnd = `${y}-${String(m).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  const toYmd = offset === 0 && monthEnd > today ? today : monthEnd;
  const label = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    month: "long",
    year: "numeric",
  }).format(new Date(`${monthStart}T12:00:00+05:30`));
  return { fromYmd: monthStart, toYmd, label };
}

function ymdToParts(ymd: string): { y: number; m: number; d: number } {
  const [y, m, d] = ymd.split("-").map(Number);
  return { y, m, d };
}

function formatWeekdayShort(ymd: string): string {
  const date = new Date(`${ymd}T12:00:00+05:30`);
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

function rangeFromYmds(fromYmd: string, toYmd: string, label: string): DateRange {
  const { from } = boundsForYmd(fromYmd);
  const { to } = boundsForYmd(toYmd);
  return { from, to, label };
}

export function resolveReportRange(nav: ReportPeriodNav): DateRange {
  const today = shopTodayYmd();

  if (nav.preset === "custom") {
    return getRangeForYmdSpan(nav.customFromYmd, nav.customToYmd);
  }

  if (nav.preset === "today") {
    const ymd = addDaysYmd(today, -nav.periodOffset);
    const label =
      nav.periodOffset === 0 ? "Today" : formatWeekdayShort(ymd);
    return rangeFromYmds(ymd, ymd, label);
  }

  if (nav.preset === "week") {
    const endYmd = addDaysYmd(today, -nav.periodOffset * 7);
    const startYmd = addDaysYmd(endYmd, -6);
    const label =
      startYmd === endYmd
        ? formatDayShortFromYmd(startYmd)
        : `${formatDayShortFromYmd(startYmd)} – ${formatDayShortFromYmd(endYmd)}`;
    return rangeFromYmds(startYmd, endYmd, label);
  }

  const { fromYmd, toYmd, label } = monthBounds(nav.periodOffset);
  return rangeFromYmds(fromYmd, toYmd, label);
}

export function navigatorLabel(nav: ReportPeriodNav): string {
  return resolveReportRange(nav).label;
}

export function canAdvanceReportPeriod(nav: ReportPeriodNav): boolean {
  if (nav.preset === "custom") {
    const today = shopTodayYmd();
    const end =
      nav.customFromYmd <= nav.customToYmd
        ? nav.customToYmd
        : nav.customFromYmd;
    return end < today;
  }
  return nav.periodOffset > 0;
}

export function shiftReportPeriod(
  nav: ReportPeriodNav,
  delta: number
): ReportPeriodNav {
  if (delta === 0) return nav;

  if (nav.preset === "custom") {
    const start =
      nav.customFromYmd <= nav.customToYmd
        ? nav.customFromYmd
        : nav.customToYmd;
    const end =
      nav.customFromYmd <= nav.customToYmd
        ? nav.customToYmd
        : nav.customFromYmd;
    const spanDays = daysBetweenInclusive(start, end);
    const step = delta > 0 ? -spanDays : spanDays;
    let nextFrom = addDaysYmd(start, step);
    let nextTo = addDaysYmd(end, step);
    const today = shopTodayYmd();
    if (nextTo > today) {
      nextTo = today;
      nextFrom = addDaysYmd(nextTo, -(spanDays - 1));
    }
    if (nextFrom > today) nextFrom = today;
    return {
      ...nav,
      customFromYmd: nextFrom,
      customToYmd: nextTo,
    };
  }

  const nextOffset = Math.max(0, nav.periodOffset + delta);
  return { ...nav, periodOffset: nextOffset };
}

function daysBetweenInclusive(fromYmd: string, toYmd: string): number {
  const [fy, fm, fd] = fromYmd.split("-").map(Number);
  const [ty, tm, td] = toYmd.split("-").map(Number);
  const a = Date.UTC(fy, fm - 1, fd);
  const b = Date.UTC(ty, tm - 1, td);
  return Math.max(1, Math.round((b - a) / 86_400_000) + 1);
}

export function ymdSpanFromRange(range: DateRange): {
  fromYmd: string;
  toYmd: string;
} {
  const fromYmd = isoToShopYmd(range.from);
  const toYmd = isoToShopYmd(range.to);
  return { fromYmd, toYmd };
}

function isoToShopYmd(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export function previousEqualRange(range: DateRange): DateRange {
  const { fromYmd, toYmd } = ymdSpanFromRange(range);
  const len = daysBetweenInclusive(fromYmd, toYmd);
  const prevEnd = addDaysYmd(fromYmd, -1);
  const prevStart = addDaysYmd(prevEnd, -(len - 1));
  const label =
    prevStart === prevEnd
      ? formatDayShortFromYmd(prevStart)
      : `${formatDayShortFromYmd(prevStart)} – ${formatDayShortFromYmd(prevEnd)}`;
  return rangeFromYmds(prevStart, prevEnd, label);
}

export function comparisonCaption(preset: ReportPreset): string {
  if (preset === "today") return "vs yesterday";
  if (preset === "week") return "vs last week";
  if (preset === "month") return "vs last month";
  return "vs prev period";
}