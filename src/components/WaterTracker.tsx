import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { WaterEntry, UserProfile } from './types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BOTTLE_WIDTH = 120;
const BOTTLE_HEIGHT = 280;
const DEFAULT_WATER_AMOUNT = 250; // ml

interface WaterTrackerProps {
  /** User profile containing water goal */
  userProfile: UserProfile;
  
  /** Today's water entries */
  todayEntries: WaterEntry[];
  
  /** Callback when user adds water */
  onAddWater: (volumeMl: number) => void;
  
  /** Callback when achievement is earned */
  onAchievementEarned?: (achievementId: string) => void;
}

/**
 * WaterTracker - The Refreshment Buddy
 * 
 * A kawaii water tracking component featuring an animated bottle
 * that fills up as the user logs water intake throughout the day.
 */
const WaterTracker: React.FC<WaterTrackerProps> = ({
  userProfile,
  todayEntries,
  onAddWater,
  onAchievementEarned,
}) => {
  // Calculate total water consumed today
  const totalWaterMl = todayEntries.reduce((sum, entry) => sum + entry.volumeMl, 0);
  const goalMl = userProfile.dailyWaterGoalMl;
  const percentageComplete = Math.min((totalWaterMl / goalMl) * 100, 100);
  const isGoalMet = totalWaterMl >= goalMl;

  // Animation values
  const fillHeight = useSharedValue(0);
  const sparkleScale = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const celebrationOpacity = useSharedValue(0);

  /**
   * Update fill animation when water amount changes
   */
  useEffect(() => {
    const targetHeight = (percentageComplete / 100) * (BOTTLE_HEIGHT - 40);
    fillHeight.value = withSpring(targetHeight, {
      damping: 15,
      stiffness: 100,
    });

    // Show celebration when goal is met
    if (isGoalMet && percentageComplete === 100) {
      celebrationOpacity.value = withSequence(
        withTiming(1, { duration: 300 }),
        withTiming(1, { duration: 2000 }),
        withTiming(0, { duration: 500 })
      );
      
      // Notify about achievement
      if (onAchievementEarned) {
        onAchievementEarned('water_hero_daily');
      }
    }
  }, [totalWaterMl, percentageComplete]);

  /**
   * Animated styles for water fill
   */
  const fillStyle = useAnimatedStyle(() => ({
    height: fillHeight.value,
  }));

  /**
   * Animated styles for sparkle effect
   */
  const sparkleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sparkleScale.value }],
    opacity: sparkleScale.value,
  }));

  /**
   * Animated styles for button press feedback
   */
  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  /**
   * Animated styles for celebration overlay
   */
  const celebrationStyle = useAnimatedStyle(() => ({
    opacity: celebrationOpacity.value,
  }));

  /**
   * Handle quick log button press
   */
  const handleQuickLog = () => {
    // Button press animation
    buttonScale.value = withSequence(
      withTiming(0.9, { duration: 100 }),
      withSpring(1, { damping: 10, stiffness: 200 })
    );

    // Sparkle animation
    sparkleScale.value = withSequence(
      withTiming(1.5, { duration: 300, easing: Easing.out(Easing.cubic) }),
      withTiming(0, { duration: 200 })
    );

    // Call parent callback to add water
    onAddWater(DEFAULT_WATER_AMOUNT);
  };

  /**
   * Get bottle face expression based on fill percentage
   */
  const getBottleFace = (): { eyes: string; mouth: string } => {
    if (percentageComplete >= 100) {
      return { eyes: '✧ ✧', mouth: '◡' }; // Very happy
    } else if (percentageComplete >= 75) {
      return { eyes: '• •', mouth: '◡' }; // Happy
    } else if (percentageComplete >= 50) {
      return { eyes: '• •', mouth: '‿' }; // Content
    } else if (percentageComplete >= 25) {
      return { eyes: '• •', mouth: '–' }; // Neutral
    } else {
      return { eyes: '• •', mouth: '⌓' }; // Thirsty
    }
  };

  const face = getBottleFace();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>💧 Refreshment Buddy</Text>
        <Text style={styles.headerSubtitle}>
          Stay hydrated and earn rewards! ✨
        </Text>
      </View>

      {/* Kawaii Water Bottle */}
      <View style={styles.bottleContainer}>
        {/* Bottle Cap */}
        <View style={styles.bottleCap} />

        {/* Main Bottle Body */}
        <View style={styles.bottle}>
          {/* Water Fill Animation */}
          <Animated.View style={[styles.waterFill, fillStyle]}>
            {/* Wave Effect at Top of Water */}
            <View style={styles.wave} />
          </Animated.View>

          {/* Kawaii Face Overlay */}
          <View style={styles.faceContainer}>
            <Text style={styles.eyes}>{face.eyes}</Text>
            <Text style={styles.mouth}>{face.mouth}</Text>
          </View>

          {/* Sparkle Effect on Button Press */}
          <Animated.View style={[styles.sparkleContainer, sparkleStyle]}>
            <Text style={styles.sparkle}>✨</Text>
          </Animated.View>
        </View>

        {/* Bottle Base */}
        <View style={styles.bottleBase} />
      </View>

      {/* Progress Statistics */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>
            {totalWaterMl}
            <Text style={styles.statUnit}> ml</Text>
          </Text>
          <Text style={styles.statLabel}>Today's Total</Text>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statBox}>
          <Text style={styles.statValue}>
            {goalMl}
            <Text style={styles.statUnit}> ml</Text>
          </Text>
          <Text style={styles.statLabel}>Daily Goal</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBackground}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${percentageComplete}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {percentageComplete.toFixed(0)}% Complete
        </Text>
      </View>

      {/* Quick Log Button */}
      <Animated.View style={buttonAnimatedStyle}>
        <TouchableOpacity
          style={[
            styles.quickLogButton,
            isGoalMet && styles.quickLogButtonDisabled,
          ]}
          onPress={handleQuickLog}
          disabled={isGoalMet}
          activeOpacity={0.7}
        >
          <Text style={styles.quickLogButtonText}>
            {isGoalMet ? '🎊 Goal Reached!' : `+ ${DEFAULT_WATER_AMOUNT} ml`}
          </Text>
          {!isGoalMet && (
            <Text style={styles.quickLogButtonSubtext}>Tap to log water</Text>
          )}
        </TouchableOpacity>
      </Animated.View>

      {/* Encouraging Message */}
      <View style={styles.messageContainer}>
        {percentageComplete < 25 && (
          <Text style={styles.encouragementText}>
            🌱 Let's start hydrating!
          </Text>
        )}
        {percentageComplete >= 25 && percentageComplete < 50 && (
          <Text style={styles.encouragementText}>
            💪 Great start! Keep going!
          </Text>
        )}
        {percentageComplete >= 50 && percentageComplete < 75 && (
          <Text style={styles.encouragementText}>
            ⭐ You're halfway there!
          </Text>
        )}
        {percentageComplete >= 75 && percentageComplete < 100 && (
          <Text style={styles.encouragementText}>
            🔥 Almost there! So close!
          </Text>
        )}
        {percentageComplete >= 100 && (
          <Text style={styles.encouragementText}>
            👑 Amazing! You're a hydration hero!
          </Text>
        )}
      </View>

      {/* Achievement Celebration Overlay */}
      {isGoalMet && (
        <Animated.View style={[styles.celebrationOverlay, celebrationStyle]}>
          <View style={styles.celebrationCard}>
            <Text style={styles.celebrationEmoji}>🏆</Text>
            <Text style={styles.celebrationTitle}>
              Achievement Unlocked!
            </Text>
            <Text style={styles.celebrationSubtitle}>
              Hydration Hero - Drank 2000ml today!
            </Text>
          </View>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E0F2FE', // Light cyan background
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0891B2', // Cyan
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#67E8F9', // Light cyan
  },
  bottleContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  bottleCap: {
    width: 60,
    height: 20,
    backgroundColor: '#06B6D4', // Cyan
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 2,
    borderColor: '#0891B2',
    marginBottom: -2,
    zIndex: 10,
  },
  bottle: {
    width: BOTTLE_WIDTH,
    height: BOTTLE_HEIGHT,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    borderWidth: 4,
    borderColor: '#06B6D4',
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  waterFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#67E8F9',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  wave: {
    position: 'absolute',
    top: -2,
    left: 0,
    right: 0,
    height: 8,
    backgroundColor: '#22D3EE',
    borderRadius: 4,
  },
  bottleBase: {
    width: BOTTLE_WIDTH + 20,
    height: 12,
    backgroundColor: '#06B6D4',
    borderRadius: 6,
    marginTop: -2,
  },
  faceContainer: {
    position: 'absolute',
    top: '40%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 100,
  },
  eyes: {
    fontSize: 24,
    color: '#0C4A6E',
    letterSpacing: 8,
    marginBottom: 8,
  },
  mouth: {
    fontSize: 32,
    color: '#0C4A6E',
  },
  sparkleContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  sparkle: {
    fontSize: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0891B2',
  },
  statUnit: {
    fontSize: 16,
    fontWeight: 'normal',
    color: '#67E8F9',
  },
  statLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 20,
  },
  progressBarContainer: {
    marginBottom: 20,
  },
  progressBarBackground: {
    height: 12,
    backgroundColor: '#E0F2FE',
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#BAE6FD',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#06B6D4',
    borderRadius: 4,
  },
  progressText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#0891B2',
    marginTop: 8,
  },
  quickLogButton: {
    backgroundColor: '#06B6D4',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  quickLogButtonDisabled: {
    backgroundColor: '#A5F3FC',
  },
  quickLogButtonText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
  },
  quickLogButtonSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
  },
  messageContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  encouragementText: {
    fontSize: 16,
    color: '#0891B2',
    fontWeight: '600',
    textAlign: 'center',
  },
  celebrationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  celebrationCard: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
    maxWidth: SCREEN_WIDTH - 80,
  },
  celebrationEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  celebrationTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0891B2',
    marginBottom: 8,
  },
  celebrationSubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
  },
});

export default WaterTracker;