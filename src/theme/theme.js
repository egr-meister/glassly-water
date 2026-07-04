// Glassly Water - "Glassly Personal Water Shelf" visual theme.
// Soft, personal, calm, non-medical daily utility palette.

export const colors = {
  background: '#F7FBFA', // warm white
  shelfPanel: '#EAF6F4', // pale aqua shelf panels
  shelfPanelAlt: '#E1F0EE',
  card: '#FFFFFF',
  glassCard: '#DCEEF7', // sky blue glass cards
  glassCardBorder: '#C4E1EE',
  sand: '#F3ECDD', // light sand labels
  sandText: '#8A7B57',
  textPrimary: '#28414A', // deep blue-gray text
  textSecondary: '#5C727B',
  textMuted: '#8B9BA1',
  teal: '#4FB3A6', // soft teal progress
  tealDark: '#37978B',
  tealSoft: '#BFE4DF',
  divider: '#D5E1E0', // muted slate dividers
  danger: '#C4695E',
  dangerSoft: '#F3DEDA',
  favorite: '#E0A94B',
  shelfLine: '#CBB994',
  white: '#FFFFFF',
  overlay: 'rgba(40, 65, 74, 0.35)',
};

// Colors a user can assign to a glass (colorKey -> hex).
export const glassColors = {
  aqua: '#BFE4DF',
  sky: '#C7E2F2',
  sand: '#EBDCBB',
  teal: '#9FD3CB',
  slate: '#C6D3D8',
  blush: '#EBD2CE',
  mint: '#CBE7D2',
  lilac: '#D8D2E8',
};

export const glassColorKeys = Object.keys(glassColors);

export function colorFromKey(colorKey) {
  return glassColors[colorKey] ?? glassColors.aqua;
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const font = {
  title: 24,
  heading: 19,
  body: 15,
  small: 13,
  tiny: 11,
};

// Navigation theme extends the library default so theme.fonts.regular is never undefined.
export const glassColorList = glassColorKeys.map((key) => ({
  key,
  value: glassColors[key],
}));
