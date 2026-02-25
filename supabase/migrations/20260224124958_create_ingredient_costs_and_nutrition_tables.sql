/*
  # Ingredient Costs and Nutritional Information Tables

  1. New Tables
    - `ingredient_costs`
      - `id` (uuid, primary key)
      - `ingredient_name` (text, unique)
      - `cost_per_unit` (decimal)
      - `unit` (text)
      - `supplier` (text, optional)
      - `last_updated` (timestamptz)
      - `notes` (text, optional)
    
    - `nutritional_data`
      - `id` (uuid, primary key)
      - `ingredient_name` (text, unique)
      - `calories_per_100g` (decimal)
      - `protein_per_100g` (decimal)
      - `carbs_per_100g` (decimal)
      - `fat_per_100g` (decimal)
      - `fiber_per_100g` (decimal)
      - `sugar_per_100g` (decimal)
      - `salt_per_100g` (decimal)
      - `saturated_fat_per_100g` (decimal)
      - `allergens_contains` (text[], array of allergen names)
      - `allergens_may_contain` (text[], array of allergen names)
      - `source_url` (text, optional)
      - `manually_entered` (boolean)
      - `last_updated` (timestamptz)
    
    - `recipe_costs_cache`
      - `id` (uuid, primary key)
      - `recipe_id` (text)
      - `total_cost` (decimal)
      - `cost_per_item` (decimal)
      - `last_calculated` (timestamptz)
    
    - `recipe_nutrition_cache`
      - `id` (uuid, primary key)
      - `recipe_id` (text)
      - `calories_per_100g` (decimal)
      - `calories_per_portion` (decimal)
      - `protein_per_100g` (decimal)
      - `carbs_per_100g` (decimal)
      - `fat_per_100g` (decimal)
      - `allergens_contains` (text[])
      - `allergens_may_contain` (text[])
      - `ingredient_list_text` (text)
      - `last_calculated` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their data
*/

-- Create ingredient_costs table
CREATE TABLE IF NOT EXISTS ingredient_costs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ingredient_name text UNIQUE NOT NULL,
  cost_per_unit decimal(10,4) NOT NULL DEFAULT 0,
  unit text NOT NULL,
  supplier text,
  last_updated timestamptz DEFAULT now(),
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ingredient_costs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view ingredient costs"
  ON ingredient_costs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert ingredient costs"
  ON ingredient_costs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update ingredient costs"
  ON ingredient_costs FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete ingredient costs"
  ON ingredient_costs FOR DELETE
  TO authenticated
  USING (true);

-- Create nutritional_data table
CREATE TABLE IF NOT EXISTS nutritional_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ingredient_name text UNIQUE NOT NULL,
  calories_per_100g decimal(10,2) DEFAULT 0,
  protein_per_100g decimal(10,2) DEFAULT 0,
  carbs_per_100g decimal(10,2) DEFAULT 0,
  fat_per_100g decimal(10,2) DEFAULT 0,
  fiber_per_100g decimal(10,2) DEFAULT 0,
  sugar_per_100g decimal(10,2) DEFAULT 0,
  salt_per_100g decimal(10,2) DEFAULT 0,
  saturated_fat_per_100g decimal(10,2) DEFAULT 0,
  allergens_contains text[] DEFAULT '{}',
  allergens_may_contain text[] DEFAULT '{}',
  source_url text,
  manually_entered boolean DEFAULT false,
  last_updated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE nutritional_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view nutritional data"
  ON nutritional_data FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert nutritional data"
  ON nutritional_data FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update nutritional data"
  ON nutritional_data FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete nutritional data"
  ON nutritional_data FOR DELETE
  TO authenticated
  USING (true);

-- Create recipe_costs_cache table
CREATE TABLE IF NOT EXISTS recipe_costs_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id text UNIQUE NOT NULL,
  total_cost decimal(10,2) DEFAULT 0,
  cost_per_item decimal(10,2) DEFAULT 0,
  last_calculated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE recipe_costs_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view recipe costs cache"
  ON recipe_costs_cache FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert recipe costs cache"
  ON recipe_costs_cache FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update recipe costs cache"
  ON recipe_costs_cache FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete recipe costs cache"
  ON recipe_costs_cache FOR DELETE
  TO authenticated
  USING (true);

-- Create recipe_nutrition_cache table
CREATE TABLE IF NOT EXISTS recipe_nutrition_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id text UNIQUE NOT NULL,
  calories_per_100g decimal(10,2) DEFAULT 0,
  calories_per_portion decimal(10,2) DEFAULT 0,
  protein_per_100g decimal(10,2) DEFAULT 0,
  carbs_per_100g decimal(10,2) DEFAULT 0,
  fat_per_100g decimal(10,2) DEFAULT 0,
  fiber_per_100g decimal(10,2) DEFAULT 0,
  sugar_per_100g decimal(10,2) DEFAULT 0,
  salt_per_100g decimal(10,2) DEFAULT 0,
  saturated_fat_per_100g decimal(10,2) DEFAULT 0,
  allergens_contains text[] DEFAULT '{}',
  allergens_may_contain text[] DEFAULT '{}',
  ingredient_list_text text,
  last_calculated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE recipe_nutrition_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view recipe nutrition cache"
  ON recipe_nutrition_cache FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert recipe nutrition cache"
  ON recipe_nutrition_cache FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update recipe nutrition cache"
  ON recipe_nutrition_cache FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete recipe nutrition cache"
  ON recipe_nutrition_cache FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_ingredient_costs_name ON ingredient_costs(ingredient_name);
CREATE INDEX IF NOT EXISTS idx_nutritional_data_name ON nutritional_data(ingredient_name);
CREATE INDEX IF NOT EXISTS idx_recipe_costs_recipe_id ON recipe_costs_cache(recipe_id);
CREATE INDEX IF NOT EXISTS idx_recipe_nutrition_recipe_id ON recipe_nutrition_cache(recipe_id);
