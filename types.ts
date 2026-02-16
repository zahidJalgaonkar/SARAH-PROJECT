
export enum AppView {
  LANDING = 'landing',
  DASHBOARD = 'dashboard',
  LEVELS = 'levels',
  LEARN = 'learn',
  PROFILE = 'profile',
  SUBSCRIPTION = 'subscription',
  AUTH = 'auth'
}

export interface Level {
  id: number;
  title: string;
  category: string;
  description: string;
  isFree: boolean;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface UserProgress {
  currentLevel: number;
  unlockedLevels: number[];
  isPremium: boolean;
  subscriptionExpiry: string | null;
  totalSpeakingTime: number; // in seconds
}

export interface AuthState {
  isAuthenticated: boolean;
  user: {
    name: string;
    email: string;
  } | null;
}

export interface Message {
  role: 'sarah' | 'user';
  text: string;
  audio?: string;
  isCorrection?: boolean;
}
