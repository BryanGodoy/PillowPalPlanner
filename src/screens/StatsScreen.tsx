/**
 * StatsScreen.tsx - Statistics and Insights Dashboard
 * 
 * This screen provides users with:
 * - Visual data analysis through charts
 * - Achievement progress and unlocked badges
 * - Personalized recommendations based on behavior patterns
 * - Summary metrics and trends
 * 
 * Uses data from dataService.fetchUserMetrics() and achievementService
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { RootTabScreenProps } from './navigation/types';
import { DataService } from './services/dataService';
import { AchievementService } from './services/achievementService';
import {
  SleepEntry,
  WaterEntry,
  MealEntry,
  Achievement,
  AchievementProgress,
  UserProfile,
} from './types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 40;

interface StatsScreenProps extends RootTabScreenProps<'Stats'> {
  /** User profile with goals and preferences */
  userProfile: UserProfile;
}

/**
 * StatsScreen - Main Statistics and Insights Component
 */
const StatsScreen: React.FC<StatsScreenProps> = ({ route, navigation, userProfile }) => {
  // State management
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'achievements'>(
    route.params?.initialTab || 'overview'
  );
  
  // Data state
  const [historicalSleep, setHistoricalSleep] = useState<SleepEntry[]>([]);
  const [historicalWater, setHistoricalWater] = useState<WaterEntry[]>([]);
  const [historicalMeals, setHistoricalMeals] = useState<MealEntry[]>([]);
  const [achievementProgress, setAchievementProgress] = useState<AchievementProgress | null>(null);
  const [recommendation, setRecommendation] = useState<string>('');

  /**
   * Fetch all necessary data on component mount
   */
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setIsLoading(true);

      // Fetch historical metrics (last 30 days)
      const metrics = await DataService.fetchUserMetrics(userProfile.userId, 30);
      setHistoricalSleep(metrics.historicalSleep);
      setHistoricalWater(metrics.historicalWater);
      setHistoricalMeals(metrics.historicalMeals);

      // Fetch achievement progress
      const achievements = await DataService.fetchAchievementProgress(userProfile.userId);
      setAchievementProgress(achievements);

      // Generate personalized recommendation
      const rec = generateRecommendation({
        sleepEntries: metrics.historicalSleep,
        waterEntries: metrics.historicalWater,
        mealEntries: metrics.historicalMeals,
        userProfile,
      });
      setRecommendation(rec);

    } catch (error) {
      console.error('Error fetching stats data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Calculate summary metrics
   */
  const calculateSummaryMetrics = () => {
    // Average sleep (last 7 days)
    const last7DaysSleep = historicalSleep.slice(-7);
    const avgSleepMinutes = last7DaysSleep.length > 0
      ? last7DaysSleep.reduce((sum, entry) => sum + entry.durationMinutes, 0) / last7DaysSleep.length
      : 0;
    const avgSleepHours = (avgSleepMinutes / 60).toFixed(1);

    // Total water consumed (lifetime)
    const totalWaterMl = historicalWater.reduce((sum, entry) => sum + entry.volumeMl, 0);
    const totalWaterLiters = (totalWaterMl / 1000).toFixed(1);

    // Total meals logged
    const totalMeals = historicalMeals.length;

    return {
      avgSleepHours,
      totalWaterLiters,
      totalMeals,
    };
  };

  const summaryMetrics = calculateSummaryMetrics();

  // Show loading state
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#9333EA" />
        <Text style={styles.loadingText}>Loading your insights... 📊</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 Your Stats</Text>
        <Text style={styles.headerSubtitle}>Progress, trends, and achievements</Text>
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'overview' && styles.tabActive]}
          onPress={() => setActiveTab('overview')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, activeTab === 'overview' && styles.tabTextActive]}>
            Overview
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'achievements' && styles.tabActive]}
          onPress={() => setActiveTab('achievements')}
          activeOpacity={0.7}
        >
          <Text style={[styles.tabText, activeTab === 'achievements' && styles.tabTextActive]}>
            Achievements
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'overview' ? (
          <OverviewTab
            historicalSleep={historicalSleep}
            historicalWater={historicalWater}
            summaryMetrics={summaryMetrics}
            recommendation={recommendation}
            userProfile={userProfile}
          />
        ) : (
          <AchievementsTab
            achievementProgress={achievementProgress}
          />
        )}
      </ScrollView>
    </View>
  );
};

