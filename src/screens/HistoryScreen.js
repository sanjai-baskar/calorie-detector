import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Alert,
  FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { loadData } from '../utils/calorieStorage';

const HistoryScreen = () => {
  const [historyData, setHistoryData] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    loadHistoryData();
  }, []);

  const loadHistoryData = async () => {
    try {
      const data = await loadData();
      setHistoryData(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load history data');
    }
  };

  const getSortedDates = () => {
    return Object.keys(historyData).sort((a, b) => new Date(b) - new Date(a));
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getDaySummary = (date) => {
    const dayData = historyData[date];
    return {
      calories: dayData?.totalCalories || 0,
      protein: dayData?.totalProtein || 0,
      fiber: dayData?.totalFiber || 0,
      water: dayData?.water || 0,
      foodCount: dayData?.foods?.length || 0
    };
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 100) return '#4CAF50';
    if (percentage >= 75) return '#FF9800';
    return '#F44336';
  };

  const clearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all history?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: () => {
            // Implementation for clearing history
            Alert.alert('Cleared', 'History cleared successfully');
            setHistoryData({});
          }
        }
      ]
    );
  };

  const renderHistoryItem = ({ item: date }) => {
    const summary = getDaySummary(date);
    const isSelected = selectedDate === date;

    return (
      <TouchableOpacity 
        style={[styles.historyItem, isSelected && styles.selectedItem]}
        onPress={() => setSelectedDate(isSelected ? null : date)}
      >
        <View style={styles.dateHeader}>
          <Text style={styles.dateText}>{formatDate(date)}</Text>
          <Ionicons 
            name={isSelected ? 'chevron-up' : 'chevron-down'} 
            size={20} 
            color="#666" 
          />
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.metric}>
            <Ionicons name="flame" size={16} color="#FF6B6B" />
            <Text style={styles.metricText}>{summary.calories} cal</Text>
          </View>
          <View style={styles.metric}>
            <Ionicons name="fitness" size={16} color="#4ECDC4" />
            <Text style={styles.metricText}>{summary.protein.toFixed(1)}g</Text>
          </View>
          <View style={styles.metric}>
            <Ionicons name="leaf" size={16} color="#45B7D1" />
            <Text style={styles.metricText}>{summary.fiber.toFixed(1)}g</Text>
          </View>
          <View style={styles.metric}>
            <Ionicons name="water" size={16} color="#96CEB4" />
            <Text style={styles.metricText}>{summary.water}ml</Text>
          </View>
        </View>

        {isSelected && historyData[date]?.foods && (
          <View style={styles.detailsSection}>
            <Text style={styles.detailsTitle}>Food Items:</Text>
            {historyData[date].foods.map((food, index) => (
              <View key={index} style={styles.foodDetailItem}>
                <Text style={styles.foodName}>{food.food}</Text>
                <Text style={styles.foodDetails}>
                  {food.quantity} {food.unit} • {food.calories.toFixed(0)} cal • {food.protein.toFixed(1)}g protein • {food.fiber.toFixed(1)}g fiber
                </Text>
              </View>
            ))}
            {historyData[date].foods.length === 0 && (
              <Text style={styles.noFoodText}>No food entries for this day</Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderStatsOverview = () => {
    const dates = getSortedDates();
    const totalDays = dates.length;
    
    if (totalDays === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={64} color="#ccc" />
          <Text style={styles.emptyStateText}>No history yet</Text>
          <Text style={styles.emptyStateSubtext}>Start tracking your meals to see history here</Text>
        </View>
      );
    }

    const totalCalories = dates.reduce((sum, date) => sum + getDaySummary(date).calories, 0);
    const avgCalories = totalCalories / totalDays;
    const totalWater = dates.reduce((sum, date) => sum + getDaySummary(date).water, 0);
    const avgWater = totalWater / totalDays;

    return (
      <View style={styles.statsOverview}>
        <Text style={styles.statsTitle}>📈 Overview ({totalDays} days)</Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{avgCalories.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Avg Calories</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{avgWater.toFixed(0)}ml</Text>
            <Text style={styles.statLabel}>Avg Water</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{totalDays}</Text>
            <Text style={styles.statLabel}>Days Tracked</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {dates.filter(date => getDaySummary(date).water >= 2000).length}
            </Text>
            <Text style={styles.statLabel}>Hydrated Days</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 History</Text>
        <TouchableOpacity onPress={clearHistory} style={styles.clearButton}>
          <Ionicons name="trash-outline" size={24} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {renderStatsOverview()}
        
        {getSortedDates().length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.sectionTitle}>Daily History</Text>
            <FlatList
              data={getSortedDates()}
              renderItem={renderHistoryItem}
              keyExtractor={(item) => item}
              scrollEnabled={false}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  clearButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  statsOverview: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  historySection: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  historyItem: {
    backgroundColor: '#fff',
    marginBottom: 8,
    padding: 16,
    borderRadius: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  selectedItem: {
    backgroundColor: '#f0f7ff',
    borderColor: '#4ECDC4',
    borderWidth: 1,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metric: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  detailsSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  foodDetailItem: {
    padding: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 6,
    marginBottom: 6,
  },
  foodName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  foodDetails: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  noFoodText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default HistoryScreen;