# Quick Start: Fix Dashboard Display Issue

## 🚀 What Was Fixed

The dashboard wasn't showing new users because the database was missing the `expo_token` column that the UI expected.

**Changes Made:**
- ✅ Added `expo_token` column to database schema
- ✅ Updated trigger to capture tokens from user metadata
- ✅ Enhanced UI to display tokens with visual feedback
- ✅ Created migration script for existing installations

## 📋 Next Steps (You Need to Do This)

### Step 1: Run the Migration in Supabase

Since you already have the `users` table, you need to run the migration:

1. **Open Supabase SQL Editor**
   - Go to: https://prqdhteuhelmrssohtwx.supabase.co
   - Click **SQL Editor** in the left sidebar
   - Click **New Query**

2. **Run the Migration**
   - Open the file: `migration_add_expo_token.sql`
   - Copy ALL the contents
   - Paste into the Supabase SQL Editor
   - Click **Run** (or press Cmd/Ctrl + Enter)

3. **Verify Success**
   - Go to **Table Editor** → **users** table
   - You should see a new column called `expo_token`

### Step 2: Test Your Dashboard

```bash
npm run dev
```

Open your browser and check:
- ✅ Existing users still display correctly
- ✅ The `expo_token` column appears (may show "No token" for existing users)
- ✅ Notification button is disabled for users without tokens

### Step 3: Test with New User Login

When a new user signs up in your app, they should now appear in the dashboard!

**Important:** For the expo_token to be captured, your app needs to send it during signup:

```javascript
// In your app's signup code
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password',
  options: {
    data: {
      expo_token: 'ExponentPushToken[xxxxxxxxxxxxxx]'  // Add this!
    }
  }
});
```

## 🔍 Troubleshooting

**Users still not showing?**
- Check browser console for errors (F12 → Console tab)
- Verify the migration ran successfully in Supabase
- Make sure your `.env` file has correct credentials

**Expo token not appearing for new users?**
- Your app must send `expo_token` in the signup metadata (see code above)
- Check Supabase logs to see what data is being received

**Need to update token for existing user?**
```sql
SELECT public.update_user_expo_token('user-uuid-here', 'ExponentPushToken[xxx]');
```

## 📁 Files Modified

- `supabase_setup.sql` - Updated schema (for new installations)
- `migration_add_expo_token.sql` - **RUN THIS NOW** (for existing installations)
- `src/components/UserTable.jsx` - Enhanced token display
- `SUPABASE_SETUP_GUIDE.md` - Updated documentation

---

**Need help?** Check the updated `SUPABASE_SETUP_GUIDE.md` for detailed instructions.