// ============================================================================
// OVERVIEW TAB COMPONENT
// ============================================================================

interface OverviewTabProps {
  historicalSleep: SleepEntry[];
  historicalWater: WaterEntry[];
  summaryMetrics: {
    avgSleepHours: string;
    totalWaterLiters: string;
    totalMeals: number;
  };
  recommendation: string;
  userProfile: UserProfile;
}

const OverviewTab: React.FC<OverviewTabProps> = ({
  historicalSleep,
  historicalWater,
  summaryMetrics,
  recommendation,
  userProfile,
}) => {
  return (
    <>
      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <SummaryCard
          icon="😴"
          value={summaryMetrics.avgSleepHours}
          unit="hours"
          label="Avg Sleep (7d)"
          color="#9333EA"
        />
        <SummaryCard
          icon="💧"
          value={summaryMetrics.totalWaterLiters}
          unit="liters"
          label="Total Water"
          color="#06B6D4"
        />
        <SummaryCard
          icon="🍽️"
          value={summaryMetrics.totalMeals.toString()}
          unit="meals"
          label="Meals Logged"
          color="#EA580C"
        />
      </View>

      {/* Personalized Recommendation */}
      <RecommendationCard recommendation={recommendation} />

      {/* Sleep Chart */}
      <ChartCard
        title="Weekly Sleep Duration"
        subtitle="Your sleep patterns over the last 7 days"
        icon="🌙"
      >
        <SleepChart sleepEntries={historicalSleep.slice(-7)} />
      </ChartCard>

      {/* Water Chart */}
      <ChartCard
        title="Monthly Water Intake"
        subtitle="Daily water consumption over the last 30 days"
        icon="💧"
      >
        <WaterChart
          waterEntries={historicalWater}
          goalMl={userProfile.dailyWaterGoalMl}
        />
      </ChartCard>

      {/* Streak Counter */}
      <View style={styles.streakCard}>
        <Text style={styles.streakEmoji}>🔥</Text>
        <Text style={styles.streakValue}>7 Days</Text>
        <Text style={styles.streakLabel}>Current Streak</Text>
        <Text style={styles.streakSubtext}>
          Keep logging daily to maintain your streak!
        </Text>
      </View>
    </>
  );
};

// ============================================================================
// ACHIEVEMENTS TAB COMPONENT
// ============================================================================

interface AchievementsTabProps {
  achievementProgress: AchievementProgress | null;
}

