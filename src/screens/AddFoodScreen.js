import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  ScrollView,
  Alert,
  FlatList
} from 'react-native';
import { parseFoodInput, searchFood } from '../utils/parser';
import { saveFoodEntry } from '../utils/calorieStorage';

const AddFoodScreen = ({ navigation }) => {
  const [inputText, setInputText] = useState('');
  const [parsedItems, setParsedItems] = useState([]);
  const [searchResults, setSearchResults] = useState([]);

  const handleInputChange = (text) => {
    setInputText(text);
    
    // Show search results for single words
    if (text.trim().split(' ').length === 1 && text.trim().length > 2) {
      setSearchResults(searchFood(text.trim()));
    } else {
      setSearchResults([]);
    }
  };

  const parseInput = () => {
    if (!inputText.trim()) return;

    const items = parseFoodInput(inputText);
    
    if (items.length === 0) {
      Alert.alert('No matches', 'No matching foods found. Try examples: "2 idly" or "100g rice"');
      return;
    }

    setParsedItems(items);
  };

  const saveItems = async () => {
    if (parsedItems.length === 0) return;

    const today = new Date().toISOString().split('T')[0];
    await saveFoodEntry(today, parsedItems);
    
    Alert.alert(
      'Success', 
      `Added ${parsedItems.length} food item(s)!\n\nTotal: ${getTotalCalories()} cal`,
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  const getTotalCalories = () => {
    return parsedItems.reduce((sum, item) => sum + item.calories, 0);
  };

  const getTotalProtein = () => {
    return parsedItems.reduce((sum, item) => sum + item.protein, 0);
  };

  const getTotalFiber = () => {
    return parsedItems.reduce((sum, item) => sum + item.fiber, 0);
  };

  const addSearchResult = (food) => {
    setInputText(prev => prev + ` ${food.name}`);
    setSearchResults([]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Food Entry</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Examples: '2 idly and 1 coffee', '250g rice', 'half kg chicken'"
        value={inputText}
        onChangeText={handleInputChange}
        multiline
      />

      {/* Search Results */}
      {searchResults.length > 0 && (
        <View style={styles.searchResults}>
          <Text style={styles.searchTitle}>Matching Foods:</Text>
          <FlatList
            data={searchResults}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={styles.searchItem}
                onPress={() => addSearchResult(item)}
              >
                <Text style={styles.searchItemText}>{item.name}</Text>
                <Text style={styles.searchItemDetails}>
                  {item.calories} cal • {item.protein}g protein • {item.fiber}g fiber
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      <TouchableOpacity style={styles.parseButton} onPress={parseInput}>
        <Text style={styles.parseButtonText}>Calculate Nutrients</Text>
      </TouchableOpacity>

      {/* Parsed Results */}
      {parsedItems.length > 0 && (
        <View style={styles.resultsSection}>
          <Text style={styles.resultsTitle}>Calculated Nutrients:</Text>
          <ScrollView style={styles.resultsList}>
            {parsedItems.map((item, index) => (
              <View key={index} style={styles.resultItem}>
                <Text style={styles.foodName}>
                  {item.quantity} {item.unit} {item.food}
                </Text>
                <Text style={styles.nutrientDetails}>
                  {item.calories.toFixed(0)} cal • {item.protein.toFixed(1)}g protein • {item.fiber.toFixed(1)}g fiber
                </Text>
              </View>
            ))}
          </ScrollView>

          {/* Totals */}
          <View style={styles.totalsSection}>
            <Text style={styles.totalsTitle}>TOTALS:</Text>
            <Text style={styles.totalsText}>
              {getTotalCalories().toFixed(0)} calories
            </Text>
            <Text style={styles.totalsText}>
              {getTotalProtein().toFixed(1)}g protein
            </Text>
            <Text style={styles.totalsText}>
              {getTotalFiber().toFixed(1)}g fiber
            </Text>
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={saveItems}>
            <Text style={styles.saveButtonText}>Save Food Entry</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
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
    marginBottom: 20,
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  searchResults: {
    backgroundColor: '#fff',
    marginTop: 10,
    borderRadius: 8,
    maxHeight: 200,
  },
  searchTitle: {
    padding: 10,
    fontWeight: 'bold',
    backgroundColor: '#f0f0f0',
  },
  searchItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchItemText: {
    fontSize: 14,
    fontWeight: '600',
  },
  searchItemDetails: {
    fontSize: 12,
    color: '#666',
  },
  parseButton: {
    backgroundColor: '#FF6B6B',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  parseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultsSection: {
    marginTop: 20,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  resultsList: {
    maxHeight: 200,
  },
  resultItem: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    marginBottom: 5,
  },
  foodName: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  nutrientDetails: {
    fontSize: 12,
    color: '#666',
  },
  totalsSection: {
    backgroundColor: '#e8f5e8',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  totalsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  totalsText: {
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#4ECDC4',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AddFoodScreen;