// Unit handling. ml is always the internal source of truth.
// oz is a display/entry convenience only.

export const ML_PER_OZ = 29.5735;

export function isOz(unit) {
  return unit === 'oz';
}

// Convert ml -> oz (number).
export function mlToOz(ml) {
  const value = Math.max(0, Number(ml) || 0);
  return value / ML_PER_OZ;
}

// Convert oz -> ml (number), rounded to whole ml for stable storage.
export function ozToMl(oz) {
  const value = Math.max(0, Number(oz) || 0);
  return Math.round(value * ML_PER_OZ);
}

// Round oz for display without float clutter (1 decimal place, trims .0).
export function roundOz(oz) {
  const value = Math.max(0, Number(oz) || 0);
  const rounded = Math.round(value * 10) / 10;
  return rounded;
}

// Format an ml amount for display in the active unit.
// Returns a string like "250 ml" or "8.5 oz".
export function formatAmount(ml, unit) {
  const safeMl = Math.max(0, Number(ml) || 0);
  if (isOz(unit)) {
    const oz = roundOz(mlToOz(safeMl));
    const text = Number.isInteger(oz) ? `${oz}` : `${oz}`;
    return `${text} oz`;
  }
  return `${Math.round(safeMl)} ml`;
}

// Format larger totals. In ml, values >= 1000 shown as "1.8 L".
export function formatTotal(ml, unit) {
  const safeMl = Math.max(0, Number(ml) || 0);
  if (isOz(unit)) {
    return `${roundOz(mlToOz(safeMl))} oz`;
  }
  if (safeMl >= 1000) {
    const liters = Math.round(safeMl / 100) / 10;
    return `${liters} L`;
  }
  return `${Math.round(safeMl)} ml`;
}

export function unitLabel(unit) {
  return isOz(unit) ? 'oz' : 'ml';
}

// Convert a stored ml value into the number the user should see in an input
// field for the active unit (used when editing a glass/goal).
export function mlToInputValue(ml, unit) {
  const safeMl = Math.max(0, Number(ml) || 0);
  if (isOz(unit)) {
    return `${roundOz(mlToOz(safeMl))}`;
  }
  return `${Math.round(safeMl)}`;
}

// Convert a user-entered value (in active unit) back to whole ml for storage.
export function inputValueToMl(rawValue, unit) {
  const value = Math.max(0, Number(rawValue) || 0);
  if (isOz(unit)) {
    return ozToMl(value);
  }
  return Math.round(value);
}
