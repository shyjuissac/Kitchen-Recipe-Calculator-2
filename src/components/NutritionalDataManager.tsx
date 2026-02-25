import React, { useState, useEffect } from 'react';
import { NutritionalData, UK_ALLERGENS } from '../types/CostAndNutrition';
import { Activity, Plus, Edit, Trash2, Save, X, Globe, Upload, Download } from 'lucide-react';
import { supabase } from '../hooks/useSupabase';

const NutritionalDataManager: React.FC = () => {
  const [nutritionData, setNutritionData] = useState<NutritionalData[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    ingredient_name: '',
    calories_per_100g: 0,
    protein_per_100g: 0,
    carbs_per_100g: 0,
    fat_per_100g: 0,
    fiber_per_100g: 0,
    sugar_per_100g: 0,
    salt_per_100g: 0,
    saturated_fat_per_100g: 0,
    allergens_contains: [] as string[],
    allergens_may_contain: [] as string[],
    source_url: '',
    manually_entered: true
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [fetchingUrl, setFetchingUrl] = useState(false);

  useEffect(() => {
    loadNutritionData();
  }, []);

  const loadNutritionData = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('nutritional_data')
        .select('*')
        .order('ingredient_name');

      if (error) throw error;
      setNutritionData(data || []);
    } catch (error) {
      console.error('Error loading nutrition data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!supabase || !formData.ingredient_name) return;

    try {
      if (isAdding) {
        const { error } = await supabase
          .from('nutritional_data')
          .insert([{
            ...formData,
            last_updated: new Date().toISOString()
          }]);

        if (error) throw error;
      } else if (editingId) {
        const { error } = await supabase
          .from('nutritional_data')
          .update({
            ...formData,
            last_updated: new Date().toISOString()
          })
          .eq('id', editingId);

        if (error) throw error;
      }

      await loadNutritionData();
      handleCancel();
    } catch (error) {
      console.error('Error saving nutrition data:', error);
      alert('Error saving nutritional data. Please try again.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    if (!confirm('Are you sure you want to delete this nutritional data?')) return;

    try {
      const { error } = await supabase
        .from('nutritional_data')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadNutritionData();
    } catch (error) {
      console.error('Error deleting nutrition data:', error);
      alert('Error deleting nutritional data. Please try again.');
    }
  };

  const handleEdit = (data: NutritionalData) => {
    setEditingId(data.id);
    setFormData({
      ingredient_name: data.ingredient_name,
      calories_per_100g: data.calories_per_100g,
      protein_per_100g: data.protein_per_100g,
      carbs_per_100g: data.carbs_per_100g,
      fat_per_100g: data.fat_per_100g,
      fiber_per_100g: data.fiber_per_100g,
      sugar_per_100g: data.sugar_per_100g,
      salt_per_100g: data.salt_per_100g,
      saturated_fat_per_100g: data.saturated_fat_per_100g,
      allergens_contains: data.allergens_contains || [],
      allergens_may_contain: data.allergens_may_contain || [],
      source_url: data.source_url || '',
      manually_entered: data.manually_entered
    });
    setIsAdding(false);
  };

  const handleAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({
      ingredient_name: '',
      calories_per_100g: 0,
      protein_per_100g: 0,
      carbs_per_100g: 0,
      fat_per_100g: 0,
      fiber_per_100g: 0,
      sugar_per_100g: 0,
      salt_per_100g: 0,
      saturated_fat_per_100g: 0,
      allergens_contains: [],
      allergens_may_contain: [],
      source_url: '',
      manually_entered: true
    });
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({
      ingredient_name: '',
      calories_per_100g: 0,
      protein_per_100g: 0,
      carbs_per_100g: 0,
      fat_per_100g: 0,
      fiber_per_100g: 0,
      sugar_per_100g: 0,
      salt_per_100g: 0,
      saturated_fat_per_100g: 0,
      allergens_contains: [],
      allergens_may_contain: [],
      source_url: '',
      manually_entered: true
    });
  };

  const handleAllergenToggle = (allergen: string, type: 'contains' | 'may_contain') => {
    const field = type === 'contains' ? 'allergens_contains' : 'allergens_may_contain';
    const current = formData[field];

    if (current.includes(allergen)) {
      setFormData(prev => ({
        ...prev,
        [field]: current.filter(a => a !== allergen)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: [...current, allergen]
      }));
    }
  };

  const handleExport = () => {
    const csvContent = [
      ['Ingredient Name', 'Calories/100g', 'Protein/100g', 'Carbs/100g', 'Fat/100g', 'Fiber/100g', 'Sugar/100g', 'Salt/100g', 'Saturated Fat/100g', 'Contains Allergens', 'May Contain Allergens', 'Source URL'],
      ...nutritionData.map(n => [
        n.ingredient_name,
        n.calories_per_100g.toString(),
        n.protein_per_100g.toString(),
        n.carbs_per_100g.toString(),
        n.fat_per_100g.toString(),
        n.fiber_per_100g.toString(),
        n.sugar_per_100g.toString(),
        n.salt_per_100g.toString(),
        n.saturated_fat_per_100g.toString(),
        n.allergens_contains.join(';'),
        n.allergens_may_contain.join(';'),
        n.source_url || ''
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nutritional-data-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredData = nutritionData.filter(data =>
    data.ingredient_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!supabase) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">
          Supabase is not configured. Please set up your environment variables to use this feature.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <Activity className="w-6 h-6 text-orange-500" />
            Nutritional Data
          </h3>
          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="bg-green-100 hover:bg-green-200 text-green-600 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              onClick={handleAdd}
              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Data
            </button>
          </div>
        </div>

        <div className="mb-4">
          <input
            type="text"
            placeholder="Search ingredients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {(isAdding || editingId) && (
          <div className="bg-orange-50 p-6 rounded-lg border border-orange-200 mb-6 max-h-[70vh] overflow-y-auto">
            <h4 className="font-semibold text-orange-800 mb-4">
              {isAdding ? 'Add New Nutritional Data' : 'Edit Nutritional Data'}
            </h4>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ingredient Name</label>
                <input
                  type="text"
                  value={formData.ingredient_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, ingredient_name: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Source URL (optional)</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://example.com/nutrition-data"
                    value={formData.source_url}
                    onChange={(e) => setFormData(prev => ({ ...prev, source_url: e.target.value }))}
                    className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                    disabled={fetchingUrl}
                  >
                    <Globe className="w-4 h-4" />
                    Fetch
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Note: Automatic fetching requires additional setup. Please enter data manually for now.
                </p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Calories (per 100g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.calories_per_100g || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, calories_per_100g: parseFloat(e.target.value) || 0 }))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Protein (g/100g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.protein_per_100g || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, protein_per_100g: parseFloat(e.target.value) || 0 }))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Carbs (g/100g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.carbs_per_100g || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, carbs_per_100g: parseFloat(e.target.value) || 0 }))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fat (g/100g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.fat_per_100g || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, fat_per_100g: parseFloat(e.target.value) || 0 }))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fiber (g/100g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.fiber_per_100g || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, fiber_per_100g: parseFloat(e.target.value) || 0 }))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sugar (g/100g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.sugar_per_100g || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, sugar_per_100g: parseFloat(e.target.value) || 0 }))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Salt (g/100g)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.salt_per_100g || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, salt_per_100g: parseFloat(e.target.value) || 0 }))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Saturated Fat (g/100g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.saturated_fat_per_100g || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, saturated_fat_per_100g: parseFloat(e.target.value) || 0 }))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Contains Allergens</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto p-3 bg-white rounded border border-gray-200">
                    {UK_ALLERGENS.map(allergen => (
                      <label key={allergen} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                        <input
                          type="checkbox"
                          checked={formData.allergens_contains.includes(allergen)}
                          onChange={() => handleAllergenToggle(allergen, 'contains')}
                          className="rounded"
                        />
                        <span className="text-sm">{allergen}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">May Contain Allergens</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto p-3 bg-white rounded border border-gray-200">
                    {UK_ALLERGENS.map(allergen => (
                      <label key={allergen} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                        <input
                          type="checkbox"
                          checked={formData.allergens_may_contain.includes(allergen)}
                          onChange={() => handleAllergenToggle(allergen, 'may_contain')}
                          className="rounded"
                        />
                        <span className="text-sm">{allergen}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  disabled={!formData.ingredient_name}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-200 px-3 py-2 text-left font-semibold text-gray-700">Ingredient</th>
                <th className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-700">Cal/100g</th>
                <th className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-700">Protein</th>
                <th className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-700">Carbs</th>
                <th className="border border-gray-200 px-3 py-2 text-right font-semibold text-gray-700">Fat</th>
                <th className="border border-gray-200 px-3 py-2 text-left font-semibold text-gray-700">Allergens</th>
                <th className="border border-gray-200 px-3 py-2 text-center font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map(data => (
                <tr key={data.id} className="hover:bg-gray-50">
                  <td className="border border-gray-200 px-3 py-2 font-medium">{data.ingredient_name}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right">{data.calories_per_100g.toFixed(1)}</td>
                  <td className="border border-gray-200 px-3 py-2 text-right">{data.protein_per_100g.toFixed(1)}g</td>
                  <td className="border border-gray-200 px-3 py-2 text-right">{data.carbs_per_100g.toFixed(1)}g</td>
                  <td className="border border-gray-200 px-3 py-2 text-right">{data.fat_per_100g.toFixed(1)}g</td>
                  <td className="border border-gray-200 px-3 py-2">
                    {data.allergens_contains.length > 0 ? (
                      <span className="text-red-600 text-xs">Contains: {data.allergens_contains.join(', ')}</span>
                    ) : (
                      <span className="text-gray-400 text-xs">None</span>
                    )}
                  </td>
                  <td className="border border-gray-200 px-3 py-2 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(data)}
                        className="bg-blue-100 hover:bg-blue-200 text-blue-600 p-2 rounded transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(data.id)}
                        className="bg-red-100 hover:bg-red-200 text-red-600 p-2 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredData.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No nutritional data found. Add some to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NutritionalDataManager;
