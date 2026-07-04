// Pure calculation helpers for totals, history, and statistics.
// All guarded against empty/invalid data.

import { daysAgoKey, diffDays, todayKey } from './date';

export function sumEntries(entries) {
  if (!Array.isArray(entries)) return 0;
  return entries.reduce((sum, item) => sum + Math.max(0, Number(item?.amountMl ?? 0)), 0);
}

export function entriesForDate(entries, dateKey) {
  if (!Array.isArray(entries)) return [];
  return entries
    .filter((e) => e?.date === dateKey)
    .sort((a, b) => String(a?.time ?? '').localeCompare(String(b?.time ?? '')));
}

export function dailyTotal(entries, dateKey) {
  return sumEntries(entriesForDate(entries, dateKey));
}

// progress ratio (0..1+), not capped. Caller caps for display.
export function goalProgress(totalMl, goalMl) {
  const goal = Math.max(1, Number(goalMl) || 1);
  const total = Math.max(0, Number(totalMl) || 0);
  return total / goal;
}

export function goalReached(totalMl, goalMl) {
  return goalProgress(totalMl, goalMl) >= 1;
}

// Build reverse-chronological list of day summaries from all entries.
export function buildHistory(entries, goalMl) {
  if (!Array.isArray(entries) || entries.length === 0) return [];
  const byDate = {};
  entries.forEach((e) => {
    const key = e?.date;
    if (!key) return;
    if (!byDate[key]) byDate[key] = [];
    byDate[key].push(e);
  });
  const summaries = Object.keys(byDate).map((dateKey) => {
    const list = byDate[dateKey];
    const total = sumEntries(list);
    return {
      dateKey,
      totalMl: total,
      entryCount: list.length,
      goalReached: goalReached(total, goalMl),
      mostUsedGlass: mostUsedGlassName(list),
    };
  });
  summaries.sort((a, b) => String(b.dateKey).localeCompare(String(a.dateKey)));
  return summaries;
}

// Name of the most frequently used glass in a set of entries.
export function mostUsedGlassName(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return null;
  const counts = {};
  entries.forEach((e) => {
    const name = e?.glassNameSnapshot ?? 'Saved glass';
    counts[name] = (counts[name] ?? 0) + 1;
  });
  let best = null;
  let bestCount = -1;
  Object.keys(counts).forEach((name) => {
    if (counts[name] > bestCount) {
      best = name;
      bestCount = counts[name];
    }
  });
  return best;
}

// Aggregate usage by glass name (snapshot) across all entries.
export function usageByGlass(entries) {
  if (!Array.isArray(entries)) return [];
  const map = {};
  entries.forEach((e) => {
    const name = e?.glassNameSnapshot ?? 'Saved glass';
    if (!map[name]) map[name] = { name, count: 0, totalMl: 0 };
    map[name].count += 1;
    map[name].totalMl += Math.max(0, Number(e?.amountMl ?? 0));
  });
  return Object.values(map).sort((a, b) => b.totalMl - a.totalMl);
}

// Aggregate usage by glass type across all entries.
export function usageByType(entries) {
  if (!Array.isArray(entries)) return [];
  const map = {};
  entries.forEach((e) => {
    const type =
      e?.glassTypeSnapshot && typeof e.glassTypeSnapshot === 'string'
        ? e.glassTypeSnapshot
        : 'Custom';
    if (!map[type]) map[type] = { type, count: 0, totalMl: 0 };
    map[type].count += 1;
    map[type].totalMl += Math.max(0, Number(e?.amountMl ?? 0));
  });
  return Object.values(map).sort((a, b) => b.totalMl - a.totalMl);
}

// Total ml over the last N days (inclusive of today).
export function totalLastNDays(entries, n) {
  if (!Array.isArray(entries)) return 0;
  const startKey = daysAgoKey(Math.max(0, (Number(n) || 1) - 1));
  return entries.reduce((sum, e) => {
    const key = e?.date;
    if (!key) return sum;
    // Include if key is between startKey and today.
    const afterStart = diffDays(key, startKey) >= 0;
    const beforeOrToday = diffDays(todayKey(), key) >= 0;
    if (afterStart && beforeOrToday) {
      return sum + Math.max(0, Number(e?.amountMl ?? 0));
    }
    return sum;
  }, 0);
}

// Daily average over active days (days that have at least one entry).
export function dailyAverage(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return 0;
  const days = {};
  let total = 0;
  entries.forEach((e) => {
    const key = e?.date;
    if (!key) return;
    days[key] = true;
    total += Math.max(0, Number(e?.amountMl ?? 0));
  });
  const dayCount = Object.keys(days).length;
  if (dayCount === 0) return 0;
  return Math.round(total / dayCount);
}

// Build a compact overview for the statistics screen.
export function buildStats(entries) {
  const glasses = usageByGlass(entries);
  const types = usageByType(entries);
  return {
    mostUsedGlass: glasses.length > 0 ? glasses[0] : null,
    mostUsedType: types.length > 0 ? types[0] : null,
    byGlass: glasses,
    byType: types,
    last7: totalLastNDays(entries, 7),
    last30: totalLastNDays(entries, 30),
    dailyAverage: dailyAverage(entries),
    totalEntries: Array.isArray(entries) ? entries.length : 0,
  };
}
