/**
 * Navigation Setup for Pillow Pal Planner
 * 
 * This file contains:
 * 1. App.tsx - Main application entry point with NavigationContainer
 * 2. Navigation type definitions
 * 3. Bottom Tab Navigator configuration
 */

import React, { useState, useEffect } from 'react';
import { SafeAreaView, StatusBar, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Import screen components (these would be in separate files)
// import HomeScreen from './screens/HomeScreen';
// import LogScreen from './screens/LogScreen';
// import StatsScreen from './screens/StatsScreen';

// Import types
import { UserProfile, SleepEntry, MealEntry, WaterEntry } from './types';

// ============================================================================
// NAVIGATION TYPE DEFINITIONS
// ============================================================================

/**
 * Root Bottom Tab Navigator Parameter List
 * 
 * Defines the routes and their parameters for the main tab navigator.
 * This ensures type safety when navigating between screens.
 */
export type RootTabParamList = {
  /** Home/Dashboard - Shows today's summary and quick actions */
  Home: undefined;
  
  /** Log - Main input screen for meals and water */
  Log: {
    /** Optional: Pre-select which tracker to show (sleep/meal/water) */
    initialTracker?: 'sleep' | 'meal' | 'water';
  };
  
  /** Stats - Historical data, graphs, and achievements */
  Stats: {
    /** Optional: Pre-select which tab to show (overview/achievements) */
    initialTab?: 'overview' | 'achievements';
  };
};

/**
 * Type helper for screen props
 * Usage: type HomeScreenProps = RootTabScreenProps<'Home'>
 */
export type RootTabScreenProps<T extends keyof RootTabParamList> = 
  BottomTabScreenProps<RootTabParamList, T>;

/**
 * Navigation prop type for use in components
 */
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootTabParamList {}
  }
}

// ============================================================================
// TAB BAR ICON COMPONENTS
// ============================================================================

/**
 * Custom icon component for tab bar
 * In production, use react-native-vector-icons or custom SVG icons
 */
interface TabIconProps {
  focused: boolean;
  color: string;
  size: number;
}

const HomeIcon: React.FC<TabIconProps> = ({ focused, color, size }) => (
  // Placeholder - replace with actual icon library
  <Text style={{ fontSize: size, color: color }}>
    {focused ? '🏠' : '🏡'}
  </Text>
);

const LogIcon: React.FC<TabIconProps> = ({ focused, color, size }) => (
  <Text style={{ fontSize: size, color: color }}>
    {focused ? '✏️' : '📝'}
  </Text>
);

const StatsIcon: React.FC<TabIconProps> = ({ focused, color, size }) => (
  <Text style={{ fontSize: size, color: color }}>
    {focused ? '📊' : '📈'}
  </Text>
);

// ============================================================================
// PLACEHOLDER SCREEN COMPONENTS
// ============================================================================
// These would typically be in separate files: screens/HomeScreen.tsx, etc.

import { View, Text, StyleSheet } from 'react-native';

/**
 * Home Screen - Today's Summary Dashboard
 */
const HomeScreen: React.FC<RootTabScreenProps<'Home'>> = ({ navigation }) => {
  return (
    <View style={styles.screen}>
      <Text style={styles.screenTitle}>🌟 Today's Summary</Text>
      <Text style={styles.screenSubtitle}>
        Your daily health dashboard
      </Text>
      {/* 
        In production, this would show:
        - Sleep schedule for tonight
        - Today's water progress
        - Today's meals and calories
        - Quick action buttons
        - Recent achievements
      */}
    </View>
  );
};

/**
 * Log Screen - Input screen for meals and water
 */
const LogScreen: React.FC<RootTabScreenProps<'Log'>> = ({ navigation, route }) => {
  const initialTracker = route.params?.initialTracker || 'meal';
  
  return (
    <View style={styles.screen}>
      <Text style={styles.screenTitle}>📝 Log Your Day</Text>
      <Text style={styles.screenSubtitle}>
        Track meals, water, and sleep
      </Text>
      {/* 
        In production, this would show:
        - Tab switcher for Sleep/Meals/Water
        - MealInputScreen component
        - WaterTracker component
        - SleepTracker component
      */}
    </View>
  );
};

/**
 * Stats Screen - Analytics and achievements
 */
