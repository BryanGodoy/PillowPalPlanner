import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MealEntry, UserProfile, MacroNutrients } from './types';

interface MealInputScreenProps {
  /** User profile containing premium status */
  userProfile: UserProfile;
  
  /** Today's meal entries */
  todayMeals: MealEntry[];
  
  /** Callback when meal is logged */
  onMealLogged: (meal: MealEntry) => void;
  
  /** Callback to show premium modal */
  onShowPremiumModal: () => void;
}

/**
 * MealInputScreen - The Happy Tummy Log
 * 
 * Main input screen for logging meals with clear Free vs Premium distinction.
 * Free users can manually log meals, Premium users get AI photo recognition.
 */
const MealInputScreen: React.FC<MealInputScreenProps> = ({
  userProfile,
  todayMeals,
  onMealLogged,
  onShowPremiumModal,
}) => {
  // State for manual input
  const [foodName, setFoodName] = useState<string>('');
  const [isLoadingCalories, setIsLoadingCalories] = useState<boolean>(false);
  
  // State for AI photo feature
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState<boolean>(false);

  /**
   * Calculate total calories for today
   */
  const totalCalories = todayMeals.reduce((sum, meal) => sum + meal.calories, 0);
  const calorieGoal = userProfile.dailyCalorieGoal || 2000;
  const caloriePercentage = Math.min((totalCalories / calorieGoal) * 100, 100);

  /**
   * Fetch calorie information from Nutritionix API (FREE Feature)
   * 
   * In production, integrate with actual API:
   * https://www.nutritionix.com/business/api
   */
  const fetchCaloriesFromNutritionix = async (
    foodText: string
  ): Promise<{ calories: number; foodName: string }> => {
    // Placeholder for API integration
    // const response = await fetch('https://trackapi.nutritionix.com/v2/natural/nutrients', {
    //   method: 'POST',
    //   headers: {
    //     'Content-Type': 'application/json',
    //     'x-app-id': 'YOUR_APP_ID',
    //     'x-app-key': 'YOUR_API_KEY',
    //   },
    //   body: JSON.stringify({ query: foodText }),
    // });
    // const data = await response.json();
    // return { calories: data.foods[0].nf_calories, foodName: data.foods[0].food_name };

    // Simulated API response for demo
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simple calorie estimation based on common foods
        const lowerFood = foodText.toLowerCase();
        let calories = 200; // Default estimate

        if (lowerFood.includes('salad')) calories = 150;
        else if (lowerFood.includes('burger')) calories = 550;
        else if (lowerFood.includes('pizza')) calories = 285;
        else if (lowerFood.includes('chicken')) calories = 335;
        else if (lowerFood.includes('rice')) calories = 206;
        else if (lowerFood.includes('pasta')) calories = 220;
        else if (lowerFood.includes('oatmeal')) calories = 150;
        else if (lowerFood.includes('toast')) calories = 80;
        else if (lowerFood.includes('egg')) calories = 155;
        else if (lowerFood.includes('fruit')) calories = 60;

        resolve({
          calories,
          foodName: foodText,
        });
      }, 1500); // Simulate API delay
    });
  };

  /**
   * Handle manual meal logging (FREE Feature)
   */
  const handleManualLog = async () => {
    if (!foodName.trim()) {
      Alert.alert('Oops!', 'Please enter a food name 🍽️');
      return;
    }

    setIsLoadingCalories(true);

    try {
      // Fetch calorie data from API
      const { calories, foodName: processedName } = await fetchCaloriesFromNutritionix(foodName);

      // Create meal entry
      const newMeal: MealEntry = {
        id: `meal_${Date.now()}`,
        timestamp: new Date(),
        foodName: processedName,
        calories,
        type: 'manual',
        isPremiumFeature: false,
        userId: userProfile.userId,
      };

      // Log the meal
      onMealLogged(newMeal);

      // Clear input
      setFoodName('');

      // Success feedback
      Alert.alert('Success! 🎉', `Logged ${processedName} (${calories} cal)`);
    } catch (error) {
      console.error('Error fetching calories:', error);
      Alert.alert('Error', 'Could not fetch calorie data. Please try again.');
    } finally {
      setIsLoadingCalories(false);
    }
  };

  /**
   * Handle AI photo analysis (PREMIUM Feature)
   * 
   * This triggers the premium modal for free users,
   * or processes the photo for premium users.
   */
  const handleAIPhotoAnalysis = async () => {
    // Check premium status
    if (!userProfile.isPremiumUser) {
      // Show premium upgrade modal for free users
      onShowPremiumModal();
      return;
    }

    // Premium users: Process photo with AI
    setIsAnalyzingPhoto(true);

    try {
      // In production, integrate with:
      // - Clarifai Food Model: https://www.clarifai.com/models/food-item-recognition
      // - Google Vision API: https://cloud.google.com/vision/docs/detecting-labels
      // - AWS Rekognition: https://aws.amazon.com/rekognition/
      // - Custom trained model

      // Placeholder: Open camera and analyze
      // const photo = await launchCamera();
      // const analysisResult = await analyzeFoodPhoto(photo);

      // Simulated AI analysis result
      await new Promise((resolve) => setTimeout(resolve, 2500));

      const aiResult: MealEntry = {
        id: `meal_ai_${Date.now()}`,
        timestamp: new Date(),
        foodName: 'Grilled Salmon with Quinoa & Vegetables',
        calories: 485,
        type: 'ai-photo',
        isPremiumFeature: true,
        macros: {
          proteinGrams: 42,
          carbsGrams: 38,
          fatGrams: 18,
          fiberGrams: 6,
        },
        aiConfidence: 0.92,
        photoUrl: 'file://path/to/photo.jpg', // In production, upload to cloud storage
        userId: userProfile.userId,
      };

      // Log the AI-analyzed meal
      onMealLogged(aiResult);

      // Success feedback
      Alert.alert(
        'AI Analysis Complete! 🤖✨',
        `Detected: ${aiResult.foodName}\nCalories: ${aiResult.calories}\nConfidence: ${(aiResult.aiConfidence! * 100).toFixed(0)}%`
      );
    } catch (error) {
      console.error('Error analyzing photo:', error);
      Alert.alert('Error', 'Could not analyze photo. Please try again.');
    } finally {
      setIsAnalyzingPhoto(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🍽️ Happy Tummy Log</Text>
        <Text style={styles.headerSubtitle}>Track your meals & reach your goals</Text>
      </View>

      {/* Daily Calorie Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Today's Calories</Text>
          <Text style={styles.summaryValue}>
            {totalCalories} / {calorieGoal}
          </Text>
        </View>
        <View style={styles.progressBar}>
          <View
            style={[styles.progressBarFill, { width: `${caloriePercentage}%` }]}
          />
        </View>
        <Text style={styles.summarySubtext}>
          {calorieGoal - totalCalories > 0
            ? `${calorieGoal - totalCalories} calories remaining`
            : 'Goal reached! 🎉'}
        </Text>
      </View>

      {/* Manual Food Entry (FREE Feature) */}
      <View style={styles.inputSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Log</Text>
          <View style={styles.freeBadge}>
            <Text style={styles.freeBadgeText}>FREE</Text>
          </View>
        </View>

        <Text style={styles.inputLabel}>What did you eat? 🍴</Text>
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="e.g., Grilled chicken salad"
            placeholderTextColor="#CBD5E1"
            value={foodName}
            onChangeText={setFoodName}
            onSubmitEditing={handleManualLog}
            returnKeyType="done"
            editable={!isLoadingCalories}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.logButton,
            isLoadingCalories && styles.logButtonDisabled,
          ]}
          onPress={handleManualLog}
          disabled={isLoadingCalories}
          activeOpacity={0.7}
        >
          {isLoadingCalories ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.logButtonText}>Log Meal</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.helperText}>
          💡 Tip: Be specific for better calorie estimates
        </Text>
      </View>

      {/* AI Photo Recognition (PREMIUM Feature) */}
      <View style={styles.inputSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>AI Photo Analysis</Text>
          <View
            style={[
              styles.premiumBadge,
              userProfile.isPremiumUser && styles.premiumBadgeActive,
            ]}
          >
            <Text
              style={[
                styles.premiumBadgeText,
                userProfile.isPremiumUser && styles.premiumBadgeTextActive,
              ]}
            >
              {userProfile.isPremiumUser ? '✓ PREMIUM' : '👑 PREMIUM'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.aiButton,
            !userProfile.isPremiumUser && styles.aiButtonLocked,
            isAnalyzingPhoto && styles.aiButtonDisabled,
          ]}
          onPress={handleAIPhotoAnalysis}
          disabled={isAnalyzingPhoto}
          activeOpacity={0.7}
        >
          <View style={styles.aiButtonContent}>
            {isAnalyzingPhoto ? (
              <>
                <ActivityIndicator color={userProfile.isPremiumUser ? 'white' : '#9333EA'} />
                <Text
                  style={[
                    styles.aiButtonText,
                    !userProfile.isPremiumUser && styles.aiButtonTextLocked,
                  ]}
                >
                  Analyzing your meal...
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.aiButtonIcon}>📸</Text>
                <View style={styles.aiButtonTextContainer}>
                  <Text
                    style={[
                      styles.aiButtonText,
                      !userProfile.isPremiumUser && styles.aiButtonTextLocked,
                    ]}
                  >
                    {userProfile.isPremiumUser
                      ? 'Take Photo & Analyze'
                      : 'Unlock AI Photo Recognition'}
                  </Text>
                  {!userProfile.isPremiumUser && (
                    <Text style={styles.aiButtonSubtext}>
                      Instant meal logging with AI ✨
                    </Text>
                  )}
                </View>
                {!userProfile.isPremiumUser && (
                  <Text style={styles.lockIcon}>🔒</Text>
                )}
              </>
            )}
          </View>
        </TouchableOpacity>

        {userProfile.isPremiumUser && (
          <Text style={styles.helperText}>
            🤖 AI will identify your food and calculate nutrition instantly
          </Text>
        )}
      </View>

      {/* Today's Meal List */}
      <View style={styles.mealsSection}>
        <Text style={styles.sectionTitle}>Today's Meals</Text>
        
        {todayMeals.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateEmoji}>🍱</Text>
            <Text style={styles.emptyStateText}>No meals logged yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Start logging to track your nutrition!
            </Text>
          </View>
        ) : (
          todayMeals.map((meal) => (
            <View key={meal.id} style={styles.mealCard}>
              <View style={styles.mealCardHeader}>
                <View style={styles.mealCardLeft}>
                  <Text style={styles.mealName}>{meal.foodName}</Text>
                  <Text style={styles.mealTime}>
                    {meal.timestamp.toLocaleTimeString('en-US', {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
                <View style={styles.mealCardRight}>
                  <Text style={styles.mealCalories}>{meal.calories}</Text>
                  <Text style={styles.mealCaloriesLabel}>cal</Text>
                </View>
              </View>

              {meal.type === 'ai-photo' && (
                <View style={styles.aiTag}>
                  <Text style={styles.aiTagText}>✨ AI Analyzed</Text>
                  {meal.macros && (
                    <View style={styles.macroRow}>
                      <Text style={styles.macroText}>
                        P: {meal.macros.proteinGrams}g
                      </Text>
                      <Text style={styles.macroText}>
                        C: {meal.macros.carbsGrams}g
                      </Text>
                      <Text style={styles.macroText}>
                        F: {meal.macros.fatGrams}g
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF7ED', // Light orange background
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#EA580C', // Orange
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FB923C', // Light orange
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#64748B',
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#EA580C',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#FED7AA',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FB923C',
    borderRadius: 4,
  },
  summarySubtext: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  inputSection: {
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  freeBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  freeBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  premiumBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE047',
  },
  premiumBadgeActive: {
    backgroundColor: '#FDE047',
    borderColor: '#FACC15',
  },
  premiumBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#CA8A04',
  },
  premiumBadgeTextActive: {
    color: '#713F12',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 8,
  },
  inputContainer: {
    marginBottom: 16,
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1E293B',
  },
  logButton: {
    backgroundColor: '#FB923C',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  logButtonDisabled: {
    backgroundColor: '#FED7AA',
  },
  logButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  helperText: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 8,
    textAlign: 'center',
  },
  aiButton: {
    backgroundColor: '#9333EA',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  aiButtonLocked: {
    backgroundColor: '#F3E8FF',
    borderWidth: 2,
    borderColor: '#E9D5FF',
    borderStyle: 'dashed',
  },
  aiButtonDisabled: {
    opacity: 0.6,
  },
  aiButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiButtonIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  aiButtonTextContainer: {
    flex: 1,
  },
  aiButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  aiButtonTextLocked: {
    color: '#9333EA',
  },
  aiButtonSubtext: {
    fontSize: 12,
    color: '#C084FC',
    marginTop: 2,
  },
  lockIcon: {
    fontSize: 24,
    marginLeft: 8,
  },
  mealsSection: {
    marginTop: 8,
  },
  emptyState: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    marginTop: 12,
  },
  emptyStateEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 4,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#94A3B8',
  },
  mealCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  mealCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  mealCardLeft: {
    flex: 1,
  },
  mealName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  mealTime: {
    fontSize: 12,
    color: '#94A3B8',
  },
  mealCardRight: {
    alignItems: 'flex-end',
  },
  mealCalories: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#EA580C',
  },
  mealCaloriesLabel: {
    fontSize: 12,
    color: '#94A3B8',
  },
  aiTag: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  aiTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9333EA',
    marginBottom: 8,
  },
  macroRow: {
    flexDirection: 'row',
    gap: 12,
  },
  macroText: {
    fontSize: 12,
    color: '#64748B',
  },
});

export default MealInputScreen;