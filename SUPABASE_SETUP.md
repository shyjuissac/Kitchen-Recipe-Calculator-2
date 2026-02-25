# Supabase Setup Guide

This guide will help you set up Supabase for the Kitchen Recipe Calculator's advanced features (costing and nutritional information).

## Step 1: Create a Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with your email or GitHub account
4. Verify your email if required

## Step 2: Create a New Project

1. Click "New Project" from your Supabase dashboard
2. Fill in the project details:
   - **Name**: Kitchen Recipe Calculator (or any name you prefer)
   - **Database Password**: Choose a strong password (save this securely)
   - **Region**: Select the region closest to you
   - **Pricing Plan**: Free tier is sufficient for most uses
3. Click "Create new project"
4. Wait 2-3 minutes for the project to be provisioned

## Step 3: Get Your API Keys

1. Once your project is ready, go to "Project Settings" (gear icon in the sidebar)
2. Click on "API" in the left menu
3. You'll see two important values:
   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **anon public**: `eyJhbGc...` (long string)

## Step 4: Configure Your Application

1. In your Kitchen Recipe Calculator project folder, create a file named `.env`:
   ```bash
   touch .env
   ```

2. Open the `.env` file and add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

3. Replace the values with your actual Project URL and anon key from Step 3

4. Save the file

## Step 5: Start Your Application

The database tables will be created automatically when you first access the Management Panel.

```bash
npm install
npm run dev
```

Open your browser and navigate to the local development URL (usually http://localhost:5173)

## Step 6: Verify Setup

1. Log in as a manager (username: `manager`, password: `manager123`)
2. Click the settings icon in the bottom-right to open the Management Panel
3. Go to the "Ingredient Costs" tab
4. Try adding a test ingredient cost
5. If successful, your Supabase setup is complete!

## Database Tables

The following tables are created automatically:

1. **ingredient_costs**: Store cost per unit for each ingredient
2. **nutritional_data**: Store nutritional information for ingredients
3. **recipe_costs_cache**: Cache calculated recipe costs
4. **recipe_nutrition_cache**: Cache calculated recipe nutrition

You can view these tables in your Supabase dashboard under "Table Editor".

## Security

### Row Level Security (RLS)

All tables have Row Level Security enabled by default. The policies allow:
- Authenticated users to view, insert, update, and delete data
- This is suitable for a single-user or trusted team environment

### API Keys

- **Never commit your `.env` file to version control**
- The `.env` file is already in `.gitignore`
- If you accidentally expose your keys, regenerate them in Supabase Project Settings

### Authentication

Currently, the app uses local authentication (not Supabase Auth). The Supabase database is used only for storing costing and nutritional data. Future versions may integrate Supabase Auth.

## Troubleshooting

### "Supabase is not configured" Error

**Problem**: The application shows an error that Supabase is not configured.

**Solutions**:
1. Verify your `.env` file exists in the project root
2. Check that variable names are exactly: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
3. Ensure there are no spaces around the `=` sign
4. Restart your development server after creating the `.env` file

### Database Tables Not Created

**Problem**: Tables don't appear in Supabase dashboard.

**Solutions**:
1. Log in to the application as a manager
2. Open the Management Panel
3. Navigate to any of the new tabs (Ingredient Costs, Nutrition Data, etc.)
4. The migration will run automatically
5. Refresh your Supabase dashboard

### Connection Errors

**Problem**: Cannot connect to Supabase.

**Solutions**:
1. Check your internet connection
2. Verify your Project URL is correct (no typos)
3. Ensure your project is not paused (Free tier projects pause after inactivity)
4. Check Supabase status page: [https://status.supabase.com](https://status.supabase.com)

### "Invalid API Key" Error

**Problem**: Getting authentication errors.

**Solutions**:
1. Verify you copied the correct anon (public) key, not the service role key
2. Check for extra spaces or line breaks in your `.env` file
3. Regenerate keys in Supabase if needed

## Data Management

### Backup Your Data

Export your data regularly:
1. Go to Management Panel
2. Navigate to "Ingredient Costs" tab → Click "Export CSV"
3. Navigate to "Nutrition Data" tab → Click "Export CSV"
4. Save these files securely

### Restore Data

To restore from a backup:
1. Go to Management Panel
2. Navigate to "Ingredient Costs" tab → Click "Import CSV"
3. Select your backup file
4. Repeat for Nutrition Data

## Upgrading to Production

When deploying to production:

1. Create a separate Supabase project for production
2. Add production environment variables to your hosting platform:
   - Vercel: Project Settings → Environment Variables
   - Netlify: Site Settings → Build & Deploy → Environment
   - Other hosts: Check their documentation

3. Never use development credentials in production

## Cost Considerations

**Free Tier Limits** (as of 2024):
- Database: 500 MB
- Bandwidth: 5 GB
- Authentication: 50,000 MAU (Monthly Active Users)
- Storage: 1 GB

For a typical kitchen operation:
- Ingredient costs: ~100-500 records = ~50 KB
- Nutritional data: ~100-500 records = ~100 KB
- Cache tables: ~100 records = ~50 KB

**Total estimated usage**: Less than 1 MB

The free tier is more than sufficient for most kitchen operations.

## Support

For Supabase-specific issues:
- Supabase Documentation: [https://supabase.com/docs](https://supabase.com/docs)
- Supabase Discord: [https://discord.supabase.com](https://discord.supabase.com)

For application-specific issues:
- See COSTING_AND_NUTRITION_GUIDE.md
- Check the main README.md
