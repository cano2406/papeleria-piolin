export const POS_THEME = {
  bgPrimary: '#0D0A1A',
  bgSecondary: '#120E1F',
  surface: '#1A142E',
  surfaceElevated: '#231B3D',
  surfaceHover: '#2B224A',
  border: 'rgba(255, 255, 255, 0.09)',
  borderAccent: 'rgba(255, 149, 0, 0.35)',
  orangeStart: '#FF9500',
  orangeEnd: '#FF5A00',
  orangeGradient: ['#FF9500', '#FF5A00'],
  bgGradient: ['#120E1F', '#0D0A1A'],
  yellow: '#FFD000',
  textPrimary: '#FFFFFF',
  textSecondary: '#B8B8C8',
  textMuted: '#7E7A94',
  darkText: '#0D0A1A',
  inputBg: '#FFFFFF',
  inputText: '#1E293B',
  inputPlaceholder: '#94A3B8',
  success: '#22C55E',
  danger: '#EF4444',
  warning: '#F59E0B',
};

export const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return `$${num.toLocaleString('es-MX', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};
