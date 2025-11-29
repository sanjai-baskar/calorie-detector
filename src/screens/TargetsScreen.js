import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity,
  ScrollView,
  Alert 
} from 'react-native';
import { loadTargets, saveTargets } from '../utils/calorieStorage';

const TargetsScreen = () => {
  const [targets, setTargets] = useState({
    calories: '2000',
    protein: '50',
    fiber: '25',
    water: '2000'
  });

  useEffect(() => {
    loadUserTargets();
  }, []);

  const loadUserTargets = async () => {
    const userTargets = await loadTargets();
    setTargets({
      calories: userTargets.calories.toString(),
      protein: userTargets.protein.toString(),
      fiber: userTargets.fiber.toString(),
      water: userTargets.water.toString(),
    });
  };

  const saveUserTargets = async () => {
    const newTargets = {
      calories: parseInt(targets.calories) || 2000,
      protein: parseInt(targets.protein) || 50,
      fiber: parseInt(targets.fiber) || 25,
      water: parseInt(targets.water) || 2000,
    };

    await saveTargets(newTargets);
    Alert.alert('Success', 'Targets updated successfully!');
  };

  const updateTarget = (key, value) => {
    setTargets(prev => ({
      ...prev,
      [key]: value.replace(/[^0-9]/g, '')
    }));
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Set Your Daily Targets</Text>

      <View style={styles.targetItem}>
        <Text style={styles.label}>Calories (cal)</Text>
        <TextInput
          style={styles.input}
          value={targets.calories}
          onChangeText={(value) => updateTarget('calories', value)}
          keyboardType="numeric"
          placeholder="2000"
        />
      </View>

      <View style={styles.targetItem}>
        <Text style={styles.label}>Protein (g)</Text>
        <TextInput
          style={styles.input}
          value={targets.protein}
          onChangeText={(value) => updateTarget('protein', value)}
          keyboardType="numeric"
          placeholder="50"
        />
      </View>

      <View style={styles.targetItem}>
        <Text style={styles.label}>Fiber (g)</Text>
        <TextInput
          style={styles.input}
          value={targets.fiber}
          onChangeText={(value) => updateTarget('fiber', value)}
          keyboardType="numeric"
          placeholder="25"
        />
      </View>

      <View style={styles.targetItem}>
        <Text style={styles.label}>Water (ml)</Text>
        <TextInput
          style={styles.input}
          value={targets.water}
          onChangeText={(value) => updateTarget('water', value)}
          keyboardType="numeric"
          placeholder="2000"
        />
      </View>

      <TouchableOpacity style={styles.saveButton} onPress={saveUserTargets}>
        <Text style={styles.saveButtonText}>Save Targets</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  targetItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  saveButton: {
    backgroundColor: '#4ECDC4',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default TargetsScreen;