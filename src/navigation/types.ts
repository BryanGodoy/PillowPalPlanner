/**
 * Core TypeScript Data Structures for Pillow Pal Planner
 * 
 * This file defines all the essential interfaces and types used throughout
 * the application for type safety and consistency.
 */

// ============================================================================
// SLEEP TRACKING
// ============================================================================

/**
 * Represents a single sleep session entry
 */
export interface SleepEntry {
  /** Unique identifier for the sleep entry (UUID or Firestore ID) */
  id: string;

  /** Date and time when this entry was created */
  creationDate: Date;

  /** Scheduled or actual bedtime */
  bedtime: Date;

  /** Scheduled or actual wake-up time */
  wakeupTime: Date;

  /** Total sleep duration in minutes (calculated from bedtime to wakeupTime) */
  durationMinutes: number;

  /** Optional: Sleep quality rating (1-5 scale) */
  qualityRating?: number;

  /** Optional: User notes about the sleep session */
  notes?: string;

  /** Whether this was the actual sleep (tracked) or just a schedule */
  isActual: boolean;

  /** User ID (for multi-user support in backend) */
  userId?: string;
}

/**
 * Sleep statistics for analytics
 */
export interface SleepStatistics {
  /** Average sleep duration over a period (in minutes) */
  averageDurationMinutes: number;

  /** Total number of sleep entries in the period */
  totalEntries: number;

  /** Number of days the sleep goal was met */
  goalMetCount: number;

  /** Percentage of days goal was met */
  goalMetPercentage: number;

  /** Longest sleep session (in minutes) */
  longestSleepMinutes: number;

  /** Shortest sleep session (in minutes) */
  shortestSleepMinutes: number;
}

// ============================================================================
// MEAL TRACKING
// ============================================================================

/**
 * Type of meal entry based on input method
 */
export type MealInputType = 'manual' | 'ai-photo';

/**
 * Macro-nutrient information for meals
 */
export interface MacroNutrients {
  /** Protein in grams */
  proteinGrams: number;

  /** Carbohydrates in grams */
  carbsGrams: number;

  /** Fat in grams */
  fatGrams: number;

  /** Fiber in grams (optional) */
  fiberGrams?: number;
}

/**
 * Represents a single meal entry
 */
export interface MealEntry {
  /** Unique identifier for the meal entry */
  id: string;

  /** Date and time when the meal was logged */
  timestamp: Date;

  /** Name or description of the food/meal */
  foodName: string;

  /** Estimated or calculated calories */
  calories: number;

  /** How the meal was logged */
  type: MealInputType;

  /** Whether this entry was created using a premium feature */
  isPremiumFeature: boolean;

  /** Optional: Macro-nutrient breakdown (available for AI-analyzed meals) */
  macros?: MacroNutrients;

  /** Optional: Photo URL if meal was logged via photo */
  photoUrl?: string;

  /** Optional: Confidence score from AI analysis (0-1) */
  aiConfidence?: number;

  /** Optional: Meal category (breakfast, lunch, dinner, snack) */
  mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';

  /** User ID */
  userId?: string;
}

/**
 * Daily meal summary for tracking calorie goals
 */
export interface DailyMealSummary {
  /** Date for this summary */
  date: Date;

  /** Total calories consumed */
  totalCalories: number;

  /** Number of meals logged */
  mealCount: number;

  /** Aggregated macro-nutrients for the day */
  totalMacros?: MacroNutrients;

  /** Daily calorie goal */
  calorieGoal: number;

  /** Whether the calorie goal was met */
  goalMet: boolean;
}

// ============================================================================
// WATER TRACKING
// ============================================================================

/**
 * Represents a single water intake entry
 */
export interface WaterEntry {
  /** Unique identifier for the water entry */
  id: string;

  /** Date and time when water was logged */
  timestamp: Date;

  /** Volume of water consumed in milliliters */
  volumeMl: number;

  /** User ID */
  userId?: string;
}

/**
 * Daily water intake summary
 */
export interface DailyWaterSummary {
  /** Date for this summary */
  date: Date;

  /** Total water consumed in milliliters */
  totalVolumeMl: number;

  /** Number of water entries */
  entryCount: number;

  /** Daily water goal in milliliters */
  goalMl: number;

  /** Whether the water goal was met */
  goalMet: boolean;

  /** Percentage of goal achieved */
  goalPercentage: number;
}

// ============================================================================
// USER PROFILE & SETTINGS
// ============================================================================

/**
 * User subscription status
 */
export type SubscriptionStatus = 'free' | 'premium' | 'trial';

/**
 * User profile and preferences
 */
export interface UserProfile {
  /** Unique user identifier */
  userId: string;

  /** User's display name */
  displayName?: string;

  /** User's email address */
  email?: string;

  /** Daily sleep goal in minutes */
  dailySleepGoalMinutes: number;

  /** Daily water intake goal in milliliters */
  dailyWaterGoalMl: number;

  /** Daily calorie goal (optional) */
  dailyCalorieGoal?: number;

