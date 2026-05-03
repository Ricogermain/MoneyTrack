// src/constants/index.js

export const COLORS = {
  primary: '#6C5CE7',
  primaryLight: '#A29BFE',
  primaryDark: '#4834D4',
  secondary: '#00CEC9',
  accent: '#FDCB6E',
  success: '#00B894',
  danger: '#D63031',
  warning: '#E17055',
  white: '#FFFFFF',
  black: '#2D3436',
  gray100: '#F8F9FA',
  gray200: '#E9ECEF',
  gray300: '#DEE2E6',
  gray400: '#CED4DA',
  gray500: '#ADB5BD',
  gray600: '#6C757D',
  gray700: '#495057',
  gray800: '#343A40',
  background: '#F0EFF5',
  card: '#FFFFFF',
  incomeLight: '#E8F8F5',
  expenseLight: '#FDECEA',
};

export const FONTS = {
  regular: { fontWeight: '400' },
  medium: { fontWeight: '500' },
  semiBold: { fontWeight: '600' },
  bold: { fontWeight: '700' },
};

export const SIZES = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 30,
};

export const CATEGORIES = [
  { id: 'food',         label: 'Alimentation',  icon: 'restaurant',         color: '#E17055', bg: '#FDF0ED', type: 'both' },
  { id: 'transport',   label: 'Transport',     icon: 'car',                color: '#6C5CE7', bg: '#F0EEFF', type: 'both' },
  { id: 'housing',     label: 'Logement',      icon: 'home',               color: '#0984E3', bg: '#EBF5FF', type: 'expense' },
  { id: 'health',      label: 'Santé',         icon: 'medical-services',   color: '#00B894', bg: '#E8F8F5', type: 'both' },
  { id: 'education',   label: 'Éducation',     icon: 'school',             color: '#FDCB6E', bg: '#FFF9E6', type: 'both' },
  { id: 'leisure',     label: 'Loisirs',       icon: 'sports-esports',     color: '#A29BFE', bg: '#F2F0FF', type: 'both' },
  { id: 'clothing',    label: 'Vêtements',     icon: 'checkroom',          color: '#FD79A8', bg: '#FFF0F5', type: 'expense' },
  { id: 'salary',      label: 'Salaire',       icon: 'account-balance-wallet', color: '#00CEC9', bg: '#E0FAFB', type: 'income' },
  { id: 'investment',  label: 'Investissement',icon: 'trending-up',        color: '#6C5CE7', bg: '#F0EEFF', type: 'income' },
  { id: 'bills',       label: 'Factures',      icon: 'receipt-long',       color: '#636E72', bg: '#F2F3F4', type: 'expense' },
  { id: 'gift',        label: 'Cadeau',        icon: 'card-giftcard',      color: '#FD79A8', bg: '#FFF0F5', type: 'both' },
  { id: 'other',       label: 'Autre',         icon: 'more-horiz',         color: '#B2BEC3', bg: '#F5F6FA', type: 'both' },
];

export const getCategoryById = (id) =>
  CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
