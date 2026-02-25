export interface IngredientCost {
  id: string;
  ingredient_name: string;
  cost_per_unit: number;
  unit: string;
  supplier?: string;
  last_updated: Date;
  notes?: string;
}

export interface NutritionalData {
  id: string;
  ingredient_name: string;
  calories_per_100g: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  fiber_per_100g: number;
  sugar_per_100g: number;
  salt_per_100g: number;
  saturated_fat_per_100g: number;
  allergens_contains: string[];
  allergens_may_contain: string[];
  source_url?: string;
  manually_entered: boolean;
  last_updated: Date;
}

export interface RecipeCostCache {
  id: string;
  recipe_id: string;
  total_cost: number;
  cost_per_item: number;
  last_calculated: Date;
}

export interface RecipeNutritionCache {
  id: string;
  recipe_id: string;
  calories_per_100g: number;
  calories_per_portion: number;
  protein_per_100g: number;
  carbs_per_100g: number;
  fat_per_100g: number;
  fiber_per_100g: number;
  sugar_per_100g: number;
  salt_per_100g: number;
  saturated_fat_per_100g: number;
  allergens_contains: string[];
  allergens_may_contain: string[];
  ingredient_list_text: string;
  last_calculated: Date;
}

export interface BatchCalculationRow {
  recipeId: string;
  recipeName: string;
  quantity: number;
}

export interface IngredientTotal {
  name: string;
  totalAmount: number;
  unit: string;
  cost: number;
  usedInRecipes: string[];
}

export const UK_ALLERGENS = [
  'Cereals containing gluten',
  'Crustaceans',
  'Eggs',
  'Fish',
  'Peanuts',
  'Soybeans',
  'Milk',
  'Nuts',
  'Celery',
  'Mustard',
  'Sesame',
  'Sulphites',
  'Lupin',
  'Molluscs'
] as const;

export type UKAllergen = typeof UK_ALLERGENS[number];
