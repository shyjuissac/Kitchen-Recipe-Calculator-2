# Quick Start Guide: Recipe Costing & Nutrition Features

## 5-Minute Setup

### Step 1: Get Supabase Credentials (2 minutes)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project (wait 2-3 minutes for provisioning)
3. Go to Project Settings → API
4. Copy your **Project URL** and **anon public** key

### Step 2: Configure Your App (1 minute)

Create a `.env` file in your project root:

```bash
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
```

### Step 3: Start Using (2 minutes)

```bash
npm install
npm run dev
```

1. Login as manager: `manager` / `manager123`
2. Click settings icon (bottom-right)
3. Navigate to the new tabs:
   - **Ingredient Costs**: Add your ingredient prices
   - **Batch Calculator**: Plan multi-recipe production
   - **Cost Analysis**: Analyze recipe profitability
   - **Nutrition Data**: Add nutritional information
   - **Recipe Nutrition**: View UK-compliant labels

## Common Tasks

### Add Ingredient Cost

1. Management Panel → "Ingredient Costs" tab
2. Click "Add Cost"
3. Enter: Name, Cost per Unit, Unit
4. Click "Save"

### Calculate Batch Production

1. Management Panel → "Batch Calculator" tab
2. Click "Add Recipe"
3. Select recipe and enter quantity
4. Repeat for more recipes
5. View total ingredients and costs

### Add Nutritional Data

1. Management Panel → "Nutrition Data" tab
2. Click "Add Data"
3. Enter nutritional values per 100g
4. Select allergens (Contains / May Contain)
5. Click "Save"

### View Recipe Nutrition

1. Management Panel → "Recipe Nutrition" tab
2. Select a recipe from dropdown
3. View:
   - Per 100g nutrition
   - Per portion nutrition
   - Allergen statement
   - UK-compliant ingredient list

## Tips

1. **Ingredient Names**: Must match exactly between recipes and cost data
2. **CSV Import**: Bulk add costs/nutrition via CSV files
3. **Regular Updates**: Update costs monthly for accurate pricing
4. **Backup**: Export CSVs regularly

## Need Help?

- Full documentation: [COSTING_AND_NUTRITION_GUIDE.md](./COSTING_AND_NUTRITION_GUIDE.md)
- Supabase setup: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- Technical details: [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)
