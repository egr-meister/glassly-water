// Data model helpers, defaults, and normalization guards.

import { todayKey, nowTime } from '../utils/date';

export const GLASS_TYPES = ['Cup', 'Glass', 'Bottle', 'Mug', 'Custom'];

export const MAX_GLASS_ML = 5000;
export const MAX_GOAL_ML = 10000;
export const DEFAULT_GOAL_ML = 2000;

export const defaultReminderSettings = {
  enabled: true,
  morningEnabled: true,
  afternoonEnabled: true,
  eveningEnabled: true,
};

export const defaultSettings = {
  onboardingCompleted: false,
  dailyGoalMl: DEFAULT_GOAL_ML,
  unit: 'ml',
  compactMode: false,
  reminders: { ...defaultReminderSettings },
};

// Simple unique id generator (no external dependency).
let idCounter = 0;
export function makeId(prefix) {
  idCounter += 1;
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix || 'id'}_${Date.now().toString(36)}_${idCounter}_${rand}`;
}

// Default starter glasses (used on "Use Starter Glasses" and reset).
export function buildDefaultGlasses() {
  const now = new Date().toISOString();
  return [
    {
      id: makeId('glass'),
      name: 'Small Cup',
      volumeMl: 150,
      glassType: 'Cup',
      colorKey: 'sand',
      favorite: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: makeId('glass'),
      name: 'Daily Glass',
      volumeMl: 250,
      glassType: 'Glass',
      colorKey: 'sky',
      favorite: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: makeId('glass'),
      name: 'Water Bottle',
      volumeMl: 500,
      glassType: 'Bottle',
      colorKey: 'teal',
      favorite: false,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function safeType(type) {
  return GLASS_TYPES.includes(type) ? type : 'Custom';
}

// Normalize a single glass object with safe fallbacks.
export function normalizeGlass(raw) {
  const now = new Date().toISOString();
  const volume = Math.max(0, Number(raw?.volumeMl ?? 0));
  return {
    id: typeof raw?.id === 'string' && raw.id ? raw.id : makeId('glass'),
    name: typeof raw?.name === 'string' && raw.name.trim() ? raw.name.trim() : 'Saved glass',
    volumeMl: Math.min(MAX_GLASS_ML, volume),
    glassType: safeType(raw?.glassType),
    colorKey: typeof raw?.colorKey === 'string' && raw.colorKey ? raw.colorKey : 'aqua',
    favorite: Boolean(raw?.favorite),
    createdAt: typeof raw?.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw?.updatedAt === 'string' ? raw.updatedAt : now,
  };
}

// Normalize a single water entry with safe fallbacks.
export function normalizeEntry(raw) {
  const now = new Date().toISOString();
  return {
    id: typeof raw?.id === 'string' && raw.id ? raw.id : makeId('entry'),
    date: typeof raw?.date === 'string' && raw.date ? raw.date : todayKey(),
    time: typeof raw?.time === 'string' && raw.time ? raw.time : nowTime(),
    glassId: typeof raw?.glassId === 'string' ? raw.glassId : '',
    glassNameSnapshot:
      typeof raw?.glassNameSnapshot === 'string' && raw.glassNameSnapshot
        ? raw.glassNameSnapshot
        : 'Saved glass',
    glassTypeSnapshot: safeType(raw?.glassTypeSnapshot),
    amountMl: Math.max(0, Number(raw?.amountMl ?? 0)),
    createdAt: typeof raw?.createdAt === 'string' ? raw.createdAt : now,
    updatedAt: typeof raw?.updatedAt === 'string' ? raw.updatedAt : now,
  };
}

// Merge stored settings with defaults so no field is ever missing.
export function normalizeSettings(raw) {
  const reminders = raw?.reminders ?? {};
  return {
    onboardingCompleted: Boolean(raw?.onboardingCompleted),
    dailyGoalMl: clampGoal(raw?.dailyGoalMl),
    unit: raw?.unit === 'oz' ? 'oz' : 'ml',
    compactMode: Boolean(raw?.compactMode),
    reminders: {
      enabled: reminders?.enabled !== undefined ? Boolean(reminders.enabled) : true,
      morningEnabled:
        reminders?.morningEnabled !== undefined ? Boolean(reminders.morningEnabled) : true,
      afternoonEnabled:
        reminders?.afternoonEnabled !== undefined ? Boolean(reminders.afternoonEnabled) : true,
      eveningEnabled:
        reminders?.eveningEnabled !== undefined ? Boolean(reminders.eveningEnabled) : true,
    },
  };
}

export function clampGoal(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return DEFAULT_GOAL_ML;
  return Math.min(MAX_GOAL_ML, Math.round(num));
}

// Build the full default app data object.
export function buildDefaultData() {
  return {
    glasses: buildDefaultGlasses(),
    entries: [],
    settings: { ...defaultSettings, reminders: { ...defaultReminderSettings } },
  };
}

// Normalize an entire app data blob loaded from storage.
export function normalizeData(raw) {
  const glasses = Array.isArray(raw?.glasses) ? raw.glasses.map(normalizeGlass) : [];
  const entries = Array.isArray(raw?.entries) ? raw.entries.map(normalizeEntry) : [];
  const settings = normalizeSettings(raw?.settings);
  return { glasses, entries, settings };
}