const AchievementsTab: React.FC<AchievementsTabProps> = ({ achievementProgress }) => {
  if (!achievementProgress) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyStateText}>No achievement data available</Text>
      </View>
    );
  }

  const recentlyUnlocked = AchievementService.getRecentlyUnlocked(achievementProgress);
  const almostUnlocked = AchievementService.getAlmostUnlocked(achievementProgress);
  const completionPercentage = AchievementService.getCompletionPercentage(achievementProgress);

  return (
    <>
      {/* Level & Points Card */}
      <View style={styles.levelCard}>
        <View style={styles.levelHeader}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelBadgeText}>Level {achievementProgress.level}</Text>
          </View>
          <Text style={styles.levelPoints}>{achievementProgress.totalPoints} pts</Text>
        </View>
        
        <View style={styles.levelProgressContainer}>
          <View style={styles.levelProgressBar}>
            <View
              style={[
                styles.levelProgressFill,
                {
                  width: `${Math.min(
                    ((achievementProgress.totalPoints % 100) / 100) * 100,
                    100
                  )}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.levelProgressText}>
            {achievementProgress.pointsToNextLevel} pts to Level {achievementProgress.level + 1}
          </Text>
        </View>

        <View style={styles.levelStats}>
          <View style={styles.levelStatItem}>
            <Text style={styles.levelStatValue}>
              {achievementProgress.totalUnlocked}
            </Text>
            <Text style={styles.levelStatLabel}>Unlocked</Text>
          </View>
          <View style={styles.levelStatDivider} />
          <View style={styles.levelStatItem}>
            <Text style={styles.levelStatValue}>
              {completionPercentage.toFixed(0)}%
            </Text>
            <Text style={styles.levelStatLabel}>Complete</Text>
          </View>
          <View style={styles.levelStatDivider} />
          <View style={styles.levelStatItem}>
            <Text style={styles.levelStatValue}>
              {achievementProgress.currentStreak}
            </Text>
            <Text style={styles.levelStatLabel}>Day Streak</Text>
          </View>
        </View>
      </View>

      {/* Recently Unlocked Achievements */}
      {recentlyUnlocked.length > 0 && (
        <View style={styles.achievementSection}>
          <Text style={styles.achievementSectionTitle}>
            🎉 Recently Unlocked
          </Text>
          {recentlyUnlocked.map((achievement) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              showProgress={false}
            />
          ))}
        </View>
      )}

      {/* Almost Unlocked (In Progress) */}
      {almostUnlocked.length > 0 && (
        <View style={styles.achievementSection}>
          <Text style={styles.achievementSectionTitle}>
            ⭐ Almost There!
          </Text>
          {almostUnlocked.map((achievement) => (
            <AchievementCard
              key={achievement.id}
              achievement={achievement}
              showProgress={true}
            />
          ))}
        </View>
      )}

      {/* All Achievements by Category */}
      <View style={styles.achievementSection}>
        <Text style={styles.achievementSectionTitle}>
          🏆 All Achievements
        </Text>
        {['water', 'sleep', 'meals', 'streak', 'milestone'].map((category) => {
          const categoryAchievements = AchievementService.getAchievementsByCategory(
            achievementProgress,
            category as any
          );
          
          if (categoryAchievements.length === 0) return null;

          return (
            <View key={category} style={styles.categoryContainer}>
              <Text style={styles.categoryTitle}>
                {getCategoryIcon(category)} {getCategoryName(category)}
              </Text>
              {categoryAchievements.map((achievement) => (
                <AchievementCard
                  key={achievement.id}
                  achievement={achievement}
                  showProgress={!achievement.isUnlocked}
                />
              ))}
            </View>
          );
        })}
      </View>
    </>
  );
};

// ============================================================================
// RECOMMENDATION ENGINE
// ============================================================================

interface UserMetrics {
  sleepEntries: SleepEntry[];
  waterEntries: WaterEntry[];
  mealEntries: MealEntry[];
  userProfile: UserProfile;
}

/**
 * Generate personalized recommendation based on user behavior
 * 
 * This function analyzes the user's historical data and provides
 * actionable, encouraging recommendations in a kawaii/moe style.
 */
function generateRecommendation(metrics: UserMetrics): string {
  const { sleepEntries, waterEntries, mealEntries, userProfile } = metrics;

  // Calculate last 7 days of sleep
  const last7DaysSleep = sleepEntries.slice(-7);
  const avgSleepMinutes = last7DaysSleep.length > 0
    ? last7DaysSleep.reduce((sum, entry) => sum + entry.durationMinutes, 0) / last7DaysSleep.length
    : 0;
  const avgSleepHours = avgSleepMinutes / 60;

  /**
   * RECOMMENDATION 1: Sleep Quality
   * 
   * Logic: If average sleep is less than 7 hours, suggest earlier bedtime
   */
  if (avgSleepHours < 7 && avgSleepHours > 0) {
    return "💤 Your sleep buddy noticed you're getting less than 7 hours! Try setting your bedtime 30 minutes earlier for a cozy week. Sweet dreams await! 🌙✨";
  }

  /**
   * RECOMMENDATION 2: Water Intake Consistency
   * 
   * Logic: Check how many days in the last 7 the user missed their water goal
   */
  const last7Days = [...Array(7)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    return date;
  });

  let missedWaterGoalCount = 0;
  last7Days.forEach((day) => {
    const dayStart = new Date(day);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);

    const dayWater = waterEntries.filter(
      (entry) => entry.timestamp >= dayStart && entry.timestamp <= dayEnd
    );
    const totalWater = dayWater.reduce((sum, entry) => sum + entry.volumeMl, 0);

    if (totalWater < userProfile.dailyWaterGoalMl) {
      missedWaterGoalCount++;
    }
  });

  if (missedWaterGoalCount >= 3) {
    return "💧 Your Water Buddy needs more love! You've missed your hydration goal a few times this week. Let's fill up the bottle every 2 hours today. You've got this! 🌊";
  }

  /**
   * RECOMMENDATION 3: AI Feature Usage (Premium Users)
   * 
   * Logic: If premium user hasn't used AI meal logging in 30 days, remind them
   */
  if (userProfile.isPremiumUser) {
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    const recentAIMeals = mealEntries.filter(
      (meal) => meal.type === 'ai-photo' && meal.timestamp >= last30Days
    );

    if (recentAIMeals.length === 0 && mealEntries.length > 0) {
      return "🤖✨ Don't forget to use your AI Chef to scan that yummy meal! It's the fastest way to log nutrition. Just snap and go! 📸";
    }
  }

  /**
   * RECOMMENDATION 4: Excellent Performance - Positive Reinforcement
   * 
   * Logic: If user is doing well across all metrics, celebrate their success
   */
  if (avgSleepHours >= 7.5 && missedWaterGoalCount <= 1) {
    return "⭐ You're absolutely crushing it! Your sleep is on point and you're staying hydrated like a champ. Keep up the amazing work, superstar! 🌟💪";
  }

  /**
   * RECOMMENDATION 5: Meal Logging Encouragement
   * 
   * Logic: If user has very few meal logs, encourage consistent logging
   */
  const last7DaysMeals = mealEntries.filter((meal) => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return meal.timestamp >= sevenDaysAgo;
  });

  if (last7DaysMeals.length < 7) {
    return "🍽️ Tracking meals helps you reach your goals! Try logging at least one meal a day this week. Your Happy Tummy Log is here to help! 🌈";
  }

  /**
   * DEFAULT: General Encouragement
   */
  return "🌸 You're doing great! Keep up your healthy habits and remember: small steps lead to big changes. We're cheering for you! 💖";
}

// ============================================================================
// CHART COMPONENTS
// ============================================================================

/**
 * Sleep Chart - Line chart showing sleep duration over 7 days
 */
const SleepChart: React.FC<{ sleepEntries: SleepEntry[] }> = ({ sleepEntries }) => {
  // Prepare data for last 7 days
  const labels = sleepEntries.map((entry) => {
    const date = new Date(entry.creationDate);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  });

  const data = sleepEntries.map((entry) => entry.durationMinutes / 60); // Convert to hours

  return (
    <LineChart
      data={{
        labels: labels.length > 0 ? labels : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
          {
            data: data.length > 0 ? data : [7, 6.5, 8, 7.5, 6, 7, 8],
          },
        ],
      }}
      width={CHART_WIDTH - 40}
      height={200}
      chartConfig={{
        backgroundColor: '#F3E8FF',
        backgroundGradientFrom: '#F3E8FF',
        backgroundGradientTo: '#FAF5FF',
        decimalPlaces: 1,
        color: (opacity = 1) => `rgba(147, 51, 234, ${opacity})`,
        labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
        style: {
          borderRadius: 16,
        },
        propsForDots: {
          r: '6',
          strokeWidth: '2',
          stroke: '#9333EA',
        },
      }}
      bezier
      style={styles.chart}
    />
  );
};

/**
 * Water Chart - Bar chart showing daily water intake over 30 days
 */
const WaterChart: React.FC<{ waterEntries: WaterEntry[]; goalMl: number }> = ({
  waterEntries,
  goalMl,
}) => {
  // Aggregate water by day for last 7 days
  const last7Days = [...Array(7)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date;
  });

  const labels = last7Days.map((date) =>
    date.toLocaleDateString('en-US', { weekday: 'short' })
  );

  const data = last7Days.map((day) => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);

    const dayWater = waterEntries.filter(
      (entry) => entry.timestamp >= dayStart && entry.timestamp <= dayEnd
    );
    const totalMl = dayWater.reduce((sum, entry) => sum + entry.volumeMl, 0);
    return totalMl / 1000; // Convert to liters
  });

  return (
    <BarChart
      data={{
        labels,
        datasets: [
          {
            data: data.length > 0 ? data : [1.5, 2.0, 1.8, 2.2, 1.9, 2.1, 2.0],
          },
        ],
      }}
      width={CHART_WIDTH - 40}
      height={200}
      chartConfig={{
        backgroundColor: '#E0F2FE',
        backgroundGradientFrom: '#E0F2FE',
        backgroundGradientTo: '#F0F9FF',
        decimalPlaces: 1,
        color: (opacity = 1) => `rgba(6, 182, 212, ${opacity})`,
        labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
        style: {
          borderRadius: 16,
        },
      }}
      style={styles.chart}
      showValuesOnTopOfBars
      fromZero
    />
  );
};

// ============================================================================
// UTILITY COMPONENTS
// ============================================================================

/**
 * Summary Card - Small stat card for key metrics
 */
interface SummaryCardProps {
  icon: string;
  value: string;
  unit: string;
  label: string;
  color: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ icon, value, unit, label, color }) => (
  <View style={styles.summaryCard}>
    <Text style={styles.summaryIcon}>{icon}</Text>
    <View style={styles.summaryTextContainer}>
      <Text style={[styles.summaryValue, { color }]}>
        {value}
        <Text style={styles.summaryUnit}> {unit}</Text>
      </Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  </View>
);

/**
 * Recommendation Card - Personalized advice card
 */
const RecommendationCard: React.FC<{ recommendation: string }> = ({ recommendation }) => (
  <View style={styles.recommendationCard}>
    <View style={styles.recommendationHeader}>
      <Text style={styles.recommendationIcon}>💡</Text>
      <Text style={styles.recommendationTitle}>Your Daily Tip</Text>
    </View>
    <Text style={styles.recommendationText}>{recommendation}</Text>
  </View>
);

/**
 * Chart Card - Container for charts
 */
interface ChartCardProps {
  title: string;
  subtitle: string;
  icon: string;
  children: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({ title, subtitle, icon, children }) => (
  <View style={styles.chartCard}>
    <View style={styles.chartHeader}>
      <Text style={styles.chartIcon}>{icon}</Text>
      <View style={styles.chartHeaderText}>
        <Text style={styles.chartTitle}>{title}</Text>
        <Text style={styles.chartSubtitle}>{subtitle}</Text>
      </View>
    </View>
    {children}
  </View>
);

/**
 * Achievement Card - Individual achievement display
 */
interface AchievementCardProps {
  achievement: Achievement;
  showProgress: boolean;
}

const AchievementCard: React.FC<AchievementCardProps> = ({ achievement, showProgress }) => {
  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return '#94A3B8';
      case 'rare': return '#3B82F6';
      case 'epic': return '#9333EA';
      case 'legendary': return '#F59E0B';
      default: return '#64748B';
    }
  };

  return (
    <View style={[
      styles.achievementCard,
      !achievement.isUnlocked && styles.achievementCardLocked,
    ]}>
      <Text style={styles.achievementIcon}>{achievement.icon}</Text>
      <View style={styles.achievementContent}>
        <View style={styles.achievementHeader}>
          <Text style={styles.achievementName}>{achievement.name}</Text>
          <View style={[
            styles.achievementRarityBadge,
            { backgroundColor: getRarityColor(achievement.rarity) },
          ]}>
            <Text style={styles.achievementRarityText}>
              {achievement.rarity.toUpperCase()}
            </Text>
          </View>
        </View>
        <Text style={styles.achievementDescription}>{achievement.description}</Text>
        {showProgress && (
          <View style={styles.achievementProgressContainer}>
            <View style={styles.achievementProgressBar}>
              <View
                style={[
                  styles.achievementProgressFill,
                  { width: `${achievement.progress * 100}%` },
                ]}
              />
            </View>
            <Text style={styles.achievementProgressText}>
              {(achievement.progress * 100).toFixed(0)}%
            </Text>
          </View>
        )}
        <Text style={styles.achievementPoints}>+{achievement.points} points</Text>
      </View>
    </View>
  );
};

// Helper functions
const getCategoryIcon = (category: string): string => {
  const icons: Record<string, string> = {
    water: '💧',
    sleep: '😴',
    meals: '🍽️',
    streak: '🔥',
    milestone: '🎯',
  };
  return icons[category] || '⭐';
};

const getCategoryName = (category: string): string => {
  const names: Record<string, string> = {
    water: 'Hydration',
    sleep: 'Sleep',
    meals: 'Nutrition',
    streak: 'Streaks',
    milestone: 'Milestones',
  };
  return names[category] || category;
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#9333EA',
    fontWeight: '600',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748B',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'white',
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#9333EA',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  tabTextActive: {
    color: 'white',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  summaryTextContainer: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  summaryUnit: {
    fontSize: 12,
    fontWeight: 'normal',
    opacity: 0.7,
  },
  summaryLabel: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 4,
    textAlign: 'center',
  },
  recommendationCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#FDE047',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  recommendationIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  recommendationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#92400E',
  },
  recommendationText: {
    fontSize: 15,
    color: '#78350F',
    lineHeight: 22,
  },
  chartCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  chartHeaderText: {
    flex: 1,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 2,
  },
  chartSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
  },
  chart: {
    borderRadius: 16,
    marginVertical: 8,
  },
  streakCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  streakEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  streakValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#F97316',
    marginBottom: 4,
  },
  streakLabel: {
    fontSize: 16,
    color: '#64748B',
    marginBottom: 8,
  },
  streakSubtext: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  levelCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  levelBadge: {
    backgroundColor: '#9333EA',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  levelBadgeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  levelPoints: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#9333EA',
  },
  levelProgressContainer: {
    marginBottom: 16,
  },
  levelProgressBar: {
    height: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  levelProgressFill: {
    height: '100%',
    backgroundColor: '#9333EA',
  },
  levelProgressText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
  },
  levelStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  levelStatItem: {
    alignItems: 'center',
  },
  levelStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  levelStatLabel: {
    fontSize: 11,
    color: '#94A3B8',
    marginTop: 4,
  },
  levelStatDivider: {
    width: 1,
    backgroundColor: '#E2E8F0',
  },
  achievementSection: {
    marginBottom: 24,
  },
  achievementSectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  categoryContainer: {
    marginBottom: 20,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
  },
  achievementCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  achievementCardLocked: {
    opacity: 0.6,
  },
  achievementIcon: {
    fontSize: 40,
    marginRight: 16,
  },
  achievementContent: {
    flex: 1,
  },
  achievementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  achievementName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    flex: 1,
  },
  achievementRarityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  achievementRarityText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: 'white',
  },
  achievementDescription: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 8,
    lineHeight: 18,
  },
  achievementProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  achievementProgressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    overflow: 'hidden',
    marginRight: 8,
  },
  achievementProgressFill: {
    height: '100%',
    backgroundColor: '#9333EA',
  },
  achievementProgressText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#9333EA',
  },
  achievementPoints: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F59E0B',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#94A3B8',
  },
});

export default StatsScreen;