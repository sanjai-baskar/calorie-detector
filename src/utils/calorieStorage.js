import AsyncStorage from '@react-native-async-storage/async-storage';

const TRACKER_KEY = "NUTRIENT_TRACKER";
const TARGETS_KEY = "USER_TARGETS";

// Default targets
const defaultTargets = {
  calories: 2000,
  protein: 50,
  fiber: 25,
  water: 2000
};

// Update daily totals
const updateTotals = (dayData) => {
  if (!dayData.foods || dayData.foods.length === 0) {
    dayData.totalCalories = 0;
    dayData.totalProtein = 0;
    dayData.totalFiber = 0;
    return;
  }
  
  dayData.totalCalories = dayData.foods.reduce((sum, item) => sum + (item.calories || 0), 0);
  dayData.totalProtein = dayData.foods.reduce((sum, item) => sum + (item.protein || 0), 0);
  dayData.totalFiber = dayData.foods.reduce((sum, item) => sum + (item.fiber || 0), 0);
};

// Load tracking data
export const loadData = async () => {
  try {
    const data = await AsyncStorage.getItem(TRACKER_KEY);
    const parsedData = data ? JSON.parse(data) : {};
    console.log('📊 Loaded data:', parsedData);
    return parsedData;
  } catch (error) {
    console.error('Error loading data:', error);
    return {};
  }
};

// Load user targets
export const loadTargets = async () => {
  try {
    const targets = await AsyncStorage.getItem(TARGETS_KEY);
    return targets ? JSON.parse(targets) : defaultTargets;
  } catch (error) {
    console.error('Error loading targets:', error);
    return defaultTargets;
  }
};

// Save user targets
export const saveTargets = async (targets) => {
  try {
    await AsyncStorage.setItem(TARGETS_KEY, JSON.stringify(targets));
  } catch (error) {
    console.error('Error saving targets:', error);
  }
};

// Save food entry
export const saveFoodEntry = async (date, items) => {
  try {
    const data = await loadData();

    if (!data[date]) {
      data[date] = { 
        foods: [], 
        water: 0,
        totalCalories: 0,
        totalProtein: 0,
        totalFiber: 0
      };
    }

    data[date].foods.push(...items);
    updateTotals(data[date]);
    
    await AsyncStorage.setItem(TRACKER_KEY, JSON.stringify(data));
    console.log('💾 Saved food entry for date:', date, data[date]);
    return true;
  } catch (error) {
    console.error('Error saving food entry:', error);
    return false;
  }
};

// Add water
export const addWater = async (date, amount) => {
  try {
    const data = await loadData();
    
    if (!data[date]) {
      data[date] = { 
        foods: [], 
        water: 0,
        totalCalories: 0,
        totalProtein: 0,
        totalFiber: 0
      };
    }

    data[date].water += amount;
    await AsyncStorage.setItem(TRACKER_KEY, JSON.stringify(data));
    console.log('💧 Added water:', amount, 'ml for date:', date);
    return true;
  } catch (error) {
    console.error('Error adding water:', error);
    return false;
  }
};

// REMOVE FOOD ITEM - FIXED VERSION
export const removeFoodItem = async (date, index) => {
  try {
    console.log('🚨 REMOVE FUNCTION CALLED with:', { date, index, type: typeof index });
    
    const data = await loadData();
    console.log('📊 Current data for date:', data[date]);
    
    if (!data[date]) {
      console.log('❌ No data found for date:', date);
      return false;
    }
    
    if (!data[date].foods || data[date].foods.length === 0) {
      console.log('❌ No foods array or empty array for date:', date);
      return false;
    }
    
    if (typeof index !== 'number' || index < 0 || index >= data[date].foods.length) {
      console.log('❌ Invalid index:', index, 'Foods length:', data[date].foods.length);
      return false;
    }
    
    // Remove the item
    const removedItem = data[date].foods.splice(index, 1);
    console.log('🗑️ Removed item:', removedItem);
    
    // Update totals
    updateTotals(data[date]);
    console.log('🔄 Updated totals:', {
      calories: data[date].totalCalories,
      protein: data[date].totalProtein,
      fiber: data[date].totalFiber
    });
    
    await AsyncStorage.setItem(TRACKER_KEY, JSON.stringify(data));
    console.log('💾 Data saved successfully');
    return true;
    
  } catch (error) {
    console.error('💥 ERROR REMOVING ITEM:', error);
    return false;
  }
};

// Get progress percentages
export const getProgress = async (date) => {
  try {
    const data = await loadData();
    const targets = await loadTargets();
    
    const dayData = data[date] || { 
      foods: [], 
      water: 0, 
      totalCalories: 0, 
      totalProtein: 0, 
      totalFiber: 0 
    };

    const progressData = {
      calories: {
        consumed: dayData.totalCalories || 0,
        target: targets.calories,
        percentage: Math.min(((dayData.totalCalories || 0) / targets.calories) * 100, 100)
      },
      protein: {
        consumed: dayData.totalProtein || 0,
        target: targets.protein,
        percentage: Math.min(((dayData.totalProtein || 0) / targets.protein) * 100, 100)
      },
      fiber: {
        consumed: dayData.totalFiber || 0,
        target: targets.fiber,
        percentage: Math.min(((dayData.totalFiber || 0) / targets.fiber) * 100, 100)
      },
      water: {
        consumed: dayData.water || 0,
        target: targets.water,
        percentage: Math.min(((dayData.water || 0) / targets.water) * 100, 100)
      }
    };
    
    console.log('📈 Progress for date:', date, progressData);
    return progressData;
    
  } catch (error) {
    console.error('Error getting progress:', error);
    return {
      calories: { consumed: 0, target: 2000, percentage: 0 },
      protein: { consumed: 0, target: 50, percentage: 0 },
      fiber: { consumed: 0, target: 25, percentage: 0 },
      water: { consumed: 0, target: 2000, percentage: 0 }
    };
  }
};

// Clear all data
export const clearAllData = async () => {
  try {
    await AsyncStorage.removeItem(TRACKER_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
};