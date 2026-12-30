import { ThemeId } from '../types';

export interface NookTheme {
  id: ThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  bg: string;
  bgElevated: string;
  surface: string;
  surfaceSoft: string;
  surfaceBorder: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  secondaryAccent: string;
  quoteBg: string;
  quoteBorder: string;
  tabBg: string;
  headerGradient: [string, string];
  previewSwatches: [string, string, string];
}

export const NOOK_THEMES: Record<ThemeId, NookTheme> = {
  'midnight-velvet': {
    id: 'midnight-velvet',
    name: 'Midnight Velvet',
    tagline: 'obsidian dark + dusty rose glow',
    isDark: true,
    bg: '#0C0B10',
    bgElevated: '#14121B',
    surface: '#1A1724',
    surfaceSoft: '#231F30',
    surfaceBorder: 'rgba(232, 198, 224, 0.14)',
    text: '#F7F3F8',
    textMuted: '#B8AEC4',
    textSubtle: '#7F758E',
    accent: '#E4A8C7',
    accentSoft: 'rgba(228, 168, 199, 0.16)',
    accentText: '#1A0F18',
    secondaryAccent: '#B5A8F5',
    quoteBg: '#1F1A2B',
    quoteBorder: 'rgba(228, 168, 199, 0.28)',
    tabBg: 'rgba(20, 18, 27, 0.94)',
    headerGradient: ['#1F182C', '#0C0B10'],
    previewSwatches: ['#0C0B10', '#1F1A2B', '#E4A8C7'],
  },
  'twilight-fog': {
    id: 'twilight-fog',
    name: 'Twilight Fog',
    tagline: 'forks pine + silver rain haze',
    isDark: true,
    bg: '#0B1113',
    bgElevated: '#121B1E',
    surface: '#162226',
    surfaceSoft: '#1E2D32',
    surfaceBorder: 'rgba(176, 208, 214, 0.15)',
    text: '#ECF4F5',
    textMuted: '#9FB7BC',
    textSubtle: '#6A8389',
    accent: '#8EC5C8',
    accentSoft: 'rgba(142, 197, 200, 0.16)',
    accentText: '#0A1719',
    secondaryAccent: '#A6C4A1',
    quoteBg: '#16262B',
    quoteBorder: 'rgba(142, 197, 200, 0.28)',
    tabBg: 'rgba(15, 24, 27, 0.94)',
    headerGradient: ['#172A2E', '#0B1113'],
    previewSwatches: ['#0B1113', '#172A2E', '#8EC5C8'],
  },
  'matcha-paper': {
    id: 'matcha-paper',
    name: 'Matcha Paper',
    tagline: 'warm cream zine + sage ink',
    isDark: false,
    bg: '#F7F3EB',
    bgElevated: '#EFE9DD',
    surface: '#FFFDF8',
    surfaceSoft: '#F0EAE0',
    surfaceBorder: 'rgba(62, 54, 42, 0.12)',
    text: '#26211B',
    textMuted: '#6A6053',
    textSubtle: '#998E7E',
    accent: '#5E7F5D',
    accentSoft: 'rgba(94, 127, 93, 0.14)',
    accentText: '#FFFDF8',
    secondaryAccent: '#B57B5A',
    quoteBg: '#F2EFE6',
    quoteBorder: 'rgba(94, 127, 93, 0.28)',
    tabBg: 'rgba(255, 253, 248, 0.95)',
    headerGradient: ['#EAE5D8', '#F7F3EB'],
    previewSwatches: ['#F7F3EB', '#EAE5D8', '#5E7F5D'],
  },
  'cherry-milk': {
    id: 'cherry-milk',
    name: 'Cherry Milk',
    tagline: 'soft blush linen + deep cherry',
    isDark: false,
    bg: '#FBF4F4',
    bgElevated: '#F4E7E8',
    surface: '#FFFFFF',
    surfaceSoft: '#F6EBEB',
    surfaceBorder: 'rgba(116, 40, 56, 0.12)',
    text: '#2B151A',
    textMuted: '#78555E',
    textSubtle: '#A88790',
    accent: '#B53852',
    accentSoft: 'rgba(181, 56, 82, 0.12)',
    accentText: '#FFFFFF',
    secondaryAccent: '#D47B8E',
    quoteBg: '#F9ECEF',
    quoteBorder: 'rgba(181, 56, 82, 0.24)',
    tabBg: 'rgba(255, 255, 255, 0.95)',
    headerGradient: ['#F5E2E6', '#FBF4F4'],
    previewSwatches: ['#FBF4F4', '#F5E2E6', '#B53852'],
  },
};

export const THEME_LIST: NookTheme[] = [
  NOOK_THEMES['midnight-velvet'],
  NOOK_THEMES['twilight-fog'],
  NOOK_THEMES['matcha-paper'],
  NOOK_THEMES['cherry-milk'],
];
