import React, { useState, useMemo } from 'react';
import { CookieRecipe } from '../types/Recipe';
import { BatchCalculationRow, IngredientTotal } from '../types/CostAndNutrition';
import { Calculator, Plus, Trash2, DollarSign, Package } from 'lucide-react';

interface BatchCalculatorProps {
  recipes: CookieRecipe[];
  ingredientCosts: Map<string, { cost: number; unit: string }>;
}

const BatchCalculator: React.FC<BatchCalculatorProps> = ({ recipes, ingredientCosts }) => {
  const [calculationRows, setCalculationRows] = useState<BatchCalculationRow[]>([]);

  const handleAddRow = () => {
    if (recipes.length > 0) {
      setCalculationRows([...calculationRows, {
        recipeId: recipes[0].id,
        recipeName: recipes[0].name,
        quantity: 0
      }]);
    }
  };

  const handleRemoveRow = (index: number) => {
    setCalculationRows(calculationRows.filter((_, i) => i !== index));
  };

  const handleUpdateRow = (index: number, field: keyof BatchCalculationRow, value: any) => {
    const newRows = [...calculationRows];
    if (field === 'recipeId') {
      const recipe = recipes.find(r => r.id === value);
      if (recipe) {
        newRows[index] = {
          ...newRows[index],
          recipeId: value,
          recipeName: recipe.name
        };
      }
    } else {
      newRows[index] = { ...newRows[index], [field]: value };
    }
    setCalculationRows(newRows);
  };

  const ingredientTotals = useMemo(() => {
    const totals = new Map<string, IngredientTotal>();

    calculationRows.forEach(row => {
      if (row.quantity <= 0) return;

      const recipe = recipes.find(r => r.id === row.recipeId);
      if (!recipe) return;

      const scalingFactor = row.quantity / recipe.batchSize;

      // Process main ingredients
      recipe.ingredients.forEach(ing => {
        const key = ing.name.toLowerCase();
        const amount = ing.amount * scalingFactor;
        const costData = ingredientCosts.get(key);
        const cost = costData ? amount * costData.cost : 0;

        if (totals.has(key)) {
          const existing = totals.get(key)!;
          existing.totalAmount += amount;
          existing.cost += cost;
          if (!existing.usedInRecipes.includes(row.recipeName)) {
            existing.usedInRecipes.push(row.recipeName);
          }
        } else {
          totals.set(key, {
            name: ing.name,
            totalAmount: amount,
            unit: ing.unit,
            cost: cost,
            usedInRecipes: [row.recipeName]
          });
        }
      });

      // Process sub-recipe ingredients
      recipe.subRecipes.forEach(subRecipe => {
        subRecipe.ingredients.forEach(ing => {
          const key = ing.name.toLowerCase();
          const amount = ing.amount * scalingFactor;
          const costData = ingredientCosts.get(key);
          const cost = costData ? amount * costData.cost : 0;

          if (totals.has(key)) {
            const existing = totals.get(key)!;
            existing.totalAmount += amount;
            existing.cost += cost;
            if (!existing.usedInRecipes.includes(row.recipeName)) {
              existing.usedInRecipes.push(row.recipeName);
            }
          } else {
            totals.set(key, {
              name: ing.name,
              totalAmount: amount,
              unit: ing.unit,
              cost: cost,
              usedInRecipes: [row.recipeName]
            });
          }
        });
      });
    });

    return Array.from(totals.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [calculationRows, recipes, ingredientCosts]);

  const totalCost = useMemo(() => {
    return ingredientTotals.reduce((sum, ing) => sum + ing.cost, 0);
  }, [ingredientTotals]);

  const recipeCosts = useMemo(() => {
    return calculationRows.map(row => {
      if (row.quantity <= 0) return { ...row, cost: 0, costPerItem: 0 };

      const recipe = recipes.find(r => r.id === row.recipeId);
      if (!recipe) return { ...row, cost: 0, costPerItem: 0 };

      const scalingFactor = row.quantity / recipe.batchSize;
      let recipeCost = 0;

      recipe.ingredients.forEach(ing => {
        const key = ing.name.toLowerCase();
        const amount = ing.amount * scalingFactor;
        const costData = ingredientCosts.get(key);
        if (costData) {
          recipeCost += amount * costData.cost;
        }
      });

      recipe.subRecipes.forEach(subRecipe => {
        subRecipe.ingredients.forEach(ing => {
          const key = ing.name.toLowerCase();
          const amount = ing.amount * scalingFactor;
          const costData = ingredientCosts.get(key);
          if (costData) {
            recipeCost += amount * costData.cost;
          }
        });
      });

      return {
        ...row,
        cost: recipeCost,
        costPerItem: row.quantity > 0 ? recipeCost / row.quantity : 0
      };
    });
  }, [calculationRows, recipes, ingredientCosts]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <Calculator className="w-6 h-6 text-blue-500" />
            Batch Production Calculator
          </h3>
          <button
            onClick={handleAddRow}
            disabled={recipes.length === 0}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Recipe
          </button>
        </div>

        {calculationRows.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Calculator className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>Click "Add Recipe" to start calculating ingredient totals across multiple recipes</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto mb-6">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-3 text-left font-semibold text-gray-700">Recipe</th>
                    <th className="border border-gray-200 px-4 py-3 text-center font-semibold text-gray-700">Quantity</th>
                    <th className="border border-gray-200 px-4 py-3 text-right font-semibold text-gray-700">Total Cost</th>
                    <th className="border border-gray-200 px-4 py-3 text-right font-semibold text-gray-700">Cost per Item</th>
                    <th className="border border-gray-200 px-4 py-3 text-center font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {calculationRows.map((row, index) => {
                    const costData = recipeCosts[index];
                    return (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="border border-gray-200 px-4 py-3">
                          <select
                            value={row.recipeId}
                            onChange={(e) => handleUpdateRow(index, 'recipeId', e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            {recipes.map(recipe => (
                              <option key={recipe.id} value={recipe.id}>{recipe.name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="border border-gray-200 px-4 py-3">
                          <input
                            type="number"
                            value={row.quantity || ''}
                            onChange={(e) => handleUpdateRow(index, 'quantity', parseInt(e.target.value) || 0)}
                            className="w-full p-2 border border-gray-300 rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            min="0"
                          />
                        </td>
                        <td className="border border-gray-200 px-4 py-3 text-right font-semibold text-gray-800">
                          {formatCurrency(costData?.cost || 0)}
                        </td>
                        <td className="border border-gray-200 px-4 py-3 text-right text-gray-700">
                          {formatCurrency(costData?.costPerItem || 0)}
                        </td>
                        <td className="border border-gray-200 px-4 py-3 text-center">
                          <button
                            onClick={() => handleRemoveRow(index)}
                            className="bg-red-100 hover:bg-red-200 text-red-600 p-2 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-blue-50 font-bold">
                    <td className="border border-gray-200 px-4 py-3" colSpan={2}>Total Production Cost</td>
                    <td className="border border-gray-200 px-4 py-3 text-right text-blue-700 text-lg">
                      {formatCurrency(totalCost)}
                    </td>
                    <td className="border border-gray-200 px-4 py-3" colSpan={2}></td>
                  </tr>
                </tbody>
              </table>
            </div>

            {ingredientTotals.length > 0 && (
              <div className="bg-green-50 rounded-lg border border-green-200 p-6">
                <h4 className="text-lg font-semibold text-green-800 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Total Ingredients Required
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-green-100">
                        <th className="border border-green-300 px-4 py-2 text-left font-semibold text-green-800">Ingredient</th>
                        <th className="border border-green-300 px-4 py-2 text-right font-semibold text-green-800">Total Amount</th>
                        <th className="border border-green-300 px-4 py-2 text-right font-semibold text-green-800">Total Cost</th>
                        <th className="border border-green-300 px-4 py-2 text-left font-semibold text-green-800">Used In</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ingredientTotals.map((ing, index) => (
                        <tr key={index} className="hover:bg-green-50">
                          <td className="border border-green-300 px-4 py-2 font-medium">{ing.name}</td>
                          <td className="border border-green-300 px-4 py-2 text-right">
                            {ing.totalAmount.toFixed(2)} {ing.unit}
                          </td>
                          <td className="border border-green-300 px-4 py-2 text-right font-semibold">
                            {formatCurrency(ing.cost)}
                          </td>
                          <td className="border border-green-300 px-4 py-2 text-sm text-gray-600">
                            {ing.usedInRecipes.join(', ')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BatchCalculator;
