import React, { useMemo } from 'react';
import { CookieRecipe } from '../types/Recipe';
import { NutritionalData, UK_ALLERGENS } from '../types/CostAndNutrition';
import { Activity, AlertTriangle } from 'lucide-react';

interface RecipeNutritionDisplayProps {
  recipe: CookieRecipe;
  nutritionData: NutritionalData[];
  portionSizeG?: number;
}

const RecipeNutritionDisplay: React.FC<RecipeNutritionDisplayProps> = ({
  recipe,
  nutritionData,
  portionSizeG = 100
}) => {
  const nutritionMap = useMemo(() => {
    const map = new Map<string, NutritionalData>();
    nutritionData.forEach(data => {
      map.set(data.ingredient_name.toLowerCase(), data);
    });
    return map;
  }, [nutritionData]);

  const recipeNutrition = useMemo(() => {
    let totalWeightG = 0;
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalFiber = 0;
    let totalSugar = 0;
    let totalSalt = 0;
    let totalSaturatedFat = 0;

    const allergensContains = new Set<string>();
    const allergensMayContain = new Set<string>();
    const ingredientWeights: { name: string; weight: number; percentage: number }[] = [];

    const processIngredients = (ingredients: { name: string; amount: number; unit: string }[]) => {
      ingredients.forEach(ing => {
        let weightG = ing.amount;

        if (ing.unit === 'kg') weightG *= 1000;
        else if (ing.unit === 'ml') weightG *= 1;
        else if (ing.unit === 'l') weightG *= 1000;
        else if (ing.unit !== 'g') weightG = ing.amount * 10;

        totalWeightG += weightG;
        ingredientWeights.push({ name: ing.name, weight: weightG, percentage: 0 });

        const nutrition = nutritionMap.get(ing.name.toLowerCase());
        if (nutrition) {
          const factor = weightG / 100;
          totalCalories += nutrition.calories_per_100g * factor;
          totalProtein += nutrition.protein_per_100g * factor;
          totalCarbs += nutrition.carbs_per_100g * factor;
          totalFat += nutrition.fat_per_100g * factor;
          totalFiber += nutrition.fiber_per_100g * factor;
          totalSugar += nutrition.sugar_per_100g * factor;
          totalSalt += nutrition.salt_per_100g * factor;
          totalSaturatedFat += nutrition.saturated_fat_per_100g * factor;

          nutrition.allergens_contains.forEach(a => allergensContains.add(a));
          nutrition.allergens_may_contain.forEach(a => allergensMayContain.add(a));
        }
      });
    };

    processIngredients(recipe.ingredients);
    recipe.subRecipes.forEach(subRecipe => {
      processIngredients(subRecipe.ingredients);
    });

    ingredientWeights.forEach(ing => {
      ing.percentage = totalWeightG > 0 ? (ing.weight / totalWeightG) * 100 : 0;
    });

    ingredientWeights.sort((a, b) => b.percentage - a.percentage);

    const per100g = {
      calories: totalWeightG > 0 ? (totalCalories / totalWeightG) * 100 : 0,
      protein: totalWeightG > 0 ? (totalProtein / totalWeightG) * 100 : 0,
      carbs: totalWeightG > 0 ? (totalCarbs / totalWeightG) * 100 : 0,
      fat: totalWeightG > 0 ? (totalFat / totalWeightG) * 100 : 0,
      fiber: totalWeightG > 0 ? (totalFiber / totalWeightG) * 100 : 0,
      sugar: totalWeightG > 0 ? (totalSugar / totalWeightG) * 100 : 0,
      salt: totalWeightG > 0 ? (totalSalt / totalWeightG) * 100 : 0,
      saturatedFat: totalWeightG > 0 ? (totalSaturatedFat / totalWeightG) * 100 : 0
    };

    const perPortion = {
      calories: (per100g.calories * portionSizeG) / 100,
      protein: (per100g.protein * portionSizeG) / 100,
      carbs: (per100g.carbs * portionSizeG) / 100,
      fat: (per100g.fat * portionSizeG) / 100,
      fiber: (per100g.fiber * portionSizeG) / 100,
      sugar: (per100g.sugar * portionSizeG) / 100,
      salt: (per100g.salt * portionSizeG) / 100,
      saturatedFat: (per100g.saturatedFat * portionSizeG) / 100
    };

    return {
      per100g,
      perPortion,
      allergensContains: Array.from(allergensContains),
      allergensMayContain: Array.from(allergensMayContain),
      ingredientWeights,
      totalWeightG
    };
  }, [recipe, nutritionMap, portionSizeG]);

  const generateIngredientList = () => {
    const items = recipeNutrition.ingredientWeights.map(ing => {
      const nutrition = nutritionMap.get(ing.name.toLowerCase());
      const hasAllergens = nutrition && (
        nutrition.allergens_contains.length > 0 ||
        nutrition.allergens_may_contain.length > 0
      );

      const formattedName = hasAllergens ? `**${ing.name}**` : ing.name;
      return `${formattedName} (${ing.percentage.toFixed(1)}%)`;
    });

    return items.join(', ');
  };

  const formatAllergenText = () => {
    const contains = recipeNutrition.allergensContains;
    const mayContain = recipeNutrition.allergensMayContain
      .filter(a => !contains.includes(a));

    let text = '';
    if (contains.length > 0) {
      text += `Contains: **${contains.join(', ')}**`;
    }
    if (mayContain.length > 0) {
      if (text) text += '. ';
      text += `May contain: ${mayContain.join(', ')}`;
    }
    if (!text) {
      text = 'No known allergens';
    }
    return text;
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Activity className="w-6 h-6 text-orange-500" />
          Nutritional Information: {recipe.name}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-orange-50 rounded-lg border border-orange-200 p-4">
            <h4 className="font-semibold text-orange-800 mb-3">Per 100g</h4>
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-orange-200">
                  <td className="py-2 font-medium">Energy</td>
                  <td className="py-2 text-right font-bold">{recipeNutrition.per100g.calories.toFixed(0)} kcal</td>
                </tr>
                <tr className="border-b border-orange-200">
                  <td className="py-2 font-medium">Fat</td>
                  <td className="py-2 text-right">{recipeNutrition.per100g.fat.toFixed(1)}g</td>
                </tr>
                <tr className="border-b border-orange-200">
                  <td className="py-2 pl-4 text-gray-600">of which saturates</td>
                  <td className="py-2 text-right">{recipeNutrition.per100g.saturatedFat.toFixed(1)}g</td>
                </tr>
                <tr className="border-b border-orange-200">
                  <td className="py-2 font-medium">Carbohydrate</td>
                  <td className="py-2 text-right">{recipeNutrition.per100g.carbs.toFixed(1)}g</td>
                </tr>
                <tr className="border-b border-orange-200">
                  <td className="py-2 pl-4 text-gray-600">of which sugars</td>
                  <td className="py-2 text-right">{recipeNutrition.per100g.sugar.toFixed(1)}g</td>
                </tr>
                <tr className="border-b border-orange-200">
                  <td className="py-2 font-medium">Fibre</td>
                  <td className="py-2 text-right">{recipeNutrition.per100g.fiber.toFixed(1)}g</td>
                </tr>
                <tr className="border-b border-orange-200">
                  <td className="py-2 font-medium">Protein</td>
                  <td className="py-2 text-right">{recipeNutrition.per100g.protein.toFixed(1)}g</td>
                </tr>
                <tr>
                  <td className="py-2 font-medium">Salt</td>
                  <td className="py-2 text-right">{recipeNutrition.per100g.salt.toFixed(2)}g</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-green-50 rounded-lg border border-green-200 p-4">
            <h4 className="font-semibold text-green-800 mb-3">Per Portion ({portionSizeG}g)</h4>
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-green-200">
                  <td className="py-2 font-medium">Energy</td>
                  <td className="py-2 text-right font-bold">{recipeNutrition.perPortion.calories.toFixed(0)} kcal</td>
                </tr>
                <tr className="border-b border-green-200">
                  <td className="py-2 font-medium">Fat</td>
                  <td className="py-2 text-right">{recipeNutrition.perPortion.fat.toFixed(1)}g</td>
                </tr>
                <tr className="border-b border-green-200">
                  <td className="py-2 pl-4 text-gray-600">of which saturates</td>
                  <td className="py-2 text-right">{recipeNutrition.perPortion.saturatedFat.toFixed(1)}g</td>
                </tr>
                <tr className="border-b border-green-200">
                  <td className="py-2 font-medium">Carbohydrate</td>
                  <td className="py-2 text-right">{recipeNutrition.perPortion.carbs.toFixed(1)}g</td>
                </tr>
                <tr className="border-b border-green-200">
                  <td className="py-2 pl-4 text-gray-600">of which sugars</td>
                  <td className="py-2 text-right">{recipeNutrition.perPortion.sugar.toFixed(1)}g</td>
                </tr>
                <tr className="border-b border-green-200">
                  <td className="py-2 font-medium">Fibre</td>
                  <td className="py-2 text-right">{recipeNutrition.perPortion.fiber.toFixed(1)}g</td>
                </tr>
                <tr className="border-b border-green-200">
                  <td className="py-2 font-medium">Protein</td>
                  <td className="py-2 text-right">{recipeNutrition.perPortion.protein.toFixed(1)}g</td>
                </tr>
                <tr>
                  <td className="py-2 font-medium">Salt</td>
                  <td className="py-2 text-right">{recipeNutrition.perPortion.salt.toFixed(2)}g</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-red-50 rounded-lg border border-red-200 p-4 mb-6">
          <h4 className="font-semibold text-red-800 mb-2 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Allergen Information
          </h4>
          <div
            className="text-sm text-red-700"
            dangerouslySetInnerHTML={{
              __html: formatAllergenText().replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            }}
          />
        </div>

        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <h4 className="font-semibold text-blue-800 mb-2">Ingredients (in descending order by weight)</h4>
          <div
            className="text-sm text-blue-700"
            dangerouslySetInnerHTML={{
              __html: generateIngredientList().replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            }}
          />
          <p className="text-xs text-blue-600 mt-2">
            Allergens are shown in <strong>bold</strong>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RecipeNutritionDisplay;
