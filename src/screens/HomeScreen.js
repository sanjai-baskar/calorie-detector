import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  RefreshControl,
  Alert 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { loadData, getProgress, addWater, removeFoodItem } from '../utils/calorieStorage';

const HomeScreen = ({ navigation }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [progress, setProgress] = useState(null);
  const [dailyData, setDailyData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadDailyData();
  }, [selectedDate]);

  const loadDailyData = async () => {
    console.log('🔄 Loading data for date:', selectedDate);
    const data = await loadData();
    const progressData = await getProgress(selectedDate);
    
    setDailyData(data[selectedDate]);
    setProgress(progressData);
    
    console.log('📦 Daily data:', data[selectedDate]);
    console.log('📈 Progress data:', progressData);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDailyData();
    setRefreshing(false);
  };

  const handleAddWater = async (amount) => {
    await addWater(selectedDate, amount);
    await loadDailyData();
    Alert.alert('Success', `Added ${amount}ml water!`);
  };

  // FIXED: Remove food item function
  const handleRemoveFood = async (index) => {
    console.log('🖱️ Remove button clicked with index:', index, 'for date:', selectedDate);
    
    Alert.alert(
      'Remove Food',
      'Are you sure you want to remove this food item?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            console.log('✅ User confirmed removal of index:', index);
            const success = await removeFoodItem(selectedDate, index);
            if (success) {
              console.log('🎉 Item removed successfully, refreshing...');
              await loadDailyData(); // Refresh the data
            } else {
              Alert.alert('Error', 'Failed to remove food item. Check console for details.');
            }
          }
        }
      ]
    );
  };

  const ProgressBar = ({ label, consumed, target, unit, color }) => {
    const percentage = Math.min((consumed / target) * 100, 100);

    return (
      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>{label}</Text>
          <Text style={styles.progressValues}>
            {consumed.toFixed(0)}/{target}{unit}
          </Text>
        </View>
        
        <View style={styles.progressBarBackground}>
          <View 
            style={[
              styles.progressBarFill, 
              { width: `${percentage}%`, backgroundColor: color }
            ]} 
          />
        </View>
        
        <Text style={styles.percentage}>{percentage.toFixed(0)}%</Text>
      </View>
    );
  };

  const getWaterButtons = () => [
    { amount: 250, label: '+250ml' },
    { amount: 500, label: '+500ml' },
    { amount: 1000, label: '+1L' }
  ];

  if (!progress) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Date Header */}
      <View style={styles.dateHeader}>
        <Text style={styles.dateText}>
          {new Date(selectedDate).toLocaleDateString('en-IN', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </Text>
      </View>

      {/* Progress Section */}
      <View style={styles.progressSection}>
        <Text style={styles.sectionTitle}>Today's Progress</Text>
        
        <ProgressBar 
          label="Calories"
          consumed={progress.calories.consumed}
          target={progress.calories.target}
          unit="cal"
          color="#FF6B6B"
        />
        
        <ProgressBar 
          label="Protein"
          consumed={progress.protein.consumed}
          target={progress.protein.target}
          unit="g"
          color="#4ECDC4"
        />
        
        <ProgressBar 
          label="Fiber"
          consumed={progress.fiber.consumed}
          target={progress.fiber.target}
          unit="g"
          color="#45B7D1"
        />
        
        <ProgressBar 
          label="Water"
          consumed={progress.water.consumed}
          target={progress.water.target}
          unit="ml"
          color="#96CEB4"
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsSection}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.foodButton]}
          onPress={() => navigation.navigate('Add Food')}
        >
          <Text style={styles.actionButtonText}>➕ Add Food</Text>
        </TouchableOpacity>

        <View style={styles.waterSection}>
          <Text style={styles.waterTitle}>💧 Add Water</Text>
          <View style={styles.waterButtons}>
            {getWaterButtons().map((btn, index) => (
              <TouchableOpacity 
                key={index}
                style={[styles.waterButton]}
                onPress={() => handleAddWater(btn.amount)}
              >
                <Text style={styles.waterButtonText}>{btn.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Food List */}
      <View style={styles.foodSection}>
        <Text style={styles.sectionTitle}>Today's Food</Text>
        {dailyData?.foods?.length > 0 ? (
          dailyData.foods.map((item, index) => (
            <View key={index} style={styles.foodItem}>
              <View style={styles.foodHeader}>
                <Text style={styles.foodName}>{item.food}</Text>
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleRemoveFood(index)} // ✅ CORRECT - passing index only
                >
                  <Ionicons name="trash-outline" size={16} color="#FF6B6B" />
                </TouchableOpacity>
              </View>
              <Text style={styles.foodDetails}>
                {item.quantity} {item.unit} • {item.calories.toFixed(0)} cal • {item.protein.toFixed(1)}g protein • {item.fiber.toFixed(1)}g fiber
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No food entries today</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  dateHeader: {
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  progressSection: {
    backgroundColor: '#fff',
    margin: 10,
    padding: 15,
    borderRadius: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  progressContainer: {
    marginBottom: 15,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  progressValues: {
    fontSize: 14,
    color: '#666',
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  percentage: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
    marginTop: 2,
  },
  actionsSection: {
    backgroundColor: '#fff',
    margin: 10,
    padding: 15,
    borderRadius: 10,
  },
  foodButton: {
    backgroundColor: '#FF6B6B',
    marginBottom: 15,
  },
  waterSection: {
    marginTop: 10,
  },
  waterTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  waterButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  waterButton: {
    backgroundColor: '#96CEB4',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  actionButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  waterButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  foodSection: {
    backgroundColor: '#fff',
    margin: 10,
    padding: 15,
    borderRadius: 10,
  },
  foodItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  foodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  foodName: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  deleteButton: {
    padding: 5,
  },
  foodDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
    padding: 20,
  },
});

export default HomeScreen;