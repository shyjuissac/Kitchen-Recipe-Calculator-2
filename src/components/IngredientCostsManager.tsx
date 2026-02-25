import React, { useState, useEffect } from 'react';
import { IngredientCost } from '../types/CostAndNutrition';
import { DollarSign, Plus, Edit, Trash2, Save, X, Upload, Download } from 'lucide-react';
import { supabase } from '../hooks/useSupabase';

interface IngredientCostsManagerProps {
  onCostsUpdate: (costs: Map<string, { cost: number; unit: string }>) => void;
}

const IngredientCostsManager: React.FC<IngredientCostsManagerProps> = ({ onCostsUpdate }) => {
  const [costs, setCosts] = useState<IngredientCost[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    ingredient_name: '',
    cost_per_unit: 0,
    unit: 'g',
    supplier: '',
    notes: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCosts();
  }, []);

  useEffect(() => {
    const costsMap = new Map();
    costs.forEach(cost => {
      costsMap.set(cost.ingredient_name.toLowerCase(), {
        cost: cost.cost_per_unit,
        unit: cost.unit
      });
    });
    onCostsUpdate(costsMap);
  }, [costs, onCostsUpdate]);

  const loadCosts = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('ingredient_costs')
        .select('*')
        .order('ingredient_name');

      if (error) throw error;
      setCosts(data || []);
    } catch (error) {
      console.error('Error loading costs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!supabase || !formData.ingredient_name) return;

    try {
      if (isAdding) {
        const { error } = await supabase
          .from('ingredient_costs')
          .insert([{
            ingredient_name: formData.ingredient_name,
            cost_per_unit: formData.cost_per_unit,
            unit: formData.unit,
            supplier: formData.supplier || null,
            notes: formData.notes || null,
            last_updated: new Date().toISOString()
          }]);

        if (error) throw error;
      } else if (editingId) {
        const { error } = await supabase
          .from('ingredient_costs')
          .update({
            ingredient_name: formData.ingredient_name,
            cost_per_unit: formData.cost_per_unit,
            unit: formData.unit,
            supplier: formData.supplier || null,
            notes: formData.notes || null,
            last_updated: new Date().toISOString()
          })
          .eq('id', editingId);

        if (error) throw error;
      }

      await loadCosts();
      handleCancel();
    } catch (error) {
      console.error('Error saving cost:', error);
      alert('Error saving ingredient cost. Please try again.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    if (!confirm('Are you sure you want to delete this ingredient cost?')) return;

    try {
      const { error } = await supabase
        .from('ingredient_costs')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadCosts();
    } catch (error) {
      console.error('Error deleting cost:', error);
      alert('Error deleting ingredient cost. Please try again.');
    }
  };

  const handleEdit = (cost: IngredientCost) => {
    setEditingId(cost.id);
    setFormData({
      ingredient_name: cost.ingredient_name,
      cost_per_unit: cost.cost_per_unit,
      unit: cost.unit,
      supplier: cost.supplier || '',
      notes: cost.notes || ''
    });
    setIsAdding(false);
  };

  const handleAdd = () => {
    setIsAdding(true);
    setEditingId(null);
    setFormData({
      ingredient_name: '',
      cost_per_unit: 0,
      unit: 'g',
      supplier: '',
      notes: ''
    });
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({
      ingredient_name: '',
      cost_per_unit: 0,
      unit: 'g',
      supplier: '',
      notes: ''
    });
  };

  const handleExport = () => {
    const csvContent = [
      ['Ingredient Name', 'Cost Per Unit', 'Unit', 'Supplier', 'Notes'],
      ...costs.map(c => [
        c.ingredient_name,
        c.cost_per_unit.toString(),
        c.unit,
        c.supplier || '',
        c.notes || ''
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ingredient-costs-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !supabase) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string;
        const rows = text.split('\n').slice(1);
        const importData = rows
          .filter(row => row.trim())
          .map(row => {
            const cols = row.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || [];
            return {
              ingredient_name: cols[0]?.replace(/"/g, '') || '',
              cost_per_unit: parseFloat(cols[1]?.replace(/"/g, '') || '0'),
              unit: cols[2]?.replace(/"/g, '') || 'g',
              supplier: cols[3]?.replace(/"/g, '') || null,
              notes: cols[4]?.replace(/"/g, '') || null,
              last_updated: new Date().toISOString()
            };
          })
          .filter(item => item.ingredient_name);

        if (importData.length > 0) {
          const { error } = await supabase
            .from('ingredient_costs')
            .upsert(importData, { onConflict: 'ingredient_name' });

          if (error) throw error;
          await loadCosts();
          alert(`Successfully imported ${importData.length} ingredient costs`);
        }
      } catch (error) {
        console.error('Error importing costs:', error);
        alert('Error importing ingredient costs. Please check the file format.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const filteredCosts = costs.filter(cost =>
    cost.ingredient_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(amount);
  };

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
            <DollarSign className="w-6 h-6 text-green-500" />
            Ingredient Costs
          </h3>
          <div className="flex gap-2">
            <label className="bg-blue-100 hover:bg-blue-200 text-blue-600 px-4 py-2 rounded-lg flex items-center gap-2 cursor-pointer transition-colors">
              <Upload className="w-4 h-4" />
              Import CSV
              <input
                type="file"
                accept=".csv"
                onChange={handleImport}
                className="hidden"
              />
            </label>
            <button
              onClick={handleExport}
              className="bg-green-100 hover:bg-green-200 text-green-600 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              onClick={handleAdd}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Cost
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
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 mb-6">
            <h4 className="font-semibold text-blue-800 mb-4">
              {isAdding ? 'Add New Ingredient Cost' : 'Edit Ingredient Cost'}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Ingredient name"
                value={formData.ingredient_name}
                onChange={(e) => setFormData(prev => ({ ...prev, ingredient_name: e.target.value }))}
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Cost per unit"
                  step="0.01"
                  value={formData.cost_per_unit || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, cost_per_unit: parseFloat(e.target.value) || 0 }))}
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <select
                  value={formData.unit}
                  onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                  className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="g">g</option>
                  <option value="kg">kg</option>
                  <option value="ml">ml</option>
                  <option value="l">l</option>
                  <option value="piece">piece</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="Supplier (optional)"
                value={formData.supplier}
                onChange={(e) => setFormData(prev => ({ ...prev, supplier: e.target.value }))}
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Notes (optional)"
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                className="p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex gap-2 mt-4">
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
        )}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-200 px-4 py-3 text-left font-semibold text-gray-700">Ingredient</th>
                <th className="border border-gray-200 px-4 py-3 text-right font-semibold text-gray-700">Cost per Unit</th>
                <th className="border border-gray-200 px-4 py-3 text-left font-semibold text-gray-700">Supplier</th>
                <th className="border border-gray-200 px-4 py-3 text-left font-semibold text-gray-700">Notes</th>
                <th className="border border-gray-200 px-4 py-3 text-center font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCosts.map(cost => (
                <tr key={cost.id} className="hover:bg-gray-50">
                  <td className="border border-gray-200 px-4 py-3 font-medium">{cost.ingredient_name}</td>
                  <td className="border border-gray-200 px-4 py-3 text-right font-semibold text-green-700">
                    {formatCurrency(cost.cost_per_unit)}/{cost.unit}
                  </td>
                  <td className="border border-gray-200 px-4 py-3 text-gray-600">{cost.supplier || '-'}</td>
                  <td className="border border-gray-200 px-4 py-3 text-gray-600 text-sm">{cost.notes || '-'}</td>
                  <td className="border border-gray-200 px-4 py-3 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(cost)}
                        className="bg-blue-100 hover:bg-blue-200 text-blue-600 p-2 rounded transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(cost.id)}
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
          {filteredCosts.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No ingredient costs found. Add some to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IngredientCostsManager;
