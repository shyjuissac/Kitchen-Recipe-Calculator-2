import React, { useMemo } from 'react';
import { CookieRecipe } from '../types/Recipe';
import { DollarSign, TrendingUp, TrendingDown } from 'lucide-react';

interface RecipeCostAnalysisProps {
  recipes: CookieRecipe[];
  ingredientCosts: Map<string, { cost: number; unit: string }>;
}

const RecipeCostAnalysis: React.FC<RecipeCostAnalysisProps> = ({ recipes, ingredientCosts }) => {
  const recipeCosts = useMemo(() => {
    return recipes.map(recipe => {
      let totalCost = 0;
      const batchSize = recipe.batchSize;

      recipe.ingredients.forEach(ing => {
        const key = ing.name.toLowerCase();
        const costData = ingredientCosts.get(key);
        if (costData) {
          totalCost += ing.amount * costData.cost;
        }
      });

      recipe.subRecipes.forEach(subRecipe => {
        subRecipe.ingredients.forEach(ing => {
          const key = ing.name.toLowerCase();
          const costData = ingredientCosts.get(key);
          if (costData) {
            totalCost += ing.amount * costData.cost;
          }
        });
      });

      const costPerItem = batchSize > 0 ? totalCost / batchSize : 0;

      return {
        id: recipe.id,
        name: recipe.name,
        batchSize,
        totalCost,
        costPerItem
      };
    }).sort((a, b) => b.costPerItem - a.costPerItem);
  }, [recipes, ingredientCosts]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
  };

  const averageCost = recipeCosts.length > 0
    ? recipeCosts.reduce((sum, r) => sum + r.costPerItem, 0) / recipeCosts.length
    : 0;

  const highestCost = recipeCosts.length > 0 ? recipeCosts[0] : null;
  const lowestCost = recipeCosts.length > 0 ? recipeCosts[recipeCosts.length - 1] : null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5 text-blue-600" />
            <span className="text-sm text-blue-700 font-medium">Average Cost per Item</span>
          </div>
          <p className="text-2xl font-bold text-blue-800">{formatCurrency(averageCost)}</p>
        </div>

        {highestCost && (
          <div className="bg-red-50 rounded-lg border border-red-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-red-600" />
              <span className="text-sm text-red-700 font-medium">Most Expensive</span>
            </div>
            <p className="text-xl font-bold text-red-800">{formatCurrency(highestCost.costPerItem)}</p>
            <p className="text-sm text-red-600">{highestCost.name}</p>
          </div>
        )}

        {lowestCost && (
          <div className="bg-green-50 rounded-lg border border-green-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-700 font-medium">Most Economical</span>
            </div>
            <p className="text-xl font-bold text-green-800">{formatCurrency(lowestCost.costPerItem)}</p>
            <p className="text-sm text-green-600">{lowestCost.name}</p>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-green-500" />
          Recipe Cost Comparison
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-200 px-4 py-3 text-left font-semibold text-gray-700">Recipe Name</th>
                <th className="border border-gray-200 px-4 py-3 text-center font-semibold text-gray-700">Batch Size</th>
                <th className="border border-gray-200 px-4 py-3 text-right font-semibold text-gray-700">Total Cost (Batch)</th>
                <th className="border border-gray-200 px-4 py-3 text-right font-semibold text-gray-700">Cost per Item</th>
                <th className="border border-gray-200 px-4 py-3 text-center font-semibold text-gray-700">vs Average</th>
              </tr>
            </thead>
            <tbody>
              {recipeCosts.map(recipe => {
                const diffFromAverage = recipe.costPerItem - averageCost;
                const percentDiff = averageCost > 0 ? (diffFromAverage / averageCost) * 100 : 0;

                return (
                  <tr key={recipe.id} className="hover:bg-gray-50">
                    <td className="border border-gray-200 px-4 py-3 font-medium">{recipe.name}</td>
                    <td className="border border-gray-200 px-4 py-3 text-center">{recipe.batchSize}</td>
                    <td className="border border-gray-200 px-4 py-3 text-right font-semibold text-gray-800">
                      {formatCurrency(recipe.totalCost)}
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-right font-bold text-green-700 text-lg">
                      {formatCurrency(recipe.costPerItem)}
                    </td>
                    <td className="border border-gray-200 px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-sm font-medium ${
                        percentDiff > 0
                          ? 'bg-red-100 text-red-700'
                          : percentDiff < 0
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {percentDiff > 0 ? <TrendingUp className="w-3 h-3" /> : percentDiff < 0 ? <TrendingDown className="w-3 h-3" /> : null}
                        {percentDiff > 0 ? '+' : ''}{percentDiff.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {recipeCosts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No cost data available. Please add ingredient costs first.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeCostAnalysis;
