# Recipe Costing and Nutritional Information Guide

This guide explains how to use the advanced recipe costing and nutritional information features in your Kitchen Recipe Calculator.

## Prerequisites

Before using these features, you need to set up Supabase:

1. Create a Supabase account at https://supabase.com
2. Create a new project
3. Copy your project URL and anon key
4. Create a `.env` file in the project root:

```
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

The database tables will be created automatically when you first access the Management Panel.

## Feature Overview

### 1. Batch Production Calculator

Calculate ingredient requirements across multiple recipes simultaneously.

**How to use:**
1. Open Management Panel (click the settings icon in bottom-right)
2. Go to "Batch Calculator" tab
3. Click "Add Recipe" to add a recipe row
4. Select the recipe and enter the quantity you want to make
5. Add more recipes as needed
6. View the total ingredient requirements and costs

**Key Features:**
- Calculate total ingredients needed across multiple recipes
- See which recipes use each ingredient
- View total production costs
- Cost per item for each recipe

### 2. Ingredient Costs Management

Define and manage the cost of each ingredient.

**How to use:**
1. Go to "Ingredient Costs" tab in Management Panel
2. Click "Add Cost" to add a new ingredient cost
3. Enter:
   - Ingredient name (must match exactly with recipe ingredients)
   - Cost per unit (in GBP)
   - Unit (g, kg, ml, l, piece)
   - Supplier (optional)
   - Notes (optional)

**Bulk Operations:**
- **Export CSV**: Download all ingredient costs as a CSV file
- **Import CSV**: Upload a CSV file with ingredient costs
  - Format: Ingredient Name, Cost Per Unit, Unit, Supplier, Notes
  - The system will automatically update existing ingredients or add new ones

### 3. Recipe Cost Analysis

Compare recipe costs side-by-side.

**How to use:**
1. Go to "Cost Analysis" tab
2. View the comparison table showing:
   - Total cost per batch
   - Cost per item
   - Comparison to average cost
   - Most expensive and most economical recipes

**Benefits:**
- Identify which recipes have the highest margins
- Find cost-saving opportunities
- Price your products accurately

### 4. Nutritional Data Management

Store nutritional information for each ingredient.

**How to use:**
1. Go to "Nutrition Data" tab
2. Click "Add Data" to add nutritional information for an ingredient
3. Enter all nutritional values per 100g:
   - Calories
   - Protein, Carbs, Fat
   - Fiber, Sugar, Salt
   - Saturated Fat

**Allergen Information:**
- Select allergens from the UK's 14 major allergens
- Mark as "Contains" or "May Contain"
- Supports all UK food labeling requirements

**Data Sources:**
- Enter data manually from product packaging
- Add source URL for reference (automatic fetching coming soon)
- Export/Import CSV files for backup

### 5. Recipe Nutritional Information

View complete nutritional breakdown for any recipe.

**How to use:**
1. Go to "Recipe Nutrition" tab
2. Select a recipe from the dropdown
3. View:
   - Nutritional information per 100g
   - Nutritional information per portion
   - Complete allergen information
   - UK-compliant ingredient list with percentages

**UK Food Labeling Compliance:**
- Ingredients listed in descending order by weight
- Percentages shown for each ingredient
- Allergens highlighted in **bold**
- "Contains" and "May Contain" allergen statements
- Ready for product packaging

### 6. Ingredient List Generation

The system automatically generates a UK-compliant ingredient list:

**Format:**
```
Butter unsalted (35.2%), Plain flour (28.4%), **Milk** (15.6%), Sugar (12.3%), **Eggs** (5.8%), Salt (2.7%)

Contains: **Milk, Eggs, Cereals containing gluten**. May contain: Nuts, Soy.
```

**Features:**
- Sorted by weight (largest to smallest)
- Percentages calculated automatically
- Allergens in **bold**
- Compliant with UK Food Information Regulations 2014

## Workflow Examples

### Example 1: Costing a New Recipe

1. Add ingredient costs for all ingredients in the recipe
2. Go to "Cost Analysis" tab
3. Find your recipe in the comparison table
4. Note the cost per item
5. Add your desired profit margin to set the selling price

### Example 2: Planning a Large Production Run

1. Go to "Batch Calculator" tab
2. Add all recipes you plan to make
3. Enter quantities for each
4. View total ingredient requirements
5. Generate a shopping list from the results
6. See total production cost

### Example 3: Creating Product Labels

1. Add nutritional data for all ingredients
2. Go to "Recipe Nutrition" tab
3. Select your recipe
4. Copy the ingredient list (with allergens in bold)
5. Copy the allergen statement
6. Use on product packaging or website

### Example 4: Analyzing Profitability

1. Ensure all ingredient costs are up to date
2. Go to "Cost Analysis" tab
3. Review recipes that are above/below average cost
4. Identify recipes with best margins
5. Consider pricing adjustments or menu changes

## Best Practices

### Ingredient Naming
- Use consistent names across recipes and cost data
- Example: "Butter unsalted" not "Butter (unsalted)" or "Unsalted butter"
- Keep names simple and standardized

### Cost Updates
- Review ingredient costs monthly
- Update costs when you receive new supplier pricing
- Export costs regularly as backup

### Nutritional Data
- Verify data from reliable sources
- Keep source URLs for reference
- Update when you change suppliers or ingredients

### Regular Reviews
- Review cost analysis monthly
- Check batch calculator for upcoming production
- Verify nutritional data quarterly

## Tips and Tricks

1. **Quick Cost Entry**: Use CSV import to add multiple ingredient costs at once
2. **Recipe Comparison**: Sort the cost analysis table to find optimization opportunities
3. **Allergen Tracking**: Update nutritional data whenever you change ingredient suppliers
4. **Portion Sizes**: Adjust portion size in recipe nutrition view (default 100g)
5. **Backup Data**: Regularly export your ingredient costs and nutritional data

## Troubleshooting

### Costs Not Showing in Batch Calculator
- Ensure ingredient names match exactly between recipes and cost data
- Check that costs have been entered for all ingredients

### Nutritional Data Missing
- Verify you've added nutritional data for each ingredient
- Check ingredient name spelling

### Import Errors
- Ensure CSV file is properly formatted
- Check for special characters in ingredient names
- Verify numeric values are valid

## Support

For questions or issues:
1. Check this guide
2. Review the SETUP.md file
3. Check browser console for errors (F12)

## Data Privacy

All data is stored in your Supabase database. No data is shared with third parties. You have complete control over your ingredient costs and nutritional information.