  /** Current subscription status */
  subscriptionStatus: SubscriptionStatus;

  /** Whether user is a premium subscriber */
  isPremiumUser: boolean;

  /** Premium subscription start date */
  premiumStartDate?: Date;

  /** Premium subscription end date */
  premiumEndDate?: Date;

  /** Number of trial days remaining (if applicable) */
  trialDaysRemaining?: number;

  /** User's preferred units (metric/imperial) */
  preferredUnits: 'metric' | 'imperial';

  /** Date when user account was created */
  accountCreatedDate: Date;

  /** Last login date */
  lastLoginDate?: Date;

  /** User's timezone */
  timezone?: string;

  /** Whether user has completed onboarding */
  hasCompletedOnboarding: boolean;

  /** App settings and preferences */
  settings?: UserSettings;
}

/**
 * User app settings
 */
export interface UserSettings {
  /** Enable daily reminder notifications */
  enableReminders: boolean;

  /** Time for sleep reminder */
  sleepReminderTime?: string; // HH:MM format

  /** Time for water reminder */
  waterReminderTime?: string;

  /** Enable achievement notifications */
  enableAchievementNotifications: boolean;

  /** Preferred theme (light/dark/auto) */
  theme: 'light' | 'dark' | 'auto';

  /** Enable animations */
  enableAnimations: boolean;

  /** Default water volume for quick-log (ml) */
  defaultWaterVolumeMl: number;
}

// ============================================================================
// ACHIEVEMENTS & GAMIFICATION
// ============================================================================

/**
 * Achievement categories
 */
export type AchievementCategory = 'sleep' | 'water' | 'meals' | 'streak' | 'milestone';

/**
 * Achievement difficulty/rarity levels
 */
export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary';

/**
 * Represents a single achievement/sticker
 */
export interface Achievement {
  /** Unique achievement identifier */
  id: string;

  /** Achievement name (e.g., "Hydration Hero") */
  name: string;

  /** Detailed description of how to unlock */
  description: string;

  /** Category this achievement belongs to */
  category: AchievementCategory;

  /** Rarity/difficulty level */
  rarity: AchievementRarity;

  /** Whether the user has unlocked this achievement */
  isUnlocked: boolean;

  /** Date when the achievement was unlocked */
  unlockedDate?: Date;

  /** Emoji or icon identifier for the achievement */
  icon: string;

  /** Points awarded for this achievement */
  points: number;

  /** Progress toward unlocking (0-1, where 1 = unlocked) */
  progress: number;

  /** Requirement to unlock (for display purposes) */
  requirement: string;

  /** Whether this is a repeatable achievement */
  isRepeatable: boolean;

  /** Number of times this achievement has been earned (for repeatable ones) */
  timesEarned?: number;
}

/**
 * User's achievement progress and statistics
 */
export interface AchievementProgress {
  /** User ID */
  userId: string;

  /** List of all achievements with unlock status */
  achievements: Achievement[];

  /** Total number of unlocked achievements */
  totalUnlocked: number;

  /** Total achievement points earned */
  totalPoints: number;

  /** Current user level (based on points) */
  level: number;

  /** Points needed for next level */
  pointsToNextLevel: number;

  /** Current streak days (consecutive days with activity) */
  currentStreak: number;

  /** Longest streak ever achieved */
  longestStreak: number;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T> {
  /** Whether the request was successful */
  success: boolean;

  /** Response data (if successful) */
  data?: T;

  /** Error message (if failed) */
  error?: string;

  /** Error code (if failed) */
  errorCode?: string;

  /** Response timestamp */
  timestamp: Date;
}

/**
 * AI Photo Analysis Response (from food recognition API)
 */
export interface AIFoodAnalysisResponse {
  /** Whether analysis was successful */
  success: boolean;

  /** Identified food name */
  foodName: string;

  /** Confidence score (0-1) */
  confidence: number;

  /** Estimated calories */
  calories: number;

  /** Macro-nutrient breakdown */
  macros: MacroNutrients;

  /** Alternative food matches (if confidence is low) */
  alternatives?: Array<{
    name: string;
    confidence: number;
    calories: number;
  }>;

  /** Processing time in milliseconds */
  processingTimeMs: number;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

/**
 * Date range for filtering/querying data
 */
export interface DateRange {
  startDate: Date;
  endDate: Date;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page: number;
  pageSize: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

// ============================================================================
// EXPORTS
// ============================================================================

export type {
  // Re-export all types for convenience
  SleepEntry,
  SleepStatistics,
  MealEntry,
  MealInputType,
  MacroNutrients,
  DailyMealSummary,
  WaterEntry,
  DailyWaterSummary,
  UserProfile,
  UserSettings,
  SubscriptionStatus,
  Achievement,
  AchievementCategory,
  AchievementRarity,
  AchievementProgress,
  ApiResponse,
  AIFoodAnalysisResponse,
  DateRange,
  PaginationParams,
  PaginatedResponse,
};