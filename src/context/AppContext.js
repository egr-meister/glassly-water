// Central app state. Holds glasses, entries, settings; persists on every change.
// All mutations are guarded and never throw.

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { clearAllData, loadData, saveData } from '../storage/storage';
import {
  buildDefaultData,
  buildDefaultGlasses,
  clampGoal,
  defaultReminderSettings,
  MAX_GLASS_ML,
  makeId,
  normalizeGlass,
} from '../storage/models';
import { todayKey, nowTime, isValidDateKey, isValidTime } from '../utils/date';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [glasses, setGlasses] = useState([]);
  const [entries, setEntries] = useState([]);
  const [settings, setSettings] = useState(buildDefaultData().settings);

  // Keep latest values in a ref so the debounced saver always writes fresh data.
  const latest = useRef({ glasses: [], entries: [], settings });
  latest.current = { glasses, entries, settings };

  // Initial load.
  useEffect(() => {
    let mounted = true;
    (async () => {
      const data = await loadData();
      if (!mounted) return;
      setGlasses(Array.isArray(data?.glasses) ? data.glasses : []);
      setEntries(Array.isArray(data?.entries) ? data.entries : []);
      setSettings(data?.settings ?? buildDefaultData().settings);
      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist whenever data changes (after ready).
  useEffect(() => {
    if (!ready) return;
    saveData({ glasses, entries, settings });
  }, [glasses, entries, settings, ready]);

  // ---- Glass actions ----

  function addGlass({ name, volumeMl, glassType, colorKey, favorite }) {
    const now = new Date().toISOString();
    const glass = normalizeGlass({
      id: makeId('glass'),
      name,
      volumeMl,
      glassType,
      colorKey,
      favorite,
      createdAt: now,
      updatedAt: now,
    });
    setGlasses((prev) => [...(Array.isArray(prev) ? prev : []), glass]);
    return glass;
  }

  function updateGlass(id, patch) {
    setGlasses((prev) =>
      (Array.isArray(prev) ? prev : []).map((g) => {
        if (g?.id !== id) return g;
        const merged = {
          ...g,
          ...patch,
          updatedAt: new Date().toISOString(),
        };
        return normalizeGlass(merged);
      })
    );
  }

  function deleteGlass(id) {
    setGlasses((prev) => (Array.isArray(prev) ? prev : []).filter((g) => g?.id !== id));
  }

  function toggleFavorite(id) {
    setGlasses((prev) =>
      (Array.isArray(prev) ? prev : []).map((g) =>
        g?.id === id ? { ...g, favorite: !g.favorite, updatedAt: new Date().toISOString() } : g
      )
    );
  }

  function resetStarterGlasses() {
    setGlasses(buildDefaultGlasses());
  }

  function getGlassById(id) {
    return (Array.isArray(glasses) ? glasses : []).find((g) => g?.id === id) ?? null;
  }

  // ---- Entry actions ----

  // Quick add from a glass card. Uses a snapshot of current glass info.
  function addEntryFromGlass(glass) {
    if (!glass) return null;
    const now = new Date().toISOString();
    const entry = {
      id: makeId('entry'),
      date: todayKey(),
      time: nowTime(),
      glassId: glass.id ?? '',
      glassNameSnapshot: glass.name ?? 'Saved glass',
      glassTypeSnapshot: glass.glassType ?? 'Custom',
      amountMl: Math.max(0, Number(glass.volumeMl) || 0),
      createdAt: now,
      updatedAt: now,
    };
    setEntries((prev) => [...(Array.isArray(prev) ? prev : []), entry]);
    return entry;
  }

  // Manual add/edit entry. Fields validated by caller; guards here too.
  function addEntry({ date, time, glassId, glassNameSnapshot, glassTypeSnapshot, amountMl }) {
    const now = new Date().toISOString();
    const entry = {
      id: makeId('entry'),
      date: isValidDateKey(date) ? date : todayKey(),
      time: isValidTime(time) ? time : nowTime(),
      glassId: typeof glassId === 'string' ? glassId : '',
      glassNameSnapshot: glassNameSnapshot || 'Saved glass',
      glassTypeSnapshot: glassTypeSnapshot || 'Custom',
      amountMl: Math.max(0, Number(amountMl) || 0),
      createdAt: now,
      updatedAt: now,
    };
    setEntries((prev) => [...(Array.isArray(prev) ? prev : []), entry]);
    return entry;
  }

  function updateEntry(id, patch) {
    setEntries((prev) =>
      (Array.isArray(prev) ? prev : []).map((e) => {
        if (e?.id !== id) return e;
        const next = { ...e, ...patch, updatedAt: new Date().toISOString() };
        return {
          ...next,
          date: isValidDateKey(next.date) ? next.date : e.date,
          time: isValidTime(next.time) ? next.time : e.time,
          amountMl: Math.max(0, Number(next.amountMl) || 0),
        };
      })
    );
  }

  function deleteEntry(id) {
    setEntries((prev) => (Array.isArray(prev) ? prev : []).filter((e) => e?.id !== id));
  }

  // Undo the most recently created entry (by createdAt).
  function undoLastEntry() {
    setEntries((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      if (list.length === 0) return list;
      let newestIdx = 0;
      for (let i = 1; i < list.length; i += 1) {
        if (String(list[i]?.createdAt ?? '') > String(list[newestIdx]?.createdAt ?? '')) {
          newestIdx = i;
        }
      }
      return list.filter((_, i) => i !== newestIdx);
    });
  }

  function resetDay(dateKey) {
    setEntries((prev) => (Array.isArray(prev) ? prev : []).filter((e) => e?.date !== dateKey));
  }

  function deleteAllEntries() {
    setEntries([]);
  }

  // ---- Settings actions ----

  function updateSettings(patch) {
    setSettings((prev) => {
      const next = { ...(prev ?? {}), ...patch };
      if (patch?.dailyGoalMl !== undefined) {
        next.dailyGoalMl = clampGoal(patch.dailyGoalMl);
      }
      if (patch?.unit !== undefined) {
        next.unit = patch.unit === 'oz' ? 'oz' : 'ml';
      }
      return next;
    });
  }

  function updateReminderSettings(patch) {
    setSettings((prev) => {
      const current = prev?.reminders ?? { ...defaultReminderSettings };
      return { ...(prev ?? {}), reminders: { ...current, ...patch } };
    });
  }

  function setUnit(unit) {
    updateSettings({ unit });
  }

  function setDailyGoal(ml) {
    updateSettings({ dailyGoalMl: ml });
  }

  function setCompactMode(value) {
    updateSettings({ compactMode: Boolean(value) });
  }

  function completeOnboarding() {
    updateSettings({ onboardingCompleted: true });
  }

  function showOnboardingAgain() {
    updateSettings({ onboardingCompleted: false });
  }

  function deleteAllGlasses() {
    setGlasses([]);
  }

  // Full reset -> clears storage and reloads defaults.
  async function resetAllData() {
    await clearAllData();
    const data = buildDefaultData();
    setGlasses(data.glasses);
    setEntries([]);
    setSettings(data.settings);
  }

  const value = useMemo(
    () => ({
      ready,
      glasses,
      entries,
      settings,
      unit: settings?.unit ?? 'ml',
      dailyGoalMl: clampGoal(settings?.dailyGoalMl),
      reminders: settings?.reminders ?? defaultReminderSettings,
      // glass
      addGlass,
      updateGlass,
      deleteGlass,
      toggleFavorite,
      resetStarterGlasses,
      getGlassById,
      // entries
      addEntryFromGlass,
      addEntry,
      updateEntry,
      deleteEntry,
      undoLastEntry,
      resetDay,
      deleteAllEntries,
      // settings
      updateSettings,
      updateReminderSettings,
      setUnit,
      setDailyGoal,
      setCompactMode,
      completeOnboarding,
      showOnboardingAgain,
      deleteAllGlasses,
      resetAllData,
      MAX_GLASS_ML,
    }),
    [ready, glasses, entries, settings]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    // Safe fallback so consumers never crash if provider is missing.
    return {
      ready: false,
      glasses: [],
      entries: [],
      settings: buildDefaultData().settings,
      unit: 'ml',
      dailyGoalMl: 2000,
      reminders: defaultReminderSettings,
      addGlass: () => null,
      updateGlass: () => {},
      deleteGlass: () => {},
      toggleFavorite: () => {},
      resetStarterGlasses: () => {},
      getGlassById: () => null,
      addEntryFromGlass: () => null,
      addEntry: () => null,
      updateEntry: () => {},
      deleteEntry: () => {},
      undoLastEntry: () => {},
      resetDay: () => {},
      deleteAllEntries: () => {},
      updateSettings: () => {},
      updateReminderSettings: () => {},
      setUnit: () => {},
      setDailyGoal: () => {},
      setCompactMode: () => {},
      completeOnboarding: () => {},
      showOnboardingAgain: () => {},
      deleteAllGlasses: () => {},
      resetAllData: async () => {},
      MAX_GLASS_ML,
    };
  }
  return ctx;
}
