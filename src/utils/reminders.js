// In-app reminder logic. These produce gentle cards shown ONLY while the app
// is open. No system notifications, no background work, no permissions.

import { currentHour } from './date';
import { goalProgress } from './stats';

// Given today's total, goal, reminder settings, and current hour,
// return a single gentle reminder card object or null.
export function computeReminder(totalMl, goalMl, reminderSettings, hourOverride) {
  const reminders = reminderSettings ?? {};
  if (reminders.enabled === false) return null;

  const hour = Number.isFinite(hourOverride) ? hourOverride : currentHour();
  const total = Math.max(0, Number(totalMl) || 0);
  const progress = goalProgress(total, goalMl);

  // Evening: goal not reached and it is late.
  if (reminders.eveningEnabled !== false && hour >= 20 && progress < 1) {
    return {
      key: 'evening',
      title: 'Evening check-in',
      message: 'Add any drinks you missed today. Your glass shelf is right here.',
    };
  }

  // Morning/late-morning: nothing logged yet.
  if (reminders.morningEnabled !== false && hour >= 11 && total === 0) {
    return {
      key: 'morning',
      title: 'A quiet nudge',
      message: 'No glasses logged today. Add one if you drank water.',
    };
  }

  // Afternoon: under half of goal.
  if (reminders.afternoonEnabled !== false && hour >= 16 && progress < 0.5) {
    return {
      key: 'afternoon',
      title: 'Halfway reminder',
      message: 'Your glass shelf is ready when you want to log water.',
    };
  }

  return null;
}
