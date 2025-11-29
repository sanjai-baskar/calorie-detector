import nutrientDB from "../data/food_nutrients.json";

export const parseFoodInput = (text) => {
  const words = text.toLowerCase().split(/[\s,]+/);
  let items = [];
  
  // Unit conversion factors
  const unitConversions = {
    'kg': 1000, 'kgs': 1000, 'kilogram': 1000, 'kilograms': 1000,
    'g': 1, 'gs': 1, 'gram': 1, 'grams': 1,
    'mg': 0.001, 'mgs': 0.001, 'milligram': 0.001, 'milligrams': 0.001,
    'l': 1000, 'litre': 1000, 'liter': 1000, 'ml': 1, 'milliliter': 1,
    'cup': 1, 'cups': 1, 'glass': 1, 'glasses': 1,
    'piece': 1, 'pieces': 1, 'pcs': 1, 'pc': 1,
    'bowl': 1, 'bowls': 1, 'plate': 1, 'plates': 1,
    'tbsp': 1, 'tablespoon': 1, 'tablespoons': 1,
    'tsp': 1, 'teaspoon': 1, 'teaspoons': 1
  };

  // Fraction to decimal conversion
  const fractionToDecimal = {
    'half': 0.5, 'quarter': 0.25, 'halves': 0.5,
    'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
    'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10
  };

  for (let i = 0; i < words.length; i++) {
    let quantity = 1;
    let unit = 'piece';
    let foodName = '';
    
    // Check for numeric quantity
    if (!isNaN(parseFloat(words[i]))) {
      quantity = parseFloat(words[i]);
      unit = words[i + 2] in unitConversions ? words[i + 2] : 'piece';
      foodName = words[i + 1];
      i += 2;
    } 
    // Check for fraction words
    else if (fractionToDecimal[words[i]]) {
      quantity = fractionToDecimal[words[i]];
      unit = words[i + 2] in unitConversions ? words[i + 2] : 'piece';
      foodName = words[i + 1];
      i += 2;
    }
    // Check for unit without quantity (e.g., "1kg rice")
    else if (unitConversions[words[i]]) {
      unit = words[i];
      foodName = words[i + 1];
      i += 1;
    } else {
      // Single word food items
      foodName = words[i];
    }

    // Find matching food
    const foodKey = findFoodKey(foodName);
    if (foodKey && nutrientDB.foods[foodKey]) {
      const foodData = nutrientDB.foods[foodKey];
      const calculatedQuantity = quantity * (unitConversions[unit] || 1);
      
      items.push({
        food: foodKey,
        quantity: calculatedQuantity,
        unit: foodData.unit,
        calories: calculateNutrient(foodData.calories, calculatedQuantity, foodData.unit),
        protein: calculateNutrient(foodData.protein, calculatedQuantity, foodData.unit),
        fiber: calculateNutrient(foodData.fiber, calculatedQuantity, foodData.unit)
      });
    }
  }

  return items;
};

const findFoodKey = (foodName) => {
  // Exact match first
  if (nutrientDB.foods[foodName]) return foodName;
  
  // Partial match
  for (const key of Object.keys(nutrientDB.foods)) {
    if (key.includes(foodName) || foodName.includes(key)) {
      return key;
    }
  }
  return null;
};

const calculateNutrient = (nutrientPerUnit, quantity, baseUnit) => {
  // Handle different units
  if (baseUnit === 'g' || baseUnit === 'ml') {
    return (nutrientPerUnit * quantity) / 100;
  } else {
    return nutrientPerUnit * quantity;
  }
};

// Search function for food items
export const searchFood = (query) => {
  const results = [];
  const searchTerm = query.toLowerCase();
  
  Object.keys(nutrientDB.foods).forEach(foodName => {
    if (foodName.includes(searchTerm)) {
      results.push({
        name: foodName,
        ...nutrientDB.foods[foodName]
      });
    }
  });
  
  return results.slice(0, 8);
};