const StatsScreen: React.FC<RootTabScreenProps<'Stats'>> = ({ navigation, route }) => {
  const initialTab = route.params?.initialTab || 'overview';
  
  return (
    <View style={styles.screen}>
      <Text style={styles.screenTitle}>📊 Your Stats</Text>
      <Text style={styles.screenSubtitle}>
        Progress, trends, and achievements
      </Text>
      {/* 
        In production, this would show:
        - Charts for sleep trends
        - Water intake history
        - Calorie tracking graphs
        - Achievement gallery
        - Streak counter
      */}
    </View>
  );
};

// ============================================================================
// TAB NAVIGATOR CONFIGURATION
// ============================================================================

const Tab = createBottomTabNavigator<RootTabParamList>();

/**
 * Main Tab Navigator Component
 */
const TabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        // Kawaii-themed tab bar styling
        tabBarActiveTintColor: '#9333EA', // Purple
        tabBarInactiveTintColor: '#94A3B8', // Gray
        tabBarStyle: {
          backgroundColor: 'white',
          borderTopWidth: 0,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        headerStyle: {
          backgroundColor: '#F8FAFC',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: '#E2E8F0',
        },
        headerTitleStyle: {
          fontSize: 20,
          fontWeight: 'bold',
          color: '#1E293B',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Today',
          tabBarIcon: HomeIcon,
          headerShown: false, // Custom header in screen
        }}
      />
      
      <Tab.Screen
        name="Log"
        component={LogScreen}
        options={{
          title: 'Log',
          tabBarIcon: LogIcon,
          headerShown: false,
        }}
      />
      
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{
          title: 'Stats',
          tabBarIcon: StatsIcon,
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
};

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

/**
 * Main App Component with NavigationContainer
 * 
 * This is the root component that sets up:
 * - React Navigation
 * - Gesture Handler
 * - Global state (in production, would use Redux/Context)
 * - Authentication flow
 */
const App: React.FC = () => {
  // Global state (in production, use Redux Toolkit or Context API)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Initialize app on mount
   * - Load user profile from storage
   * - Check authentication status
   * - Load cached data
   */
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // In production:
      // 1. Check if user is authenticated (AsyncStorage, Keychain)
      // 2. Load user profile from backend/local storage
      // 3. Check subscription status
      // 4. Load today's data
      
      // Simulated initialization
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock user profile
      const mockProfile: UserProfile = {
        userId: 'user_123',
        displayName: 'Kawaii User',
        email: 'user@example.com',
        dailySleepGoalMinutes: 480, // 8 hours
        dailyWaterGoalMl: 2000,
        dailyCalorieGoal: 2000,
        subscriptionStatus: 'free',
        isPremiumUser: false,
        trialDaysRemaining: 7,
        preferredUnits: 'metric',
        accountCreatedDate: new Date(),
        hasCompletedOnboarding: true,
        settings: {
          enableReminders: true,
          enableAchievementNotifications: true,
          theme: 'auto',
          enableAnimations: true,
          defaultWaterVolumeMl: 250,
        },
      };
      
      setUserProfile(mockProfile);
    } catch (error) {
      console.error('Error initializing app:', error);
      // Handle initialization error (show error screen, retry, etc.)
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading screen while initializing
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingEmoji}>🌙</Text>
        <Text style={styles.loadingText}>Loading your cozy space...</Text>
      </View>
    );
  }

  // Show onboarding if user hasn't completed it
  if (userProfile && !userProfile.hasCompletedOnboarding) {
    // return <OnboardingFlow />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#F8FAFC"
        />
        
        <NavigationContainer>
          <TabNavigator />
        </NavigationContainer>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

// ============================================================================
// STYLES
// ============================================================================

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#9333EA',
    fontWeight: '600',
  },
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  screenTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
  },
  screenSubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
  },
});

export default App;

// ============================================================================
// USAGE EXAMPLES
// ============================================================================

/**
 * Example: Navigating from one screen to another
 * 
 * // In HomeScreen.tsx
 * const HomeScreen: React.FC<RootTabScreenProps<'Home'>> = ({ navigation }) => {
 *   const handleGoToLog = () => {
 *     navigation.navigate('Log', { initialTracker: 'water' });
 *   };
 * 
 *   return (
 *     <TouchableOpacity onPress={handleGoToLog}>
 *       <Text>Log Water</Text>
 *     </TouchableOpacity>
 *   );
 * };
 */

/**
 * Example: Accessing route parameters
 * 
 * // In LogScreen.tsx
 * const LogScreen: React.FC<RootTabScreenProps<'Log'>> = ({ route }) => {
 *   const initialTracker = route.params?.initialTracker || 'meal';
 *   
 *   // Use initialTracker to determine which tab to show
 * };
 */